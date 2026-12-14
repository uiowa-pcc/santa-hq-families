const dayFormat=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Chicago',year:'numeric',month:'2-digit',day:'2-digit'});
const dayFor=time=>dayFormat.format(time);
const recapKey=(player,time)=>'night:'+player+':'+dayFor(time);
const text=(value,max)=>typeof value==='string'?value.trim().slice(0,max):'';
const photoHeaders={'Content-Type':'image/jpeg','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin','Content-Security-Policy':"default-src 'none'; sandbox"};

export async function handleMoments(request,env,context){
 const {hunt,player,moderator,action,mediaId,json,error,id,digest,bodyJSON,guardLimit,closed}=context;
 const db=env.DB,huntId=hunt.id,now=Date.now();
 const all=async(sql,...params)=>(await db.prepare(sql).bind(...params).all()).results||[];
 const one=(sql,...params)=>db.prepare(sql).bind(...params).first();
 const write=(sql,...params)=>db.prepare(sql).bind(...params).run();
 // Legacy team photos now use the same social controls as other posts.
 // Only currently shared, live photos in this competition can be social targets.
 const legacyTables=async()=>{
  const rows=await all("SELECT name FROM sqlite_master WHERE type='table' AND name IN ('hunt_team_photos','hunt_captures')");
  return rows.map(row=>row.name);
 };
 const legacySocialReady=async()=>!!await one("SELECT 1 FROM sqlite_master WHERE type='table' AND name='hunt_legacy_photo_comments'");
 const sharedLegacyWhere=table=>table==='hunt_captures'?' AND shared=1 AND team_photo=1 AND removed=0':'';
 const sharedLegacy=async key=>{
  const photoId=key.match(/^legacy:([a-f0-9-]{36})$/)?.[1];
  if(!photoId)return false;
  for(const table of await legacyTables()){
   if(await one('SELECT id FROM '+table+' WHERE hunt_id=? AND id=?'+sharedLegacyWhere(table),huntId,photoId))return true;
  }
  return false;
 };
 if(request.method==='GET'&&action==='media'){
  const media=await one('SELECT m.object_key FROM hunt_moment_media m JOIN hunt_moments p ON p.id=m.moment_id WHERE p.hunt_id=? AND m.id=?',huntId,mediaId);
  if(!media||!env.MEDIA)return error('Photo unavailable.',404);
  const object=await env.MEDIA.get(media.object_key);
  return object?new Response(object.body,{headers:photoHeaders}):error('Photo unavailable.',404);
 }
 if(request.method==='GET'&&!action){
  const legacy=await legacySocialReady();
  const [moments,media,finds,comments,reactions,legacyComments,legacyReactions]=await Promise.all([
   all('SELECT * FROM hunt_moments WHERE hunt_id=? ORDER BY created_at DESC LIMIT 150',huntId),
   all('SELECT m.id,m.moment_id FROM hunt_moment_media m JOIN (SELECT id FROM hunt_moments WHERE hunt_id=? ORDER BY created_at DESC LIMIT 150) p ON p.id=m.moment_id ORDER BY m.position',huntId),
   all('SELECT player_id,source,clue,found_at FROM hunt_moment_finds WHERE hunt_id=? ORDER BY found_at DESC',huntId),
   all('SELECT id,post_key,player_id,text,created_at FROM hunt_moment_comments WHERE hunt_id=? ORDER BY created_at DESC LIMIT 750',huntId),
   all('SELECT post_key,player_id,reaction FROM hunt_moment_reactions WHERE hunt_id=?',huntId),
   legacy?all('SELECT id,post_key,player_id,text,created_at FROM hunt_legacy_photo_comments WHERE hunt_id=? ORDER BY created_at DESC LIMIT 750',huntId):[],
   legacy?all('SELECT post_key,player_id,reaction FROM hunt_legacy_photo_reactions WHERE hunt_id=?',huntId):[]
  ]);
  const legacyKeys=new Set([...legacyComments,...legacyReactions].map(row=>row.post_key));
  const visibleLegacy=new Set();
  if(legacyKeys.size){
   for(const table of await legacyTables()){
    const rows=await all('SELECT id FROM '+table+' WHERE hunt_id=?'+sharedLegacyWhere(table),huntId);
    for(const {id:photoId} of rows)if(legacyKeys.has('legacy:'+photoId))visibleLegacy.add('legacy:'+photoId);
   }
  }
  const visible=row=>visibleLegacy.has(row.post_key);
  return json({moments,media,finds:finds.map(row=>({...row,post_key:recapKey(row.player_id,row.found_at)})),
   comments:comments.concat(legacyComments.filter(visible)).sort((a,b)=>b.created_at-a.created_at).slice(0,750),
   reactions:reactions.concat(legacyReactions.filter(visible)),moderator,closed,timezone:'America/Chicago'});
 }
 if(request.method!=='POST')return error('Not found.',404);
 const limited=async()=>!await guardLimit(db,'hunt-moments',huntId+':'+player.id,90,3600000);
 if(action!=='create'&&await limited())return error('Too many updates. Try again later.',429);
 if(action==='create'){
  if(closed)return error('This hunt is archived.',409);
  if(!/multipart\/form-data/i.test(request.headers.get('Content-Type')||''))return error('Choose photos or enter a caption.',415);
  if(Number(request.headers.get('Content-Length')||0)>8500000)return error('The photo album is too large.',413);
  const form=await request.formData(),caption=text(form.get('caption'),300),files=form.getAll('photos');
  if(files.length>4||(!caption&&!files.length))return error('Add a caption or up to four photos.');
  if(files.length&&!env.MEDIA)return error('Photo storage is unavailable.',503);
  const pictures=[];
  for(const file of files){
   if(file?.type!=='image/jpeg'||!file.size||file.size>2000000)return error('Each photo must be a JPEG under 2 MB.',415);
   const buffer=await file.arrayBuffer(),magic=new Uint8Array(buffer.slice(0,3));
   if(magic[0]!==255||magic[1]!==216||magic[2]!==255)return error('Invalid JPEG.',415);
   pictures.push({id:id(),buffer});
  }
  const requestId=form.get('uploadId');
  if(requestId!==null){
   if(typeof requestId!=='string'||!/^[a-f0-9]{32}$/.test(requestId))return error('Invalid upload ID.',400);
   const hashes=await Promise.all(pictures.map(async ({buffer})=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',buffer)),n=>n.toString(16).padStart(2,'0')).join('')));
   const fingerprint=await digest(JSON.stringify([caption,hashes]));
   const receipt=()=>one('SELECT post_id,fingerprint FROM hunt_moment_uploads WHERE hunt_id=? AND player_id=? AND request_id=?',huntId,player.id,requestId);
   const acknowledge=async saved=>{
    if(saved.fingerprint!==fingerprint)return error('This upload ID was already used for a different post.',409);
    if(!await one('SELECT id FROM hunt_moments WHERE id=?',saved.post_id))return error('This post has already been removed.',409);
    const first=await one('SELECT id FROM hunt_moment_media WHERE moment_id=? ORDER BY position LIMIT 1',saved.post_id);
    return json({id:saved.post_id,mediaId:first?.id},201);
   };
   const existing=await receipt();if(existing)return acknowledge(existing);
   if(await limited())return error('Too many updates. Try again later.',429);
   const prefix=`${hunt.household_id}/hunt/${huntId}/moments/${await digest(player.id+':'+requestId+':'+fingerprint)}`;
   for(const [i,picture] of pictures.entries()){
    picture.key=prefix+'-'+i+'.jpg';
    await env.MEDIA.put(picture.key,picture.buffer,{onlyIf:{etagDoesNotMatch:'*'},httpMetadata:{contentType:'image/jpeg'}});
   }
   const postId=id();
   await db.batch([
    db.prepare(`INSERT OR IGNORE INTO hunt_moment_uploads(hunt_id,player_id,request_id,post_id,fingerprint)
      SELECT ?,?,?,?,? WHERE EXISTS (SELECT 1 FROM hunt_players WHERE id=? AND hunt_id=?)`).bind(huntId,player.id,requestId,postId,fingerprint,player.id,huntId),
    db.prepare(`INSERT INTO hunt_moments(id,hunt_id,player_id,caption,created_at)
      SELECT ?,?,?,?,? WHERE EXISTS (SELECT 1 FROM hunt_moment_uploads WHERE post_id=?)`).bind(postId,huntId,player.id,caption,now,postId),
    ...pictures.map((picture,i)=>db.prepare(`INSERT INTO hunt_moment_media(id,moment_id,object_key,position)
      SELECT ?,?,?,? WHERE EXISTS (SELECT 1 FROM hunt_moments WHERE id=?)`).bind(picture.id,postId,picture.key,i,postId))
   ]);
   const saved=await receipt();
   if(!saved||saved.fingerprint!==fingerprint){
    await Promise.allSettled(pictures.map(picture=>env.MEDIA.delete(picture.key)));
    if(!saved)return error('Join the competition before sharing.',401);
   }
   return acknowledge(saved);
  }
  if(await limited())return error('Too many updates. Try again later.',429);
  const postId=id(),saved=[];
  try{
   for(const picture of pictures){
    picture.key=`${hunt.household_id}/hunt/${huntId}/moments/${picture.id}.jpg`;
    await env.MEDIA.put(picture.key,picture.buffer,{httpMetadata:{contentType:'image/jpeg'}});
    saved.push(picture.key);
   }
   await db.batch([
    db.prepare('INSERT INTO hunt_moments VALUES(?,?,?,?,?)').bind(postId,huntId,player.id,caption,now),
    ...pictures.map((picture,i)=>db.prepare('INSERT INTO hunt_moment_media VALUES(?,?,?,?)').bind(picture.id,postId,picture.key,i))
   ]);
  }catch(e){if(saved.length)await Promise.allSettled(saved.map(key=>env.MEDIA.delete(key)));throw e}
  return json({id:postId},201);
 }
 const body=await bodyJSON(request);
 if(action==='delete-comment'){
  const commentId=text(body.id,36);
  let comment=await one('SELECT player_id FROM hunt_moment_comments WHERE hunt_id=? AND id=?',huntId,commentId);
  let commentTable='hunt_moment_comments';
  if(!comment&&await legacySocialReady()){
   commentTable='hunt_legacy_photo_comments';
   comment=await one('SELECT player_id FROM hunt_legacy_photo_comments WHERE hunt_id=? AND id=?',huntId,commentId);
  }
  if(!comment||(!moderator&&comment.player_id!==player.id))return error('Comment unavailable.',404);
  await write('DELETE FROM '+commentTable+' WHERE hunt_id=? AND id=?',huntId,commentId);
  return json({ok:true});
 }
 const post=text(body.post,100);
 if(!post)return error('Choose a post.');
 const moment=await one('SELECT * FROM hunt_moments WHERE hunt_id=? AND id=?',huntId,post);
 if(action==='edit'||action==='delete'){
  if(!moment||(!moderator&&moment.player_id!==player.id))return error('Post unavailable.',404);
  if(action==='edit'){
   if(closed||moment.player_id!==player.id)return error('This post cannot be edited.',403);
   const caption=text(body.caption,300);
   if(!caption&&!await one('SELECT id FROM hunt_moment_media WHERE moment_id=?',post))return error('Add a caption or photo.');
   await write('UPDATE hunt_moments SET caption=? WHERE hunt_id=? AND id=?',caption,huntId,post);
  }else{
   const files=await all('SELECT object_key FROM hunt_moment_media WHERE moment_id=?',post);
   await db.batch([
    db.prepare('DELETE FROM hunt_moment_comments WHERE hunt_id=? AND post_key=?').bind(huntId,post),
    db.prepare('DELETE FROM hunt_moment_reactions WHERE hunt_id=? AND post_key=?').bind(huntId,post),
    db.prepare('DELETE FROM hunt_moment_media WHERE moment_id=?').bind(post),
    db.prepare('DELETE FROM hunt_moments WHERE hunt_id=? AND id=?').bind(huntId,post)
   ]);
   if(files.length&&env.MEDIA)await Promise.allSettled(files.map(row=>env.MEDIA.delete(row.object_key)));
  }
  return json({ok:true});
 }
 if(closed)return error('This hunt is archived.',409);
 const legacyPost=!moment&&post.startsWith('legacy:');
 if(legacyPost){
  if(!await sharedLegacy(post))return error('Post unavailable.',404);
  if(!await legacySocialReady())return error('Photo activity is not available yet.',503);
 }
 if(!moment&&!legacyPost){
  const recap=post.match(/^night:([a-f0-9-]{36}):(\d{4}-\d\d-\d\d)$/);
  if(!recap||!await one('SELECT id FROM hunt_players WHERE hunt_id=? AND id=?',huntId,recap[1]))return error('Post unavailable.',404);
  // Validate the day within the hunt’s actual history, including legacy photo-only recaps.
  if(recap[2]<dayFor(hunt.created_at)||recap[2]>dayFor(now))return error('Post unavailable.',404);
 }
 const commentTable=legacyPost?'hunt_legacy_photo_comments':'hunt_moment_comments';
 const reactionTable=legacyPost?'hunt_legacy_photo_reactions':'hunt_moment_reactions';
 if(action==='comment'){
  const comment=text(body.text,240);
  if(!comment)return error('Enter a comment.');
  await write('INSERT INTO '+commentTable+' VALUES(?,?,?,?,?,?)',id(),huntId,post,player.id,comment,now);
 }else if(action==='react'){
  if(!['heart','sparkle'].includes(body.reaction)||typeof body.active!=='boolean')return error('Choose a reaction.');
  if(body.active)await write('INSERT OR IGNORE INTO '+reactionTable+' VALUES(?,?,?,?)',huntId,post,player.id,body.reaction);
  else await write('DELETE FROM '+reactionTable+' WHERE hunt_id=? AND post_key=? AND player_id=? AND reaction=?',huntId,post,player.id,body.reaction);
 }else return error('Not found.',404);
 return json({ok:true});
}
