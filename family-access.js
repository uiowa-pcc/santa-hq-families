const names={device:'__Host-santa_family',unlock:'__Host-santa_surprises',adult:'__Host-santa_verify'};
const allowedIdle=[2,5,15,30];
const minute=60000, deviceAge=14*86400, unlockAge=120*60, adultAge=5*60;
const readToken=(request,name)=>(request.headers.get('Cookie')||'').match(new RegExp('(?:^|;\\s*)'+names[name]+'=([a-f0-9]{64})(?:;|$)'))?.[1]||'';
const cookie=(name,token,age)=>names[name]+'='+token+'; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age='+age;
const pinOK=value=>typeof value==='string'&&/^\d{4}$/.test(value);
const array=value=>Array.isArray(value)?value:[];
const object=value=>value&&typeof value==='object'&&!Array.isArray(value)?value:{};

export const familyAccessEnabled=env=>env.FAMILY_ACCESS_ENABLED==='1';
export function clearAccessCookies(headers){
 for(const name of Object.keys(names))headers.append('Set-Cookie',cookie(name,'',0));
}
export async function familyDevice(request,db,digest){
 const token=readToken(request,'device');if(!token)return null;
 return db.prepare(`SELECT d.token_hash,d.user_id,d.household_id,d.idle_minutes,d.expires_at,d.access_epoch,m.role,u.email,u.email_verified_at,u.verification_required,h.name AS family_name
   FROM family_devices d JOIN memberships m ON (m.user_id,m.household_id)=(d.user_id,d.household_id)
   JOIN users u ON u.id=d.user_id JOIN households h ON h.id=d.household_id
   WHERE d.token_hash=? AND d.expires_at>? AND (u.verification_required=0 OR u.email_verified_at IS NOT NULL)`).bind(await digest(token),Date.now()).first();
}
export async function accessState(request,db,device,digest,kids){
 const pin=await db.prepare('SELECT revision FROM surprise_pins WHERE household_id=?').bind(device.household_id).first();
 const unlock=readToken(request,'unlock'), adult=readToken(request,'adult'), now=Date.now();
 const [grant,check]=await Promise.all([
  !kids&&unlock&&pin?db.prepare('SELECT idle_until,expires_at FROM surprise_unlocks WHERE device_hash=? AND token_hash=? AND pin_revision=? AND idle_until>? AND expires_at>?').bind(device.token_hash,await digest(unlock),pin.revision,now,now).first():null,
  !kids&&adult?db.prepare('SELECT expires_at FROM family_adult_checks WHERE device_hash=? AND token_hash=? AND expires_at>?').bind(device.token_hash,await digest(adult),now).first():null
 ]);
 return {enabled:true,pinSet:!!pin,unlocked:!!grant,adult:!!check,idleMinutes:device.idle_minutes,until:grant?Math.min(grant.idle_until,grant.expires_at):0};
}
export async function revokeAccess(db,device){
 await db.batch([db.prepare('UPDATE family_devices SET access_epoch=access_epoch+1 WHERE token_hash=?').bind(device.token_hash),...['surprise_unlocks','family_adult_checks'].map(table=>db.prepare('DELETE FROM '+table+' WHERE device_hash=?').bind(device.token_hash))]);
}
export async function issueFamilyDevice(db,user,headers,{digest,hex,bytes},oldDevice){
 const token=hex(bytes(32)), now=Date.now();
 const batch=[
  db.prepare('DELETE FROM family_devices WHERE expires_at<=?').bind(now),
  db.prepare('INSERT INTO family_devices(token_hash,user_id,household_id,expires_at) VALUES(?,?,?,?)').bind(await digest(token),user.user_id,user.household_id,now+deviceAge*1000),
  db.prepare('DELETE FROM sessions WHERE token_hash=?').bind(user.token_hash)
 ];
 if(oldDevice)batch.push(db.prepare('DELETE FROM family_devices WHERE token_hash=?').bind(oldDevice.token_hash));
 await db.batch(batch);
 clearAccessCookies(headers);
 headers.append('Set-Cookie',cookie('device',token,deviceAge));
}
async function throttle(db,digest,key,max,period){
 const now=Date.now(), edge=now-period;
 // Each bucket is atomically consumed, including concurrent requests.
 const row=await db.prepare(`INSERT INTO auth_limits(key,attempts,window_started) VALUES(?,1,?)
   ON CONFLICT(key) DO UPDATE SET
    attempts=CASE WHEN window_started<=? THEN 1 ELSE attempts+1 END,
    window_started=CASE WHEN window_started<=? THEN excluded.window_started ELSE window_started END
   WHERE window_started<=? OR attempts<?
   RETURNING attempts`).bind(await digest(key),now,edge,edge,edge,max).first();
 return !!row;
}
export async function handleFamilyAccess(request,env,path,device,state,h){
 const db=env.DB, now=Date.now();
 const {bodyJSON,json,error,digest,hex,bytes,hashPassword,equal,ip}=h;
 if(!device)return error('Sign in to your family to continue.',401);
 if(path==='/api/access/status'&&request.method==='GET')return json(state);
 if(request.method!=='POST')return error('Method not allowed.',405);
 if(path==='/api/access/lock'){
  await revokeAccess(db,device);
  const headers=new Headers();headers.append('Set-Cookie',cookie('unlock','',0));headers.append('Set-Cookie',cookie('adult','',0));
  return json({ok:true},200,headers);
 }
 if(h.kids)return error('Return to family Home first.',403);
 const b=await bodyJSON(request);
 if(path==='/api/access/verify'){
  if(!await throttle(db,digest,'adult:'+device.user_id,7,15*minute)||!await throttle(db,digest,'adult-ip:'+ip,30,15*minute))return error('Too many attempts. Try again later.',429);
  const row=await db.prepare('SELECT salt,password_hash,locked_until FROM users WHERE id=?').bind(device.user_id).first();
  if(!row||row.locked_until>now||typeof b.password!=='string'||b.password.length>128||!equal(await hashPassword(b.password,row.salt,env.PASSWORD_PEPPER),row.password_hash))return error('Enter your current account password.',403);
  const token=hex(bytes(32));
  const verified=await db.prepare(`INSERT INTO family_adult_checks(device_hash,token_hash,expires_at)
   SELECT token_hash,?,? FROM family_devices WHERE token_hash=? AND access_epoch=? AND expires_at>?
   ON CONFLICT(device_hash) DO UPDATE SET token_hash=excluded.token_hash,expires_at=excluded.expires_at RETURNING device_hash`).bind(await digest(token),now+adultAge*1000,device.token_hash,device.access_epoch,now).first();
  if(!verified)return error('This device was locked. Try again.',409);
  return json({ok:true},200,{'Set-Cookie':cookie('adult',token,adultAge)});
 }
 if(path==='/api/access/settings'){
  if(!state.adult)return error('Verify your grown-up account first.',403);
  if(!allowedIdle.includes(b.minutes))return error('Choose 2, 5, 15 or 30 minutes.');
  await db.prepare('UPDATE family_devices SET idle_minutes=? WHERE token_hash=?').bind(b.minutes,device.token_hash).run();
  await db.prepare('UPDATE surprise_unlocks SET idle_until=MIN(expires_at,?) WHERE device_hash=? AND idle_until>?').bind(now+b.minutes*minute,device.token_hash,now).run();
  return json({ok:true,idleMinutes:b.minutes});
 }
 if(path==='/api/access/activity'){
  if(!state.unlocked)return error('Surprises are locked.',403);
  const token=readToken(request,'unlock'), until=now+device.idle_minutes*minute;
  const grant=await db.prepare(`UPDATE surprise_unlocks SET idle_until=MIN(expires_at,?) WHERE device_hash=? AND token_hash=?
    AND idle_until>? AND expires_at>? RETURNING idle_until`).bind(until,device.token_hash,await digest(token),now,now).first();
  return grant?json({ok:true,until:grant.idle_until}):error('Surprises are locked.',403);
 }
 if(!['/api/access/pin','/api/access/unlock'].includes(path))return error('Not found.',404);
 if(typeof env.SURPRISES_PEPPER!=='string'||env.SURPRISES_PEPPER.length<32)return error('Surprises are temporarily unavailable.',503);
 const changing=path.endsWith('/pin');
 if(!pinOK(b.pin))return error('Enter four digits.');
 if(changing&&!state.adult)return error('Verify your grown-up account first.',403);
 const record=await db.prepare('SELECT * FROM surprise_pins WHERE household_id=?').bind(device.household_id).first();
 let revision=record?.revision;
 if(changing){
  const salt=hex(bytes(16)), verifier=await hashPassword(b.pin,salt,env.SURPRISES_PEPPER);
  revision=hex(bytes(16));
  await db.batch([
   db.prepare('INSERT INTO surprise_pins VALUES(?,?,?,?) ON CONFLICT(household_id) DO UPDATE SET salt=excluded.salt,verifier=excluded.verifier,revision=excluded.revision').bind(device.household_id,salt,verifier,revision),
   db.prepare('DELETE FROM surprise_unlocks WHERE device_hash IN (SELECT token_hash FROM family_devices WHERE household_id=?)').bind(device.household_id)
  ]);
 }else{
  if(!record)return error('Ask a grown-up to set up the PIN.',409);
  if(!await throttle(db,digest,'pin-device:'+device.token_hash,5,15*minute)||
     !await throttle(db,digest,'pin-family:'+device.household_id,12,15*minute)||
     !await throttle(db,digest,'pin-ip:'+ip,25,15*minute))return error('Too many attempts. Try again later or ask a grown-up to reset the PIN.',429);
  if(!equal(await hashPassword(b.pin,record.salt,env.SURPRISES_PEPPER),record.verifier))return error('That PIN did not match.',403);
 }
 const token=hex(bytes(32)),until=now+device.idle_minutes*minute;
 const grant=await db.prepare(`INSERT INTO surprise_unlocks(device_hash,token_hash,pin_revision,idle_until,expires_at)
  SELECT ?,?,revision,?,? FROM surprise_pins WHERE household_id=? AND revision=?
  AND EXISTS (SELECT 1 FROM family_devices WHERE token_hash=? AND access_epoch=? AND expires_at>?)
  ON CONFLICT(device_hash) DO UPDATE SET token_hash=excluded.token_hash,pin_revision=excluded.pin_revision,idle_until=excluded.idle_until,expires_at=excluded.expires_at RETURNING device_hash`)
  .bind(device.token_hash,await digest(token),until,now+unlockAge*1000,device.household_id,revision,device.token_hash,device.access_epoch,now).first();
 return grant?json({ok:true,until},200,{'Set-Cookie':cookie('unlock',token,unlockAge)}):error('The PIN changed. Try again.',409);
}

