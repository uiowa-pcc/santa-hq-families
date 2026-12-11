import { changeAlbum, memoryDate } from './memory-album-api.js';
import { projectKidsTraditions } from './family-access.js';
const COOKIE='__Host-santa_kid';
const TTL=12*3600;
const decorationKeys=new Set(['bow','star','heart','flake','peppermint','bell']);
const toyType=value=>['train','bear'].includes(value)?value:'horse';
const careFlags=['pet','feed','water','brush','happy'];
const toyColor=value=>[0,1,2].includes(value)?value:0;
function decorations(value){
 return (Array.isArray(value)?value:[]).slice(0,40).filter(p=>p&&decorationKeys.has(p.key)&&Number.isFinite(p.x)&&Number.isFinite(p.y)).map(({key,x,y})=>({key,x:Math.max(14,Math.min(86,x)),y:Math.max(14,Math.min(84,y))}));
}
const formats=new Set(['audio','drawing','text']);
const kidCookie=(value,age)=>`${COOKIE}=${value}; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=${age}`;
export function kidToken(request){
 return (request.headers.get('Cookie')||'').match(/(?:^|;\s*)__Host-santa_kid=([a-f0-9]{64})(?:;|$)/)?.[1]||'';
}
export async function handleKids(request,env,url,helpers){
 const {json,error,session,digest,hex,bytes,bodyJSON,profile,id,guardLimit,expireCookie,uploadMailMedia,ip,accessEnabled,device,revokeAccess}=helpers;
 const path=url.pathname,method=request.method,db=env.DB,now=Date.now();
 if(path==='/api/kids/enter'&&method==='POST'){
  const parent=accessEnabled?device:await session(request,db);
  if(!parent)return error('A grown-up must sign in first.',401);
  const token=hex(bytes(32)),tokenHash=await digest(token);
  if(accessEnabled){
   await revokeAccess(db,parent);
   const headers=new Headers();await retireKidsSession(request,db,digest,headers);
   await db.prepare('INSERT INTO kid_sessions(token_hash,household_id,user_id,expires_at) VALUES(?,?,?,?)').bind(tokenHash,parent.household_id,parent.user_id,now+TTL*1000).run();
   headers.append('Set-Cookie',kidCookie(token,TTL));
   return json({ok:true},200,headers);
  }
  await db.batch([
   db.prepare('DELETE FROM kid_sessions WHERE expires_at<=?').bind(now),
   db.prepare('INSERT INTO kid_sessions(token_hash,household_id,user_id,expires_at) SELECT ?,household_id,user_id,? FROM sessions WHERE token_hash=? AND expires_at>?').bind(tokenHash,now+TTL*1000,parent.token_hash,now),
   db.prepare('DELETE FROM sessions WHERE token_hash=?').bind(parent.token_hash)
  ]);
  const headers=new Headers();headers.append('Set-Cookie',kidCookie(token,TTL));headers.append('Set-Cookie',expireCookie);
  return json({ok:true},200,headers);
 }
 const token=kidToken(request);
 const childSession=token&&await db.prepare('SELECT k.household_id,k.user_id FROM kid_sessions k JOIN memberships m ON m.household_id=k.household_id AND m.user_id=k.user_id WHERE k.token_hash=? AND k.expires_at>?').bind(await digest(token),now).first();
 if(!childSession)return error('Ask a grown-up to open Kids View.',401);
 const household=childSession.household_id;
 const familyExit=!!device&&device.household_id===household&&device.user_id===childSession.user_id;
 if(path==='/api/kids/exit'&&method==='POST'){
  if(!familyExit)return error('Ask a grown-up to authorize family access on this device.',403);
  await revokeAccess(db,device);
  const headers=new Headers();await retireKidsSession(request,db,digest,headers);
  return json({ok:true},200,headers);
 }
 const p=await profile(db,household);
 const noProfiles=Array.isArray(p.children)&&!p.children.length&&p.child1===''&&p.child2==='';
 const children=(noProfiles?[]:Array.isArray(p.children)&&p.children.length?p.children:[{id:'1',name:p.child1,icon:'elf-pink-girl'},{id:'2',name:p.child2,icon:'elf-green-boy'}])
  .filter(c=>c&&/^[1-6]$/.test(String(c.id))).slice(0,6).map(c=>({id:String(c.id),name:String(c.name||'Little elf').slice(0,50),icon:/^elf-[a-z-]+$/.test(c.icon)?c.icon:'elf-mint'}));
 const hasChild=value=>children.some(c=>c.id===value);
 const kindAct=(seriesKey,entryId)=>{
  const row=p.holidayPlans?.editorial?.series?.find(r=>r.key===seriesKey&&r.kind==='kindness'&&r.visibility!=='private'&&!r.projected);
  const entry=row?.entries?.find(e=>e.id===entryId&&!e.private&&!e.projected&&!e.ref&&e.status==='done');
  return typeof entry?.title==='string'?entry.title.slice(0,120):'';
 };
 const reportId=async(seriesKey,entryId)=>'kindness-'+await digest(JSON.stringify([household,seriesKey,entryId]));
 if(path==='/api/kids/kindness-post'&&method==='GET'){
  const seriesKey=url.searchParams.get('series'),entryId=url.searchParams.get('entry');
  const title=kindAct(seriesKey,entryId);
  if(!title)return error('This act is unavailable.',404);
  const existing=await db.prepare("SELECT id FROM records WHERE household_id=? AND kind='mail' AND id=? AND deleted=0").bind(household,await reportId(seriesKey,entryId)).first();
  return json({title,reported:!!existing});
 }
 if(path==='/api/kids/view'&&method==='GET'){
  if(noProfiles&&!url.searchParams.has('child'))return json({children:[],selected:'',familyExit,letters:[],preferences:{}});
  const selected=url.searchParams.get('child')||children[0]?.id;
  if(!hasChild(selected))return error('Choose a traveler.',400);
  const {results=[]}=await db.prepare(`SELECT r.id,r.updated_at,json_extract(r.data,'$.reply') AS reply, o.reply AS opened
   FROM records r LEFT JOIN kid_opened_letters o ON o.household_id=r.household_id AND o.message_id=r.id
   WHERE r.household_id=? AND r.kind='mail' AND r.deleted=0 AND CAST(json_extract(r.data,'$.kid') AS TEXT)=?
   AND json_type(r.data,'$.reply')='text' AND length(trim(json_extract(r.data,'$.reply')))>0 ORDER BY r.updated_at DESC`).bind(household,selected).all();
  const deliveries=await db.prepare(`SELECT json_extract(data,'$.type') AS status FROM records
   WHERE household_id=? AND kind='mail' AND deleted=0 AND CAST(json_extract(data,'$.kid') AS TEXT)=?
   AND json_extract(data,'$.type') IN ('Toy creation awaiting approval','Toy creation delivered to Santa')
   ORDER BY updated_at DESC LIMIT 1`).bind(household,selected).first();
  const saved=await db.prepare('SELECT data FROM kid_preferences WHERE household_id=? AND child_id=?').bind(household,selected).first();
  return json({children,selected,familyExit,traditions:projectKidsTraditions(p),toyDelivery:deliveries?.status||'',scope:(await digest('kid-activity|'+household)).slice(0,32),letters:results.map(r=>({id:r.id,date:r.updated_at,text:r.reply.slice(0,650),unread:r.opened!==r.reply})),preferences:saved?JSON.parse(saved.data):{}});
 }
 if(path==='/api/kids/preferences'&&method==='POST'){
  const body=await bodyJSON(request);
  if(!hasChild(body.child))return error('Choose a traveler.',400);
  // Merge snapshots by highest earned level, including retries and older clients.
  const level=(row,key)=>`CASE WHEN json_extract(${row},'$.${key}')=1 THEN 3
   ELSE COALESCE(json_extract(${row},'$.careLevels.${key}'),0) END`;
  const highest=key=>`MAX(${level('kid_preferences.data',key)},${level('excluded.data',key)})`;
  const flags=careFlags.map(key=>`'$.${key}',json(CASE WHEN ${highest(key)}>=3 THEN 'true' ELSE 'false' END)`).join(',');
  const levels=careFlags.map(key=>`'${key}',${highest(key)}`).join(',');
  const previousCare=`${flags},'$.careLevels',json_object(${levels})`;
  if(body.careOnly===true||body.stableBowOnly===true){
   if(body.scope!==(await digest('kid-activity|'+household)).slice(0,32))return error('Open Kids View again to save care.',403);
   if(body.stableBowOnly===true){
    const coords=body.stableBow;
    const stableBow=Array.isArray(coords)&&coords.length===2&&coords.every(Number.isFinite)?
     [Math.max(.22,Math.min(.81,coords[0])),Math.max(.35,Math.min(.73,coords[1]))]:null;
    await db.prepare(`INSERT INTO kid_preferences(household_id,child_id,data) VALUES(?,?,?)
     ON CONFLICT(household_id,child_id) DO UPDATE SET data=json_set(kid_preferences.data,'$.stableBow',json_extract(excluded.data,'$.stableBow'))`).bind(household,body.child,JSON.stringify({stableBow})).run();
    return json({ok:true});
   }
   const careLevels=Object.fromEntries(careFlags.map(key=>{
    const value=body.careLevels?.[key];
    return [key,body[key]===true?3:Number.isInteger(value)?Math.max(0,Math.min(3,value)):0];
   }));
   const care={...Object.fromEntries(careFlags.map(key=>[key,careLevels[key]===3])),careLevels};
   await db.prepare(`INSERT INTO kid_preferences(household_id,child_id,data) VALUES(?,?,?)
    ON CONFLICT(household_id,child_id) DO UPDATE SET data=json_set(kid_preferences.data,${previousCare})`).bind(household,body.child,JSON.stringify(care)).run();
   return json({ok:true});
  }
  const data={type:toyType(body.type),color:toyColor(body.color),bow:body.bow===true,star:body.star===true,feed:body.feed===true,brush:body.brush===true,sound:body.sound===true,story:[0,1,2].includes(body.story)?body.story:-1};
  if(Array.isArray(body.pieces))data.pieces=decorations(body.pieces);
  data.toys=(Array.isArray(body.toys)?body.toys:[]).slice(0,20).filter(t=>t&&typeof t==='object').map(t=>({type:toyType(t.type),color:toyColor(t.color),pieces:decorations(t.pieces)}));
  data.sleigh=body.sleigh===true;data.water=body.water===true;data.pet=body.pet===true;data.happy=body.happy===true;
  data.accessory=['bow','bell'].includes(body.accessory)?body.accessory:'';
  await db.prepare(`INSERT INTO kid_preferences(household_id,child_id,data) VALUES(?,?,?) ON CONFLICT(household_id,child_id) DO UPDATE SET data=json_set(CASE WHEN json_type(kid_preferences.data,'$.stableBow') IS NULL THEN excluded.data
   ELSE json_set(excluded.data,'$.stableBow',json_extract(kid_preferences.data,'$.stableBow')) END,${previousCare})`).bind(household,body.child,JSON.stringify(data)).run();
  return json({ok:true});
 }
 if(path==='/api/kids/open-letter'&&method==='POST'){
  const body=await bodyJSON(request);
  if(!hasChild(body.child))return error('Choose a traveler.',400);
  const message=await db.prepare(`SELECT json_extract(data,'$.reply') AS reply FROM records WHERE household_id=? AND kind='mail' AND id=? AND deleted=0 AND CAST(json_extract(data,'$.kid') AS TEXT)=?`).bind(household,String(body.id||''),body.child).first();
  if(typeof message?.reply!=='string'||!message.reply.trim())return error('This letter is unavailable.',404);
  await db.prepare('INSERT INTO kid_opened_letters(household_id,message_id,reply) VALUES(?,?,?) ON CONFLICT(household_id,message_id) DO UPDATE SET reply=excluded.reply').bind(household,body.id,message.reply).run();
  return json({text:message.reply.slice(0,650)});
 }
 if(['/api/kids/message','/api/kids/media-message','/api/kids/voice-message'].includes(path)&&method==='POST'){
  const voice=path.endsWith('/voice-message'),binary=voice||path.endsWith('/media-message');
  const body=binary?{child:request.headers.get('X-Santa-Child')}:await bodyJSON(request);
  if(!hasChild(body.child))return error('Choose a traveler.',400);
  const submission=binary?request.headers.get(voice?'X-Santa-Voice-Id':'X-Santa-Photo-Id'):null;
  if(voice&&!submission)return error('Record a new message first.',400);
  const report=voice?null:binary?request.headers.get('X-Santa-Kindness-Report'):body.kindnessReport;
  let kindKey='';
  if(report!=null){
   const parts=typeof report==='string'?report.split('|'):[];
   if(parts.length!==2||parts.some(part=>!part||part.length>180)||!kindAct(...parts))return error('This act is unavailable.',404);
   if(binary&&!submission||!binary&&body.format!=='text')return error('Choose a message type.',400);
   kindKey=report;
  }
  let messageId=id(),note='';
  if(submission!==null){
   if(!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(submission)||!request.headers.get('Content-Type')?.startsWith(voice?'audio/':'image/'))return error(voice?'Record a new message first.':'Choose a photo again.',400);
   try{note=decodeURIComponent(request.headers.get('X-Santa-Photo-Message')||'').trim().slice(0,450)}
   catch{return error('This message could not be read.',400)}
   messageId=(voice?'voice-':'photo-')+await digest(JSON.stringify([household,body.child,submission]));
  }
  if(kindKey)messageId=await reportId(...kindKey.split('|'));
  const saveMemory=binary&&!voice&&request.headers.get('X-Santa-Save-Memory')==='1';
  if(saveMemory&&!submission)return error('Choose the photo again to save it to your album.',400);
  async function receipt(message,status){
   if(!saveMemory)return json({ok:true,id:messageId},status);
   if(!message?.mediaId||message.format!=='photo')return error('This photo is unavailable for Christmas Memories.',404);
   const key='mail-'+messageId;
   const result=await changeAlbum(db,household,key,old=>old?null:{
    key,mailPhotoId:message.mediaId,date:memoryDate(new Date(message.createdAt)),source:kindKey?'Acts of Kindness':'North Pole Post',
    prompt:kindKey?kindAct(...kindKey.split('|')):'A photo for Santa',note:message.text||'',visibility:'private'
   });
   if(result!=='saved'&&result!=='unchanged')return error('The letter is saved. Tap Send again to finish adding it to Christmas Memories.',409);
   return json({ok:true,id:messageId,memorySaved:true},status);
  }
  if(submission||kindKey){
   const existing=await db.prepare("SELECT data,deleted FROM records WHERE household_id=? AND kind='mail' AND id=?").bind(household,messageId).first();
   if(existing?.deleted)return error('This letter has been removed.',409);
   if(existing)return receipt(JSON.parse(existing.data||'{}'),200);
  }
  if(!await guardLimit(db,'kids-message',household,60,86400000))return error('The mailbox is full today. Try again tomorrow.',429);
  const message={id:messageId,kid:body.child,type:'Say hello',text:'',format:'text',media:'',mediaId:'',mediaMime:'',createdAt:new Date(now).toISOString(),read:false,reply:''};
  if(kindKey)message.kindnessReport=kindKey;
  if(binary){
   const uploaded=await uploadMailMedia(request,env,childSession,voice);
   if(!uploaded.ok)return uploaded;
   const m=await uploaded.json();
   Object.assign(message,{format:m.format,mediaId:m.mediaId,mediaMime:m.mime,text:note});
  }else{
   if(!formats.has(body.format))return error('Choose a message type.',400);
   message.format=body.format;
   if(body.format==='text'){
    message.text=String(body.text||'').trim().slice(0,450);
    if(!message.text)return error('Write a message first.',400);
   }else{
    const mime=body.format==='drawing'?/^data:image\/(png|webp|jpeg);base64,[a-z0-9+/=]+$/i:/^data:audio\/(mp4|x-m4a|webm|ogg|mpeg|wav|aac)(?:;\s*codecs=[a-z0-9.\"-]+)?;base64,[a-z0-9+/=]+$/i;
    if(typeof body.media!=='string'||body.media.length>700000||!mime.test(body.media))return error('This recording or drawing could not be saved.',400);
    message.media=body.media;
    if(body.format==='drawing'&&body.toyRequest===true)message.type='Toy creation awaiting approval';
   }
  }
  try{
   const result=await db.prepare("INSERT INTO records(household_id,kind,id,data,deleted,updated_at) VALUES(?,'mail',?,?,0,?)"+(submission||kindKey?' ON CONFLICT(household_id,kind,id) DO NOTHING':'')).bind(household,messageId,JSON.stringify(message),now).run();
   if((submission||kindKey)&&result.meta.changes===0){
    if(message.mediaId)await env.MEDIA.delete(`${household}/mail/${message.mediaId}`).catch(()=>{});
    const existing=await db.prepare("SELECT data FROM records WHERE household_id=? AND kind='mail' AND id=? AND deleted=0").bind(household,messageId).first();
    return receipt(existing?JSON.parse(existing.data):null,200);
   }
  }catch(error){
   if(message.mediaId)await env.MEDIA.delete(`${household}/mail/${message.mediaId}`).catch(()=>{});
   throw error;
  }
  return receipt(message,201);
 }
 return error('Not found.',404);
}
export async function retireKidsSession(request,db,hash,headers){
 const token=kidToken(request);if(!token)return;
 await db.prepare('DELETE FROM kid_sessions WHERE token_hash=?').bind(await hash(token)).run();
 headers.append('Set-Cookie',kidCookie('',0));
}
