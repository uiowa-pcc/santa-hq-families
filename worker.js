import {wonderApi} from './wonder-sync-api.js';
import {activityStats} from './mega-activity.js';
import {fresh,presets,change,settle,visible} from './mega-rules.js';
import {calendarApi} from './calendar-api.js';
import { memories, memoryDate, validMemoryDate, changeAlbum } from './memory-album-api.js';
import { familyAccessEnabled, familyDevice, accessState, handleFamilyAccess, issueFamilyDevice, clearAccessCookies, revokeAccess, projectFamilyProfile, mergeFamilyProfile, normalizeAdultProfiles } from './family-access.js';
import { handleNearEvents } from './near-events.js';
import { handleMoments } from "./hunt-moments-api.js";
import { handleKids, retireKidsSession, kidToken } from "./kid-api.js";
import { projectGuide } from "./family-guide-data.js";
/** Santa HQ — shared website, private household accounts. Deploy with wrangler.json and a NEW D1. */
const MAX_BODY=850000;
const MAX_PRIVATE_MEDIA=15*1024*1024;
const VOICE_MIMES=new Set(['audio/mp4','audio/x-m4a','audio/webm','audio/ogg']);
const MEDIA_MIMES=new Set(['image/jpeg','image/png','image/webp','video/mp4','video/quicktime','video/webm']);
const SESSION_LIFE=14*86400*1000;
const INVITE_LIFE=7*86400*1000;
const VERIFY_LIFE=24*3600*1000;
const RESET_LIFE=45*60*1000;
// Cloudflare Workers WebCrypto caps PBKDF2 at 100,000 iterations.
// Keep this at or below 100,000 for both registration and sign-in.
const PBKDF2_ITERATIONS=100000;
const json=(body,status=200,extra={})=>{
 const headers=new Headers(extra);
 headers.set('Content-Type','application/json; charset=utf-8');
 headers.set('Cache-Control','no-store');
 headers.set('X-Content-Type-Options','nosniff');
 return new Response(JSON.stringify(body),{status,headers});
};
const error=(message,status=400)=>json({error:message},status);
const id=()=>crypto.randomUUID();
const bytes=n=>crypto.getRandomValues(new Uint8Array(n));
const hex=a=>Array.from(a,x=>x.toString(16).padStart(2,'0')).join('');
const utf=s=>new TextEncoder().encode(s);
async function digest(s){return hex(new Uint8Array(await crypto.subtle.digest('SHA-256',utf(s))))}
async function hashPassword(password,salt,pepper){
  const key=await crypto.subtle.importKey('raw',utf(password+'|'+pepper),'PBKDF2',false,['deriveBits']);
  return hex(new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',salt:utf(salt),iterations:PBKDF2_ITERATIONS,hash:'SHA-256'},key,256)));
}
const equal=(a,b)=>a.length===b.length && a.split('').reduce((diff,c,i)=>diff|(c.charCodeAt(0)^b.charCodeAt(i)),0)===0;
function cookie(token){return `__Host-santa_session=${token}; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=${SESSION_LIFE/1000}`}
const expireCookie='__Host-santa_session=; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=0';
const emailOK=e=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)&&e.length<=254;

const emailReady=env=>!!(env.EMAIL && typeof env.EMAIL.send==='function' && env.EMAIL_FROM && emailOK(env.EMAIL_FROM));
const validPass=p=>typeof p==='string' && p.length>=12 && p.length<=128;
const safeHTML=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function sendAccountEmail(env,to,subject,plain,link){
  if(!emailReady(env))throw Error('Account email is not configured.');
  const html=`<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto"><h2>Santa HQ</h2><p>${safeHTML(plain)}</p><p><a href="${safeHTML(link)}">Open Santa HQ</a></p><p style="font-size:12px">If you did not request this message, you can ignore it.</p></div>`;
  await env.EMAIL.send({from:String(env.EMAIL_FROM),to,subject,text:`${plain}\n\n${link}\n\nIf you did not request this, you can ignore it.`,html});
}
async function startToken(db,userId,purpose,lifetime){
  const token=hex(bytes(32)),now=Date.now();
  await db.prepare('DELETE FROM account_tokens WHERE user_id=? AND purpose=?').bind(userId,purpose).run();
  await db.prepare('INSERT INTO account_tokens(token_hash,user_id,purpose,expires_at) VALUES(?,?,?,?)').bind(await digest(token),userId,purpose,now+lifetime).run();
  return token;
}
function recoveryDigest(email,code,pepper){return digest('recovery|'+email+'|'+code.toLowerCase().replace(/[^0-9a-f]/g,'')+'|'+pepper)}
async function changePassword(db,userId,password,pepper,accessEnabled){
  const salt=hex(bytes(16)),hash=await hashPassword(password,salt,pepper);
  await db.batch([
    db.prepare('UPDATE users SET salt=?,password_hash=?,failed_attempts=0,locked_until=0,recovery_hash=NULL WHERE id=?').bind(salt,hash,userId),
    db.prepare('DELETE FROM sessions WHERE user_id=?').bind(userId),
    db.prepare('DELETE FROM kid_sessions WHERE user_id=?').bind(userId),
    db.prepare('DELETE FROM account_tokens WHERE user_id=?').bind(userId),
    ...(accessEnabled?[db.prepare('DELETE FROM family_devices WHERE user_id=?').bind(userId)]:[])
  ]);
}
async function sendVerification(db,env,url,user){
  const token=await startToken(db,user.id,'verify',VERIFY_LIFE);
  await sendAccountEmail(env,user.email,'Verify your Santa HQ email','Confirm your email address to finish setting up your Santa HQ account.',url.origin+'/?verify='+token);
}

function validateBody(body){if(!body||typeof body!=='object'||Array.isArray(body))throw Error('Invalid request body.');return body}
async function bodyJSON(request){const size=Number(request.headers.get('content-length')||0);if(size>MAX_BODY)throw Error('Request is too large.');const text=await request.text();if(text.length>MAX_BODY)throw Error('Request is too large.');return validateBody(JSON.parse(text))}
async function session(request,db){
  if(kidToken(request))return null;
  const token=(request.headers.get('Cookie')||'').match(/(?:^|;\s*)__Host-santa_session=([a-f0-9]{64})(?:;|$)/)?.[1];
  if(!token)return null;
  const tokenHash=await digest(token),now=Date.now();
  return db.prepare(`SELECT s.token_hash,s.user_id,s.household_id,m.role,u.email,u.email_verified_at,u.verification_required,h.name AS family_name
    FROM sessions s JOIN memberships m ON m.user_id=s.user_id AND m.household_id=s.household_id
    JOIN users u ON u.id=s.user_id JOIN households h ON h.id=s.household_id
    WHERE s.token_hash=? AND s.expires_at>?`).bind(tokenHash,now).first();
}
async function makeSession(db,userId,familyId){
  const token=hex(bytes(32)),tokenHash=await digest(token),now=Date.now();
  await db.prepare('INSERT INTO sessions(token_hash,user_id,household_id,expires_at,created_at) VALUES(?,?,?,?,?)').bind(tokenHash,userId,familyId,now+SESSION_LIFE,now).run();
  return token;
}
async function profile(db,householdId){
  const row=await db.prepare("SELECT data FROM records WHERE household_id=? AND kind='profile' AND id='main' AND deleted=0").bind(householdId).first();
  return row?.data?JSON.parse(row.data):{};
}
async function who(db,user){return {user:{email:user.email,emailVerified:!!user.email_verified_at,verificationRequired:!!user.verification_required},family:{id:user.household_id,name:user.family_name,role:user.role},profile:await profile(db,user.household_id)}}
async function guardLimit(db,kind,key,max,windowMs){
  const k=await digest(kind+':'+key),now=Date.now(),r=await db.prepare('SELECT attempts,window_started FROM auth_limits WHERE key=?').bind(k).first();
  if(!r||now-r.window_started>windowMs){await db.prepare('INSERT INTO auth_limits(key,attempts,window_started) VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET attempts=1,window_started=excluded.window_started').bind(k,now).run();return true}
  if(r.attempts>=max)return false;
  await db.prepare('UPDATE auth_limits SET attempts=attempts+1 WHERE key=?').bind(k).run();return true;
}
async function validInvitation(db,token){if(!/^[0-9a-f]{64}$/.test(token||''))return null;
  return db.prepare('SELECT household_id,expires_at FROM invitations WHERE token_hash=? AND used_at IS NULL AND expires_at>?').bind(await digest(token),Date.now()).first();}
async function acceptInvitation(db,token,userId){
  const hash=await digest(token),now=Date.now(),r=await db.prepare('UPDATE invitations SET used_at=? WHERE token_hash=? AND used_at IS NULL AND expires_at>?').bind(now,hash,now).run();
  if(!r.meta?.changes)throw Error('This invitation has expired or has already been used.');
  const invite=await db.prepare('SELECT household_id FROM invitations WHERE token_hash=?').bind(hash).first();
  await db.prepare("INSERT OR IGNORE INTO memberships(user_id,household_id,role) VALUES(?,?,'parent')").bind(userId,invite.household_id).run();
  return invite.household_id;
}
// Retailer price checks are optional and authenticated. Never fetch arbitrary gift URLs.
// Amazon uses DataForSEO when configured. Keepa remains available for existing price checks.
// Quotes are returned to the client; they do NOT modify gift budgets or place orders.
function detectPriceProduct(link){
  let u;try{u=new URL(String(link||''))}catch{return null}
  if(u.protocol!=='https:'||u.username||u.password||u.port)return null;
  const host=u.hostname.toLowerCase();
  if(amazonHosts.has(host)){
    const asin=u.pathname.match(/\/(?:dp|gp\/product|gp\/aw\/d)\/([A-Z0-9]{10})(?:\/|$)/i)?.[1]||u.searchParams.get('asin');
    return asin&&/^[A-Z0-9]{10}$/i.test(asin)?{store:'Amazon',id:asin.toUpperCase()}:null;
  }
  if(host==='bestbuy.com'||host==='www.bestbuy.com'){
    const sku=u.pathname.match(/\/(\d{6,9})\.p(?:\/|$)/)?.[1]||u.searchParams.get('skuId');
    return sku&&/^\d{6,9}$/.test(sku)?{store:'Best Buy',id:sku}:null;
  }
  return null;
}
const amazonHosts=new Set(['amazon.com','www.amazon.com','smile.amazon.com','m.amazon.com']);
const amazonShortHosts=new Set(['a.co','amzn.to','www.amzn.to']);
const dataForSeoReady=env=>Boolean(env.DATAFORSEO_LOGIN && env.DATAFORSEO_PASSWORD);

async function resolveAmazonProduct(link,requestFetch=fetch){
  let url;
  try{url=new URL(String(link||'').trim())}catch{return null}
  for(let hop=0;hop<6;hop++){
    if(url.protocol!=='https:'||url.username||url.password||url.port)return null;
    const host=url.hostname;
    if(!amazonHosts.has(host)&&!amazonShortHosts.has(host))return null;
    const product=detectPriceProduct(url.href);
    if(product?.store==='Amazon')return product;
    // Only short links and Amazon's own short-link redirect route need expansion.
    if(!amazonShortHosts.has(host)&&!url.pathname.startsWith('/gp/r.html'))return null;
    const res=await requestFetch(url.href,{redirect:'manual',signal:AbortSignal.timeout(3500)});
    const location=res.headers.get('Location');
    await res.body?.cancel();
    if(![301,302,303,307,308].includes(res.status)||!location)return null;
    try{url=new URL(location,url)}catch{return null}
  }
  return null;
}

function amazonOffer(item){
  const condition=String(item?.condition||'').trim();
  const price=item?.price;
  return (!condition||/^new$/i.test(condition))&&price?.currency==='USD'&&
    price.is_price_range!==true&&Number.isFinite(price.current)&&price.current>0;
}

async function fetchAmazonListing(product,env,requestFetch=fetch){
  if(!dataForSeoReady(env))return {error:'Amazon lookup needs DataForSEO credentials in Cloudflare.',status:503};
  try{
    const res=await requestFetch('https://api.dataforseo.com/v3/merchant/amazon/sellers/live/advanced',{
      method:'POST',
      headers:{Authorization:'Basic '+btoa(env.DATAFORSEO_LOGIN+':'+env.DATAFORSEO_PASSWORD),'Content-Type':'application/json'},
      body:JSON.stringify([{language_code:'en_US',location_code:2840,asin:product.id}]),
      signal:AbortSignal.timeout(65000)
    });
    const data=await res.json();
    const task=data.tasks?.[0];
    if(!res.ok||data.status_code!==20000||task?.status_code!==20000){
      return {error:'Amazon lookup is unavailable. Check the DataForSEO credentials and balance, or try again shortly.',status:502};
    }
    const listing=task.result?.find(item=>item.asin===product.id&&item.se_domain==='amazon.com');
    if(!listing)return {error:'No Amazon listing was returned for this item.',status:422};
    const main=listing.items?.find(item=>item.type==='amazon_seller_main_item'&&amazonOffer(item));
    const offers=(listing.items||[]).filter(item=>item.type==='amazon_seller_item'&&amazonOffer(item));
    const price=main?.price.current??(offers.length?Math.min(...offers.map(item=>item.price.current)):null);
    return {
      link:'https://www.amazon.com/dp/'+product.id,
      title:String(listing.title||'').trim().slice(0,160),
      image:typeof listing.image==='string'&&listing.image.startsWith('https://')?listing.image:'',
      price,currency:'USD',store:'Amazon',checkedAt:new Date().toISOString(),
      source:main?'Amazon listed offer · DataForSEO':'Amazon seller offer · DataForSEO'
    };
  }catch{
    return {error:'Could not reach the Amazon lookup service. Try again shortly.',status:502};
  }
}

async function checkAmazonLookupLimit(db,family){
  if(!await guardLimit(db,'amazon-lookup',family,40,3600000))return false;
  // One atomic, shared cap also bounds charges when multiple families use the app at once.
  const now=Date.now(),floor=now-86400000;
  const result=await db.prepare(`INSERT INTO auth_limits(key,attempts,window_started) VALUES('amazon-lookup-global',1,?)
    ON CONFLICT(key) DO UPDATE SET
      attempts=CASE WHEN window_started<=? THEN 1 ELSE attempts+1 END,
      window_started=CASE WHEN window_started<=? THEN excluded.window_started ELSE window_started END
    WHERE window_started<=? OR attempts<100`).bind(now,floor,floor,floor).run();
  return Boolean(result.meta?.changes);
}

async function fetchPriceQuote(product,env,requestFetch=fetch){
  if(!product)return {error:'Automatic refresh is not available for this retailer or link. Open the store to check its price.',status:422};
  const now=new Date().toISOString();
  if(product.store==='Amazon'){
    if(dataForSeoReady(env)){
      const listing=await fetchAmazonListing(product,env,requestFetch);
      return !listing.error&&listing.price===null?{error:'No available Amazon price was returned for this item.',status:422}:listing;
    }
    if(!env.KEEPA_API_KEY)return {error:'Amazon refresh needs a Keepa API key set by the Santa HQ owner. Use View at store meanwhile.',status:503};
    const u=new URL('https://api.keepa.com/product');u.searchParams.set('key',env.KEEPA_API_KEY);u.searchParams.set('domain','1');u.searchParams.set('asin',product.id);u.searchParams.set('stats','1');u.searchParams.set('history','0');
    const res=await requestFetch(u.toString(),{headers:{Accept:'application/json'},signal:AbortSignal.timeout(10000)});
    if(!res.ok)return {error:res.status===429?'Amazon price source is rate-limited; try again later.':'Amazon price source is temporarily unavailable.',status:502};
    const data=await res.json();
    if(data.error)return {error:'Amazon price source could not complete the lookup.',status:502};
    const stats=data.products?.find(p=>String(p.asin||'').toUpperCase()===product.id)?.stats;
    const current=stats?.current;
    if(!Array.isArray(current))return {error:'No recent Amazon price was returned. Open the store to check.',status:422};
    // Keepa price-type indexes: 0=Amazon, 1=marketplace NEW. -1 means no offer.
    const amazon=Number(current[0]),newOffer=Number(current[1]);
    const amount=Number.isFinite(amazon)&&amazon>0?amazon:Number.isFinite(newOffer)&&newOffer>0?newOffer:null;
    if(amount===null)return {error:'No available new-item price was returned for this product.',status:422};
    const source=Number.isFinite(amazon)&&amazon>0?'Keepa · Amazon offer':'Keepa · marketplace new offer';
    return {price:amount/100,currency:'USD',checkedAt:now,source,note:'Keepa prices may be delayed and exclude shipping or taxes.'};
  }
  if(product.store==='Best Buy'){
    if(!env.BEST_BUY_API_KEY)return {error:'Best Buy refresh needs a Best Buy developer API key set by the Santa HQ owner.',status:503};
    const u=new URL(`https://api.bestbuy.com/v1/products(sku=${product.id})`);
    u.searchParams.set('format','json');u.searchParams.set('show','sku,name,salePrice,onlineAvailability');u.searchParams.set('apiKey',env.BEST_BUY_API_KEY);
    const res=await requestFetch(u.toString(),{headers:{Accept:'application/json'},signal:AbortSignal.timeout(10000)});
    if(!res.ok)return {error:'Best Buy price source is temporarily unavailable.',status:502};
    const data=await res.json(),item=data.products?.find(p=>String(p.sku)===product.id);
    const price=Number(item?.salePrice);
    if(!item||!Number.isFinite(price)||price<=0)return {error:'No current Best Buy price was returned for this product.',status:422};
    return {price,currency:'USD',checkedAt:now,source:'Best Buy Products API',note:'Price may vary by location, membership, or promotion.'};
  }
  return {error:'This store is not supported for price refresh.',status:422};
}
export { detectPriceProduct,resolveAmazonProduct,fetchAmazonListing,fetchPriceQuote };