const planLists=['todos','eve','shoppingItems'], editorialLists=['items','nearEvents','series','seriesBooks','seriesCatalog','seriesMemories'];
const seriesKinds=['kindness','storybook','movie','baking','memory','advent'];
const fixedPrivate=item=>item?.private===true||item?.kind==='gift'||item?.source==='gift'||item?.source==='elf'||item?.source==='storybook'||item?.kind==='storybook'&&item?.surprise!==false||item?.kind==='memory'||item?.privateElf===true||item?.art==='elf'||[item?.key,item?.activityKey].some(key=>/^elf[-_:]/i.test(String(key||'')));
const shared=item=>item?.visibility==='family'&&!fixedPrivate(item);
const itemId=(item,key)=>String(item?.[key]??'');
const pick=(value,keys)=>Object.fromEntries(keys.filter(key=>Object.hasOwn(object(value),key)).map(key=>[key,value[key]]));
const sharedFields={
 todos:['id','name','done','date','owner','phase','illustration','createdAt','visibility'],eve:['id','name','done','phase','illustration','createdAt','visibility'],
 shoppingItems:['id','name','done','source','taskId','taskKind','activityKey','illustration','createdAt','visibility','ingredientKey','ingredientUnit','ingredientRefs','seriesRefs','seriesEntryId'],
 traditions:['id','name','notes','event','time','location','zone','date','done','priority','plannerMemory','plannerPhoto','plannerCarry','plannerPrep','visibility'],
 items:['key','activityKey','date','done','bucket','must','prep','note','photo','carry','time','endTime','attendance','travel','travelMinutes','prepMinutes','attendanceDate','attendanceTime','visibility'],
 series:['key','kind','start','visibility','surprise','wrap','number','reveal','effort','cost','favorites','custom','entries','name','lifecycle','previousLifecycle','preferences','countdown','age','category'],seriesBooks:[],seriesCatalog:['key','kind','catalog','title','source','sourceName','year','minutes','rating','mood','age','favorite','must','yieldCount','yieldUnit','notes','steps','prep','ingredients','visibility'],seriesMemories:[],
 nearEvents:['key','name','steps','category','art','age','duration','prep','cost','place','supplies','image','local','event','visibility']
};
function publicHuntPointer(value){
 const item=object(value);
 if(!/^[a-f0-9]{32}$/.test(item.id||''))return null;
 const pointer=pick(item,['id','mode','title','theme','playMode','startAt','endAt','expiresAt','archived','pending','ended']);
 // Only carry public numeric metadata through the family projection.
 if(item.mode==='mega'){
  const count=Number(item.clueCount),goal=Number(item.goal);
  if(count===125||count===30)pointer.clueCount=count;
  if(goal===100||goal===30)pointer.goal=goal;
 }
 return pointer;
}
const primitive=(value,fields)=>Object.fromEntries(Object.entries(pick(value,fields)).filter(([,v])=>['string','number','boolean'].includes(typeof v)));
const strings=rows=>array(rows).filter(value=>typeof value==='string').slice(0,31);
const seriesShared=row=>seriesKinds.includes(row?.kind)&&shared(row);
const seriesGeneric=row=>seriesKinds.includes(row?.kind)&&!seriesShared(row)&&row?.shareGeneric===true&&['storybook','advent'].includes(row.kind);
const genericTitle=row=>row.kind==='storybook'?'Storybook night':'Advent surprise';
function dateInZone(zone){
 try{
  const parts=new Intl.DateTimeFormat('en-CA',{year:'numeric',month:'2-digit',day:'2-digit',timeZone:zone||'UTC'}).formatToParts();
  const part=key=>parts.find(p=>p.type===key)?.value;
  return part('year')+'-'+part('month')+'-'+part('day');
 }catch{return ''}
}
function publicEntry(entry){
 const fields=primitive(entry,['id','date','item','title','steps','group','status','reserved','ready','wrapped','numbered',
  'type','minutes','batches','baked','decorated','packaged','prepText','occasion','time','spontaneous']);
 return {...fields,...(entry?.ref===null?{ref:null}:{}),supplies:strings(entry?.supplies)};
}
function sharedPlanLink(ref,series,items,parent){
 if(typeof ref.activityKey==='string'&&items.some(item=>item.key===ref.activityKey&&item.date))return {activityKey:ref.activityKey};
 if(ref.seriesKey!==parent&&sharedSeriesReference(series,ref))return primitive(ref,['seriesKey','entryId']);
 return null;
}
function publicSeries(item,resolveLink=()=>null){
 const entirelyPrivate=seriesGeneric(item);
 const fields=entirelyPrivate?primitive(item,['key','kind','start','lifecycle']):primitive(item,sharedFields.series);
 const entries=array(item.entries).slice(0,31).flatMap(entry=>{
  if(entry.ref){
   const ref=!entirelyPrivate&&!entry.private&&resolveLink(entry.ref,item.key);
   return ref?[{...primitive(entry,['id','date','reserved']),title:'Linked family activity',ref}]:[];
  }
  if(!entirelyPrivate&&!entry.private)return [publicEntry(entry)];
  if(!entirelyPrivate&&entry.revealGeneric!==true&&!entry.revealOn)return [];
  const today=dateInZone(item.tz);
  const revealed=item.kind==='advent'&&typeof entry.revealOn==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(entry.revealOn)&&today>=entry.revealOn;
  return [{...primitive(entry,['id','date','status']),title:revealed&&typeof entry.title==='string'?entry.title:genericTitle(item),projected:true}];
 });
 if(entirelyPrivate)return {...fields,visibility:'family',projected:true,entries};
 const preferences={...primitive(item.preferences,['mode','count','frequency','end']),weekdays:array(item.preferences?.weekdays).filter(n=>Number.isInteger(n)&&n>=0&&n<=6)};
 return {...fields,preferences,favorites:strings(item.favorites),custom:array(item.custom).filter(e=>!e.private).slice(0,31).map(publicEntry),entries};
}
function publicCatalog(item){
 return {...primitive(item,sharedFields.seriesCatalog),ingredients:array(item.ingredients).slice(0,30).map(row=>primitive(row,['name','amount','unit']))};
}
function sharedSeriesReference(series,ref){
 return typeof ref?.entryId==='string'&&series.some(row=>row.key===ref.seriesKey&&array(row.entries).some(e=>e.id===ref.entryId&&!e.private&&!e.ref));
}
function publicShopping(item,series){
 const visible=ref=>sharedSeriesReference(series,ref);
 return {...primitive(item,sharedFields.shoppingItems),seriesRefs:array(item.seriesRefs).filter(visible).map(ref=>primitive(ref,['seriesKey','entryId'])),ingredientRefs:array(item.ingredientRefs).filter(visible).map(ref=>primitive(ref,['seriesKey','entryId','amount']))};
}
function mergeSharedSeries(existing,item,resolveLink){
 const projected=publicSeries(item,resolveLink), submitted=new Set(array(item.entries).map(e=>e?.id));
 const previous=new Map(array(existing?.entries).filter(e=>submitted.has(e.id)||e.private||e.ref||e.status||e.reserved).map(e=>[e.id,e]));
 for(const e of projected.entries){
  if(e.projected||e.private||typeof e.id!=='string'||!e.id)continue;
  const original=previous.get(e.id);
  if(original?.private||original?.ref&&!resolveLink(original.ref,item.key))continue;
  previous.set(e.id,{...original,...e});
 }
 return {...existing,...projected,entries:[...previous.values()].slice(0,31),
  custom:[...array(existing?.custom).filter(e=>e.private),...projected.custom||[]].slice(0,31)};
}
export function projectKidsTraditions(profile){
 const ed=object(object(profile.holidayPlans).editorial),labels=[];
 for(const row of array(ed.series)){
  if(row.lifecycle&&row.lifecycle!=='active')continue;
  const today=dateInZone(row.tz);
  const entries=array(row.entries).filter(e=>e.date===today&&!e.status&&!e.ref);
  if(row.kind==='kindness'&&seriesShared(row)&&row.reveal===true){
   for(const e of entries)if(!e.private&&typeof e.title==='string'&&e.title.trim())labels.push(e.title.trim().slice(0,120));
  }
  if(row.kind==='storybook'&&row.shareGeneric===true&&entries.length)labels.push('Storybook night');
  if(row.kind==='advent'&&entries.some(e=>e.revealGeneric===true||row.shareGeneric===true))labels.push('Advent surprise');
 }
 return [...new Set(labels)].slice(0,3);
}
function sharedPlanLists(profile){
 const plans=object(profile.holidayPlans), ed=object(plans.editorial);
 const traditions=array(profile.traditions).filter(shared);
 const todos=array(plans.todos).filter(shared),eve=array(plans.eve).filter(shared);
 const nearEvents=array(ed.nearEvents).filter(shared);
 const blockedActivity=new Set([...array(ed.nearEvents).filter(item=>!shared(item)).map(item=>item.key),...array(profile.traditions).filter(item=>!shared(item)).map(item=>'legacy-'+item.id)]);
 const items=array(ed.items).filter(item=>shared(item)&&!blockedActivity.has(item.key)&&!blockedActivity.has(item.activityKey));
 const fullSeries=array(ed.series).filter(seriesShared),series=[...fullSeries,...array(ed.series).filter(seriesGeneric)];
 const seriesCatalog=array(ed.seriesCatalog).filter(item=>shared(item)&&['movie','baking'].includes(item.kind));
 const visibleParents={series:new Set(fullSeries.map(item=>item.key)),todos:new Set(todos.map(item=>item.id)),eve:new Set(eve.map(item=>item.id)),activity:new Set([...items.map(item=>item.key),...traditions.map(item=>'legacy-'+item.id)])};
 const shoppingItems=array(plans.shoppingItems).filter(item=>{
  if(!shared(item)||item.taskId&&!visibleParents[item.taskKind]?.has(item.taskId)||item.activityKey&&!visibleParents.activity.has(item.activityKey))return false;
  if(item.seriesEntryId&&!sharedSeriesReference(fullSeries,{seriesKey:item.taskId,entryId:item.seriesEntryId}))return false;
  const references=[...array(item.seriesRefs),...array(item.ingredientRefs)];
  return item.source!=='tradition'||!references.length||references.some(ref=>sharedSeriesReference(fullSeries,ref));
 });
 return {todos,eve,shoppingItems,traditions,items,nearEvents,series,seriesBooks:[],seriesCatalog,seriesMemories:[]};
}
export function projectFamilyProfile(value,unlocked){
 const profile={...object(value)};
 delete profile.grownupPin;
 if(unlocked)return profile;
 const raw=object(profile.holidayPlans),ed=object(raw.editorial),lists=sharedPlanLists(profile);
 const sharedSeries=lists.series.filter(seriesShared);
 const resolveLink=(ref,parent)=>sharedPlanLink(ref,sharedSeries,lists.items,parent);
 const clean=key=>lists[key].map(item=>key==='series'?publicSeries(item,resolveLink):key==='seriesCatalog'?publicCatalog(item):key==='shoppingItems'?publicShopping(item,sharedSeries):pick(item,sharedFields[key]));
 const zip=/^\d{5}$/.test(ed.nearZip||'')?ed.nearZip:'';
 return {
  ...pick(profile,['familyName','child1','child2']),
  children:array(profile.children).map(child=>pick(child,['id','name','icon','age'])),
  traditions:clean('traditions'),
  holidayPlans:{...(Object.hasOwn(raw,'eve')?{eve:clean('eve')}:{}),todos:clean('todos'),shoppingItems:clean('shoppingItems'),
   hunt:publicHuntPointer(raw.hunt),hunts:array(raw.hunts).map(publicHuntPointer).filter(Boolean),
   editorial:{items:clean('items'),nearEvents:clean('nearEvents'),series:clean('series'),seriesCatalog:clean('seriesCatalog'),nearZip:zip}}
 };
}
function coalesceTraditionShopping(previous,rows){
 const before=new Set(array(previous).map(item=>item.id));
 const merged=[];
 const name=item=>typeof item.name==='string'?item.name.trim().toLowerCase().replace(/\s+/g,' '):'';
 for(const row of array(rows)){
  // Keep existing Shopping IDs and leave pre-existing duplicate or unrelated rows alone.
  const attached=row.source==='tradition'||row.source==='storybook'||row.ingredientRefs?.length;
  const match=!before.has(row.id)&&attached&&name(row)&&merged.find(item=>
   item.visibility===row.visibility&&name(item)===name(row)&&
   (!item.ingredientKey||!row.ingredientKey||item.ingredientKey===row.ingredientKey));
  if(!match){merged.push(row);continue;}
  const joined={...match};
  for(const field of ['seriesRefs','ingredientRefs']){
   const refs=new Map(array(match[field]).map(ref=>[ref.seriesKey+'|'+ref.entryId,ref]));
   for(const ref of array(row[field]))refs.set(ref.seriesKey+'|'+ref.entryId,ref);
   if(refs.size)joined[field]=[...refs.values()];
  }
  if(row.ingredientKey){joined.ingredientKey||=row.ingredientKey;joined.ingredientUnit||=row.ingredientUnit;}
  merged[merged.indexOf(match)]=joined;
 }
 return merged;
}
export function normalizeAdultProfiles(value){
 if(!Array.isArray(value)||value.length>12)throw Error('Enter up to twelve adult names.');
 const ids=new Set();
 return value.map((row,index)=>{
  const adult=typeof row==='string'?{id:'adult-legacy-'+(index+1),name:row}:row;
  if(!adult||typeof adult.name!=='string'||!adult.name.trim()||adult.name.trim().length>50||
     !/^adult-[a-z0-9-]{1,64}$/.test(adult.id)||ids.has(adult.id))throw Error('Enter a name of 50 characters or fewer for each adult.');
  ids.add(adult.id);
  return {id:adult.id,name:adult.name.trim()};
 });
}
export function mergeFamilyProfile(current,incoming,{unlocked,adult,preserveMissing=false}){
 const previous=object(current), next=object(incoming), before=object(previous.holidayPlans), proposed=object(next.holidayPlans);
 const oldEd=object(before.editorial), newEd=object(proposed.editorial);
 const allowed=sharedPlanLists(previous);
 const results={...previous,holidayPlans:{...before,editorial:{...oldEd}}};
 delete results.grownupPin;
 if(unlocked&&adult)for(const field of ['familyName','child1','child2','children','budget1','budget2'])if(Object.hasOwn(next,field))results[field]=next[field];
 if(unlocked&&adult&&Object.hasOwn(next,'adults'))results.adults=normalizeAdultProfiles(next.adults);
 const changes=[];
 function patchList(key,oldRows,newRows,idKey){
  const original=array(oldRows), rows=new Map(original.map(row=>[itemId(row,idKey),row]));
  const visible=new Set(allowed[key].map(row=>itemId(row,idKey)));
  const submitted=new Set();
  for(const item of array(newRows)){
   const id=itemId(item,idKey); if(!id||id.length>180)continue;
   submitted.add(id);
   const existing=rows.get(id);
   if(!unlocked&&(key==='seriesBooks'||key==='seriesMemories'||existing&&!visible.has(id)||!shared(item)))continue;
   if(!unlocked&&key==='series'&&(!seriesShared(item)||item.projected||existing&&!seriesShared(existing)))continue;
   if(!unlocked&&key==='seriesCatalog'&&!['movie','baking'].includes(item.kind))continue;
   if(existing&&!shared(existing)&&shared(item)&&!adult)throw new Error('Verify your grown-up account before sharing a private item.');
   let candidate;
   if(unlocked)candidate={...existing,...item};
   else if(key==='series')candidate=mergeSharedSeries(existing,item,(ref,parent)=>sharedPlanLink(ref,allowed.series.filter(seriesShared),allowed.items,parent));
   else if(key==='seriesCatalog')candidate={...existing,...publicCatalog(item)};
   else if(key==='shoppingItems'){
    const publicRow=publicShopping(item,allowed.series.filter(seriesShared));
    candidate={...existing,...publicRow};
    // New references can point to a series created in the same transaction.
    for(const field of ['seriesRefs','ingredientRefs'])candidate[field]=array(item[field]).map(ref=>primitive(ref,['seriesKey','entryId','amount'])).slice(0,200);
   }else candidate={...existing,...pick(item,sharedFields[key])};
   if(key==='seriesBooks'||key==='seriesMemories')candidate.visibility='private';
   if(key==='seriesMemories'&&existing?.removed)candidate={...existing,visibility:'private'};
   if(fixedPrivate(candidate))candidate.visibility='private';
   rows.set(id,candidate);
   const allowedSeries=key==='shoppingItems'&&existing?allowed.series.filter(seriesShared):null;
   const unchangedShopping=allowedSeries&&JSON.stringify(publicShopping(existing,allowedSeries))===JSON.stringify(publicShopping(item,allowedSeries));
   changes.push({key,id,shared:shared(candidate),unchangedShopping});
  }
  if(unlocked&&adult&&!preserveMissing&&!key.startsWith('series')&&Array.isArray(newRows))for(const [id] of rows)if(!submitted.has(id))rows.delete(id);
  return [...rows.values()];
 }
 results.traditions=patchList('traditions',previous.traditions,next.traditions,'id');
 for(const key of planLists)if(Object.hasOwn(proposed,key))results.holidayPlans[key]=patchList(key,before[key],proposed[key],'id');
 for(const key of editorialLists)if(Object.hasOwn(newEd,key))results.holidayPlans.editorial[key]=patchList(key,oldEd[key],newEd[key],'key');
 if(Object.hasOwn(newEd,'nearZip')&&/^(?:\d{5})?$/.test(newEd.nearZip))results.holidayPlans.editorial.nearZip=newEd.nearZip;
 if(unlocked)for(const field of ['inspiration','pantry'])if(Array.isArray(newEd[field]))results.holidayPlans.editorial[field]=newEd[field];
 // These grown-up drafts are never included in shared or Kids View projections.
 if(unlocked&&typeof proposed.nextYearNotes==='string')results.holidayPlans.nextYearNotes=proposed.nextYearNotes.slice(0,8000);
 if(unlocked&&Object.hasOwn(proposed,'santaLetter')){
  const letter=object(proposed.santaLetter);
  if(typeof letter.recipient==='string'&&typeof letter.message==='string'&&typeof letter.signature==='string'&&typeof letter.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(letter.date)){
   results.holidayPlans.santaLetter={recipient:letter.recipient.slice(0,160),date:letter.date,message:letter.message.slice(0,1600),signature:letter.signature.slice(0,60)};
  }
 }
 if(unlocked&&adult)for(const field of ['hunt','hunts','year'])if(Object.hasOwn(proposed,field))results.holidayPlans[field]=proposed[field];
 if(!unlocked){
  const series=array(results.holidayPlans.editorial.series).filter(seriesShared);
  const checkRef=ref=>series.some(row=>row.key===ref.seriesKey&&array(row.entries).some(e=>e.id===ref.entryId&&!e.private&&!e.ref));
  const changedShopping=new Set(changes.filter(change=>change.key==='shoppingItems').map(change=>change.id));
  for(const item of array(results.holidayPlans.shoppingItems).filter(item=>changedShopping.has(item.id))){
   const prior=array(before.shoppingItems).find(row=>row.id===item.id);
   for(const field of ['seriesRefs','ingredientRefs']){
    if(!Object.hasOwn(item,field))continue;
    item[field]=[...array(prior?.[field]).filter(ref=>!checkRef(ref)),...array(item[field]).filter(checkRef)];
   }
  }
  const nowShared=sharedPlanLists(results);
  if(changes.some(({key,id,shared:visible,unchangedShopping})=>visible&&!unchangedShopping&&!nowShared[key].some(row=>itemId(row,editorialLists.includes(key)?'key':'id')===id)))throw new Error('Choose a family activity or unlock surprises for this item.');
 }
 if(Object.hasOwn(proposed,'shoppingItems')){
  const previousShopping=new Map(array(before.shoppingItems).map(item=>[item.id,item]));
  const hasRefs=item=>item?.seriesRefs?.length||item?.ingredientRefs?.length;
  results.holidayPlans.shoppingItems=coalesceTraditionShopping(before.shoppingItems,results.holidayPlans.shoppingItems.filter(item=>
   item.done||!['tradition','storybook'].includes(item.source)||!hasRefs(previousShopping.get(item.id))||hasRefs(item)));
 }
 return results;
}