// December Mega photo capacity: run only for a photo-enabled Mega or an extended photo upload.
// D1 batch is transactional. No changes to other tables or R2 objects.
async function ensureDecemberPhotoCapacity(db){
  const normalize=s=>String(s||'').toLowerCase().replace(/if\s+not\s+exists/g,'').replace(/[\s"`\[\];]/g,'');
  const original=await db.prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name='hunt_photos'").first();
  const current=normalize(original?.sql);
  const oldSchema=normalize("CREATE TABLE hunt_photos (\n id TEXT PRIMARY KEY,\n hunt_id TEXT NOT NULL REFERENCES hunts(id) ON DELETE CASCADE,\n player_id TEXT NOT NULL REFERENCES hunt_players(id) ON DELETE CASCADE,\n clue_index INTEGER NOT NULL CHECK(clue_index BETWEEN 0 AND 29),\n object_key TEXT NOT NULL,\n shared INTEGER NOT NULL DEFAULT 0 CHECK(shared IN (0,1)),\n created_at INTEGER NOT NULL,\n UNIQUE(hunt_id,player_id,clue_index)\n)");
  const newSchema=normalize("CREATE TABLE hunt_photos (\n id TEXT PRIMARY KEY,\n hunt_id TEXT NOT NULL REFERENCES hunts(id) ON DELETE CASCADE,\n player_id TEXT NOT NULL REFERENCES hunt_players(id) ON DELETE CASCADE,\n clue_index INTEGER NOT NULL CHECK(clue_index BETWEEN 0 AND 124),\n object_key TEXT NOT NULL,\n shared INTEGER NOT NULL DEFAULT 0 CHECK(shared IN (0,1)),\n created_at INTEGER NOT NULL,\n UNIQUE(hunt_id,player_id,clue_index)\n)");
  if(current===newSchema)return true;
  if(current!==oldSchema)throw Error('Unexpected hunt_photos schema; automatic upgrade stopped.');
  const schema=await db.prepare("SELECT type,name,tbl_name,sql FROM sqlite_master WHERE sql IS NOT NULL AND name<>'hunt_photos'").all();
  const allowed=new Set(['hunt_photos_feed_idx','hunt_photos_player_idx']);
  for(const row of schema.results||[]){
    if(row.tbl_name==='hunt_photos'&&!allowed.has(row.name))throw Error('Unexpected photo table dependency; automatic upgrade stopped.');
    if(row.tbl_name!=='hunt_photos'&&/\bhunt_photos\b/i.test(row.sql||''))throw Error('Unexpected photo table reference; automatic upgrade stopped.');
    if(row.name==='hunt_photos_december_new')throw Error('A previous photo migration needs review.');
  }
  await db.batch([
  "CREATE TABLE hunt_photos_december_new (\n id TEXT PRIMARY KEY,\n hunt_id TEXT NOT NULL REFERENCES hunts(id) ON DELETE CASCADE,\n player_id TEXT NOT NULL REFERENCES hunt_players(id) ON DELETE CASCADE,\n clue_index INTEGER NOT NULL CHECK(clue_index BETWEEN 0 AND 124),\n object_key TEXT NOT NULL,\n shared INTEGER NOT NULL DEFAULT 0 CHECK(shared IN (0,1)),\n created_at INTEGER NOT NULL,\n UNIQUE(hunt_id,player_id,clue_index)\n)",
  "INSERT INTO hunt_photos_december_new(id,hunt_id,player_id,clue_index,object_key,shared,created_at)\n SELECT id,hunt_id,player_id,clue_index,object_key,shared,created_at FROM hunt_photos",
  "DROP TABLE hunt_photos",
  "ALTER TABLE hunt_photos_december_new RENAME TO hunt_photos",
  "CREATE INDEX hunt_photos_feed_idx ON hunt_photos(hunt_id,shared,created_at DESC)",
  "CREATE INDEX hunt_photos_player_idx ON hunt_photos(hunt_id,player_id)"
].map(statement=>db.prepare(statement)));
  const result=await db.prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name='hunt_photos'").first();
  if(normalize(result?.sql)!==newSchema)throw Error('Photo capacity verification failed.');
  return true;
}

// Repair incomplete installations of the additive Hunt HQ migration.
// Never drop or replace a table; existing hunts, finds and photos stay intact.
async function ensureHuntHQTables(db){
  const expected=['hunt_nights','hunt_night_progress','hunt_direct_progress','hunt_night_photos'];
  const result=await db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name IN ('hunt_nights','hunt_night_progress','hunt_direct_progress','hunt_night_photos')").all();
  const names=new Set((result.results||[]).map(row=>row.name));
  if(expected.every(name=>names.has(name)))return;
  await db.batch([
    "CREATE TABLE IF NOT EXISTS hunt_nights (\n id TEXT PRIMARY KEY,\n hunt_id TEXT NOT NULL REFERENCES hunts(id) ON DELETE CASCADE,\n theme TEXT NOT NULL,\n title TEXT NOT NULL,\n clues_json TEXT NOT NULL,\n created_at INTEGER NOT NULL\n)",
    "CREATE INDEX IF NOT EXISTS hunt_nights_parent_idx ON hunt_nights(hunt_id,created_at)",
    "CREATE TABLE IF NOT EXISTS hunt_night_progress (\n night_id TEXT NOT NULL REFERENCES hunt_nights(id) ON DELETE CASCADE,\n player_id TEXT NOT NULL REFERENCES hunt_players(id) ON DELETE CASCADE,\n found_json TEXT NOT NULL DEFAULT '[]',\n updated_at INTEGER NOT NULL,\n PRIMARY KEY(night_id,player_id)\n)",
    "CREATE TABLE IF NOT EXISTS hunt_direct_progress (\n player_id TEXT PRIMARY KEY REFERENCES hunt_players(id) ON DELETE CASCADE,\n found_json TEXT NOT NULL DEFAULT '[]',\n updated_at INTEGER NOT NULL\n)",
    "CREATE TABLE IF NOT EXISTS hunt_night_photos (\n id TEXT PRIMARY KEY,\n hunt_id TEXT NOT NULL REFERENCES hunts(id) ON DELETE CASCADE,\n night_id TEXT NOT NULL REFERENCES hunt_nights(id) ON DELETE CASCADE,\n player_id TEXT NOT NULL REFERENCES hunt_players(id) ON DELETE CASCADE,\n clue_index INTEGER NOT NULL,\n object_key TEXT NOT NULL,\n shared INTEGER NOT NULL DEFAULT 0 CHECK(shared IN (0,1)),\n created_at INTEGER NOT NULL,\n UNIQUE(night_id,player_id,clue_index)\n)",
    "CREATE INDEX IF NOT EXISTS hunt_night_photo_feed_idx ON hunt_night_photos(hunt_id,shared,created_at DESC)"
  ].map(sql=>db.prepare(sql)));
}

async function limitedMedia(request,limit){
 const stream=request.body?.getReader();
 if(!stream)return new Uint8Array();
 const chunks=[];let length=0;
 try{
  for(;;){
   const {value,done}=await stream.read();
   if(done)break;
   length+=value.byteLength;
   if(length>limit){await stream.cancel();return null;}
   chunks.push(value);
  }
 }finally{stream.releaseLock();}
 const bytes=new Uint8Array(length);let offset=0;
 for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.byteLength;}
 return bytes;
}
async function uploadMailMedia(request,env,me,voice=false){
    if(!env.MEDIA)return error('The site owner must create the private Santa media bucket first.',503);
    const mime=String(request.headers.get('Content-Type')||'').split(';')[0].trim().toLowerCase();
    if(!(voice?VOICE_MIMES:MEDIA_MIMES).has(mime))return error(voice?'Record a new voice message in Santa HQ.':'Choose a JPEG, PNG, WebP, MP4, MOV, or WebM file.',415);
    const limit=voice?2*1024*1024:MAX_PRIVATE_MEDIA;
    const announced=Number(request.headers.get('Content-Length')||0);
    if(announced>limit)return error(voice?'Record a shorter message.':'Choose a photo or video smaller than 15 MB.',413);
    const buffer=await limitedMedia(request,limit);
    if(!buffer?.byteLength)return error(voice?'Record a short voice message and try again.':'Choose a file smaller than 15 MB.',413);
    const mark=new Uint8Array(buffer.slice(0,16));
    const ascii=(start,len)=>String.fromCharCode(...mark.slice(start,start+len));
    const valid=mime==='image/jpeg'?mark[0]===255&&mark[1]===216&&mark[2]===255:
      mime==='image/png'?mark[0]===137&&ascii(1,3)==='PNG':
      mime==='image/webp'?ascii(0,4)==='RIFF'&&ascii(8,4)==='WEBP':
      mime==='audio/ogg'?ascii(0,4)==='OggS':
      mime.endsWith('/webm')?mark[0]===26&&mark[1]===69&&mark[2]===223&&mark[3]===163:
      ascii(4,4)==='ftyp';
    if(!valid)return error('This file does not match its recording or media format.',415);
    const mediaId=id(),key=`${me.household_id}/mail/${mediaId}`;
    await env.MEDIA.put(key,buffer,{httpMetadata:{contentType:mime},customMetadata:{mime,uploadedBy:me.user_id,householdId:me.household_id}});
    return json({ok:true,mediaId,mime,format:voice?'audio':mime.startsWith('image/')?'photo':'video'});
}
const memoryPhotoPath='/api/private/memory-photo';
const memoryPhotoLimit=1024*1024;
const memoryPhotoId=value=>typeof value==='string'&&/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(value);
const memoryKey=value=>typeof value==='string'&&/^[A-Za-z0-9_-]{1,180}$/.test(value);
const memoryPhotoKey=(household,photoId)=>household+'/tradition-memory/'+photoId;
async function validNewMemoryPhotos(env,household,original,merged){
 const current=new Map(memories(original).filter(Boolean).map(row=>[row.key,row]));
 for(const row of memories(merged)){
  if(row?.mailPhotoId&&current.get(row.key)?.mailPhotoId!==row.mailPhotoId)return false;
  if(!row?.photoId||current.get(row.key)?.photoId===row.photoId)continue;
  if(!memoryKey(row.key)||!memoryPhotoId(row.photoId)||!env.MEDIA?.head)return false;
  const photo=await env.MEDIA.head(memoryPhotoKey(household,row.photoId));
  if(photo?.customMetadata?.memoryKey!==row.key||photo.httpMetadata?.contentType!=='image/jpeg')return false;
 }
 return true;
}
async function uploadMemoryPhoto(request,env,me,stableId){
 if(!env.MEDIA)return error('Private memory photo storage is unavailable.',503);
 const key=request.headers.get('X-Memory-Key')||'';
 if(!memoryKey(key))return error('Invalid memory key.',400);
 if(request.headers.get('Content-Type')?.split(';')[0].toLowerCase()!=='image/jpeg')return error('Choose a JPEG photo.',415);
 if(Number(request.headers.get('Content-Length')||0)>memoryPhotoLimit)return error('Choose a photo smaller than 1 MiB.',413);
 const bytes=await limitedMedia(request,memoryPhotoLimit);
 if(!bytes)return error('Choose a photo smaller than 1 MiB.',413);
 const length=bytes.length;
 if(length<4||bytes[0]!==255||bytes[1]!==216||bytes[length-2]!==255||bytes[length-1]!==217)return error('This file does not match the JPEG format.',415);
 if(!await guardLimit(env.DB,'private-memory-photo-upload',me.user_id,80,86400000))return error('Too many memory photo uploads today. Try again tomorrow.',429);
 const photoId=stableId||id();
 await env.MEDIA.put(memoryPhotoKey(me.household_id,photoId),bytes,{httpMetadata:{contentType:'image/jpeg'},customMetadata:{memoryKey:key}});
 return json({ok:true,photoId});
}
async function handleApi(request,env,url){
  if(!env.DB||!env.PASSWORD_PEPPER)return error('Server setup is incomplete. Ask the site administrator to configure DB and PASSWORD_PEPPER.',503);
  const db=env.DB,path=url.pathname,method=request.method;
  if(!['GET','POST'].includes(method))return error('Method not allowed',405);
  if(method==='POST'){
    // Cookie-authenticated writes must originate from THIS website; no cross-origin credential APIs.
    if(request.headers.get('Origin')!==url.origin)return error('Origin check failed.',403);
    if(path!=='/api/private/media'&&path!==memoryPhotoPath&&path!=='/api/private/memory-entry'&&!['/api/kids/media-message','/api/kids/voice-message'].includes(path)&&!/^\/api\/hunts\/[a-f0-9]{32}\/photos\/upload$/.test(path)&&!/^\/api\/hunts\/[a-f0-9]{32}\/moments\/create$/.test(path)&&!(request.headers.get('Content-Type')||'').startsWith('application/json'))return error('JSON required.',415);
  }
  const ip=request.headers.get('CF-Connecting-IP')||'local';
  if(path.startsWith('/api/calendar/'))return calendarApi({request,db,path,verified:false});
  const accessEnabled=familyAccessEnabled(env), kids=!!kidToken(request);
  const device=accessEnabled?await familyDevice(request,db,digest):null;
  const grant=device?await accessState(request,db,device,digest,kids):null;
  const adult=grant?.adult===true, unlocked=grant?.unlocked===true;
  const familyIdentity=()=>accessEnabled?(kids?null:device):session(request,db);
  const describe=async(user,access=grant)=>{
    const draftScope=await digest('scan-draft:'+user.household_id+':'+user.user_id);
    if(!accessEnabled)return {...await who(db,user),draftScope};
    return {authenticated:true,family:{id:user.household_id,name:user.family_name,role:access?.adult?user.role:'family'},access,draftScope};
  };
  const accessHelpers={json,error,digest,hex,bytes,bodyJSON,hashPassword,equal,ip,kids};
  if(accessEnabled&&path==='/api/access/authorize'&&method==='POST'){
    const legacy=await session(request,db);
    if(!legacy)return error('Sign in to authorize this family device.',401);
    const headers=new Headers({'Set-Cookie':expireCookie});
    await issueFamilyDevice(db,legacy,headers,accessHelpers,device);
    return json({ok:true},200,headers);
  }
  if(accessEnabled&&path.startsWith('/api/access/'))return handleFamilyAccess(request,env,path,device,grant,accessHelpers);
  if(path.startsWith('/api/kids/'))return handleKids(request,env,url,{json,error,session,digest,hex,bytes,bodyJSON,profile,id,guardLimit,expireCookie,uploadMailMedia,ip,accessEnabled,device,revokeAccess});
  if(path==='/api/auth/capabilities'&&method==='GET')return json({emailEnabled:emailReady(env),recoveryCodes:true});
  if(path==='/api/auth/verify'&&method==='POST'){
    const b=await bodyJSON(request),token=String(b.token||'');
    if(!/^[0-9a-f]{64}$/.test(token))return error('Verification link invalid or expired.',400);
    const hash=await digest(token),row=await db.prepare("SELECT user_id FROM account_tokens WHERE token_hash=? AND purpose='verify' AND used_at IS NULL AND expires_at>?").bind(hash,Date.now()).first();
    if(!row)return error('Verification link invalid or expired.',400);
    await db.batch([db.prepare('UPDATE users SET email_verified_at=?,verification_required=0 WHERE id=?').bind(Date.now(),row.user_id),db.prepare('DELETE FROM account_tokens WHERE user_id=?').bind(row.user_id)]);
    return json({ok:true});
  }
  if(path==='/api/auth/verify-request'&&method==='POST'){
    const b=await bodyJSON(request),email=String(b.email||'').trim().toLowerCase();
    if(!emailOK(email))return error('Enter a valid email address.');
    if(!await guardLimit(db,'verify-request',ip+':'+email,4,3600000))return error('Too many requests. Try again later.',429);
    if(emailReady(env)){
      const user=await db.prepare('SELECT id,email,email_verified_at FROM users WHERE email=?').bind(email).first();
      if(user&&!user.email_verified_at)try{await sendVerification(db,env,url,user)}catch(e){console.error('Santa HQ verification email:',e)}
    }
    return json({ok:true,message:'If an unverified account exists and email delivery is active, a verification link is on its way.'});
  }
  if(path==='/api/auth/forgot'&&method==='POST'){
    const b=await bodyJSON(request),email=String(b.email||'').trim().toLowerCase();
    if(!emailOK(email))return error('Enter a valid email address.');
    if(!await guardLimit(db,'forgot',ip+':'+email,4,3600000))return error('Too many requests. Try again later.',429);
    if(emailReady(env)){
      const user=await db.prepare('SELECT id,email FROM users WHERE email=?').bind(email).first();
      if(user)try{
        const token=await startToken(db,user.id,'reset',RESET_LIFE);
        await sendAccountEmail(env,user.email,'Reset your Santa HQ password','Someone requested a password reset for your Santa HQ account. This link expires in 45 minutes.',url.origin+'/?reset='+token);
      }catch(e){console.error('Santa HQ reset email:',e)}
    }
    return json({ok:true,message:'If this account exists and email delivery is active, you will receive a password reset link.'});
  }
  if(path==='/api/auth/reset'&&method==='POST'){
    if(!await guardLimit(db,'reset',ip,12,3600000))return error('Too many requests. Try again later.',429);
    const b=await bodyJSON(request),token=String(b.token||''),password=String(b.password||'');
    if(!/^[0-9a-f]{64}$/.test(token)||!validPass(password))return error('Use a valid reset link and a password of at least 12 characters.');
    const row=await db.prepare("SELECT user_id FROM account_tokens WHERE token_hash=? AND purpose='reset' AND used_at IS NULL AND expires_at>?").bind(await digest(token),Date.now()).first();
    if(!row)return error('This reset link is invalid or expired.',400);
    await changePassword(db,row.user_id,password,env.PASSWORD_PEPPER,familyAccessEnabled(env));
    return json({ok:true,message:'Your password has been changed. Sign in with your new password.'});
  }
  if(path==='/api/auth/recovery/reset'&&method==='POST'){
    const b=await bodyJSON(request),email=String(b.email||'').trim().toLowerCase(),code=String(b.code||''),password=String(b.password||'');
    if(!emailOK(email)||!validPass(password)||!/^([0-9a-f]{4}-?){8}$/i.test(code))return error('Enter your account email, complete recovery code, and a new password of at least 12 characters.');
    if(!await guardLimit(db,'recovery-reset',ip+':'+email,8,3600000))return error('Too many attempts. Try again later.',429);
    const user=await db.prepare('SELECT id,recovery_hash FROM users WHERE email=?').bind(email).first();
    const attempt=await recoveryDigest(email,code,env.PASSWORD_PEPPER);
    if(!user?.recovery_hash||!equal(attempt,user.recovery_hash))return error('Recovery code is invalid or already used.',400);
    await changePassword(db,user.id,password,env.PASSWORD_PEPPER,familyAccessEnabled(env));
    return json({ok:true,message:'Password updated. Your recovery code has been used. Sign in and create a new one.'});
  }

  // A claim receipt is valid only for its original list, item and claim.
  async function receipt(share,giftId,created,name){
    const key=await crypto.subtle.importKey('raw',utf(env.PASSWORD_PEPPER),{name:'HMAC',hash:'SHA-256'},false,['sign']);
    return hex(new Uint8Array(await crypto.subtle.sign('HMAC',key,utf(JSON.stringify(['gift-claim-v1',share,giftId,created,name])))));
  }
  if(path==='/api/public/unclaim'&&method==='POST'){
    if(!await guardLimit(db,'unclaim',ip,30,3600000))return error('Try again later.',429);
    const {share,giftId,token}=await bodyJSON(request);
    if(![share,giftId,token].every(x=>typeof x==='string')||token.length!==64)return error('Claim receipt required.',403);
    const row=await db.prepare('SELECT c.* FROM public_claims c JOIN public_lists l ON l.household_id=c.household_id WHERE l.share_id=? AND c.gift_id=?').bind(share,giftId).first();
    if(!row||!equal(token,await receipt(share,giftId,row.created_at,row.name)))return error('This claim has changed. Refresh the list.',409);
    const result=await db.prepare('DELETE FROM public_claims WHERE household_id=? AND gift_id=? AND created_at=? AND name=?').bind(row.household_id,giftId,row.created_at,row.name).run();
    return result.meta.changes?json({ok:true}):error('Claim changed.',409);
  }
  if(path==='/api/public/list'&&method==='GET'){
    const share=url.searchParams.get('share')||'';
    if(!/^[0-9a-f-]{36}$/i.test(share))return error('Invalid link.',404);
    const r=await db.prepare('SELECT data,household_id FROM public_lists WHERE share_id=?').bind(share).first();
    if(!r)return error('This family list is not available.',404);
    const claims=await db.prepare('SELECT gift_id,created_at FROM public_claims WHERE household_id=?').bind(r.household_id).all();
    const list=JSON.parse(r.data);for(const key of ['ideas','bag'])if(Array.isArray(list[key]))list[key]=list[key].map(({category,...gift})=>gift);
    const visible=new Set((list.ideas||[]).map(g=>g.id));
    const rows=(claims.results||[]).filter(c=>visible.has(c.gift_id));
    return json({list,claims:rows.map(({gift_id})=>({gift_id})),versions:Object.fromEntries(await Promise.all(rows.map(async c=>[c.gift_id,await digest(JSON.stringify([share,c.gift_id,c.created_at]))])))});
  }
  if(path==='/api/public/claim'&&method==='POST'){
    if(!await guardLimit(db,'claim',ip,20,3600000))return error('Too many requests. Try again later.',429);
    const b=await bodyJSON(request),share=String(b.share||''),giftId=String(b.giftId||''),name=String(b.name||'').trim().slice(0,60);
    if(!name||!giftId||!share)return error('Choose a gift and enter your name.');
    const r=await db.prepare('SELECT data,household_id FROM public_lists WHERE share_id=?').bind(share).first();
    if(!r)return error('List not found.',404);
    const list=JSON.parse(r.data);
    if(!(list.ideas||[]).some(x=>x.id===giftId))return error('This gift is not available for claiming.',404);
    const created=Date.now();
    const result=await db.prepare("INSERT OR IGNORE INTO public_claims(household_id,gift_id,name,created_at) SELECT household_id,?,?,? FROM public_lists WHERE share_id=? AND data=?").bind(giftId,name,created,share,r.data).run();
    if(!result.meta?.changes)return error('This gift was claimed or the list changed.',409);
    return json({ok:true,token:await receipt(share,giftId,created,name),version:await digest(JSON.stringify([share,giftId,created]))});
  }
  // The installed D1 schema restricts mode to easy/family. A versioned seed marks
  // 30-clue mega hunts without changing that CHECK constraint or migrating old data.

// December Mega v3: stable 125-clue catalogue, any 100 earns completion.
const DEC_BASE = ["Christmas tree","Glowing star","Candy cane","Santa Claus","Snowman","Reindeer","Holiday wreath","Big light-up gift","Christmas elf","Icicle lights","Colorful roof","Gingerbread person","Penguin","Glowing snowflake","Santa sleigh","Pink or purple lights","Giant inflatable","Giant ornament","Nativity scene","Light-up mailbox","","","","","","Music-synced lights","Holiday projector","Chasing light pattern","Light tunnel or arch","Lights spelling a word"];
const DEC_CATS = ["Christmas decorations","Christmas decorations","Christmas decorations","Characters","Characters","Animals & creatures","Christmas decorations","Christmas decorations","Characters","Colors & styles","Holiday scenes","Characters","Animals & creatures","Christmas decorations","Holiday scenes","Colors & styles","Holiday scenes","Christmas decorations","Holiday scenes","Holiday scenes","Characters","Characters","Characters","Characters","Characters","Words, music & effects","Words, music & effects","Words, music & effects","Words, music & effects","Words, music & effects"];
const DEC_EXTRA = [["Minnie Mouse","Characters",1],["Donald Duck","Characters",1],["Goofy","Characters",1],["Pluto","Characters",1],["Stitch","Characters",1],["Bluey","Characters",1],["Bingo (Bluey)","Characters",1],["Hello Kitty","Characters",1],["Charlie Brown","Characters",2],["Woodstock","Characters",2],["Sally Brown","Characters",2],["Max (The Grinch)","Characters",2],["Cindy Lou Who","Characters",2],["Elsa","Characters",2],["Anna","Characters",2],["Jack Skellington","Characters",2],["Grogu (Baby Yoda)","Characters",2],["Minion","Characters",2],["The Nutcracker","Characters",2],["Mrs. Claus","Characters",2],["Buddy the Elf","Characters",2],["The Abominable Snow Monster","Characters",2],["Tigger","Characters",3],["Eeyore","Characters",3],["Scooby-Doo","Characters",3],["Rudolph","Animals & creatures",0],["Polar bear","Animals & creatures",0],["Fox","Animals & creatures",0],["Owl","Animals & creatures",0],["Cardinal","Animals & creatures",0],["Squirrel","Animals & creatures",0],["Rabbit","Animals & creatures",1],["Dog in a Santa hat","Animals & creatures",1],["Cat in a Santa hat","Animals & creatures",1],["Dinosaur","Animals & creatures",1],["Unicorn","Animals & creatures",1],["Dragon","Animals & creatures",2],["Giraffe","Animals & creatures",2],["Elephant","Animals & creatures",2],["Flamingo","Animals & creatures",3],["Christmas stocking","Christmas decorations",0],["Giant bow","Christmas decorations",0],["Light-up bell","Christmas decorations",0],["Holly leaves","Christmas decorations",0],["Mistletoe","Christmas decorations",0],["Christmas candle","Christmas decorations",0],["Light-up lantern","Christmas decorations",0],["Christmas drum","Christmas decorations",1],["Toy soldier","Christmas decorations",1],["Candy cane pathway","Christmas decorations",1],["Gingerbread house","Christmas decorations",1],["Peppermint swirl","Christmas decorations",1],["Light-up lollipop","Christmas decorations",1],["Christmas angel","Christmas decorations",1],["Christmas crown","Christmas decorations",1],["Light-up candy cottage","Christmas decorations",2],["Giant Christmas Light Bulbs","Christmas decorations",2],["Lighted garland","Christmas decorations",2],["Light-up gift stack","Christmas decorations",2],["Light-up snow globe","Christmas decorations",3],["Red lights","Colors & styles",0],["Green lights","Colors & styles",0],["Blue lights","Colors & styles",0],["White lights","Colors & styles",0],["Purple lights","Colors & styles",0],["Pink lights","Colors & styles",0],["Yellow lights","Colors & styles",0],["Two colors together","Colors & styles",0],["Rainbow lights","Colors & styles",1],["Twinkling lights","Colors & styles",1],["Tree in a window","Holiday scenes",0],["Lighted front door","Holiday scenes",0],["Glowing bush","Holiday scenes",0],["Wrapped tree trunk","Holiday scenes",0],["Decorated porch","Holiday scenes",0],["Lighted fence","Holiday scenes",0],["Lighted driveway","Holiday scenes",1],["Lights on a balcony","Holiday scenes",1],["Santa on a roof","Holiday scenes",1],["Reindeer pulling a sleigh","Holiday scenes",1],["Christmas train","Holiday scenes",1],["Santa workshop","Holiday scenes",2],["North Pole sign","Holiday scenes",2],["Christmas village","Holiday scenes",2],["Lighted bridge","Holiday scenes",3],["JOY in lights","Words, music & effects",0],["NOEL in lights","Words, music & effects",0],["Merry Christmas in lights","Words, music & effects",0],["Happy Holidays in lights","Words, music & effects",0],["Peace Sign","Words, music & effects",1],["Color-changing lights","Words, music & effects",1],["Dancing light tree","Words, music & effects",1],["Laser light dots","Words, music & effects",1],["Animated Santa waving","Words, music & effects",2],["Singing Christmas display","Words, music & effects",2]];
const DEC_TIERS = ["common","common","common","common","common","common","common","common","common","common","common","common","common","common","common","common","common","common","uncommon","uncommon","uncommon","uncommon","uncommon","uncommon","uncommon","rare","uncommon","uncommon","uncommon","uncommon","common","uncommon","uncommon","uncommon","uncommon","uncommon","uncommon","uncommon","uncommon","uncommon","rare","rare","rare","rare","rare","rare","rare","rare","rare","rare","rare","rare","legendary","legendary","legendary","common","common","common","common","common","common","uncommon","uncommon","uncommon","uncommon","uncommon","rare","rare","rare","legendary","common","common","common","common","common","common","common","uncommon","uncommon","uncommon","uncommon","uncommon","uncommon","uncommon","uncommon","rare","rare","rare","rare","legendary","common","common","common","common","common","common","common","common","uncommon","uncommon","common","common","common","common","common","common","uncommon","uncommon","uncommon","uncommon","uncommon","rare","rare","rare","legendary","common","common","common","common","uncommon","uncommon","uncommon","uncommon","rare","rare"];
const DEC_RESERVE = ["Piglet","Rapunzel","SpongeBob SquarePants","Kermit the Frog","Pikachu","Mario","Yoshi","Peppa Pig","Elmo","Chase (PAW Patrol)"];
const decSlug = s=>String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const isDecemberMega = seed=>/^mega-v[34]-/.test(String(seed||''));
const isUniqueMega = seed=>String(seed||'').startsWith('mega-v4-');
const DEC_REPLACEMENTS = {"Pink or purple lights": "Orange lights", "Lights spelling a word": "PEACE in lights", "Toy soldier": "Light-up rocking horse", "Light-up candy cottage": "Lighted bicycle"};
const DEC_UNIQUE_HINTS = {"Orange lights": "Find a display glowing orange.", "PEACE in lights": "Find the word PEACE spelled with lights.", "Light-up rocking horse": "Spot an illuminated rocking horse decoration.", "Lighted bicycle": "Find a bicycle decorated with holiday lights.", "Two colors together": "Find a display using exactly two colors, not three or more.", "Rainbow lights": "Find a display with at least three different colors.", "Giant ornament": "Find one oversized glowing ornament, not an ornament cluster.", "Giant Christmas Light Bulbs": "Look for oversized Christmas light bulbs in a yard or on a house.", "Big light-up gift": "Find a single illuminated wrapped present.", "Light-up gift stack": "Find several illuminated presents stacked together.", "Candy cane": "Find a single candy cane decoration.", "Candy cane pathway": "Find multiple candy canes lining a path.", "Snowman": "Find a generic snowman, not a named character.", "Reindeer": "Find an ordinary reindeer without a red nose.", "Santa sleigh": "Find a sleigh displayed without a team of reindeer.", "Reindeer pulling a sleigh": "Find reindeer attached to a sleigh.", "Holiday projector": "Find projected holiday pictures or shapes, rather than just laser dots.", "Laser light dots": "Find a pattern of tiny projected light dots, not pictures.", "Music-synced lights": "Find lights timed to a song.", "Singing Christmas display": "Find a decoration that appears to sing, with a moving mouth or singing figure.", "Dancing light tree": "Find a tree-shaped display with animated patterns.", "Chasing light pattern": "Find lights that travel in sequence.", "Color-changing lights": "Find bulbs changing their colors over time.", "Twinkling lights": "Find lights that sparkle independently, rather than chasing in sequence.", "Light-up lollipop": "Find a candy decoration on a stick.", "Peppermint swirl": "Find a round peppermint decoration without a stick."};
// These two easier clues occupy the original slots and keep their category and rarity.
const PRACTICAL_CLUES = {
 'Holly leaves': {name:'Candy cane striped lights',hint:'Find red and white lights arranged in candy cane stripes on a post, railing or tree.'},
 'Christmas village': {name:'Lights around a garage door',hint:'Find a garage door outlined with Christmas lights.'}
};
const practicalClue=c=>Object.hasOwn(PRACTICAL_CLUES,c.name)?{...c,...PRACTICAL_CLUES[c.name]}:c;
// The catalogue seed keeps immutable slot IDs and a revision for each host replacement.
function swapPayload(seed){
 try{return JSON.parse(decodeURIComponent(String(seed).split('~')[1]||''))||{}}catch{return {}}
}
function characterSwaps(seed){return swapPayload(seed).clueSwaps||{}}
function catalogRevision(seed){return Math.max(0,...Object.values(characterSwaps(seed)).map(s=>Number(s.revision)||0))}
function staleClues(seed,indices,revision,clues){
 const swaps=characterSwaps(seed),seen=Number(revision)||0;
 return [...new Set(indices)].filter(i=>(swaps[clues?clues[i]?.megaIndex:i]?.revision||0)>seen);
}
const POLAR_TRAIN_START=Date.parse('2026-12-24T02:50:00Z');
const isPolarTrain=name=>['the-polar-express-train','polar-express-train'].includes(decSlug(name));
const POLAR_REPLACEMENTS=['Christmas gnome','Christmas teddy bear','Christmas moose','Christmas mouse','Christmas llama','Christmas yeti','Christmas fairy'];
function decemberCards(characters=[],seed='',historical=false,keepPolarTrain=false){
 const unique=isUniqueMega(seed);
 const defaults=['Mickey Mouse','Winnie-the-Pooh','The Grinch','Snoopy','Olaf'];
 const names=DEC_BASE.map((name,i)=>i>=20&&i<=24?(characters[i-20]||defaults[i-20]):(unique?(DEC_REPLACEMENTS[name]||name):name));
 const used=new Set(names.map(decSlug));
 const cards=names.map((name,i)=>({name,category:DEC_CATS[i],tier:DEC_TIERS[i]}));
 for(const [original,category] of DEC_EXTRA){
  let name=unique?(DEC_REPLACEMENTS[original]||original):original;if(used.has(decSlug(name)))name=DEC_RESERVE.find(n=>!used.has(decSlug(n))&&!DEC_EXTRA.some(x=>decSlug(x[0])===decSlug(n)));
  if(!name)throw Error('December clue reserve exhausted');
  used.add(decSlug(name));cards.push({name,category:unique&&name!==original&&!DEC_REPLACEMENTS[original]?'Characters':category,tier:DEC_TIERS[cards.length]});
 }
 if(cards[119]?.name==='Peace Sign')cards[119].hint='Look for a circle of lights with a line down the middle and two branches pointing down.';
 if(unique)for(const card of cards)if(DEC_UNIQUE_HINTS[card.name])card.hint=DEC_UNIQUE_HINTS[card.name];
 // Apply only after the original deck and reserves are assigned; no other slot moves.
 const swaps=characterSwaps(seed);
 const visible=cards.map((card,i)=>{
  const revised=swaps[i];
  if(revised&&typeof revised.name==='string'&&card.category==='Characters')return {...card,name:revised.name,hint:'Find '+revised.name+' as an illuminated holiday decoration.'};
  return !historical&&(i===73||i===113)?practicalClue(card):card;
 });
 // One built-in replacement, after all reserve assignments. Found IDs and the
 // category/rarity stay exactly the same; no catalogue DB write is required.
 if(!keepPolarTrain){
  const names=new Set(visible.map(c=>decSlug(c.name)));
  for(const [index,card] of visible.entries()){
   if(card.category!=='Characters'||!isPolarTrain(card.name))continue;
   const name=POLAR_REPLACEMENTS.find(n=>!names.has(decSlug(n)));
   if(!name)continue;
   names.add(decSlug(name));
   visible[index]={...card,name,hint:'Find '+name+' as an illuminated holiday decoration.'};
  }
 }
 return visible;
}

  const publicHuntMode = room => String(room.seed||'').startsWith('mega-v')?'mega':room.mode;
  const collectionFor=async huntId=>await db.prepare('SELECT title,kind,theme,play_mode,clues_json,archived_at FROM hunt_collections WHERE hunt_id=?').bind(huntId).first();
  const publicMode=(room,collection)=>collection?.kind==='standalone'?'standalone':publicHuntMode(room);
  // Reuse the existing expiry column; a sentinel means the host will end it manually.
  const NO_MEGA_DEADLINE=253402300799999;
  const megaEnded=(room,now=Date.now())=>publicHuntMode(room)==='mega'&&room.expires_at<=now;
  const megaStartAt=room=>{if(publicHuntMode(room)!=='mega')return null;try{const value=JSON.parse(decodeURIComponent(String(room.seed).split('~')[1]||'')).startAt;return Number.isSafeInteger(value)&&value>0?value:null}catch{return null}};
  const megaPending=(room,now=Date.now())=>!megaEnded(room,now)&&megaStartAt(room)>now;
  const pendingError=()=>error('The Mega Hunt has not started yet. Come back when the countdown ends.',409);
  const megaEndAt=room=>publicHuntMode(room)==='mega'&&room.expires_at<NO_MEGA_DEADLINE?room.expires_at:null;
  const validMegaDeadline=(value,now)=>value===null||value===''?NO_MEGA_DEADLINE:Number.isSafeInteger(value)&&value>now&&value<NO_MEGA_DEADLINE?value:null;
  const allowChanges=(room,collection,now)=>room.expires_at>now&&!collection?.archived_at;
  const huntOptions = room => {
    const seed=String(room.seed||''),photoMode=seed.startsWith('photo-v1-');
    if(!seed.startsWith('mega-v2-')&&!isDecemberMega(seed))return {photoMode,characters:[]};
    try{
      const payload=JSON.parse(decodeURIComponent(seed.split('~')[1]||''));
      const characters=Array.isArray(payload.characters)?payload.characters:[];
      return {photoMode:payload.photoMode===true,characters:characters.length===5?characters:[],goal:isDecemberMega(seed)?100:30,clueCount:isDecemberMega(seed)?125:30};
    }catch{return {photoMode:false,characters:[]}}
  };
  const huntPublic=(room,collection)=>({id:room.id,mode:publicMode(room,collection),seed:room.seed,expiresAt:room.expires_at,title:collection?.title|| (publicHuntMode(room)==='mega'?'Mega Lights Hunt':'Christmas Lights Hunt'),theme:collection?.theme||'',playMode:collection?.play_mode||'competition',archived:!!collection?.archived_at||megaEnded(room),ended:megaEnded(room),startAt:megaStartAt(room),pending:megaPending(room)&&!collection?.archived_at,serverNow:Date.now(),endAt:megaEndAt(room),clues:collection?.kind==='standalone'?JSON.parse(collection.clues_json||'[]'):[],...huntOptions(room),clueCount:collection?.kind==='standalone'?JSON.parse(collection.clues_json||'[]').length:(publicHuntMode(room)==='mega'?(isDecemberMega(room.seed)?125:30):room.mode==='family'?16:9)});
  function publicPolarTrain(room,collection,visibleHunt){
    if(!isDecemberMega(room.seed))return;
    if(room.expires_at<=POLAR_TRAIN_START||collection?.archived_at>0&&collection.archived_at<POLAR_TRAIN_START)return;
    const characters=huntOptions(room).characters;
    // Only legacy decks that actually selected Polar Express need this overlay.
    if(!characters.some(isPolarTrain))return;
    const cards=decemberCards(characters,room.seed,false),originalSwaps=characterSwaps(room.seed);
    const data=swapPayload(room.seed),swaps={...originalSwaps};
    const replacements=[];
    for(let i=0;i<characters.length;i++){
      const original=characters[i],index=i+20,card=cards[index];
      if(!isPolarTrain(original)||!card||isPolarTrain(card.name))continue;
      replacements.push({index,original,name:card.name,activeFrom:POLAR_TRAIN_START});
      if(!originalSwaps[index]||isPolarTrain(originalSwaps[index]?.name)){
        // A virtual revision-zero change works with both the current client
        // and already-open v202 clients. Changing the display characters also
        // supports older cached clients. Neither modifies the saved seed.
        swaps[index]={name:card.name,revision:0};
        visibleHunt.characters[i]=card.name;
      }
    }
    if(replacements.length){
      visibleHunt.seed=String(room.seed).split('~')[0]+'~'+encodeURIComponent(JSON.stringify({...data,clueSwaps:swaps}));
      visibleHunt.trainReplacements=replacements;
    }
  }
  function finaleAwards(room,rows){
    const modern=isDecemberMega(room.seed),cards=modern?decemberCards(huntOptions(room).characters,room.seed):[];
    const scores=rows.map(p=>{const found=safeFound(p.found_json,modern?125:30);return {nickname:p.nickname,avatar:p.avatar,total:found.length,rare:found.filter(i=>['rare','legendary'].includes(cards[i]?.tier)).length,variety:new Set(found.map(i=>cards[i]).filter(Boolean).map(decGroupFor)).size}});
    const specs=[['champion','Twinkle Trail Champion','Most unique finds','finds','total'],...(modern?[['treasure','North Pole Treasure Hunter','Most rare & legendary finds','rare & legendary finds','rare'],['explorer','Christmas Magic Explorer','Most clue categories explored','categories','variety']]:[])];
    return specs.flatMap(([id,title,description,unit,key])=>{const score=Math.max(0,...scores.map(p=>p[key]));return score?[{id,title,description,unit,score,winners:scores.filter(p=>p[key]===score).map(p=>p.nickname),winnerAvatars:scores.filter(p=>p[key]===score).map(p=>p.avatar||'')}]:[]});
  }
  // Hunt HQ: a Mega room owns all its themed mini hunts. One guest token and
  // one set of private player photos cover the entire linked competition.
  const MEGA_LABELS=['Christmas tree','Glowing star','Candy cane','Santa Claus','Snowman','Reindeer','Holiday wreath','Big light-up gift','Christmas elf','Icicle lights','Colorful roof','Gingerbread person','Penguin','Glowing snowflake','Santa sleigh','Pink or purple lights','Giant inflatable','Giant ornament','Nativity scene','Light-up mailbox','','','','','','Music-synced lights','Holiday projector','Chasing light pattern','Light tunnel or arch','Lights spelling a word'];
const DEC_GROUPS=[["workshop","Santa’s Workshop","Christmas friends, presents and toys"],["disney","Disney Night","Disney, Pixar and Star Wars favorites"],["stories","Storybook & TV Favorites","Peanuts, Bluey, the Grinch and more"],["animals","Christmas Critters","Animals, pets and magical creatures"],["festive-decor","Christmas Classics & Candy","Ornaments, holiday symbols and sweet treats"],["neighborhood","Neighborhood Glow","Houses, trees, yards and big holiday displays"],["colors","Color Quest","Colors, twinkles and light styles"],["light-show","Light Show & Messages","Glowing words, music, motion and effects"]];
const decNamedGroups={
 classic:['Santa Claus','Snowman','Christmas elf','Gingerbread person','Mrs. Claus','The Nutcracker','Buddy the Elf','The Abominable Snow Monster','Bumble','Frosty the Snowman','Gingerbread Man','Rudolph','Reindeer'],
 disney:['Mickey Mouse','Minnie Mouse','Donald Duck','Goofy','Pluto','Winnie-the-Pooh','Winnie-the-Pooh and Piglet','Piglet','Tigger','Eeyore','Olaf','Elsa','Anna','Stitch','Jack Skellington','Zero (Nightmare Before Christmas)','Grogu (Baby Yoda)','The Mandalorian','Rapunzel','Simba'],
 candy:['Candy cane','Candy cane pathway','Gingerbread house','Peppermint swirl','Light-up lollipop','Light-up candy cottage'],
 home:['Colorful roof','Tree in a window','Lighted front door','Glowing bush','Wrapped tree trunk','Decorated porch','Lighted fence','Lighted driveway','Lights on a balcony','Light-up mailbox','Christmas tree'],
 words:['PEACE in lights','Lights spelling a word','JOY in lights','NOEL in lights','Merry Christmas in lights','Happy Holidays in lights']
};
const decNamedGroupMap=new Map(Object.entries(decNamedGroups).flatMap(([group,names])=>names.map(name=>[decSlug(name),group])));
function legacyDecGroupFor(c){return decNamedGroupMap.get(decSlug(c.name))||({'Characters':'stories','Animals & creatures':'animals','Christmas decorations':'decor','Colors & styles':'colors','Holiday scenes':'scenes','Words, music & effects':'effects'}[c.category])||'decor'}

// The same eight pools power both Mega sections and new mini hunts. Old theme IDs stay playable.
const workshopExtras=new Set(['Big light-up gift','Light-up gift stack','Christmas drum','Light-up rocking horse','Toy soldier','Lighted bicycle'].map(decSlug));
function decGroupFor(c){
 const old=legacyDecGroupFor(c);
 if(old==='classic'||(old==='decor'&&workshopExtras.has(decSlug(c.name))))return 'workshop';
 if(old==='decor'||old==='candy')return 'festive-decor';
 if(old==='home'||old==='scenes')return 'neighborhood';
 if(old==='words'||old==='effects')return 'light-show';
 return old;
}
const ACTIVE_THEME_DEFS=[["workshop","Santa’s Workshop","workshop"],["disney","Disney Night","disney"],["stories","Storybook & TV Favorites","stories"],["animals","Christmas Critters","animals"],["festive-decor","Christmas Classics & Candy","festive-decor"],["neighborhood","Neighborhood Glow","neighborhood"],["colors","Color Quest","colors"],["light-show","Light Show & Messages","light-show"],["random","Surprise Me","*"]];
const LEGACY_THEME_DEFS=[["christmas-friends","Christmas Friends","classic"],["classic","Christmas Classics","decor"],["candy","Candyland","candy"],["home","Neighborhood Glow","home"],["scenes","North Pole Adventure","scenes"],["words","Merry Messages","words"],["effects","Light Show Night","effects"]];
const THEME_DEFS=[...ACTIVE_THEME_DEFS,...LEGACY_THEME_DEFS];
function chooseThemeCards(cards,theme,seed,found=[],prior=[]){
 const def=THEME_DEFS.find(x=>x[0]===theme);if(!def)return [];
 const pool=cards.map((c,index)=>({...c,megaIndex:index})).filter(c=>def[2]==="*"||(LEGACY_THEME_DEFS.includes(def)?legacyDecGroupFor(c):decGroupFor(c))===def[2]);
 let h=2166136261;for(const c of String(seed))h=Math.imul(h^c.charCodeAt(0),16777619);
 const rand=()=>{h+=0x6d2b79f5;let t=h;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296};
 for(let i=pool.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
 const f=new Set(found),p=new Set(prior);pool.sort((a,b)=>Number(f.has(a.megaIndex))-Number(f.has(b.megaIndex))||Number(p.has(a.megaIndex))-Number(p.has(b.megaIndex)));
 return pool.slice(0,8);
}
  const NIGHT_THEMES=Object.fromEntries(THEME_DEFS.map(([key,title])=>[key,{title}]));
  function themedClues(theme,seed='',characters=[],roomSeed='',found=[],prior=[]){
    const pool=roomSeed&&!isDecemberMega(roomSeed)?MEGA_LABELS.map((name,i)=>({name:i>=20&&i<=24?(characters[i-20]||['Mickey Mouse','Winnie-the-Pooh','The Grinch','Snoopy','Olaf'][i-20]):name,category:DEC_CATS[i]})):decemberCards(characters,roomSeed||'mega-v4-default');
    return chooseThemeCards(pool,theme,seed,found,prior).map(c=>({name:c.name,hint:c.hint||'Spot this illuminated decoration',megaIndex:c.megaIndex}));
  }
  // One rollout boundary across all rooms. Never rewrite submitted media or progress.
  async function peaceCutover(){
    const read=()=>db.prepare("SELECT active_from FROM mega_catalog_versions WHERE version='peace-sign'").first();
    const existing=await read().catch(e=>{if(/no such table: mega_catalog_versions/.test(e.message))return {active_from:undefined};throw e});
    if(existing)return existing.active_from;
    await db.prepare("INSERT OR IGNORE INTO mega_catalog_versions(version,active_from) VALUES('peace-sign',?)").bind(Date.now()).run();
    return (await read()).active_from;
  }
  async function practicalFindCutover(){
    const read=()=>db.prepare("SELECT active_from FROM mega_catalog_versions WHERE version='practical-finds'").first();
    try{
      const existing=await read();if(existing)return existing.active_from;
      await db.prepare("INSERT OR IGNORE INTO mega_catalog_versions(version,active_from) VALUES('practical-finds',?)").bind(Date.now()).run();
      return (await read()).active_from;
    }catch(e){
      if(!/no such table: mega_catalog_versions/.test(e.message))throw e;
      // Older databases without the version table still get stable historical labels.
      return Date.parse('2026-12-22T03:03:00Z');
    }
  }
  const peaceClue=c=>c.name==='Lights in a spiral'?{...c,name:'Peace Sign',hint:'Look for a circle of lights with a line down the middle and two branches pointing down.'}:c;
  async function catalogStart(){
    try{return (await db.prepare("SELECT active_from FROM mega_catalog_versions WHERE version='giant-bulbs'").first())?.active_from}
    catch(e){if(!/no such table: mega_catalog_versions/.test(e.message))throw e}
  }
  const listNights=async (huntId,historical=false)=>{
    const rows=await db.prepare('SELECT id,hunt_id,theme,title,clues_json,created_at FROM hunt_nights WHERE hunt_id=? ORDER BY created_at,id').bind(huntId).all();
    return (rows.results||[]).map(n=>({id:n.id,theme:n.theme,title:n.title,clues:JSON.parse(n.clues_json||'[]').map(c=>
      !historical&&c.name==='Christmas ball cluster'&&c.megaIndex===86?{...c,name:'Giant Christmas Light Bulbs',hint:DEC_UNIQUE_HINTS['Giant Christmas Light Bulbs']}:c),createdAt:n.created_at}));
  };
  function safeFound(value,max){let items=[];try{items=typeof value==='string'?JSON.parse(value||'[]'):value||[]}catch{}return Array.isArray(items)?[...new Set(items.filter(n=>Number.isInteger(n)&&n>=0&&n<max))]:[]}
  function megaScoreStatements(huntId,playerId,now,maximum,captureId){
    const goal=maximum===125?100:30;
    const guard=captureId?' AND EXISTS (SELECT 1 FROM hunt_captures WHERE id=?)':'';
    const params=captureId?[captureId]:[];
    return [
      db.prepare('INSERT OR IGNORE INTO hunt_direct_progress(player_id,found_json,updated_at) SELECT id,found_json,? FROM hunt_players WHERE id=? AND hunt_id=?'+guard).bind(now,playerId,huntId,...params),
      db.prepare(`UPDATE hunt_players SET found_json=(SELECT json_group_array(v) FROM (SELECT CAST(j.value AS INTEGER) AS v FROM hunt_direct_progress d,json_each(d.found_json) j WHERE d.player_id=hunt_players.id AND j.value>=0 AND j.value<? UNION SELECT CAST(json_extract(c.value,'$.megaIndex') AS INTEGER) FROM hunt_night_progress p JOIN hunt_nights n ON n.id=p.night_id,json_each(p.found_json) j JOIN json_each(n.clues_json) c ON c.key=j.value WHERE p.player_id=hunt_players.id AND n.hunt_id=hunt_players.hunt_id AND json_type(c.value,'$.megaIndex')='integer' AND json_extract(c.value,'$.megaIndex')>=0 AND json_extract(c.value,'$.megaIndex')<? ORDER BY v)),updated_at=? WHERE id=? AND hunt_id=?${guard}`).bind(maximum,maximum,now,playerId,huntId,...params),
      db.prepare('UPDATE hunt_players SET finished_at=CASE WHEN json_array_length(found_json)>=? THEN COALESCE(finished_at,?) ELSE NULL END WHERE id=? AND hunt_id=?'+guard).bind(goal,now,playerId,huntId,...params)
    ];
  }
  async function recomputeMegaPlayer(huntId,playerId,now){
    const version=await db.prepare('SELECT seed FROM hunts WHERE id=?').bind(huntId).first();
    const maximum=isDecemberMega(version?.seed)?125:30;
    await db.batch(megaScoreStatements(huntId,playerId,now,maximum));

    const row=await db.prepare('SELECT found_json FROM hunt_players WHERE id=? AND hunt_id=?').bind(playerId,huntId).first();
    return safeFound(row?.found_json,maximum);
  }

  const nightRoute=path.match(/^\/api\/hunts\/([a-f0-9]{32})\/nights(?:\/([a-f0-9]{32})\/progress)?$/);
  if(nightRoute){
    const huntId=nightRoute[1],nightId=nightRoute[2],now=Date.now();
    const room=await db.prepare('SELECT id,household_id,mode,seed,expires_at FROM hunts WHERE id=?').bind(huntId).first();
    if(!room||room.expires_at<=now||publicHuntMode(room)!=='mega')return error('This ongoing competition is unavailable.',404);
    const collection=await collectionFor(huntId);
    if(!allowChanges(room,collection,now))return error('This competition is archived and read-only.',409);
    await ensureHuntHQTables(db);
    if(method==='POST'&&!nightId){
      const current=await familyIdentity();
      if(!current||current.household_id!==room.household_id)return error('Only the family hosting this competition can add a themed night.',403);
      if(!await guardLimit(db,'hunt-night-create',huntId,25,86400000))return error('Too many theme nights created today.',429);
      const b=await bodyJSON(request),theme=String(b.theme||''),spec=NIGHT_THEMES[theme];
      if(!spec)return error('Choose a supported theme.');
      const existing=await db.prepare('SELECT COUNT(*) AS total FROM hunt_nights WHERE hunt_id=?').bind(huntId).first();
      if(existing.total>=45)return error('This competition already has 45 themed nights.',409);
      const options=huntOptions(room),idNew=hex(bytes(16));
      const earlier=await listNights(huntId);
      const prior=earlier.filter(n=>n.theme===theme).flatMap(n=>n.clues.map(c=>c.megaIndex).filter(Number.isInteger));
      const clues=themedClues(theme,idNew,options.characters,room.seed,safeFound(b.found,isDecemberMega(room.seed)?125:30),prior);
      if(!clues.length)return error('No clues in this category for this older Mega Hunt. Choose another theme or create a new December Mega.');
      await db.prepare('INSERT INTO hunt_nights(id,hunt_id,theme,title,clues_json,created_at) VALUES(?,?,?,?,?,?)').bind(idNew,huntId,theme,spec.title,JSON.stringify(clues),now).run();
      return json({ok:true,night:{id:idNew,theme,title:spec.title,clues,createdAt:now}});
    }
    if(method==='POST'&&nightId){
      if(megaPending(room,now))return pendingError();
      if(!await guardLimit(db,'hunt-night-progress',ip+':'+huntId,240,3600000))return error('Too many updates. Try shortly.',429);
      const night=await db.prepare('SELECT clues_json FROM hunt_nights WHERE id=? AND hunt_id=?').bind(nightId,huntId).first();if(!night)return error('Themed night not found.',404);
      const b=await bodyJSON(request),clues=JSON.parse(night.clues_json||'[]');
      const delta=progressDelta(b,clues.length);if(!delta)return error('Refresh your hunt to install the latest progress update.',409);
      const token=String(b.playerToken||''),player=await huntPlayer(huntId,token);if(!player)return error('Join the ongoing competition first.',401);
      const stale=staleClues(room.seed,[...b.add,...b.remove],b.catalogRevision,clues);
      if(stale.length)return json({error:'A character changed. Check the new clue before marking it.',staleIndices:stale},409);
      // Protect existing Mega progress when this player first switches to themed nights.
      await recomputeMegaPlayer(huntId,player.id,now);
      const written=await db.prepare(`INSERT INTO hunt_night_progress(night_id,player_id,found_json,updated_at) SELECT ?,?,?,? WHERE EXISTS (SELECT 1 FROM hunts WHERE id=? AND seed=?) ON CONFLICT(night_id,player_id) DO UPDATE SET found_json=${deltaSQL('hunt_night_progress.found_json')},updated_at=excluded.updated_at`).bind(nightId,player.id,delta[1],now,huntId,room.seed,...delta).run();
      if(!written.meta.changes)return error('The board changed. Retry to sync your finds.',409);
      const saved=await db.prepare('SELECT found_json FROM hunt_night_progress WHERE night_id=? AND player_id=?').bind(nightId,player.id).first(),found=safeFound(saved?.found_json,clues.length);
      const megaFound=await recomputeMegaPlayer(huntId,player.id,now);
      return json({ok:true,score:found.length,megaScore:megaFound.length});
    }
    return error('Not found.',404);
  }

  const teamIcons=new Set(['star','deer','bell','horse','bow','carrot','snowman','penguin','gingerbread-person','peppermint-swirl','snow-globe','santa-sleigh','santa-claus','christmas-elf','candy-cane','christmas-tree','holiday-wreath','big-light-up-gift']);
  const teamCharacters=new Set([
    'bluey','bingo-bluey','snoopy','woodstock','charlie-brown','sally-brown',
    'the-grinch','cindy-lou-who','max-the-grinch','frosty-the-snowman','rudolph','buddy-the-elf',
    'bumble','mrs-claus','the-nutcracker','mickey-mouse','minnie-mouse','donald-duck',
    'goofy','pluto','olaf','elsa','anna','rapunzel',
    'stitch','simba','winnie-the-pooh','piglet','tigger','eeyore',
    'grogu-baby-yoda','the-mandalorian','jack-skellington','zero-nightmare-before-christmas','hello-kitty','peppa-pig',
    'chase-paw-patrol','marshall-paw-patrol','elmo','oscar-the-grouch','kermit-the-frog','scooby-doo',
    'spongebob-squarepants','patrick-star','minion','mario','pikachu','yoshi'
  ].map(id=>'lights:'+id));
  const teamLabel=(value,max)=>typeof value==='string'?value.trim().replace(/\s+/g,' ').slice(0,max):'';
  function teamRoster(row){
    try{
      const saved=JSON.parse(row?.members_json||'[]');
      return Array.isArray(saved)?{members:saved,shareMembers:false}:saved;
    }catch{return {members:[],shareMembers:false}}
  }
  async function ensureTeamProfiles(){
    await db.prepare(`CREATE TABLE IF NOT EXISTS hunt_team_profiles (
      player_id TEXT PRIMARY KEY REFERENCES hunt_players(id) ON DELETE CASCADE,
      team_name TEXT NOT NULL, members_json TEXT NOT NULL, avatar TEXT NOT NULL
    )`).run();
  }
  async function ensureHuntAccess(){
    await db.batch([
      db.prepare(`CREATE TABLE IF NOT EXISTS hunt_access (player_id TEXT PRIMARY KEY REFERENCES hunt_players(id) ON DELETE CASCADE,hunt_id TEXT NOT NULL REFERENCES hunts(id) ON DELETE CASCADE,name_key TEXT NOT NULL,salt TEXT NOT NULL,pin_hash TEXT NOT NULL,user_id TEXT,adventure_json TEXT,completion_json TEXT NOT NULL DEFAULT '{}',UNIQUE(hunt_id,name_key),UNIQUE(hunt_id,user_id))`),
      db.prepare(`CREATE TABLE IF NOT EXISTS hunt_access_tokens (token_hash TEXT PRIMARY KEY,player_id TEXT NOT NULL REFERENCES hunt_players(id) ON DELETE CASCADE,expires_at INTEGER NOT NULL)`),
      db.prepare(`CREATE INDEX IF NOT EXISTS hunt_access_tokens_player_idx ON hunt_access_tokens(player_id)`)
    ]);
  }
  async function issueHuntToken(player){
    const token=hex(bytes(32));
    await db.prepare('INSERT INTO hunt_access_tokens(token_hash,player_id,expires_at) VALUES(?,?,?)').bind(await digest(token),player.id,Date.now()+180*86400000).run();
    return json({playerId:player.id,playerToken:token,nickname:player.nickname});
  }
  function nameKey(n){return String(n).normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase()}
  // Atomic rate-limit increment, scoped to both the player name and source IP.
  async function pinAttempt(kind,key,max){
    const k=await digest(kind+':'+key),now=Date.now();
    const row=await db.prepare(`INSERT INTO auth_limits(key,attempts,window_started) VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET attempts=CASE WHEN window_started<=? THEN 1 ELSE attempts+1 END,window_started=CASE WHEN window_started<=? THEN excluded.window_started ELSE window_started END RETURNING attempts`).bind(k,now,now-3600000,now-3600000).first();
    return row.attempts<=max;
  }
  function pinOK(pin){return typeof pin==='string'&&/^\d{4}$/.test(pin)}
  // An atomic JSON set delta prevents stale snapshots from removing another device's finds.
  function deltaSQL(column){return `(SELECT json_group_array(v) FROM (SELECT DISTINCT CAST(value AS INTEGER) AS v FROM json_each(${column}) WHERE value NOT IN (SELECT value FROM json_each(?)) UNION SELECT CAST(value AS INTEGER) FROM json_each(?) ORDER BY v))`}
  function progressDelta(b,max){
    if(!Array.isArray(b.add)||!Array.isArray(b.remove)||b.add.length>max||b.remove.length>max||[...b.add,...b.remove].some(n=>!Number.isInteger(n)||n<0||n>=max))return null;
    return [JSON.stringify([...new Set(b.remove)]),JSON.stringify([...new Set(b.add)])];
  }
  async function huntPlayer(roomId,auth){
    const token=String(auth||'').replace(/^Bearer\s+/i,'');
    if(!/^[a-f0-9]{64}$/.test(token))return null;
    const hash=await digest(token);
    const original=await db.prepare('SELECT id,nickname FROM hunt_players WHERE hunt_id=? AND token_hash=?').bind(roomId,hash).first();
    if(original)return original;
    await ensureHuntAccess();
    return db.prepare('SELECT p.id,p.nickname FROM hunt_access_tokens t JOIN hunt_players p ON p.id=t.player_id WHERE p.hunt_id=? AND t.token_hash=? AND t.expires_at>?').bind(roomId,hash,Date.now()).first();
  }

  const huntClueCount = (room,collection) => collection?.kind==='standalone'?JSON.parse(collection.clues_json||'[]').length:publicHuntMode(room)==='mega'?(isDecemberMega(room.seed)?125:30):room.mode==='family'?16:9;
  // Private owner index is authoritative across devices; guest links never expose household IDs.
  if(path==='/api/hunts/mine'&&method==='GET'){
    const owner=await familyIdentity();if(!owner)return error('Sign in to see your hunts.',401);
    const results=await db.prepare(`SELECT h.id,h.mode,h.seed,h.created_at,h.expires_at,c.title,c.kind,c.theme,c.play_mode,c.archived_at,c.clues_json
      FROM hunts h LEFT JOIN hunt_collections c ON c.hunt_id=h.id WHERE h.household_id=? ORDER BY h.created_at DESC LIMIT 100`).bind(owner.household_id).all();
    let configured=new Set();
    try{
      const ids=await db.prepare('SELECT f.hunt_id FROM mega_finales f JOIN hunts h ON h.id=f.hunt_id WHERE h.household_id=?').bind(owner.household_id).all();
      configured=new Set(ids.results.map(r=>r.hunt_id));
    }catch(e){if(!/no such table: mega_finales/.test(e.message))throw e}
    return json({hunts:(results.results||[]).map(r=>({id:r.id,configured:configured.has(r.id),mode:r.kind&&r.kind!=='legacy'?r.kind:publicHuntMode(r),title:r.title||(publicHuntMode(r)==='mega'?'Mega Lights Hunt':'Classic Lights Hunt'),theme:r.theme||'',playMode:r.play_mode||'competition',archived:!!r.archived_at,ended:megaEnded(r),startAt:megaStartAt(r),pending:megaPending(r)&&!r.archived_at,endAt:megaEndAt(r),createdAt:r.created_at,expiresAt:r.expires_at,photoMode:huntOptions(r).photoMode,clueCount:huntClueCount(r,r),goal:isDecemberMega(r.seed)?100:publicHuntMode(r)==='mega'?30:undefined}))});
  }
  const readFinale=async huntId=>{
    try{return await db.prepare('SELECT revision,payload FROM mega_finales WHERE hunt_id=?').bind(huntId).first()}
    catch(e){if(/no such table: mega_finales/.test(e.message))return null;throw e}
  };
  // Reactions have no timestamp. Freeze the end state before post-hunt edits.
  async function freezeBeforeEdit(hunt,collection){
    if(!megaEnded(hunt)||!isDecemberMega(hunt.seed)||collection?.archived_at)return;
    const saved=await readFinale(hunt.id);
    const rules=saved&&JSON.parse(saved.payload);
    if(rules?.items.some(a=>a.on&&a.method==='auto'&&!rules.results[a.id])){
      const response=await handleFinale(hunt.id,true);
      if(!response.ok)return response;
    }
  }
  const finaleRoute=path.match(/^\/api\/hunts\/([a-f0-9]{32})\/finale$/);
  if(finaleRoute&&['GET','POST'].includes(method))return handleFinale(finaleRoute[1]);
  async function handleFinale(hid,reading=false){
    const room=await db.prepare('SELECT * FROM hunts WHERE id=?').bind(hid).first();
    const col=await collectionFor(hid);
    if(!room||!isDecemberMega(room.seed)||col?.play_mode==='solo')return error('Competition unavailable.',404);
    const owner=await familyIdentity(),host=owner?.household_id===room.household_id&&owner.role==='owner'&&(!accessEnabled||adult)&&!kids;
    const player=await huntPlayer(hid,request.headers.get('Authorization')),me=player?.id;
    if(!host&&!player)return error('Sign in as the host or resume your team.',403);
    const ended=megaEnded(room),saved=await readFinale(hid),revision=saved?.revision||0;
    if(!saved&&ended)return error('See the original Trophy Shelf in this hunt.',409);
    const s=saved?JSON.parse(saved.payload):{...fresh({items:presets,mode:'classic'}),zone:null};
    const b=!reading&&method==='POST'?await bodyJSON(request):null;
    if(!reading&&method==='POST'){
      if(!b||col?.archived_at||megaPending(room)&&b.action!=='settings')return error('This hunt is locked.',409);
      if(!host&&!['nominate','vote'].includes(b.action))return error('Only the host can update awards.',403);
      if(b.action==='settings'&&b.revision!==revision)return error('Settings changed. Reopen to refresh.',409);
      if(!await guardLimit(db,'finale',hid+':'+(me||'host'),120,3600000))return error('Try again shortly.',429);
    }
    await ensureTeamProfiles();
    const all=async query=>(await db.prepare(query).bind(...query.match(/\?/g).map(()=>hid)).all()).results||[];
    const people=await all(`SELECT p.id,coalesce(nullif(t.team_name,''),p.nickname) AS name,t.avatar,p.found_json
       FROM hunt_players p LEFT JOIN hunt_team_profiles t ON t.player_id=p.id WHERE p.hunt_id=?`);
    // The live scoreboard stays untouched. Exclude explicitly late finds from every award.
    if(ended){
      const late=await all("SELECT player_id,clue,found_at FROM hunt_moment_finds WHERE hunt_id=? AND source=''");
      const excluded=new Map();
      for(const row of late)if(row.found_at>=room.expires_at){
        if(!excluded.has(row.player_id))excluded.set(row.player_id,new Set());
        excluded.get(row.player_id).add(row.clue);
      }
      for(const person of people)person.found_json=JSON.stringify(safeFound(person.found_json,125).filter(i=>!excluded.get(person.id)?.has(i)));
    }
    const cards=decemberCards(huntOptions(room).characters,room.seed);
    const teams=people.map(p=>{
      const found=safeFound(p.found_json,125);
      return {id:p.id,name:p.name,avatar:p.avatar,total:found.length,rare:found.filter(i=>['rare','legendary'].includes(cards[i]?.tier)).length,
       variety:new Set(found.map(i=>decGroupFor(cards[i]))).size,late:0,photos:[]};
    });
    const byId=new Map(teams.map(t=>[t.id,t]));
    const photos=await all(`SELECT m.id,p.player_id,p.caption,p.created_at,'moments/media/' AS prefix FROM hunt_moment_media m JOIN hunt_moments p ON m.moment_id=p.id WHERE p.hunt_id=? ORDER BY p.created_at DESC`);
    if(huntOptions(room).photoMode){
      for(const table of ['hunt_photos','hunt_night_photos','hunt_team_photos','hunt_captures']){
        if(table==='hunt_team_photos'&&!await db.prepare("SELECT 1 FROM sqlite_master WHERE name='hunt_team_photos'").first())continue;
        const filter=table==='hunt_team_photos'?'':' AND shared=1';
        if(table==='hunt_captures'){
          photos.push(...await all("SELECT coalesce((SELECT id FROM hunt_capture_clues WHERE capture_id=c.id ORDER BY rowid LIMIT 1),c.id) AS id,player_id,created_at,'photos/file/' AS prefix FROM hunt_captures c WHERE hunt_id=? AND shared=1 AND removed=0"));
          continue;
        }
        photos.push(...await all("SELECT id,player_id,created_at,'photos/file/' AS prefix FROM "+table+" WHERE hunt_id=?"+filter));
      }
    }
    for(const p of photos.sort((a,b)=>b.created_at-a.created_at)){
      byId.get(p.player_id)?.photos.push({id:p.id,url:'/api/hunts/'+hid+'/'+p.prefix+p.id,caption:p.caption||''});
    }
    for(const [team,id] of Object.entries(s.nominations)){
      if(!byId.get(team)?.photos.some(p=>p.id===id))delete s.nominations[team];
    }
    const count=Object.keys(s.results).length;
    if(ended&&!col?.archived_at&&s.items.some(a=>a.on&&a.method==='auto'&&!s.results[a.id])){
      if(s.mode==='surprise'||s.items.some(a=>a.on&&a.method==='auto'&&!['total','rare','variety'].includes(a.metric))){
        await activityStats(all,teams,people,photos,s.zone||'America/Chicago',huntOptions(room).photoMode,room.expires_at);
      }
      settle(s,teams,'auto');
    }
    if(b){
      try{change(s,b,{host,me,ended,teams})}catch(e){return error(e.message,409)}
    }
    const write=!!b||count!==Object.keys(s.results).length;
    if(write){
      const payload=JSON.stringify(s);
      const check=`EXISTS (SELECT 1 FROM hunts WHERE id=? AND expires_at=? AND NOT EXISTS (SELECT 1 FROM hunt_collections WHERE hunt_id=hunts.id AND archived_at IS NOT NULL))`;
      const statement=saved?db.prepare('UPDATE mega_finales SET payload=?,revision=revision+1 WHERE hunt_id=? AND revision=? AND '+check).bind(payload,hid,revision,hid,room.expires_at)
        :db.prepare('INSERT OR IGNORE INTO mega_finales SELECT ?,1,? WHERE '+check).bind(hid,payload,hid,room.expires_at);
      if(ended!==megaEnded(room)||!(await statement.run()).meta.changes)return error('The hunt changed. Refresh and try again.',409);
    }
    return json({s:visible(s,me),photoMode:huntOptions(room).photoMode,host,me,ended,revision:revision+Number(write),teams:teams.map(({id,name,photos})=>({id,name,photos:me?photos:photos.filter(p=>p.id===s.nominations[id]).map(({id})=>({id}))}))});
  }

  // Read each source separately; never apply SQLite JSON path functions to old
  // clue objects or progress strings. Capture an exact, ordered snapshot of
  // every source used so the eventual seed write can verify the same data
  // atomically, even if another team records a find or photo during a swap.
  async function swapProtection(huntId,room){
    const schema=await db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name IN ('hunt_players','hunt_nights','hunt_night_progress','hunt_direct_progress','hunt_photos','hunt_night_photos','hunt_captures','hunt_capture_clues','hunt_moment_finds')").all();
    if(!Array.isArray(schema.results))throw Error('Find protection schema unavailable');
    const tables=new Set(schema.results.map(r=>r.name));
    if(!['hunt_players','hunt_nights','hunt_night_progress','hunt_direct_progress','hunt_night_photos'].every(t=>tables.has(t)))throw Error('Hunt progress protection schema incomplete');
    if(tables.has('hunt_captures')!==tables.has('hunt_capture_clues'))throw Error('Photo protection schema incomplete');
    const sources=[
      ['players','id,found_json','SELECT id,found_json FROM hunt_players WHERE hunt_id=? ORDER BY id'],
      ['direct','player_id,found_json','SELECT d.player_id,d.found_json FROM hunt_direct_progress d JOIN hunt_players p ON p.id=d.player_id WHERE p.hunt_id=? ORDER BY d.player_id'],
      ['nights','id,clues_json','SELECT id,clues_json FROM hunt_nights WHERE hunt_id=? ORDER BY id'],
      ['nightProgress','night_id,player_id,found_json','SELECT p.night_id,p.player_id,p.found_json FROM hunt_night_progress p JOIN hunt_nights n ON n.id=p.night_id WHERE n.hunt_id=? ORDER BY p.night_id,p.player_id'],
      ['nightPhotos','id,night_id,clue_index','SELECT id,night_id,clue_index FROM hunt_night_photos WHERE hunt_id=? ORDER BY id']
    ];
    if(tables.has('hunt_photos'))sources.push(['photos','id,clue_index','SELECT id,clue_index FROM hunt_photos WHERE hunt_id=? ORDER BY id']);
    if(tables.has('hunt_captures'))sources.push(['captures','id,night_id,clue_index','SELECT a.id,a.night_id,a.clue_index FROM hunt_capture_clues a JOIN hunt_captures c ON c.id=a.capture_id WHERE c.hunt_id=? ORDER BY a.id']);
    if(tables.has('hunt_moment_finds'))sources.push(['moments','player_id,source,clue','SELECT player_id,source,clue FROM hunt_moment_finds WHERE hunt_id=? ORDER BY player_id,source,clue']);
    const array=(value,label)=>{
      let result;try{result=JSON.parse(value)}catch{throw Error('Invalid '+label+' data')}
      if(!Array.isArray(result))throw Error('Invalid '+label+' data');
      return result;
    };
    const snapshots=await Promise.all(sources.map(async ([key,columns,query])=>{
      const sql='SELECT json_group_array(json_array('+columns+')) AS snapshot FROM ('+query+')';
      try{
        const row=await db.prepare(sql).bind(huntId).first();
        if(typeof row?.snapshot!=='string')throw Error('Snapshot unavailable');
        return {key,sql,snapshot:row.snapshot,rows:array(row.snapshot,key)};
      }catch(e){throw Error(key+' protection unavailable: '+e.message)}
    }));
    const rows=Object.fromEntries(snapshots.map(({key,rows})=>[key,rows]));
    const found=new Set(),cards=decemberCards(huntOptions(room).characters,room.seed);
    const protect=value=>{
      const index=typeof value==='string'&&/^\d+$/.test(value)?Number(value):value;
      if(Number.isInteger(index)&&index>=0&&index<125)found.add(index);
    };
    const nights=new Map(rows.nights.map(([id,clues])=>[id,array(clues,'themed clues')]));
    const protectNight=(id,index)=>{
      const clue=nights.get(id)?.[index];
      if(clue==null)return;
      if(Number.isInteger(clue?.megaIndex)||typeof clue?.megaIndex==='string'&&/^\d+$/.test(clue.megaIndex))protect(clue.megaIndex);
      else {
        // Older themed clues may be plain strings or lack an explicit link.
        // A matching character name is conservatively protected as well.
        const name=typeof clue==='string'?clue:clue?.name;
        if(typeof name==='string')cards.forEach((card,i)=>{if(card.category==='Characters'&&decSlug(card.name)===decSlug(name))protect(i)});
      }
    };
    for(const [,json] of [...rows.players,...rows.direct])for(const index of array(json,'finds'))protect(index);
    for(const [id,,json] of rows.nightProgress)for(const index of array(json,'themed finds'))protectNight(id,index);
    for(const [,index] of rows.photos||[])protect(index);
    for(const [,id,index] of rows.nightPhotos)protectNight(id,index);
    for(const [,id,index] of rows.captures||[])id?protectNight(id,index):protect(index);
    for(const [,id,index] of rows.moments||[])id?protectNight(id,index):protect(index);
    return {found,snapshots};
  }
  const SWAP_SUGGESTIONS=['Christmas gnome','Christmas teddy bear','Christmas moose','Christmas mouse','Christmas llama','Christmas puppy','Christmas kitten','Christmas yeti','Christmas fairy','Christmas princess','Christmas superhero','Christmas robot','Christmas monster','Christmas dragon','Christmas unicorn','Christmas penguin','Christmas fox','Christmas owl','Christmas bunny','Christmas squirrel','Christmas dinosaur','Christmas raccoon','Christmas hedgehog','Christmas cow','Christmas sheep','Christmas horse','Christmas flamingo','Christmas koala','Christmas sloth','Christmas monkey','Christmas seal','Christmas walrus','Christmas shark','Christmas octopus','Christmas turtle','Christmas frog','Christmas butterfly','Frosty the Snowman','Zero (Nightmare Before Christmas)','The Mandalorian','Pikachu','Peppa Pig','Elmo','Oscar the Grouch','Kermit the Frog','SpongeBob SquarePants','Patrick Star','Mario','Yoshi','Chase (PAW Patrol)','Marshall (PAW Patrol)','Simba','Rapunzel','Piglet'];
  const swapCardAllowed=card=>card?.category==='Characters';
  function swapWindow(room,collection,now){
    if(!isDecemberMega(room.seed)||collection?.archived_at||megaEnded(room,now))return 'Character swaps are available in active 125-clue Mega Hunts.';
    if(megaPending(room,now))return 'The hunt must have started.';
    if(!megaEndAt(room))return 'Set an end date in Manage hunt to unlock final-days swaps.';
    if(room.expires_at-now>3*86400000)return 'Character swaps unlock during the final 72 hours of the hunt.';
    return '';
  }
  async function swapList(huntId,room,collection,now,protection){
    const reason=swapWindow(room,collection,now);
    if(reason)return {eligible:[],suggestions:[],reason};
    const {found}=protection||await swapProtection(huntId,room);
    const cards=decemberCards(huntOptions(room).characters,room.seed);
    const eligible=cards.flatMap((card,index)=>swapCardAllowed(card)&&!found.has(index)?[{index,name:card.name}]:[]);
    const used=new Set(cards.map(c=>decSlug(c.name)));
    return {eligible,protectedCount:cards.filter(swapCardAllowed).length-eligible.length,suggestions:SWAP_SUGGESTIONS.filter(n=>!used.has(decSlug(n))),revision:catalogRevision(room.seed)};
  }
  async function writeCharacterSwap(huntId,room,index,name,protection,now){
    const data=swapPayload(room.seed);
    data.clueSwaps={...characterSwaps(room.seed),[index]:{name,revision:catalogRevision(room.seed)+1}};
    const seed=String(room.seed).split('~')[0]+'~'+encodeURIComponent(JSON.stringify(data));
    if(!protection||protection.found.has(index))return null;
    const checks=protection.snapshots.map(s=>' AND ('+s.sql+')=?').join('');
    const args=protection.snapshots.flatMap(s=>[huntId,s.snapshot]);
    const result=await db.prepare(`UPDATE hunts SET seed=? WHERE id=? AND seed=? AND expires_at=? AND expires_at>? AND NOT EXISTS (SELECT 1 FROM hunt_collections WHERE hunt_id=? AND archived_at IS NOT NULL)`+checks).bind(seed,huntId,room.seed,room.expires_at,now,huntId,...args).run();
    return result.meta?.changes?seed:null;
  }
  const manageRoute=path.match(/^\/api\/hunts\/([a-f0-9]{32})\/manage$/);
  if(manageRoute&&method==='POST'){
    const owner=await familyIdentity();if(!owner)return error('Sign in to manage your hunts.',401);
    const huntId=manageRoute[1],room=await db.prepare('SELECT household_id,mode,seed,created_at,expires_at FROM hunts WHERE id=?').bind(huntId).first();
    if(!room||room.household_id!==owner.household_id)return error('Hunt not found in your family.',404);
    const body=await bodyJSON(request);
    if(accessEnabled&&!adult)return error('Verify your grown-up account to manage this competition.',403);
    if(body.action==='swap-options'||body.action==='swap-character'){
      if(owner.role!=='owner'||kids)return error('Only the hosting family owner can swap characters.',403);
      const collection=await collectionFor(huntId),now=Date.now();
      let options,protection;
      try{
        if(!swapWindow(room,collection,now))protection=await swapProtection(huntId,room);
        options=await swapList(huntId,room,collection,now,protection);
      }catch(e){
        console.warn('Character swap protection unavailable:',e?.message||String(e));
        return error('Character swaps are temporarily unavailable. Existing finds and the hunt are safe; try again later.',503);
      }
      if(body.action==='swap-options')return json(options);
      if(options.reason)return error(options.reason,409);
      const index=body.index,name=typeof body.name==='string'?body.name.trim().replace(/\s+/g,' '):'';
      if(!Number.isInteger(index)||!options.eligible.some(c=>c.index===index&&c.name===body.expectedName)||body.revision!==options.revision)return error('That character has changed or already been found. Refresh the list.',409);
      if(!name||name.length>40||/[<>\x00-\x1f]/.test(name)||!decSlug(name)||isPolarTrain(name))return error('Choose a different character name (up to 40 characters).',400);
      if(decemberCards(huntOptions(room).characters,room.seed).some(c=>decSlug(c.name)===decSlug(name)))return error('That find is already on the board.',409);
      let seed;
      try{seed=await writeCharacterSwap(huntId,room,index,name,protection,Date.now());}
      catch(e){console.warn('Character swap save unavailable:',e?.message||String(e));return error('Could not save the replacement. Your existing finds are safe. Please try again.',503)}
      if(!seed)return error('The hunt changed or someone recorded a find or photo. Review the refreshed list and try again.',409);
      room.seed=seed;
      return json({ok:true,...await swapList(huntId,room,collection,Date.now(),protection)});
    }
    if(body.action==='players'||body.action==='remove-player'){
      if(owner.role!=='owner')return error('Only the hosting family owner can manage competition entries.',403);
      if(body.action==='players'){
        const rows=await db.prepare('SELECT id,nickname FROM hunt_players WHERE hunt_id=? ORDER BY nickname COLLATE NOCASE,id').bind(huntId).all();
        return json({players:rows.results||[]});
      }
      if(room.expires_at<=Date.now()&&isDecemberMega(room.seed)&&await readFinale(huntId))return error('The finale roster is locked.',409);
      const playerId=body.playerId;
      if(typeof playerId!=='string'||!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(playerId))return error('Choose a competition entry.',400);
      const player=await db.prepare('SELECT id FROM hunt_players WHERE hunt_id=? AND id=?').bind(huntId,playerId).first();
      if(!player)return error('This entry is already gone or belongs to another competition.',404);

      // Collect only the selected entry's media. Installations without optional
      // photo or Moments tables can still remove a roster entry.
      const schema=await db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name IN ('hunt_photos','hunt_night_photos','hunt_team_photos','hunt_captures','hunt_moments','hunt_moment_media')").all();
      const tables=new Set((schema.results||[]).map(row=>row.name)),keys=new Set();
      const prefix=`${room.household_id}/hunt/${huntId}/`;
      const remember=rows=>{for(const row of rows.results||[])if(typeof row.object_key==='string'&&row.object_key.startsWith(prefix))keys.add(row.object_key)};
      for(const table of ['hunt_photos','hunt_night_photos','hunt_team_photos','hunt_captures']){
        if(tables.has(table))remember(await db.prepare(`SELECT object_key FROM ${table} WHERE hunt_id=? AND player_id=?`).bind(huntId,playerId).all());
      }
      if(tables.has('hunt_moments')&&tables.has('hunt_moment_media')){
        remember(await db.prepare('SELECT m.object_key FROM hunt_moment_media m JOIN hunt_moments p ON p.id=m.moment_id WHERE p.hunt_id=? AND p.player_id=?').bind(huntId,playerId).all());
      }
      // D1 cascades to progress, access credentials, photos and Moments rows.
      // Only remove objects after the entry and its references are gone.
      const result=await db.prepare('DELETE FROM hunt_players WHERE hunt_id=? AND id=?').bind(huntId,playerId).run();
      if(!result.meta?.changes)return error('This entry has already been removed.',404);
      let cleanupPending=false;
      try{
        const objects=[...keys];
        for(let i=0;i<objects.length;i+=500)await env.MEDIA.delete(objects.slice(i,i+500));
      }catch(e){cleanupPending=true;console.error('Removed competition entry media cleanup failed:',e);}
      return json({ok:true,cleanupPending});
    }
    let collection=await collectionFor(huntId);
    if(!collection){const defaultTitle=publicHuntMode(room)==='mega'?'Earlier Mega Hunt':'Earlier Lights Hunt';
      await db.prepare('INSERT OR IGNORE INTO hunt_collections(hunt_id,title,kind,theme,play_mode,clues_json,created_at) VALUES(?,?,?,?,?,?,?)')
        .bind(huntId,defaultTitle,'legacy','', 'competition','[]',room.created_at||Date.now()).run();
      collection=await collectionFor(huntId);}
    if(body.action==='end'||body.action==='deadline'){
      if(publicHuntMode(room)!=='mega')return error('Only Mega Hunts have a finale.',400);
      const now=Date.now();
      if(room.expires_at<=now)return error('This Mega Hunt has already ended.',409);
      if(collection?.archived_at)return error('Restore the hunt before changing its end date.',409);
      const deadline=body.action==='end'?now:validMegaDeadline(body.endAt,now);
      if(deadline===null)return error('Choose an end date in the future.',400);
      if(body.action==='deadline'&&megaStartAt(room)>=deadline)return error('Choose an end date after the start date.',400);
      const result=await db.prepare('UPDATE hunts SET expires_at=? WHERE id=? AND expires_at>?').bind(deadline,huntId,now).run();
      if(!result.meta?.changes)return error('This hunt has already ended.',409);
      return json({ok:true,expiresAt:deadline,endAt:deadline===NO_MEGA_DEADLINE?null:deadline,ended:body.action==='end'});
    }
    if(body.action==='rename'){
      const title=String(body.title||'').trim().replace(/[<>\x00-\x1f]/g,'').slice(0,65);
      if(!title)return error('Enter a competition name.');
      await db.prepare('UPDATE hunt_collections SET title=? WHERE hunt_id=?').bind(title,huntId).run();return json({ok:true,title});
    }
    if(body.action==='archive'||body.action==='restore'){
      if(body.action==='restore'&&room.expires_at<=Date.now())return error('This hunt has ended; keep it archived as a memory.',409);
      if(body.action==='archive'&&isDecemberMega(room.seed)&&room.expires_at<=Date.now()){
        const saved=await readFinale(huntId),rules=saved&&JSON.parse(saved.payload);
        if(rules?.items.some(a=>a.on&&!rules.results[a.id]))return error('Finish the awards before archiving.',409);
      }
      const archived=body.action==='archive'?Date.now():null;
      await db.prepare('UPDATE hunt_collections SET archived_at=? WHERE hunt_id=?').bind(archived,huntId).run();
      return json({ok:true,archived:!!archived});
    }
    if(body.action==='delete'){
      // Only the account owner of the hosting family may delete a hunt.
      if(owner.role!=='owner')return error('Only the family account owner can permanently delete a hunt.',403);
      if(body.confirmHuntId!==huntId)return error('Confirm the selected hunt before deleting it.',400);
      // Older installations may lack optional photo/night tables. Never assume
      // that an optional migration was run before a user deletes an older hunt.
      let existingTables;
      try{
        const schema=await db.prepare(`SELECT name FROM sqlite_master WHERE type=? AND name IN
          ('hunt_photos','hunt_night_photos','hunt_night_progress','hunt_direct_progress','hunt_nights','hunt_players','hunt_collections','hunt_access','hunt_access_tokens','hunt_team_photos','hunt_captures','hunt_moments','hunt_moment_media','hunt_moment_finds','hunt_moment_comments','hunt_moment_reactions')`).bind('table').all();
        existingTables=new Set((schema.results||[]).map(x=>x.name));
      }catch(e){console.error('Hunt deletion schema lookup failed:',e);
        return error('Could not check the hunt database. The hunt has not been deleted. Please try again.',503)}

      // All hunt photo objects share this exact household + hunt R2 prefix.
      // List the prefix as well as registered metadata to catch old/orphan photos.
      const prefix=`${room.household_id}/hunt/${huntId}/`;
      const keys=new Set();
      try{
        for(const table of ['hunt_photos','hunt_night_photos','hunt_team_photos','hunt_captures']){
          if(!existingTables.has(table))continue;
          const photos=await db.prepare(`SELECT object_key FROM ${table} WHERE hunt_id=?`).bind(huntId).all();
          for(const row of photos.results||[]){
            if(typeof row.object_key==='string'&&row.object_key.startsWith(prefix))keys.add(row.object_key);
          }
        }
      }catch(e){console.error('Hunt deletion photo metadata lookup failed:',e);
        return error('Could not check hunt photos in the database. The hunt has not been deleted. Please try again.',503)}
      if(env.MEDIA?.list){
        let cursor;
        try{
          for(let pageNumber=0;pageNumber<100;pageNumber++){
            const page=await env.MEDIA.list({prefix,limit:1000,...(cursor?{cursor}:{})});
            for(const obj of page.objects||[])if(obj.key.startsWith(prefix))keys.add(obj.key);
            if(!page.truncated){cursor=null;break}
            if(!page.cursor)throw Error('Storage did not provide a continuation cursor.');
            cursor=page.cursor;
          }
          if(cursor)throw Error('Too many photos to clean in one request.');
        }catch(e){console.error('Hunt deletion R2 listing failed:',e);
          return error('Could not verify hunt photo storage. Nothing has been deleted; try again or check Cloudflare R2.',503)}
      }
      if(keys.size&&!env.MEDIA?.delete)return error('Photo storage is unavailable. Nothing has been deleted. Check the R2 MEDIA binding.',503);

      // Fail closed if R2 can't remove files: keep the hunt available for retry.
      // D1 schema is preflighted above so missing optional tables can't cause
      // an unexpected D1 failure after photo cleanup.
      try{
        const list=[...keys];
        for(let i=0;i<list.length;i+=500)await env.MEDIA.delete(list.slice(i,i+500));
      }catch(e){console.error('Hunt deletion R2 cleanup failed:',e);
        return error('Unable to remove hunt photos from storage. The hunt was not deleted. Check R2 / Worker Logs and try again.',503)}

      // Delete children explicitly inside one D1 batch transaction. Older base
      // schema versions cannot be relied upon to cascade all dependencies.
      // In Cloudflare D1, batch() runs all statements in one transaction.
      const statements=[];
      const add=(table,sql,...args)=>{if(existingTables.has(table))statements.push(db.prepare(sql).bind(...args))};
      add('hunt_captures','DELETE FROM hunt_capture_clues WHERE capture_id IN (SELECT id FROM hunt_captures WHERE hunt_id=?)',huntId);
      add('hunt_captures','DELETE FROM hunt_captures WHERE hunt_id=?',huntId);
      add('hunt_moment_media','DELETE FROM hunt_moment_media WHERE moment_id IN (SELECT id FROM hunt_moments WHERE hunt_id=?)',huntId);
      for(const table of ['hunt_moments','hunt_moment_finds','hunt_moment_comments','hunt_moment_reactions','hunt_team_photos'])add(table,`DELETE FROM ${table} WHERE hunt_id=?`,huntId);
      add('hunt_night_photos','DELETE FROM hunt_night_photos WHERE hunt_id=?',huntId);
      add('hunt_night_progress','DELETE FROM hunt_night_progress WHERE night_id IN (SELECT id FROM hunt_nights WHERE hunt_id=?)',huntId);
      add('hunt_direct_progress','DELETE FROM hunt_direct_progress WHERE player_id IN (SELECT id FROM hunt_players WHERE hunt_id=?)',huntId);
      add('hunt_photos','DELETE FROM hunt_photos WHERE hunt_id=?',huntId);
      add('hunt_nights','DELETE FROM hunt_nights WHERE hunt_id=?',huntId);
      add('hunt_access_tokens','DELETE FROM hunt_access_tokens WHERE player_id IN (SELECT id FROM hunt_players WHERE hunt_id=?)',huntId);
      add('hunt_access','DELETE FROM hunt_access WHERE hunt_id=?',huntId);
      add('hunt_players','DELETE FROM hunt_players WHERE hunt_id=?',huntId);
      add('hunt_collections','DELETE FROM hunt_collections WHERE hunt_id=?',huntId);
      statements.push(db.prepare('DELETE FROM hunts WHERE id=? AND household_id=?').bind(huntId,owner.household_id));
      try{
        const results=await db.batch(statements);
        if(!results.at(-1)?.meta?.changes)return error('Hunt no longer exists.',404);
      }catch(e){console.error('Hunt deletion D1 transaction failed:',e);
        return error('Cloudflare could not remove this hunt from the database. The hunt is still saved. Check Worker Logs for “Hunt deletion D1 transaction failed.”',503)}

      return json({ok:true,deleted:true});
    }
    return error('Choose rename, archive, restore, or delete.');
  }
  // Shared lights hunts are capability links. No parent account data is exposed here.
  const huntMatch=path.match(/^\/api\/hunts\/([a-f0-9]{32})(?:\/(join|progress|resume|access|adventure|account|team-profile))?$/);
  if(huntMatch){
    const huntId=huntMatch[1],action=huntMatch[2]||'',now=Date.now();
    const room=await db.prepare('SELECT id,household_id,mode,seed,created_at,expires_at FROM hunts WHERE id=?').bind(huntId).first();
    const collection=room?await collectionFor(huntId):null;
    if(!room||(!allowChanges(room,collection,now)&&!collection?.archived_at&&!megaEnded(room,now)))return error('This hunt is unavailable or has expired.',404);
    if(method==='POST'&&action==='team-profile'){
      const failure=await freezeBeforeEdit(room,collection);
      if(failure)return failure;
      if(collection?.play_mode==='solo'||collection?.archived_at)return error('This competition profile is read-only.',409);
      const body=await bodyJSON(request),player=await huntPlayer(huntId,request.headers.get('Authorization'));
      if(!player)return error('Resume your hunt before editing your profile.',401);
      const name=teamLabel(body.name,32),avatar=(teamIcons.has(body.avatar)||teamCharacters.has(body.avatar))?body.avatar:'';
      const members=Array.isArray(body.members)?body.members.slice(0,10).map(value=>teamLabel(value,24)).filter(Boolean):[];
      const shareMembers=body.shareMembers===true;
      await ensureTeamProfiles();
      await db.prepare(`INSERT INTO hunt_team_profiles(player_id,team_name,members_json,avatar) VALUES(?,?,?,?)
        ON CONFLICT(player_id) DO UPDATE SET team_name=excluded.team_name,members_json=excluded.members_json,avatar=excluded.avatar`).bind(player.id,name,JSON.stringify({members,shareMembers}),avatar).run();
      return json({teamProfile:{name,members,avatar,shareMembers}});
    }
    if(method==='GET'&&!action){
      const bulbStart=isDecemberMega(room.seed)?await catalogStart():undefined;
      const oldCatalog=!!bulbStart&&(room.expires_at<=bulbStart||collection?.archived_at>0&&collection.archived_at<bulbStart);
      const peaceStart=isDecemberMega(room.seed)||collection?.kind==='standalone'?await peaceCutover():undefined;
      const oldSpiral=!!peaceStart&&(room.expires_at<=peaceStart||collection?.archived_at>0&&collection.archived_at<peaceStart);
      const practicalFindStart=isDecemberMega(room.seed)||collection?.kind==='standalone'?await practicalFindCutover():undefined;
      const oldPracticalFinds=!!practicalFindStart&&(room.expires_at<=practicalFindStart||collection?.archived_at>0&&collection.archived_at<practicalFindStart);
      const visibleHunt=huntPublic(room,collection);
      // Read-only catalogue overlay; never let optional maintenance break hunt loading.
      try{publicPolarTrain(room,collection,visibleHunt)}
      catch(e){console.warn('Polar Express display update deferred:',e?.message||String(e))}
      if(!oldPracticalFinds)visibleHunt.clues=visibleHunt.clues.map(practicalClue);
      if(!oldSpiral)visibleHunt.clues=visibleHunt.clues.map(peaceClue);
      const profiles=new Map();
      if(collection?.play_mode!=='solo'){
        try{
          await ensureTeamProfiles();
          const saved=await db.prepare('SELECT t.* FROM hunt_team_profiles t JOIN hunt_players p ON t.player_id=p.id WHERE p.hunt_id=?').bind(huntId).all();
          for(const profile of saved.results||[])profiles.set(profile.player_id,profile);
        }catch(e){console.error('Team profiles unavailable:',e.message)}
      }
      const authPlayer=await huntPlayer(huntId,request.headers.get('Authorization'));
      const display=(id,nickname)=>{
        const profile=profiles.get(id),roster=teamRoster(profile);
        return {nickname:profile?.team_name||nickname,avatar:profile?.avatar||'',
          members:authPlayer&&(authPlayer.id===id||roster.shareMembers)?roster.members:[]};
      };
      const rows=await db.prepare('SELECT id,nickname,found_json,finished_at,updated_at FROM hunt_players WHERE hunt_id=?').bind(huntId).all();
      const maximum=huntClueCount(room,collection);
      const leaders=(rows.results||[]).map(p=>{
        let found=[];try{found=JSON.parse(p.found_json||'[]')}catch{}
        const score=Array.isArray(found)?new Set(found.filter(n=>Number.isInteger(n)&&n>=0&&n<maximum)).size:0;
        return {id:p.id,...display(p.id,p.nickname),score,...(authPlayer?{finds:safeFound(p.found_json,maximum)}:{}),finishedAt:p.finished_at||null,updatedAt:p.updated_at};
      }).sort((a,b)=>b.score-a.score||(a.finishedAt||Infinity)-(b.finishedAt||Infinity)||a.updatedAt-b.updatedAt);
      let nights=[],nightLeaders={},myProgress=null,access=null,teamProfile=null,momentsActivity=0;
      if(publicHuntMode(room)==='mega'){
        try{
          await ensureHuntHQTables(db);
          nights=await listNights(huntId,oldCatalog);
          if(!oldSpiral)for(const night of nights)night.clues=night.clues.map(peaceClue);
          if(!oldPracticalFinds)for(const night of nights)night.clues=night.clues.map(c=>c.megaIndex===73||c.megaIndex===113||!Number.isInteger(c.megaIndex)?practicalClue(c):c);
          const swaps=characterSwaps(visibleHunt.seed);
          for(const night of nights)night.clues=night.clues.map(c=>swaps[c.megaIndex]?{...c,name:swaps[c.megaIndex].name,hint:'Find '+swaps[c.megaIndex].name+' as an illuminated holiday decoration.'}:c);
          const progress=await db.prepare(`SELECT n.id AS night_id,p.player_id,p.found_json,hp.nickname,hp.updated_at FROM hunt_night_progress p JOIN hunt_nights n ON n.id=p.night_id JOIN hunt_players hp ON hp.id=p.player_id WHERE n.hunt_id=?`).bind(huntId).all();
          for(const row of progress.results||[]){(nightLeaders[row.night_id]??=[]).push({id:row.player_id,...display(row.player_id,row.nickname),score:safeFound(row.found_json,8).length,...(authPlayer?{finds:safeFound(row.found_json,8)}:{}),updatedAt:row.updated_at})}
          for(const rows of Object.values(nightLeaders))rows.sort((a,b)=>b.score-a.score||a.updatedAt-b.updatedAt);
        }catch(e){console.error('Hunt HQ migration unavailable:',e.message)}
      }
      if(authPlayer){
        if(collection?.play_mode!=='solo'){
          try{
            const activity=await db.prepare(`SELECT MAX(latest) AS latest FROM (
              SELECT MAX(created_at) AS latest FROM hunt_moments WHERE hunt_id=? AND player_id<>?
              UNION ALL SELECT MAX(found_at) FROM hunt_moment_finds WHERE hunt_id=? AND player_id<>?
            )`).bind(huntId,authPlayer.id,huntId,authPlayer.id).first();
            momentsActivity=activity?.latest||0;
          }catch(e){if(!/no such table/.test(e.message))throw e}
        }
        const team=profiles.get(authPlayer.id);
        teamProfile=team?{name:team.team_name,avatar:team.avatar,...teamRoster(team)}:{name:'',members:[],avatar:'',shareMembers:false};
        const own=await db.prepare('SELECT found_json FROM hunt_players WHERE id=? AND hunt_id=?').bind(authPlayer.id,huntId).first();
        let direct=own?.found_json||'[]',nightFound={};
        if(publicHuntMode(room)==='mega'){
          try{
            const row=await db.prepare('SELECT found_json FROM hunt_direct_progress WHERE player_id=?').bind(authPlayer.id).first();
            if(row)direct=row.found_json;
            const mini=await db.prepare('SELECT night_id,found_json FROM hunt_night_progress WHERE player_id=?').bind(authPlayer.id).all();
            for(const row of mini.results||[])nightFound[row.night_id]=safeFound(row.found_json,8);
          }catch{}
        }
        await ensureHuntAccess();
        const profile=await db.prepare('SELECT user_id,adventure_json,completion_json FROM hunt_access WHERE player_id=?').bind(authPlayer.id).first();
        access={pinSet:!!profile,accountLinked:!!profile?.user_id,adventure:profile?.adventure_json?JSON.parse(profile.adventure_json):null,completions:profile?JSON.parse(profile.completion_json||'{}'):{}};
        myProgress={found:safeFound(own?.found_json||'[]',huntClueCount(room,collection)),direct:safeFound(direct,huntClueCount(room,collection)),nights:nightFound};
      }
      let custom=isDecemberMega(room.seed)&&collection?.play_mode!=='solo'?await readFinale(huntId):null;
      let rules=custom?JSON.parse(custom.payload):null;
      // An authenticated visit to Scores settles automatic awards even without opening the voting dialog.
      if(rules&&authPlayer&&megaEnded(room)&&!collection?.archived_at&&rules.items.some(a=>a.on&&a.method==='auto'&&!rules.results[a.id])){
        await handleFinale(huntId);
        custom=await readFinale(huntId);rules=JSON.parse(custom.payload);
      }
      const finale=rules?{mode:rules.mode,revision:custom.revision,items:rules.items,phase:rules.phase,updated:rules.updated,
        nominated:authPlayer?rules.nominations[authPlayer.id]:undefined,resolved:!!rules.results.unique}:null;
      const manager=isDecemberMega(room.seed)?await familyIdentity():null;
      const characterSwapHost=!!manager&&manager.household_id===room.household_id&&manager.role==='owner'&&!kids;
      const awardHost=characterSwapHost&&(!accessEnabled||adult)&&collection?.play_mode!=='solo';
      return json({hunt:{...visibleHunt,awardHost,characterSwapHost,catalogRevision:catalogRevision(room.seed),peaceStart,oldSpiral,bulbStart,oldCatalog,practicalFindStart,oldPracticalFinds},finale,awards:rules?Object.values(rules.results):megaEnded(room,now)&&collection?.play_mode!=='solo'?finaleAwards(room,(rows.results||[]).map(p=>({...p,...display(p.id,p.nickname)}))):[],leaders:collection?.play_mode==='solo'?[]:leaders,nights,nightLeaders:collection?.play_mode==='solo'?{}:nightLeaders,myProgress,access,teamProfile,momentsActivity});
    }
    if(method==='POST'&&['resume','account','access','adventure'].includes(action)){
      await ensureHuntAccess();
      const b=await bodyJSON(request);
      if(action==='resume'){
        const key=nameKey(String(b.nickname||'').slice(0,24));
        if(!key||!pinOK(b.pin))return error('Enter your team name and four-digit PIN.');
        if(!await pinAttempt('hunt-pin-ip',ip+':'+huntId,20)||!await pinAttempt('hunt-pin-name',huntId+':'+key,5))return error('Too many sign-in attempts. Try again in an hour.',429);
        const row=await db.prepare('SELECT a.salt,a.pin_hash,p.id,p.nickname FROM hunt_access a JOIN hunt_players p ON p.id=a.player_id WHERE a.hunt_id=? AND a.name_key=?').bind(huntId,key).first();
        const check=await hashPassword(b.pin,row?.salt||'invalid',env.PASSWORD_PEPPER);
        if(!row||!equal(check,row.pin_hash))return error('That name and PIN do not match. If you started before PIN access, set up your PIN on your original device.',401);
        return issueHuntToken(row);
      }
      if(action==='account'){
        const user=await familyIdentity();if(!user)return error('Sign in to Santa HQ first, or use your team PIN.',401);
        const player=await db.prepare('SELECT p.id,p.nickname FROM hunt_access a JOIN hunt_players p ON p.id=a.player_id WHERE a.hunt_id=? AND a.user_id=?').bind(huntId,user.user_id).first();
        if(!player)return error('No team is linked to this Santa HQ account in this hunt. Join or resume using a PIN first.',404);
        return issueHuntToken(player);
      }
      const player=await huntPlayer(huntId,b.playerToken);if(!player)return error('Resume your hunt before making changes.',401);
      const prior=await db.prepare('SELECT * FROM hunt_access WHERE player_id=?').bind(player.id).first();
      if(action==='access'){
        if(b.linkAccount){
          const user=await familyIdentity();if(!user)return error('Sign in to Santa HQ first.',401);
          if(!prior)return error('Set up your PIN first.');
          if(prior.user_id&&prior.user_id!==user.user_id)return error('This team is already linked to another account.',409);
          try{await db.prepare('UPDATE hunt_access SET user_id=? WHERE player_id=? AND (user_id IS NULL OR user_id=?)').bind(user.user_id,player.id,user.user_id).run()}catch{return error('This account is already linked to another team in this hunt.',409)}
          return json({ok:true});
        }
        if(prior)return error('This team already has a PIN. Use it to resume on another device.',409);
        if(!pinOK(b.pin))return error('Choose a four-digit PIN.');
        const nickname=String(b.nickname||player.nickname).trim().replace(/[<>\x00-\x1f]/g,'').slice(0,24),key=nameKey(nickname);
        if(!key)return error('Choose a team name.');
        const names=await db.prepare('SELECT id,nickname FROM hunt_players WHERE hunt_id=?').bind(huntId).all();
        if((names.results||[]).some(p=>p.id!==player.id&&nameKey(p.nickname)===key))return error('That team name is already used. Choose a different name to keep your existing finds.',409);
        const salt=hex(bytes(16)),hash=await hashPassword(b.pin,salt,env.PASSWORD_PEPPER);
        try{await db.batch([db.prepare('INSERT INTO hunt_access(player_id,hunt_id,name_key,salt,pin_hash) VALUES(?,?,?,?,?)').bind(player.id,huntId,key,salt,hash),db.prepare('UPDATE hunt_players SET nickname=? WHERE id=?').bind(nickname,player.id)])}catch{return error('That name is already used or a PIN has already been set.',409)}
        return json({ok:true,nickname});
      }
      if(megaPending(room,now))return pendingError();
      if(!prior)return json({ok:true});
      const a=b.adventure,completions=b.completions||{};
      if(a&&(!THEME_DEFS.some(t=>t[0]===a.theme)||!Array.isArray(a.indices)||a.indices.length>8||!a.indices.length||a.indices.some(i=>!Number.isInteger(i)||i<0||i>=huntClueCount(room,collection))))return error('Invalid adventure.');
      const clean=Object.fromEntries(Object.entries(completions).filter(([k,v])=>/^(personal:[a-z-]+|[a-f0-9]{32}|standalone)$/.test(k)&&Number.isInteger(v)&&v>=2020&&v<=2100).slice(0,100));
      await db.prepare('UPDATE hunt_access SET adventure_json=CASE WHEN ? THEN ? ELSE adventure_json END,completion_json=json_patch(completion_json,?) WHERE player_id=?').bind(b.setAdventure?1:0,a?JSON.stringify({theme:a.theme,indices:[...new Set(a.indices)]}):null,JSON.stringify(clean),player.id).run();
      return json({ok:true});
    }
    if(method==='POST'&&action==='join'){
      if(!allowChanges(room,collection,now))return error('This hunt is archived or has ended.',409);
      if(!await guardLimit(db,'hunt-join',ip+':'+huntId,25,3600000))return error('Too many players joining from this network. Try later.',429);
      const b=await bodyJSON(request);
      const name=String(b.nickname||'').trim().replace(/[<>\x00-\x1f]/g,'').slice(0,24);
      if(name.length<1)return error('Choose a short team nickname (up to 24 characters).');
      if(!pinOK(b.pin))return error('Choose a four-digit PIN.');
      await ensureHuntAccess();
      const names=await db.prepare('SELECT id,nickname FROM hunt_players WHERE hunt_id=?').bind(huntId).all(),key=nameKey(name);
      if((names.results||[]).some(p=>nameKey(p.nickname)===key))return error('That team name is already in use. Resume your hunt or choose a different name.',409);
      const count=await db.prepare('SELECT count(*) AS total FROM hunt_players WHERE hunt_id=?').bind(huntId).first();
      if(count.total>=40)return error('This hunt is full (40 players).',409);
      const token=hex(bytes(32)),playerId=id();
      const salt=hex(bytes(16)),hash=await hashPassword(b.pin,salt,env.PASSWORD_PEPPER);
      try{await db.batch([
        db.prepare('INSERT INTO hunt_players(id,hunt_id,token_hash,nickname,found_json,updated_at) VALUES(?,?,?,?,?,?)').bind(playerId,huntId,await digest(token),name,'[]',now),
        db.prepare('INSERT INTO hunt_access(player_id,hunt_id,name_key,salt,pin_hash) VALUES(?,?,?,?,?)').bind(playerId,huntId,key,salt,hash)
      ])}catch{return error('That team name is already in use. Try resuming instead.',409)}
      return json({playerId,playerToken:token,nickname:name});
    }
    if(method==='POST'&&action==='progress'){
      if(megaPending(room,now))return pendingError();
      if(!allowChanges(room,collection,now))return error('This hunt is archived or has ended.',409);
      if(!await guardLimit(db,'hunt-progress',ip+':'+huntId,240,3600000))return error('Too many updates. Try again in a moment.',429);
      const b=await bodyJSON(request),token=String(b.playerToken||''),maximum=huntClueCount(room,collection);
      const delta=progressDelta(b,maximum);if(!delta)return error('Refresh your hunt to install the latest progress update.',409);
      const player=await huntPlayer(huntId,token);
      if(!player)return error('Resume this hunt using your team PIN.',401);
      if(publicHuntMode(room)==='mega'){
        await ensureHuntHQTables(db);
        await db.prepare('INSERT OR IGNORE INTO hunt_direct_progress(player_id,found_json,updated_at) SELECT id,found_json,? FROM hunt_players WHERE id=? AND hunt_id=?').bind(now,player.id,huntId).run();
        const stale=staleClues(room.seed,[...b.add,...b.remove],b.catalogRevision);
        if(stale.length)return json({error:'A character changed. Check the new clue before marking it.',staleIndices:stale},409);
        const written=await db.prepare(`UPDATE hunt_direct_progress SET found_json=${deltaSQL('found_json')},updated_at=? WHERE player_id=? AND EXISTS (SELECT 1 FROM hunts WHERE id=? AND seed=?)`).bind(...delta,now,player.id,huntId,room.seed).run();
        if(!written.meta.changes)return error('The board changed. Retry to sync your finds.',409);
        const union=await recomputeMegaPlayer(huntId,player.id,now);
        return json({ok:true,score:union.length});
      }
      await db.batch([db.prepare(`UPDATE hunt_players SET found_json=${deltaSQL('found_json')},updated_at=? WHERE id=? AND hunt_id=?`).bind(...delta,now,player.id,huntId),db.prepare('UPDATE hunt_players SET finished_at=CASE WHEN json_array_length(found_json)>=? THEN COALESCE(finished_at,?) ELSE NULL END WHERE id=? AND hunt_id=?').bind(maximum,now,player.id,huntId)]);
      const saved=await db.prepare('SELECT found_json FROM hunt_players WHERE id=?').bind(player.id).first();
      return json({ok:true,score:safeFound(saved?.found_json,maximum).length});
    }
    return error('Not found.',404);
  }
  if(path==='/api/auth/register'&&method==='POST'){
    if(!await guardLimit(db,'registration',ip,5,3600000))return error('Too many registrations. Try later.',429);
    const b=await bodyJSON(request),email=String(b.email||'').trim().toLowerCase(),password=String(b.password||''),inviteToken=String(b.invite||'');
    if(!emailOK(email)||password.length<12||password.length>128)return error('Use a valid email and a password of 12–128 characters.');
    const invitation=inviteToken?await validInvitation(db,inviteToken):null;
    if(inviteToken&&!invitation)return error('This invitation is invalid, expired, or already used.');
    const defaultName=b.deferSurprisesSetup===true?'Our Christmas':'Our North Pole';
    const familyName=String(b.familyName||defaultName).trim().slice(0,70)||defaultName;
    const userId=id(),houseId=invitation?.household_id||id(),salt=hex(bytes(16)),now=Date.now();
    const mustVerify=emailReady(env)?1:0;
    const passHash=await hashPassword(password,salt,env.PASSWORD_PEPPER);
    if(await db.prepare('SELECT id FROM users WHERE email=?').bind(email).first())return error('This email is already registered. Sign in instead.',409);
    const calls=[db.prepare('INSERT INTO users(id,email,salt,password_hash,created_at,verification_required) VALUES(?,?,?,?,?,?)').bind(userId,email,salt,passHash,now,mustVerify)];
    if(!invitation){
      calls.push(db.prepare('INSERT INTO households(id,name,created_at) VALUES(?,?,?)').bind(houseId,familyName,now));
      calls.push(db.prepare("INSERT INTO memberships(user_id,household_id,role) VALUES(?,?,'owner')").bind(userId,houseId));
      const allowedIcons=['star','heart','flower','moon','sparkle','snow','elf-purple-girl','elf-pink-girl','elf-red-girl','elf-lilac-girl','elf-green-boy','elf-blue-boy','elf-teal-boy','elf-navy-boy','elf-gold','elf-mint','elf-coral','elf-classic'] ;
      const submitted=Array.isArray(b.children)?b.children:null;
      const legacyChildren=b.child1||b.child2||b.budget1!=null||b.budget2!=null;
      const chosen=submitted||(legacyChildren?[{id:'1',name:b.child1||'Child 1',budget:b.budget1??250,icon:'star'},{id:'2',name:b.child2||'Child 2',budget:b.budget2??250,icon:'heart'}]:[]);
      if(chosen.length>6||chosen.some((c,i)=>!c||String(c.id)!==String(i+1)||typeof c.name!=='string'||!c.name.trim()||c.name.length>50||!allowedIcons.includes(c.icon)||!Number.isFinite(Number(c.budget))||Number(c.budget)<0||Number(c.budget)>1000000))return error('Enter up to six children with names, icons and valid budgets.');
      const children=chosen.map(c=>({id:String(c.id),name:c.name.trim().slice(0,50),icon:c.icon,budget:Number(c.budget)}));
      let adults;
      try{adults=normalizeAdultProfiles(b.adults??[])}catch(err){return error(err.message)}
      const p={familyName,child1:children[0]?.name||'',child2:children[1]?.name||'',budget1:children[0]?.budget||0,budget2:children[1]?.budget||0,children,adults,traditions:[]};
      calls.push(db.prepare("INSERT INTO records(household_id,kind,id,data,deleted,updated_at) VALUES(?,'profile','main',?,0,?)").bind(houseId,JSON.stringify(p),now));
    } else calls.push(db.prepare("INSERT INTO memberships(user_id,household_id,role) VALUES(?,?,'parent')").bind(userId,houseId));
    try{await db.batch(calls)}catch(e){if(/UNIQUE/i.test(String(e)))return error('Account already exists.',409);throw e}
    if(invitation)await db.prepare('UPDATE invitations SET used_at=? WHERE token_hash=? AND used_at IS NULL').bind(now,await digest(inviteToken)).run();
    if(mustVerify){
      try{await sendVerification(db,env,url,{id:userId,email})}catch(e){console.error('Santa HQ registration email:',e);return error('Your account was created, but the verification email could not be sent. Use Resend verification after email delivery is configured.',503)}
      return json({ok:true,verificationPending:true,email},201);
    }
    const token=await makeSession(db,userId,houseId);
    const newUser=await db.prepare(`SELECT s.token_hash,s.user_id,s.household_id,m.role,u.email,u.email_verified_at,u.verification_required,h.name AS family_name FROM sessions s JOIN memberships m ON m.user_id=s.user_id AND m.household_id=s.household_id JOIN users u ON u.id=s.user_id JOIN households h ON h.id=s.household_id WHERE s.token_hash=?`).bind(await digest(token)).first();
    if(accessEnabled){
      const headers=new Headers({'Set-Cookie':expireCookie});
      await issueFamilyDevice(db,newUser,headers,accessHelpers,device);
      return json({ok:true,...await describe(newUser,{enabled:true,pinSet:false,offerSetup:!invitation&&b.deferSurprisesSetup!==true,idleMinutes:15})},201,headers);
    }
    return json({ok:true,...await who(db,newUser)},201,{'Set-Cookie':cookie(token)});
  }
  if(path==='/api/auth/login'&&method==='POST'){
    if(!await guardLimit(db,'login',ip,30,3600000))return error('Too many sign-in attempts. Try again later.',429);
    const b=await bodyJSON(request),email=String(b.email||'').trim().toLowerCase(),password=String(b.password||'');
    const user=await db.prepare('SELECT * FROM users WHERE email=?').bind(email).first();
    if(!user||user.locked_until>Date.now())return error('Incorrect email or password, or temporarily locked.',401);
    const check=await hashPassword(password,user.salt,env.PASSWORD_PEPPER);
    if(!equal(check,user.password_hash)){
      const failures=user.failed_attempts+1;
      await db.prepare('UPDATE users SET failed_attempts=?,locked_until=? WHERE id=?').bind(failures,failures>=8?Date.now()+15*60000:0,user.id).run();
      return error('Incorrect email or password, or temporarily locked.',401);
    }
    await db.prepare('UPDATE users SET failed_attempts=0,locked_until=0 WHERE id=?').bind(user.id).run();
    if(user.verification_required&&!user.email_verified_at)return json({error:'Verify your email address before signing in.',code:'VERIFY_REQUIRED'},403);
    const preferred=await db.prepare('SELECT household_id FROM memberships WHERE user_id=? ORDER BY role DESC LIMIT 1').bind(user.id).first();
    if(!preferred)return error('Account has no family.',403);
    const token=await makeSession(db,user.id,preferred.household_id);
    const cur=await session(new Request(url.origin,{headers:{Cookie:`__Host-santa_session=${token}`}}),db);
    const headers=new Headers({'Set-Cookie':accessEnabled?expireCookie:cookie(token)});
    await retireKidsSession(request,db,digest,headers);
    if(accessEnabled){
      await issueFamilyDevice(db,cur,headers,accessHelpers,device);
      const pinSet=!!await db.prepare('SELECT 1 FROM surprise_pins WHERE household_id=?').bind(cur.household_id).first();
      return json({ok:true,...await describe(cur,{enabled:true,pinSet,idleMinutes:15})},200,headers);
    }
    return json({ok:true,...await who(db,cur)},200,headers);
  }
  // Photo Hunt is capability-link based: guest player tokens grant rights to THEIR
  // own photos, not parent-account gifts, mail, or anyone else's private photos.
  const momentsRoute=path.match(/^\/api\/hunts\/([a-f0-9]{32})\/moments(?:\/(create|edit|delete|comment|delete-comment|react|media)(?:\/([a-f0-9-]{36}))?)?$/);
  if(momentsRoute){
    const [,huntId,action='',mediaId]=momentsRoute;
    const player=await huntPlayer(huntId,request.headers.get('Authorization'));
    if(!player)return error('Sign in to your hunt team to open Christmas Moments.',401);
    const hunt=await db.prepare('SELECT * FROM hunts WHERE id=?').bind(huntId).first();
    if(!hunt)return error('Hunt unavailable.',404);
    const collection=await collectionFor(huntId);
    if(collection?.play_mode==='solo')return error('Christmas Moments is for shared competitions.',404);
    const owner=await familyIdentity();
    const moderator=owner?.household_id===hunt.household_id&&owner?.role==='owner'&&(!accessEnabled||adult);
    try{
      if(method==='POST'){
        const failure=await freezeBeforeEdit(hunt,collection);
        if(failure)return failure;
      }
      return await handleMoments(request,env,{hunt,player,moderator,action,mediaId,json,error,id,digest,bodyJSON,guardLimit,closed:!!collection?.archived_at});
    }catch(e){
      if(/no such table.*hunt_moment/.test(e.message))return error('Christmas Moments setup is pending.',503);
      throw e;
    }
  }
  const captureColumns=`SELECT a.id AS association_id,c.id,c.hunt_id,c.player_id,c.object_key,c.shared,c.team_photo,c.created_at,a.night_id,a.clue_index
    FROM hunt_captures c LEFT JOIN hunt_capture_clues a ON a.capture_id=c.id`;
  const capturePhotoMatch=`c.hunt_id=? AND c.removed=0 AND (a.id=? OR (c.team_photo=1 AND c.id=?))`;
  async function captureRow(huntId,photoId){
    return db.prepare(captureColumns+' WHERE '+capturePhotoMatch).bind(huntId,photoId,photoId).first();
  }
  function captureProgress(huntId,playerId,now,maximum,mega,nightId,indices,captureId){
    const guard=' AND EXISTS (SELECT 1 FROM hunt_captures WHERE id=?)';
    const delta=['[]',JSON.stringify(indices)];
    if(!mega)return [
      db.prepare(`UPDATE hunt_players SET found_json=${deltaSQL('found_json')},updated_at=? WHERE id=? AND hunt_id=?${guard}`).bind(...delta,now,playerId,huntId,captureId),
      db.prepare('UPDATE hunt_players SET finished_at=CASE WHEN json_array_length(found_json)>=? THEN COALESCE(finished_at,?) ELSE NULL END WHERE id=? AND hunt_id=?'+guard).bind(maximum,now,playerId,huntId,captureId)
    ];
    const [initialize,...sum]=megaScoreStatements(huntId,playerId,now,maximum,captureId);
    const award=nightId
      ?db.prepare(`INSERT INTO hunt_night_progress(night_id,player_id,found_json,updated_at)
        SELECT ?,?,?,? WHERE EXISTS (SELECT 1 FROM hunt_captures WHERE id=?)
        ON CONFLICT(night_id,player_id) DO UPDATE SET found_json=${deltaSQL('hunt_night_progress.found_json')},updated_at=excluded.updated_at`)
        .bind(nightId,playerId,delta[1],now,captureId,...delta)
      :db.prepare(`UPDATE hunt_direct_progress SET found_json=${deltaSQL('found_json')},updated_at=? WHERE player_id=?${guard}`)
        .bind(...delta,now,playerId,captureId);
    return [initialize,award,...sum];
  }
  async function uploadCapture(form,room,collection,player,now,captionsReady){
    const huntId=room.id,requestId=form.get('uploadId');
    const privateMoment=form.get('privateMoment')==='1',legacyTeamPhoto=form.get('teamPhoto')==='1';
    const teamPhoto=privateMoment||legacyTeamPhoto,captionField=form.get('caption');
    if(privateMoment&&(legacyTeamPhoto||form.get('shared')==='1'||form.has('clueIndex')||form.has('associations')))return error('Private moments cannot be shared or scored during upload.',400);
    if(captionField!==null&&typeof captionField!=='string')return error('Enter a text caption.',400);
    const caption=(captionField||'').trim();
    if(caption.length>160)return error('Use a caption of 160 characters or fewer.',400);
    if(caption&&!captionsReady)return error('Caption storage is unavailable. Your photo can be retried later.',503);
    if(typeof requestId!=='string'||!/^[a-f0-9]{32}$/.test(requestId))return error('Invalid capture ID.',400);
    const file=form.get('photo');
    if(!file||typeof file.arrayBuffer!=='function'||file.type!=='image/jpeg')return error('Choose a supported JPEG photo.',415);
    if(!file.size||file.size>2*1024*1024)return error('Photo must be smaller than 2 MB.',413);
    const buffer=await file.arrayBuffer(),magic=new Uint8Array(buffer.slice(0,3));
    if(magic[0]!==255||magic[1]!==216||magic[2]!==255)return error('This is not a valid JPEG photo.',415);
    const solo=collection?.play_mode==='solo',shared=!privateMoment&&!solo&&(legacyTeamPhoto||form.get('shared')==='1');
    if(solo&&legacyTeamPhoto)return error('Team photos are available in shared competitions.',403);
    const nightId=String(form.get('captureNightId')||form.get('nightId')||''),maximum=huntClueCount(room,collection);
    const mega=publicHuntMode(room)==='mega';
    const raw=form.get('associations');
    let targets=[];
    if(!teamPhoto){
      try{targets=raw===null?[{index:form.get('clueIndex')===null?NaN:Number(form.get('clueIndex')),nightId:String(form.get('nightId')||'')}]:JSON.parse(raw)}
      catch{return error('Choose valid hunt clues.',400)}
      if(!Array.isArray(targets)||!targets.length||targets.length>6||targets.some(t=>!t||!Number.isInteger(t.index)||t.index<0||t.index>=maximum||typeof t.nightId!=='string'||t.nightId&&t.nightId!==nightId))return error('Choose up to six valid clues for this photo.',400);
      targets=[...new Map(targets.map(({index,nightId})=>[nightId+':'+index,{index,nightId}])).values()].sort((a,b)=>a.nightId.localeCompare(b.nightId)||a.index-b.index);
    }
    if(nightId&&(!mega||!/^[a-f0-9]{32}$/.test(nightId)))return error('Invalid themed hunt.',400);
    const imageHash=hex(new Uint8Array(await crypto.subtle.digest('SHA-256',buffer)));
    const fingerprint=await digest(JSON.stringify({teamPhoto,shared,nightId,targets,imageHash,...(caption?{caption}:{})}));
    const receipt=()=>db.prepare('SELECT id,fingerprint,removed FROM hunt_captures WHERE hunt_id=? AND player_id=? AND request_id=?').bind(huntId,player.id,requestId).first();
    const acknowledgement=async(row)=>{
      if(row.fingerprint!==fingerprint)return error('This upload ID was already used for a different photo or selection.',409);
      if(row.removed)return error('This photo has already been removed.',409);
      const attachment=teamPhoto?null:await db.prepare('SELECT id FROM hunt_capture_clues WHERE capture_id=? ORDER BY rowid LIMIT 1').bind(row.id).first();
      return json({ok:true,photoId:attachment?.id||row.id,progressSaved:true,shared});
    };
    const old=await receipt();
    if(old)return acknowledgement(old);
    if(megaPending(room,now))return pendingError();
    if(!allowChanges(room,collection,now))return error('This hunt is archived or has ended.',409);
    const stale=staleClues(room.seed,targets.filter(t=>!t.nightId).map(t=>t.index),form.get('catalogRevision'));
    if(stale.length)return json({error:'A character changed. Choose the correct clue for your photo again.',staleIndices:stale},409);
    let indices=targets.map(t=>t.index);
    if(!teamPhoto&&nightId){
      const night=await db.prepare('SELECT clues_json FROM hunt_nights WHERE id=? AND hunt_id=?').bind(nightId,huntId).first();
      if(!night)return error('Themed hunt not found.',404);
      const clues=JSON.parse(night.clues_json||'[]');
      indices=targets.map(t=>t.nightId
        ?(clues[t.index]&&!Number.isInteger(clues[t.index].megaIndex)?t.index:-1)
        :clues.findIndex(c=>c.megaIndex===t.index));
      if(indices.includes(-1))return error('Choose clues from this themed hunt.',400);
    }
    if(!await guardLimit(db,'hunt-photo-upload',huntId+':'+player.id,45,86400000))return error('Photo limit reached for today.',429);
    const captureId=id();
    // The payload determines an immutable object key. Concurrent identical retries
    // use the same object, while a conflicting payload cannot replace its bytes.
    const objectKey=`${room.household_id}/hunt/${huntId}/capture-${await digest(player.id+':'+requestId+':'+fingerprint)}.jpg`;
    await env.MEDIA.put(objectKey,buffer,{onlyIf:{etagDoesNotMatch:'*'},httpMetadata:{contentType:'image/jpeg'}});
    const statements=[db.prepare(`INSERT OR IGNORE INTO hunt_captures(id,hunt_id,player_id,request_id,fingerprint,object_key,shared,team_photo,created_at)
      SELECT ?,?,?,?,?,?,?,?,? WHERE EXISTS (SELECT 1 FROM hunt_players WHERE id=? AND hunt_id=? AND ?<(SELECT expires_at FROM hunts WHERE id=?) AND NOT EXISTS (SELECT 1 FROM hunt_collections WHERE hunt_id=? AND archived_at IS NOT NULL) AND EXISTS (SELECT 1 FROM hunts WHERE id=? AND seed=?))`)
      .bind(captureId,huntId,player.id,requestId,fingerprint,objectKey,shared?1:0,teamPhoto?1:0,now,player.id,huntId,Date.now(),huntId,huntId,huntId,room.seed)];
    if(caption)statements.push(db.prepare(`INSERT INTO hunt_capture_captions(capture_id,caption)
      SELECT ?,? WHERE EXISTS (SELECT 1 FROM hunt_captures WHERE id=?)`).bind(captureId,caption,captureId));
    for(const target of targets){
      statements.push(db.prepare(`INSERT INTO hunt_capture_clues(id,capture_id,night_id,clue_index)
        SELECT ?,?,?,? WHERE EXISTS (SELECT 1 FROM hunt_captures WHERE id=?)`)
        .bind(id(),captureId,target.nightId,target.index,captureId));
    }
    if(!teamPhoto)statements.push(...captureProgress(huntId,player.id,now,maximum,mega,nightId,indices,captureId));
    // Score, associations and retry receipt commit together. A lost response
    // can be recovered without awarding a second find or rewriting the photo.
    await db.batch(statements);
    const saved=await receipt();
    if(!saved||saved.fingerprint!==fingerprint){
      await env.MEDIA.delete(objectKey).catch(()=>{});
      if(!saved)return error('The hunt changed before the photo could be saved. Retry your photo.',409);
    }
    return acknowledgement(saved);
  }

  const pMatch=path.match(/^\/api\/hunts\/([a-f0-9]{32})\/photos(?:\/(upload|visibility|delete|file)(?:\/([a-f0-9-]{36}))?)?$/);
  if(pMatch){
    const huntId=pMatch[1],action=pMatch[2]||'list',photoId=pMatch[3]||'',now=Date.now();
    const room=await db.prepare('SELECT id,household_id,mode,seed,expires_at FROM hunts WHERE id=?').bind(huntId).first();
    const collection=room?await collectionFor(huntId):null;
    if(!room||(!allowChanges(room,collection,now)&&!collection?.archived_at&&!megaEnded(room,now)))return error('This hunt has expired or is unavailable.',404);
    if(!huntOptions(room).photoMode)return error('This hunt does not allow photo submissions.',403);
    const token=request.headers.get('Authorization')||'',player=await huntPlayer(huntId,token);
    if(!player)return error('Sign in to your hunt team to open photos.',401);
    if(publicHuntMode(room)==='mega')await ensureHuntHQTables(db);
    await db.prepare(`CREATE TABLE IF NOT EXISTS hunt_team_photos (
      id TEXT PRIMARY KEY,hunt_id TEXT NOT NULL REFERENCES hunts(id) ON DELETE CASCADE,
      player_id TEXT NOT NULL REFERENCES hunt_players(id) ON DELETE CASCADE,
      object_key TEXT NOT NULL,created_at INTEGER NOT NULL
    )`).run();
    const capturesReady=!!await db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='hunt_captures'").first();
    const captionsReady=capturesReady&&['list','upload'].includes(action)&&!!await db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='hunt_capture_captions'").first();
    if(action==='list'&&method==='GET'){
      const rows=await db.prepare(`SELECT hp.id,hp.player_id,hp.clue_index,hp.shared,hp.created_at,p.nickname
       FROM hunt_photos hp JOIN hunt_players p ON p.id=hp.player_id
       WHERE hp.hunt_id=? AND (hp.shared=1 OR hp.player_id=?) ORDER BY hp.created_at DESC LIMIT 1000`)
       .bind(huntId,player?.id||'').all();
      let combined=(rows.results||[]).map(r=>({id:r.id,playerId:r.player_id,clueIndex:r.clue_index,nightId:null,shared:!!r.shared,createdAt:r.created_at,nickname:r.nickname}));
      if(publicHuntMode(room)==='mega'){
        const nightRows=await db.prepare(`SELECT hp.id,hp.player_id,hp.clue_index,hp.night_id,hp.shared,hp.created_at,p.nickname,n.title,n.clues_json
         FROM hunt_night_photos hp JOIN hunt_players p ON p.id=hp.player_id JOIN hunt_nights n ON n.id=hp.night_id
         WHERE hp.hunt_id=? AND (hp.shared=1 OR hp.player_id=?) ORDER BY hp.created_at DESC LIMIT 1000`)
         .bind(huntId,player?.id||'').all();
        combined.push(...(nightRows.results||[]).map(r=>({id:r.id,playerId:r.player_id,clueIndex:r.clue_index,nightId:r.night_id,clueName:JSON.parse(r.clues_json||'[]')[r.clue_index]?.name||'Holiday lights',nightTitle:r.title,shared:!!r.shared,createdAt:r.created_at,nickname:r.nickname})));
      }
      const teamPhotos=await db.prepare(`SELECT t.id,t.player_id,t.created_at,p.nickname FROM hunt_team_photos t
        JOIN hunt_players p ON p.id=t.player_id WHERE t.hunt_id=? ORDER BY t.created_at DESC LIMIT 1000`).bind(huntId).all();
      combined.push(...(teamPhotos.results||[]).map(r=>({id:r.id,playerId:r.player_id,createdAt:r.created_at,nickname:r.nickname,teamPhoto:true,shared:true})));
      if(capturesReady){
        const columns=captionsReady?captureColumns.replace('SELECT ', 'SELECT cap.caption, ')+
          ' LEFT JOIN hunt_capture_captions cap ON cap.capture_id=c.id':captureColumns;
        const captured=await db.prepare(columns+` WHERE c.hunt_id=? AND c.removed=0 AND (c.shared=1 OR c.player_id=?) ORDER BY c.created_at DESC LIMIT 1000`).bind(huntId,player.id).all();
        combined.push(...(captured.results||[]).map(r=>({id:r.association_id||r.id,captureId:r.id,playerId:r.player_id,clueIndex:r.clue_index,nightId:r.night_id||null,shared:!!r.shared,createdAt:r.created_at,teamPhoto:!!r.team_photo,...(r.caption?{caption:r.caption}:{})})));
      }
      return json({photos:combined.sort((a,b)=>b.createdAt-a.createdAt).slice(0,1000)});
    }
    if(action==='file'&&method==='GET'){
      if(!env.MEDIA)return error('Photo storage is unavailable.',503);
      let row=await db.prepare('SELECT player_id,object_key,shared FROM hunt_photos WHERE hunt_id=? AND id=?').bind(huntId,photoId).first();
      if(!row&&publicHuntMode(room)==='mega')row=await db.prepare('SELECT player_id,object_key,shared FROM hunt_night_photos WHERE hunt_id=? AND id=?').bind(huntId,photoId).first();
      if(!row)row=await db.prepare('SELECT player_id,object_key,1 AS shared FROM hunt_team_photos WHERE hunt_id=? AND id=?').bind(huntId,photoId).first();
      if(!row&&capturesReady)row=await captureRow(huntId,photoId);
      if(!row||(row.shared!==1&&row.player_id!==player?.id))return error('Photo unavailable.',404);
      const object=await env.MEDIA.get(row.object_key);if(!object)return error('Photo unavailable.',404);
      return new Response(object.body,{status:200,headers:{'Content-Type':'image/jpeg','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin','Content-Security-Policy':"default-src 'none'; sandbox"}});
    }
    if(!player)return error('Join this hunt to manage your photos.',401);
    if(action==='upload'&&method==='POST'){
      if(!env.MEDIA)return error('Private R2 media storage must be configured first.',503);
      if(!(request.headers.get('Content-Type')||'').toLowerCase().startsWith('multipart/form-data'))return error('Upload a photo.',415);
      if(Number(request.headers.get('Content-Length')||0)>2.3*1024*1024)return error('Photo exceeds the 2 MB upload limit.',413);
      const fd=await request.formData();
      if(fd.has('uploadId'))return capturesReady?uploadCapture(fd,room,collection,player,now,captionsReady):error('This capture update is not available yet.',503);
      if(fd.has('privateMoment')||fd.has('caption'))return error('An upload ID is required for this photo.',400);
      if(megaPending(room,now))return pendingError();
      if(!allowChanges(room,collection,now))return error('This hunt is archived or has ended.',409);
      if(!await guardLimit(db,'hunt-photo-upload',huntId+':'+player.id,45,86400000))return error('Photo limit reached for today.',429);
      const file=fd.get('photo'),clue=Number(fd.get('clueIndex')),share=String(fd.get('shared'))==='1',nightId=String(fd.get('nightId')||'');
      const teamPhoto=fd.get('teamPhoto')==='1';
      const maximum=huntClueCount(room,collection);
      let night=null;
      if(!teamPhoto&&nightId){
        if(publicHuntMode(room)!=='mega'||!/[a-f0-9]{32}/.test(nightId))return error('Invalid themed hunt.',400);
        night=await db.prepare('SELECT clues_json FROM hunt_nights WHERE id=? AND hunt_id=?').bind(nightId,huntId).first();
        if(!night)return error('Themed hunt not found.',404);
        const clues=JSON.parse(night.clues_json||'[]');
        if(!Number.isInteger(clue)||clue<0||clue>=clues.length||Number.isInteger(clues[clue].megaIndex))return error('Only bonus finds need a separate nightly photo.',400);
      }else if(!teamPhoto&&(!Number.isInteger(clue)||clue<0||clue>=maximum))return error('Choose a valid hunt clue.',400);
      if(!teamPhoto&&!night&&staleClues(room.seed,[clue],fd.get('catalogRevision')).length)return json({error:'A character changed. Choose the correct clue for your photo again.',staleIndices:[clue]},409);
      if(!file||typeof file.arrayBuffer!=='function'||file.type!=='image/jpeg')return error('Choose a supported JPEG photo.',415);
      if(!file.size||file.size>2*1024*1024)return error('Photo must be smaller than 2 MB.',413);
      const buffer=await file.arrayBuffer(),magic=new Uint8Array(buffer.slice(0,4));
      if(magic[0]!==255||magic[1]!==216||magic[2]!==255)return error('This is not a valid JPEG photo.',415);
      if(teamPhoto){
        const photoId=id(),key=`${room.household_id}/hunt/${huntId}/${photoId}.jpg`;
        await env.MEDIA.put(key,buffer,{httpMetadata:{contentType:'image/jpeg'}});
        try{await db.prepare('INSERT INTO hunt_team_photos VALUES(?,?,?,?,?)').bind(photoId,huntId,player.id,key,now).run()}
        catch(error){await env.MEDIA.delete(key);throw error}
        return json({ok:true,photoId,teamPhoto:true,shared:true});
      }
      if(!night&&clue>=30){try{await ensureDecemberPhotoCapacity(db)}catch(e){console.error('December Mega photo setup:',e);return error('Extended photo storage is not ready. Contact the site administrator.',503)}}
      const previous=night
       ?await db.prepare('SELECT id,object_key FROM hunt_night_photos WHERE hunt_id=? AND night_id=? AND player_id=? AND clue_index=?').bind(huntId,nightId,player.id,clue).first()
       :await db.prepare('SELECT id,object_key FROM hunt_photos WHERE hunt_id=? AND player_id=? AND clue_index=?').bind(huntId,player.id,clue).first();
      const newId=id(),objectKey=`${room.household_id}/hunt/${huntId}/${newId}.jpg`;
      await env.MEDIA.put(objectKey,buffer,{httpMetadata:{contentType:'image/jpeg'},customMetadata:{huntId,playerId:player.id}});
      try{
        if(night)await db.prepare(`INSERT INTO hunt_night_photos(id,hunt_id,night_id,player_id,clue_index,object_key,shared,created_at)
          VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(night_id,player_id,clue_index)
          DO UPDATE SET id=excluded.id,object_key=excluded.object_key,shared=excluded.shared,created_at=excluded.created_at`)
          .bind(newId,huntId,nightId,player.id,clue,objectKey,share?1:0,now).run();
        else {const written=await db.prepare(`INSERT INTO hunt_photos(id,hunt_id,player_id,clue_index,object_key,shared,created_at)
          SELECT ?,?,?,?,?,?,? WHERE EXISTS (SELECT 1 FROM hunts WHERE id=? AND seed=?) ON CONFLICT(hunt_id,player_id,clue_index)
          DO UPDATE SET id=excluded.id,object_key=excluded.object_key,shared=excluded.shared,created_at=excluded.created_at`)
          .bind(newId,huntId,player.id,clue,objectKey,share?1:0,now,huntId,room.seed).run();
          if(!written.meta.changes){await env.MEDIA.delete(objectKey);return error('The hunt changed. Retry your photo.',409)}
        }
      }catch(e){await env.MEDIA.delete(objectKey);throw e}
      if(previous)await env.MEDIA.delete(previous.object_key);
      return json({ok:true,photoId:newId,clueIndex:clue,shared:share});
    }
    if(['visibility','delete'].includes(action)&&method==='POST'){
      const failure=await freezeBeforeEdit(room,collection);
      if(failure)return failure;
      if(megaPending(room,now))return pendingError();
      if(!photoId)return error('Photo ID required.',400);
      const capture=capturesReady?await captureRow(huntId,photoId):null;
      if(capture){
        if(capture.player_id!==player.id)return error('You can only change your own photos.',403);
        if(action==='visibility'){
          const b=await bodyJSON(request);
          if(typeof b.shared!=='boolean'||collection?.play_mode==='solo'&&b.shared)return error('Choose a supported photo visibility.');
          await db.prepare('UPDATE hunt_captures SET shared=? WHERE id=? AND removed=0').bind(b.shared?1:0,capture.id).run();
          return json({ok:true,shared:b.shared});
        }
        if(!env.MEDIA)return error('Photo storage is unavailable.',503);
        await db.batch([
          db.prepare('DELETE FROM hunt_capture_clues WHERE id=? AND capture_id=?').bind(photoId,capture.id),
          db.prepare('UPDATE hunt_captures SET removed=1 WHERE id=? AND NOT EXISTS (SELECT 1 FROM hunt_capture_clues WHERE capture_id=?)').bind(capture.id,capture.id)
        ]);
        const live=await db.prepare('SELECT 1 FROM hunt_captures WHERE id=? AND removed=0').bind(capture.id).first();
        if(!live)await env.MEDIA.delete(capture.object_key).catch(e=>console.error('Hunt capture media cleanup:',e));
        const alternatives=await db.prepare(`SELECT 1 FROM hunt_capture_clues a JOIN hunt_captures c ON c.id=a.capture_id
          WHERE c.hunt_id=? AND c.player_id=? AND c.removed=0 AND a.night_id=? AND a.clue_index=?`)
          .bind(huntId,player.id,capture.night_id||'',capture.clue_index??-1).first();
        const legacyPhoto=capture.night_id
          ?await db.prepare('SELECT 1 FROM hunt_night_photos WHERE hunt_id=? AND player_id=? AND night_id=? AND clue_index=?').bind(huntId,player.id,capture.night_id,capture.clue_index).first()
          :await db.prepare('SELECT 1 FROM hunt_photos WHERE hunt_id=? AND player_id=? AND clue_index=?').bind(huntId,player.id,capture.clue_index??-1).first();
        return json({ok:true,keepFind:!!alternatives||!!legacyPhoto});
      }
      let isNight=false,row=await db.prepare('SELECT player_id,object_key,shared FROM hunt_photos WHERE hunt_id=? AND id=?').bind(huntId,photoId).first();
      if(!row&&publicHuntMode(room)==='mega'){
        row=await db.prepare('SELECT player_id,object_key,shared FROM hunt_night_photos WHERE hunt_id=? AND id=?').bind(huntId,photoId).first();isNight=!!row;
      }
      if(!row&&action==='delete'){
        const team=await db.prepare('SELECT player_id,object_key FROM hunt_team_photos WHERE hunt_id=? AND id=?').bind(huntId,photoId).first();
        if(team?.player_id===player.id){
          if(!env.MEDIA)return error('Photo storage is unavailable.',503);
          await db.prepare('DELETE FROM hunt_team_photos WHERE hunt_id=? AND id=?').bind(huntId,photoId).run();
          await env.MEDIA.delete(team.object_key);
          return json({ok:true});
        }
      }
      if(!row||row.player_id!==player.id)return error('You can only change your own photos.',403);
      if(action==='visibility'){
        const b=await bodyJSON(request);
        if(typeof b.shared!=='boolean')return error('Choose whether to share this photo.');
        await db.prepare(isNight?'UPDATE hunt_night_photos SET shared=? WHERE hunt_id=? AND id=?':'UPDATE hunt_photos SET shared=? WHERE hunt_id=? AND id=?').bind(b.shared?1:0,huntId,photoId).run();
        return json({ok:true,shared:b.shared});
      }
      if(!env.MEDIA)return error('Photo storage is unavailable.',503);
      await db.prepare(isNight?'DELETE FROM hunt_night_photos WHERE hunt_id=? AND id=?':'DELETE FROM hunt_photos WHERE hunt_id=? AND id=?').bind(huntId,photoId).run();
      await env.MEDIA.delete(row.object_key);
      return json({ok:true});
    }
    return error('Not found.',404);
  }
  const me=await familyIdentity();
  if(path==='/api/auth/me'&&method==='GET'){
    if(me)return json({authenticated:true,...await describe(me)});
    const authorize=accessEnabled&&!kids&&!!await session(request,db);
    return json({authenticated:false,kidsMode:kids,authorize,accessEnabled});
  }
  if(!me)return error('Please sign in to your family.',401);
  const family=me.household_id;
  if(path.startsWith('/api/wonder/')){
    if(kids)return error('Return to family Home first.',403);
    // The household is derived exclusively from the existing authenticated device/session.
    return wonderApi({path,method,request,db,family,scope:await digest('wonder-family-v1:'+family),householdName:me.family_name,access:grant,profile:method==='GET'?await profile(db,family):{},json,error,bodyJSON});
  }
  if(path==="/api/calendar"&&method==="POST")return calendarApi({request,db,path,family,verified:accessEnabled&&adult&&!kids});
  if(accessEnabled){
    const protectedPath=(path.startsWith('/api/private/')&&!['/api/private/state','/api/private/write'].includes(path))||path.startsWith('/api/family/');
    if(protectedPath&&!unlocked)return error('Unlock Santa’s Secret Workshop first.',403);
    const verifiedPath=['/api/private/media/abandon','/api/private/mail/delete','/api/auth/invite','/api/auth/accept','/api/family/publish','/api/family/release'].includes(path);
    if(verifiedPath&&!adult)return error('Verify your grown-up account first.',403);
  }
  if(path==='/api/private/memory-entry'&&method==='GET'){
    const scope=(await digest('christmas-memories|'+family)).slice(0,32);
    return json(url.searchParams.has('scope')?{scope}:{scope,memories:memories(await profile(db,family)).filter(row=>row&&!row.removed)});
  }
  if(path==='/api/private/memory-entry'&&method==='POST'){
    const info=request.headers.get('Content-Type')?.startsWith('application/json')?await bodyJSON(request):null;
    const key=info?.key||request.headers.get('X-Memory-Key'),scope=(await digest('christmas-memories|'+family)).slice(0,32);
    if((info?.scope||request.headers.get('X-Memory-Scope'))!==scope)return error('Open Christmas Memories for this household again.',403);
    if(!memoryKey(key))return error('This memory could not be identified.',400);
    let updated;
    if(info){
      if(!['caption','remove'].includes(info.action)||info.action==='caption'&&typeof info.note!=='string')return error('Choose a memory action.',400);
      updated=await changeAlbum(db,family,key,old=>old&&!old.removed?{...old,...(info.action==='remove'?{removed:true}:{note:info.note.trim().slice(0,600)})}:null);
    }else{
      if(!memoryPhotoId(key))return error('Choose a new memory.',400);
      const current=memories(await profile(db,family)).find(row=>row?.key===key);
      if(current)return json({ok:true,key});
      let meta;
      try{const raw=request.headers.get('X-Memory-Metadata')||'';if(raw.length>9000)throw Error();meta=JSON.parse(decodeURIComponent(raw));}catch{return error('This memory could not be read.',400)}
      const clean=(value,size)=>typeof value==='string'?value.trim().slice(0,size):'';
      const date=validMemoryDate(meta?.date)?meta.date:memoryDate();
      const source=clean(meta?.source,40)||'Family memories';
      const uploaded=await uploadMemoryPhoto(request,env,me,key);
      if(!uploaded.ok)return uploaded;
      const entry={key,date,source,prompt:clean(meta?.prompt,140)||'Christmas memory',note:clean(meta?.note,600),seriesKey:clean(meta?.seriesKey,180),entryId:clean(meta?.entryId,180),photoId:key,visibility:'private'};
      updated=await changeAlbum(db,family,key,old=>old?null:entry);
    }
    if(updated==='missing')return error('This memory is unavailable.',404);
    if(updated==='full')return error('The family profile is full.',413);
    if(updated==='retry')return error('Your family is saving another change. Try again.',409);
    return json({ok:true,key});
  }
  if(path===memoryPhotoPath&&method==='POST')return uploadMemoryPhoto(request,env,me);
  if(path.startsWith(memoryPhotoPath+'/')&&method==='GET'){
    if(!env.MEDIA)return error('Private memory photo storage is unavailable.',503);
    const photoId=path.slice(memoryPhotoPath.length+1);
    if(!memoryPhotoId(photoId))return error('This private memory photo is unavailable.',404);
    const record=memories(await profile(db,me.household_id)).find(row=>row&&!row.removed&&(row.photoId===photoId||row.mailPhotoId===photoId));
    if(!record)return error('This private memory photo is unavailable.',404);
    const fromMail=record.mailPhotoId===photoId;
    const object=await env.MEDIA.get(fromMail?`${me.household_id}/mail/${photoId}`:memoryPhotoKey(me.household_id,photoId));
    const mime=object?.httpMetadata?.contentType||'';
    if(!object|| (fromMail?!['image/jpeg','image/png','image/webp'].includes(mime):object.customMetadata?.memoryKey!==record.key||mime!=='image/jpeg'))return error('This private memory photo is unavailable.',404);
    return new Response(object.body,{headers:{
      'Content-Type':mime,'Cache-Control':'private, no-store, max-age=0','Cross-Origin-Resource-Policy':'same-origin',
      'X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; sandbox"
    }});
  }
  // Kid photos and videos live in a PRIVATE R2 bucket, not in D1 or the relatives' list.
  // The ID is random, and the object key is scoped to the authenticated household.
  const mediaMatch=path.match(/^\/api\/private\/media\/([a-f0-9-]{36})$/i);
  if(mediaMatch&&method==='GET'){
    if(!env.MEDIA)return error('Private media storage has not been set up.',503);
    const mediaId=mediaMatch[1].toLowerCase();
    if(!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(mediaId))return error('Invalid media ID.',400);
    const key=`${me.household_id}/mail/${mediaId}`;
    const object=await env.MEDIA.get(key,request.headers.has('range')?{range:request.headers}:undefined);
    if(!object)return error('This private file is unavailable.',404);
    const mime=String(object.httpMetadata?.contentType||object.customMetadata?.mime||'');
    if(!MEDIA_MIMES.has(mime)&&!VOICE_MIMES.has(mime))return error('Unsupported media type.',415);
    const headers=new Headers({'Content-Type':mime,'Cache-Control':'private, no-store, max-age=0','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; sandbox",'Accept-Ranges':'bytes','Cross-Origin-Resource-Policy':'same-origin'});
    let status=200;
    if(request.headers.has('range')&&object.range&&typeof object.range.offset==='number'&&typeof object.range.length==='number'){
      status=206;headers.set('Content-Range',`bytes ${object.range.offset}-${object.range.offset+object.range.length-1}/${object.size}`);
    }
    return new Response(object.body,{status,headers});
  }
  if(path==='/api/private/media'&&method==='POST'){
    if(!await guardLimit(db,'private-media-upload',me.user_id,40,86400000))return error('Too many media uploads today. Please try tomorrow.',429);
    return uploadMailMedia(request,env,me);
  }
  if(path==='/api/private/media/abandon'&&method==='POST'){
    const b=await bodyJSON(request),mediaId=String(b.mediaId||'');
    if(!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(mediaId))return error('Invalid media ID.',400);
    if(!env.MEDIA)return error('Private media storage is not configured.',503);
    // Only remove an unreferenced upload belonging to the signed-in household.
    const rows=await db.prepare("SELECT data FROM records WHERE household_id=? AND kind='mail' AND deleted=0").bind(me.household_id).all();
    if((rows.results||[]).some(r=>r.data&&JSON.parse(r.data).mediaId===mediaId)||memories(await profile(db,me.household_id)).some(row=>row?.mailPhotoId===mediaId&&!row.removed))return error('This media belongs to a saved letter.',409);
    await env.MEDIA.delete(`${me.household_id}/mail/${mediaId.toLowerCase()}`);
    return json({ok:true});
  }
  if(path==='/api/private/mail/delete'&&method==='POST'){
    const b=await bodyJSON(request),messageId=String(b.messageId||'');
    if(!messageId||messageId.length>160)return error('Invalid message.',400);
    const row=await db.prepare("SELECT data FROM records WHERE household_id=? AND kind='mail' AND id=? AND deleted=0").bind(me.household_id,messageId).first();
    if(!row)return error('This letter is unavailable.',404);
    const mail=JSON.parse(row.data||'{}');
    const mediaId=String(mail.mediaId||'');
    if(memoryPhotoId(mediaId)&&env.MEDIA&&!memories(await profile(db,family)).some(row=>row?.mailPhotoId===mediaId&&!row.removed)){
      await env.MEDIA.delete(`${me.household_id}/mail/${mediaId.toLowerCase()}`);
    }
    await db.prepare("UPDATE records SET data=NULL,deleted=1,updated_at=? WHERE household_id=? AND kind='mail' AND id=?").bind(Date.now(),me.household_id,messageId).run();
    return json({ok:true});
  }
  if(path==='/api/auth/recovery/new'&&method==='POST'){
    const b=await bodyJSON(request),password=String(b.password||'');
    const user=await db.prepare('SELECT salt,password_hash FROM users WHERE id=?').bind(me.user_id).first();
    if(!user||!equal(await hashPassword(password,user.salt,env.PASSWORD_PEPPER),user.password_hash))return error('Enter your current password to generate a recovery code.',403);
    const raw=hex(bytes(16)),display=raw.match(/.{4}/g).join('-'),hash=await recoveryDigest(me.email,raw,env.PASSWORD_PEPPER);
    await db.prepare('UPDATE users SET recovery_hash=? WHERE id=?').bind(hash,me.user_id).run();
    return json({ok:true,code:display,message:'Store this code securely. It is shown once, works only once, and replaces any previous recovery code.'});
  }

  if(path==='/api/hunts'&&method==='POST'){
    if(!await guardLimit(db,'hunt-create',ip,30,86400000))return error('Hunt creation limit reached. Try tomorrow.',429);
    const b=await bodyJSON(request),mode=['easy','family','mega','standalone'].includes(b.mode)?b.mode:null;
    if(!mode)return error('Choose Standalone Hunt or Mega Hunt.');
    const photoMode=b.photoMode===true;
    if(photoMode&&!env.MEDIA)return error('Photo Hunt needs private R2 MEDIA storage.',503);
    const title=String(b.title||'').trim().replace(/[<>\x00-\x1f]/g,'').slice(0,65) || (mode==='mega'?'Mega Lights Competition':'Christmas Lights Hunt');
    const theme=String(b.theme||'random'),playMode=b.playMode==='solo'?'solo':'competition';
    const themes=Object.keys(NIGHT_THEMES);
    if(mode==='standalone'&&theme!=='random'&&!themes.includes(theme))return error('Choose a theme or Random Mix.');
    const defaultCharacters=['Mickey Mouse','Winnie-the-Pooh','The Grinch','Snoopy','Olaf'];
    let characters=mode==='mega'?(Array.isArray(b.characters)?b.characters:defaultCharacters):[];
    if(mode==='mega'&&(characters.length!==5||characters.some(x=>typeof x!=='string'||!x.trim()||x.trim().length>40||/[<>\x00-\x1f]/.test(x))||new Set(characters.map(x=>x.trim().toLowerCase())).size!==5))return error('Choose five different characters (up to 40 characters each).');
    // Canonicalize known alternate names before checking for duplicate choices.
    if(mode==='mega'){const aliases={'bumble':'The Abominable Snow Monster','gingerbread-man':'Gingerbread person','winnie-the-pooh-and-piglet':'Winnie-the-Pooh'};characters=characters.map(name=>aliases[decSlug(name)]||name.trim());}
    const huntId=hex(bytes(16)),raw=hex(bytes(16)),now=Date.now();
    if(mode==='mega'&&characters.some(c=>DEC_BASE.filter(Boolean).some(n=>decSlug(c)===decSlug(DEC_REPLACEMENTS[n]||n))||DEC_EXTRA.some(([n,category])=>category!=='Characters'&&n!=='Rudolph'&&decSlug(c)===decSlug(DEC_REPLACEMENTS[n]||n))))return error('Choose characters that are not already fixed Mega clues.');
    if(mode==='mega'&&characters.some(c=>Object.values(PRACTICAL_CLUES).some(v=>decSlug(c)===decSlug(v.name))))return error('Choose characters that are not already fixed Mega clues.');
    if(mode==='mega'&&new Set(characters.map(decSlug)).size!==5)return error('Choose five distinct characters.');
    if(mode==='mega'||mode==='standalone')await ensureHuntHQTables(db);
    if(mode==='mega'&&photoMode){try{await ensureDecemberPhotoCapacity(db)}catch(e){console.error('December Mega photo setup:',e);return error('Photo Hunt setup could not complete safely. Your existing photos were not intentionally changed. Contact the site administrator.',503)}}
    const seasonYear=new Date(now-6*3600000).getUTCFullYear(),seasonMonth=new Date(now-6*3600000).getUTCMonth();
    const expiresAt=mode==='mega'?validMegaDeadline(b.endAt??null,now):now+30*86400000;
    if(expiresAt===null)return error('Choose an end date in the future.',400);
    const startAt=mode==='mega'?(b.startAt??null):null;
    if(startAt!==null&&(!Number.isSafeInteger(startAt)||startAt<=now||startAt>=expiresAt))return error('Choose a future start date before the end date.',400);
    const seed=mode==='mega'?'mega-v4-'+raw+'~'+encodeURIComponent(JSON.stringify({characters,photoMode,...(startAt?{startAt}:{})})):(photoMode?'photo-v1-':'')+raw;
    const storedMode=mode==='mega'?'family':mode==='standalone'?'easy':mode;
    const clues=mode==='standalone'?themedClues(theme,raw,[]).map(({megaIndex,...c})=>c):[];
    const insertHunt=db.prepare('INSERT INTO hunts(id,household_id,mode,seed,created_at,expires_at) VALUES(?,?,?,?,?,?)')
      .bind(huntId,me.household_id,storedMode,seed,now,expiresAt);
    if(mode==='mega'||mode==='standalone'){
      const insertCollection=db.prepare('INSERT INTO hunt_collections(hunt_id,title,kind,theme,play_mode,clues_json,created_at) VALUES(?,?,?,?,?,?,?)')
        .bind(huntId,title,mode,theme,playMode,JSON.stringify(clues),now);
      const inserts=[insertHunt,insertCollection];
      if(mode==='mega'&&playMode!=='solo'&&(b.awards||await db.prepare("SELECT 1 FROM sqlite_master WHERE name='mega_finales'").first())){
        if(b.awards&&(me.role!=='owner'||(accessEnabled&&!adult)))return error('Verify the host account to customize awards.',403);
        let settings;
        try{settings=fresh(b.awards||{mode:"surprise",zone:b.huntZone,items:presets.map(a=>({...a,on:a.on||a.id==="unique"}))})}catch(e){return error(e.message,400)}
        inserts.push(db.prepare('INSERT INTO mega_finales VALUES(?,1,?)').bind(huntId,JSON.stringify(settings)));
      }
      await db.batch(inserts); // atomic: no orphan hunt if migration missing
    }else await insertHunt.run();
    return json({ok:true,hunt:{id:huntId,mode,title,theme,playMode,seed,photoMode,characters,clues,expiresAt,startAt,pending:!!startAt,serverNow:now,endAt:mode==='mega'&&expiresAt!==NO_MEGA_DEADLINE?expiresAt:null,ended:false,clueCount:mode==='mega'?125:mode==='standalone'?clues.length:mode==='family'?16:9,goal:mode==='mega'?100:undefined}});
  }
  if(path==='/api/auth/logout'&&method==='POST'){
    if(accessEnabled){
      await db.prepare('DELETE FROM family_devices WHERE token_hash=?').bind(me.token_hash).run();
      const headers=new Headers({'Set-Cookie':expireCookie});clearAccessCookies(headers);
      return json({ok:true},200,headers);
    }
    await db.prepare('DELETE FROM sessions WHERE token_hash=?').bind(me.token_hash).run();
    return json({ok:true},200,{'Set-Cookie':expireCookie});
  }
  if(path==='/api/auth/invite'&&method==='POST'){
    if(me.role!=='owner')return error('Only a family owner can invite caregivers.',403);
    const token=hex(bytes(32)),hash=await digest(token);
    await db.prepare('INSERT INTO invitations(token_hash,household_id,invited_by,expires_at) VALUES(?,?,?,?)').bind(hash,family,me.user_id,Date.now()+INVITE_LIFE).run();
    return json({inviteUrl:`${url.origin}/?invite=${token}`,expiresInDays:7});
  }
  if(path==='/api/auth/accept'&&method==='POST'){
    const b=await bodyJSON(request),inv=await validInvitation(db,String(b.invite||''));
    if(!inv)return error('Invitation expired or already used.',410);
    const houseId=await acceptInvitation(db,String(b.invite),me.user_id);
    if(accessEnabled){
      const token=await makeSession(db,me.user_id,houseId);
      const account=await session(new Request(url.origin,{headers:{Cookie:cookie(token)}}),db);
      const headers=new Headers({'Set-Cookie':expireCookie});
      await issueFamilyDevice(db,account,headers,accessHelpers,device);
      const pinSet=!!await db.prepare('SELECT 1 FROM surprise_pins WHERE household_id=?').bind(houseId).first();
      return json({ok:true,...await describe(account,{enabled:true,pinSet,idleMinutes:15})},200,headers);
    }
    await db.prepare('UPDATE sessions SET household_id=? WHERE token_hash=?').bind(houseId,me.token_hash).run();
    const newUser=await familyIdentity();
    return json({ok:true,...await who(db,newUser)});
  }
  if(path==='/api/private/amazon-lookup'&&method==='POST'){
    const body=await bodyJSON(request);
    if(typeof body.link!=='string'||body.link.length>2048)return error('Paste an Amazon product link.');
    if(!dataForSeoReady(env))return error('Amazon lookup needs DataForSEO credentials in Cloudflare.',503);
    if(!await checkAmazonLookupLimit(db,family))return error('Amazon lookup limit reached. Try again later.',429);
    const product=await resolveAmazonProduct(body.link).catch(()=>null);
    if(!product)return error('Could not open that Amazon link. Try copying the full product URL from Safari.',422);
    const listing=await fetchAmazonListing(product,env);
    return listing.error?error(listing.error,listing.status):json({ok:true,...listing});
  }
  if(path==='/api/private/price-check'&&method==='POST'){
    const body=await bodyJSON(request),giftId=String(body.giftId||'');
    if(!giftId||giftId.length>160)return error('Select a gift to check.',400);
    // Only the signed-in household's gift URL can be checked. Never accept an arbitrary URL.
    const record=await db.prepare("SELECT data FROM records WHERE household_id=? AND kind='gift' AND id=? AND deleted=0").bind(family,giftId).first();
    if(!record?.data)return error('Gift not found in your family.',404);
    let gift;try{gift=JSON.parse(record.data)}catch{return error('Gift record is unavailable.',422)}
    if(['Bought','Ordered','Arrived','Wrapped'].includes(gift.status))return error('This gift is already purchased.',422);
    let product=detectPriceProduct(gift.link);
    if(!product){
      if(!await guardLimit(db,'price-link-resolution',family,40,3600000))return error('Price refresh limit reached. Try again later.',429);
      product=await resolveAmazonProduct(gift.link).catch(()=>null);
    }
    if(!product)return error('Automatic refresh is not available for this store or product link. Use View at store.',422);
    if(product.store!=='Amazon'&&!gift.watchDeal)return error('Turn on Deal Watch for this gift first.',422);
    if(product.store==='Amazon'&&dataForSeoReady(env)){
      if(!await checkAmazonLookupLimit(db,family))return error('Amazon lookup limit reached. Try again later.',429);
    }else{
      if((product.store==='Amazon'&&!env.KEEPA_API_KEY)||(product.store==='Best Buy'&&!env.BEST_BUY_API_KEY)){
        return error(`${product.store} price lookup has not been configured. Use View at store for now.`,503);
      }
      if(!await guardLimit(db,'price-check',family,50,3600000))return error('Price refresh limit reached for your family. Try again in an hour.',429);
    }
    const quote=await fetchPriceQuote(product,env);
    return quote.error?error(quote.error,quote.status||422):json({ok:true,...quote});
  }
  if(path==='/api/private/state'&&method==='GET'){
    // A shared queued edit must keep its original scope even after the device unlocks.
    const includePrivate=unlocked&&url.searchParams.get('view')!=='shared';
    const rows=await db.prepare("SELECT kind,id,data,deleted,updated_at FROM records WHERE household_id=? AND (? OR kind='profile') ORDER BY updated_at").bind(family,!accessEnabled||includePrivate?1:0).all();
    const records=(rows.results||[]).map(r=>{
      const raw=r.data?JSON.parse(r.data):null;
      return {...r,deleted:!!r.deleted,data:accessEnabled&&r.kind==='profile'?projectFamilyProfile(raw,includePrivate):raw};
    });
    const visibleProfile=records.find(row=>row.kind==='profile')?.data||{};
    const revision=accessEnabled?await digest(JSON.stringify(visibleProfile)):null;
    const reportable=new Set((visibleProfile.holidayPlans?.editorial?.series||[]).filter(r=>r.kind==='kindness'&&!r.projected&&r.visibility!=='private')
      .flatMap(r=>(r.entries||[]).filter(e=>!e.private&&!e.projected&&!e.ref).map(e=>r.key+'|'+e.id)));
    const kindnessReports=reportable.size?(await db.prepare(`SELECT json_extract(data,'$.kindnessReport') AS report FROM records
      WHERE household_id=? AND kind='mail' AND id LIKE 'kindness-%' AND deleted=0`).bind(family).all()).results.map(row=>row.report).filter(id=>reportable.has(id)):[];
    // Thank-yous use only current claims on published wishlist items, in the private view.
    const claims=(!accessEnabled||includePrivate)&&url.searchParams.get('view')!=='shared'
      ?(await db.prepare('SELECT gift_id,name,created_at FROM public_claims WHERE household_id=? ORDER BY gift_id').bind(family).all()).results:[];
    const claimedGiftIds=claims.map(c=>c.gift_id);
    const published=claims.length?await db.prepare('SELECT data FROM public_lists WHERE household_id=?').bind(family).first():null;
    const ideas=new Map((published?JSON.parse(published.data).ideas||[]:[]).map(g=>[String(g.id),g]));
    const thankYouClaims=claims.flatMap(c=>{
      const gift=ideas.get(String(c.gift_id));
      return gift?[{gift_id:c.gift_id,name:c.name,created_at:c.created_at,giftName:gift.name,recipient:gift.recipient}]:[];
    });
    return json(accessEnabled?{records,access:grant,revision,kindnessReports,claimedGiftIds,thankYouClaims}:{records,kindnessReports,claimedGiftIds,thankYouClaims});
  }
  if(path==='/api/private/gift-metadata'&&method==='POST'){
    const {id:giftId,expected,title,image}=await bodyJSON(request);
    if(typeof giftId!=='string'||!giftId||giftId.length>160||!expected||typeof expected!=='object'||Array.isArray(expected))return error('Invalid gift preview.');
    const snapshot=JSON.stringify(expected);
    if(snapshot.length>740000)return error('Invalid gift preview.');
    const existing=await db.prepare("SELECT data FROM records WHERE household_id=? AND kind='gift' AND id=? AND deleted=0").bind(family,giftId).first();
    if(!existing||existing.data!==snapshot)return error('The gift changed while the preview was loading.',409);
    const updated={...JSON.parse(existing.data)};
    const name=typeof title==='string'?title.trim().slice(0,160):'';
    if(name&&typeof updated.name==='string'&&updated.name.startsWith('Gift idea from '))updated.name=name;
    if(typeof image==='string'&&image.length<=2048&&!updated.image&&!updated.illustration){
      try{const url=new URL(image);if(['http:','https:'].includes(url.protocol)&&!url.username&&!url.password)updated.image=url.href}catch{}
    }
    updated.updatedAt=new Date().toISOString();
    const result=await db.prepare("UPDATE records SET data=?,updated_at=? WHERE household_id=? AND kind='gift' AND id=? AND deleted=0 AND data=?")
      .bind(JSON.stringify(updated),Date.now(),family,giftId,existing.data).run();
    if(!result.meta.changes)return error('The gift changed while the preview was loading.',409);
    return json({ok:true,gift:updated});
  }
  if(path==='/api/private/write'&&method==='POST'){
    const b=await bodyJSON(request),kind=String(b.kind||''),recordId=String(b.id||'');
    if(!['gift','mail','profile'].includes(kind)||!recordId||recordId.length>160)return error('Invalid record.');
    if(kind==='profile'&&recordId!=='main')return error('Invalid profile.');
    if(!b.deleted&&(!b.data||typeof b.data!=='object'||Array.isArray(b.data)))return error('Invalid data.');
    if(kind==='profile'&&b.deleted)return error('Cannot delete family settings.');
    if(accessEnabled&&kind!=='profile'&&(!unlocked||b.deleted&&!adult))return error('Unlock surprises and verify any destructive change.',403);
    if(accessEnabled&&kind==='profile'){
      const existing=await db.prepare("SELECT data FROM records WHERE household_id=? AND kind='profile' AND id='main' AND deleted=0").bind(family).first();
      if(!existing)return error('Family profile is unavailable.',404);
      const writePrivate=unlocked&&b.scope!=='shared';
      const original=JSON.parse(existing.data), projected=projectFamilyProfile(original,writePrivate);
      if(b.revision!==await digest(JSON.stringify(projected)))return error('Your family updated these plans. Refresh before trying again.',409);
      let merged;
      try{merged=mergeFamilyProfile(original,b.data,{unlocked:writePrivate,adult:adult&&writePrivate,preserveMissing:b.preserveMissing===true})}catch(e){return error(e.message,403)}
      if(writePrivate&&!await validNewMemoryPhotos(env,family,original,merged))return error('This private memory photo is unavailable.',422);
      const payload=JSON.stringify(merged);
      if(payload.length>740000)return error('The updated family profile is too large.');
      const changed=await db.prepare("UPDATE records SET data=?,updated_at=? WHERE household_id=? AND kind='profile' AND id='main' AND data=?").bind(payload,Date.now(),family,existing.data).run();
      if(!changed.meta.changes)return error('Your family updated these plans. Refresh before trying again.',409);
      if(adult&&writePrivate&&typeof merged.familyName==='string'&&merged.familyName.trim())await db.prepare('UPDATE households SET name=? WHERE id=?').bind(merged.familyName.trim().slice(0,70),family).run();
      return json({ok:true,revision:await digest(JSON.stringify(projectFamilyProfile(merged,writePrivate)))});
    }
    const payload=b.deleted?null:JSON.stringify(b.data);
    if(accessEnabled&&Object.hasOwn(b,'recoveryUpdatedAt')&&kind!=='profile'){
      if(!adult||!unlocked)return error('Verify your grown-up account first.',403);
      if(payload&&payload.length>740000)return error('This photo or voice message is too large.');
      const expected=b.recoveryUpdatedAt;
      if(expected!==null&&!Number.isSafeInteger(expected))return error('Invalid recovery revision.');
      const statement=expected===null
        ? db.prepare('INSERT INTO records(household_id,kind,id,data,deleted,updated_at) VALUES(?,?,?,?,?,?) ON CONFLICT DO NOTHING').bind(family,kind,recordId,payload,b.deleted?1:0,Date.now())
        : db.prepare('UPDATE records SET data=?,deleted=?,updated_at=? WHERE household_id=? AND kind=? AND id=? AND updated_at=?').bind(payload,b.deleted?1:0,Date.now(),family,kind,recordId,expected);
      const result=await statement.run();
      if(!result.meta.changes)return error('This item changed online. Reopen the pending edits review to compare it again.',409);
      return json({ok:true});
    }
    if(payload&&payload.length>740000)return error('This photo or voice message is too large.');
    const now=Date.now();
    if(kind==='gift'&&b.deleted){
      await db.batch([
        db.prepare(`UPDATE records SET data=NULL,deleted=1,updated_at=?
          WHERE household_id=? AND kind='gift' AND deleted=0
            AND json_extract(data,'$.otherGiftKind')='gift' AND json_extract(data,'$.otherRecipientId')=?
            AND EXISTS (SELECT 1 FROM records AS recipient WHERE recipient.household_id=? AND recipient.kind='gift'
              AND recipient.id=? AND recipient.deleted=0 AND json_extract(recipient.data,'$.otherGiftKind')='recipient')`)
          .bind(now,family,recordId,family,recordId),
        db.prepare(`INSERT INTO records(household_id,kind,id,data,deleted,updated_at) VALUES(?,'gift',?,NULL,1,?)
          ON CONFLICT(household_id,kind,id) DO UPDATE SET data=NULL,deleted=1,updated_at=excluded.updated_at`)
          .bind(family,recordId,now)
      ]);
      return json({ok:true});
    }
    const otherParent=kind==='gift'&&b.data?.otherGiftKind==='gift'?String(b.data.otherRecipientId||''):null;
    await db.prepare(`INSERT INTO records(household_id,kind,id,data,deleted,updated_at)
      SELECT ?,?,?,?,?,? WHERE ? IS NULL OR EXISTS (
        SELECT 1 FROM records WHERE household_id=? AND kind='gift' AND id=? AND deleted=0
          AND json_extract(data,'$.otherGiftKind')='recipient')
      ON CONFLICT(household_id,kind,id) DO UPDATE SET data=excluded.data,deleted=excluded.deleted,updated_at=excluded.updated_at`)
      .bind(family,kind,recordId,payload,b.deleted?1:0,now,otherParent,family,otherParent).run();
    if(kind==='profile'&&!b.deleted){const nm=String(b.data.familyName||'').trim().slice(0,70);if(nm)await db.prepare('UPDATE households SET name=? WHERE id=?').bind(nm,family).run();}
    return json({ok:true});
  }
  if(path==='/api/family/list'&&method==='GET'){
    const row=await db.prepare('SELECT share_id,data FROM public_lists WHERE household_id=?').bind(family).first();
    const claims=await db.prepare('SELECT gift_id,name FROM public_claims WHERE household_id=?').bind(family).all();
    return json({shareId:row?.share_id||null,list:row?JSON.parse(row.data):null,claims:claims.results||[]});
  }
  if(path==='/api/family/publish'&&method==='POST'){
    const b=await bodyJSON(request),ideas=Array.isArray(b.ideas)?b.ideas:[],bag=Array.isArray(b.bag)?b.bag:[];
    if(ideas.length+bag.length>250)return error('Too many gifts.');
    const current=await db.prepare("SELECT id,data FROM records WHERE household_id=? AND kind='gift' AND deleted=0").bind(family).all();
    const gifts=new Map((current.results||[]).map(r=>[r.id,JSON.parse(r.data)]).filter(([,gift])=>!gift.otherGiftKind));
    const p=await profile(db,family);
    const guide=projectGuide(p,gifts,{...b,ideas,bag});
    if(b.previewHash&&b.previewHash!==await digest(JSON.stringify(guide)))return error('The list changed. Refresh and review it before sharing.',409);
    const data={...guide,updatedAt:new Date().toISOString()};
    const existing=await db.prepare('SELECT share_id FROM public_lists WHERE household_id=?').bind(family).first();
    const shareId=existing?.share_id||id();
    await db.prepare(`INSERT INTO public_lists(household_id,share_id,data,updated_at) VALUES(?,?,?,?) ON CONFLICT(household_id) DO UPDATE SET data=excluded.data,updated_at=excluded.updated_at`).bind(family,shareId,JSON.stringify(data),Date.now()).run();
    // Claims are attached to wishlist items only. Remove obsolete claims when unpublished.
    const oldClaims=await db.prepare('SELECT gift_id FROM public_claims WHERE household_id=?').bind(family).all();
    const allowed=new Set(data.ideas.map(g=>g.id));
    for(const claim of oldClaims.results||[]){if(!allowed.has(claim.gift_id))await db.prepare('DELETE FROM public_claims WHERE household_id=? AND gift_id=?').bind(family,claim.gift_id).run();}
    return json({ok:true,shareId,list:data});
  }
  if(path==='/api/family/release'&&method==='POST'){
    const b=await bodyJSON(request);
    await db.prepare('DELETE FROM public_claims WHERE household_id=? AND gift_id=?').bind(family,String(b.giftId||'')).run();return json({ok:true});
  }
  return error('Not found.',404);
}
export default {
  async fetch(request,env){
    const url=new URL(request.url);
    if(['/api/near/events','/api/near/import'].includes(url.pathname)){
      try{return await handleNearEvents(request,env,url)}catch{return json({error:'Local event discovery is temporarily unavailable.'},503)}
    }
    if(url.pathname.startsWith('/api/')){
      try{return await handleApi(request,env,url)}catch(e){console.error('Santa HQ API:',request.method,url.pathname.startsWith('/api/calendar/')?'calendar':url.pathname,e);if(e instanceof SyntaxError)return error('Invalid JSON.',400);if(['Request is too large.','Invalid request body.'].includes(e?.message))return error(e.message,400);return error('An unexpected server error occurred.',500)}
    }
    const response=await env.ASSETS.fetch(request);
    const headers=new Headers(response.headers);
    headers.set('X-Content-Type-Options','nosniff');headers.set('Referrer-Policy','strict-origin-when-cross-origin');
    return new Response(response.body,{status:response.status,statusText:response.statusText,headers});
  }
};
