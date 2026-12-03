/* Preview-only, browser-local fixture. Never sends photos, accounts, or finds to an API. */
(() => {
 const mode=new URLSearchParams(location.search).get('mode');
 const sampleRoom='ca970a5eca970a5eca970a5eca970a5'+({'guest':'1','solo':'2','no-photos':'3','ended':'4'}[mode]||'e');
 const me='preview-team',token='a'.repeat(64);
 const sampleTimeKey='preview-capture-seeded-at:'+sampleRoom;
 const now=Number(localStorage.getItem(sampleTimeKey))||Date.now();
 localStorage.setItem(sampleTimeKey,String(now));
 const day=new Intl.DateTimeFormat('en-CA',{year:'numeric',month:'2-digit',day:'2-digit',timeZone:'America/Chicago'});
 const originalFetch=window.fetch.bind(window);
 const key='preview-fixture:'+mode;
 const players=[{id:me,nickname:'Peppermint Patrol',avatar:'peppermint',members:['Sam','Alex']},{id:'belles',nickname:'Jingle Belles',avatar:'lights:snoopy',score:13},{id:'bulbs',nickname:'Snow Globe Squad',avatar:'lights:olaf',score:9}];
 const hunt={id:sampleRoom,mode:'mega',playMode:mode==='solo'?'solo':'competition',title:'Neighborhood Lights League',seed:'mega-v4-preview',photoMode:mode!=='no-photos',ended:mode==='ended',archived:false,serverNow:Date.now(),expiresAt:Date.now()+86400000};
 const teamProfile={name:'Peppermint Patrol',avatar:'peppermint',members:['Sam','Alex']};
 const photoPath=(n)=>'./capture-preview-media/lights-'+n+'.jpg';
 const basePhotos=hunt.photoMode&&hunt.playMode!=='solo'?[{id:'sample-tree',playerId:'belles',clueIndex:0,shared:true,createdAt:now-35000,sample:1},
  {id:'sample-star',playerId:'belles',clueIndex:1,shared:true,createdAt:now-90000,sample:2}]:[];
 const sampleMoment={id:'warmup',player_id:'bulbs',caption:'Our first neighborhood loop of the season ✨',created_at:now-110000};
 const initial={found:[4,8,12],photos:[],images:{},moments:[sampleMoment],media:[{id:'sample-moment',moment_id:'warmup',sample:2}],
  comments:[{id:'welcome-comment',post_key:'warmup',player_id:'belles',text:'Such a good first stop!'}],reactions:[{post_key:'warmup',player_id:'belles',reaction:'heart'}],receipts:{}};
 const fixture=window.huntCaptureDrafts.read(key).then(saved=>saved||initial).catch(()=>initial);
 let writes=Promise.resolve(),nextFailure='';
 const update=apply=>{
  const operation=writes.catch(()=>{}).then(async()=>{
   const data=await fixture; const result=apply(data);
   await window.huntCaptureDrafts.write(key,data).catch(()=>{});
   return result;
  });
  writes=operation;
  return operation;
 };
 const sessionKey='santa_hq_hunt_player_v2_'+sampleRoom;
 if(mode!=='guest'&&!localStorage.getItem(sessionKey))localStorage.setItem(sessionKey,JSON.stringify({playerId:me,token,nickname:players[0].nickname}));
 history.replaceState(null,'',location.pathname+location.search+'#room='+sampleRoom);

 const banner=document.createElement('details');
 banner.className='capture-preview-banner';
 banner.innerHTML=`<summary>Interaction preview · Test competition</summary><p>Photos and progress are stored in this browser only. Use the sample photo or your phone’s camera and library.</p>
  <label>Test the next upload <select id="previewFailure"><option value="">Normal</option><option value="offline">Interrupt upload</option><option value="response">Save and drop confirmation</option></select></label>
  <p><a href="?mode=guest">Guest</a> · <a href="?mode=solo">Solo</a> · <a href="?mode=no-photos">Photos off</a> · <a href="?mode=ended">Completed</a> · <a href="?">Competition</a></p>
  <p>Preview photos from Wikimedia Commons. <a href="https://commons.wikimedia.org/wiki/File:Christmas_Lights_house_display.JPG">Anthony92931</a> (<a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>) and <a href="https://commons.wikimedia.org/wiki/File:Christmas_lights_on_a_house.jpg">Abraham Andres Luna</a> (<a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>). Resized and re-encoded.</p>`;
 document.querySelector('.hunt-main-header').after(banner);
 banner.querySelector('select').onchange=e=>{nextFailure=e.target.value;e.target.value=''};
 const sample=document.createElement('button');
 sample.type='button';sample.className='btn white';sample.textContent='Use sample photo';
 document.querySelector('#captureSources').append(sample);
 sample.onclick=async()=>{
  const library=document.querySelector('#photoCapture'),selected=new DataTransfer();
  const image=await originalFetch(photoPath(1)).then(r=>r.blob());
  selected.items.add(new File([image],'sample-christmas-lights.jpg',{type:'image/jpeg'}));
  library.files=selected.files;
  library.dispatchEvent(new Event('change',{bubbles:true}));
 };
 window.huntCapturePreview={};
 const json=(value,status=200)=>Response.json(value,{status});
 const photoResponse=(data,id)=>{
  const sample=basePhotos.find(p=>p.id===id)?.sample||data.media.find(p=>p.id===id)?.sample;
  if(sample)return originalFetch(photoPath(sample));
  const photo=data.photos.find(p=>p.id===id), image=data.images[photo?.captureId||id];
  return image?new Response(image,{headers:{'Content-Type':'image/jpeg'}}):json({error:'Preview image unavailable.'},404);
 };
 const find=(player,clue,time)=>({source:'',clue,found_at:time,post_key:'night:'+player+':'+day.format(time),player_id:player});
 async function api(path,method,body,authorized){
  const data=await fixture;
  if(!path){
   const leaders=[{...players[0],score:data.found.length},...players.slice(1)].sort((a,b)=>b.score-a.score);
   return json({hunt,leaders,awards:[],nights:[],myProgress:authorized?{found:data.found,direct:data.found,nights:{}}:null,access:{pinSet:true},teamProfile,momentsActivity:now-35000});
  }
  if(['join','resume','account'].includes(path))return json({playerId:me,playerToken:token,nickname:players[0].nickname});
  if(path==='progress')return json(await update(d=>{
   const found=new Set(d.found);body.add.forEach(i=>found.add(i));body.remove.forEach(i=>found.delete(i));d.found=[...found];return {ok:true};
  }));
  if(path==='photos')return json({photos:[...data.photos,...basePhotos]});
  if(path.startsWith('photos/file/'))return photoResponse(data,path.split('/').at(-1));
  if(path==='photos/upload'){
   if(!hunt.photoMode||hunt.ended)return json({error:'Photo sharing is unavailable in this hunt.'},409);
   const id=String(body.get('uploadId')||crypto.randomUUID()),teamPhoto=body.get('teamPhoto')==='1';
   return json(await update(d=>{
    if(d.receipts[id])return d.receipts[id];
    const targets=teamPhoto?[{index:null}]:body.has('associations')?JSON.parse(body.get('associations')):[{index:Number(body.get('clueIndex')),nightId:body.get('nightId')||''}];
    d.images[id]=body.get('photo');
    const fresh=targets.map(target=>({id:id+'-'+(target.index??'team'),captureId:id,playerId:me,clueIndex:target.index,nightId:target.nightId||'',teamPhoto,shared:teamPhoto||body.get('shared')==='1',createdAt:Date.now()}));
    d.photos=d.photos.filter(photo=>photo.teamPhoto||!fresh.some(p=>!p.teamPhoto&&p.clueIndex===photo.clueIndex&&p.nightId===photo.nightId)).concat(fresh);
    return d.receipts[id]={ok:true,photoId:fresh[0].id};
   }));
  }
  if(path.startsWith('photos/visibility/')||path.startsWith('photos/delete/')){
   const id=path.split('/').at(-1);
   return json(await update(d=>{
    const photo=d.photos.find(p=>p.id===id);
    if(photo&&path.startsWith('photos/visibility/'))photo.shared=body.shared===true;
    if(photo&&path.startsWith('photos/delete/'))d.photos=d.photos.filter(p=>p.id!==id);
    return {ok:true};
   }));
  }
  if(path==='moments')return json({closed:hunt.ended,moments:data.moments,media:data.media,moderator:false,
   finds:[...data.found.map(i=>find(me,i,data.photos.find(p=>p.clueIndex===i)?.createdAt||now-20000)),...basePhotos.map(p=>find(p.playerId,p.clueIndex,p.createdAt))],comments:data.comments,reactions:data.reactions});
  if(path.startsWith('moments/media/'))return photoResponse(data,path.split('/').at(-1));
  if(path==='moments/create')return json(await update(d=>{
   const id=String(body.get('uploadId')||crypto.randomUUID());
   if(d.receipts[id])return d.receipts[id];
   d.moments.push({id,player_id:me,caption:body.get('caption'),created_at:Date.now()});
   body.getAll('photos').forEach((blob,i)=>{const media=id+'-'+i;d.media.push({id:media,moment_id:id});d.images[media]=blob});
   return d.receipts[id]={ok:true};
  }));
  if(path==='moments/comment')return json(await update(d=>{d.comments.push({id:crypto.randomUUID(),post_key:body.post,player_id:me,text:body.text});return {ok:true}}));
  if(path==='moments/reaction'||path==='moments/react')return json(await update(d=>{
   const old=d.reactions.findIndex(r=>r.post_key===body.post&&r.reaction===body.reaction&&r.player_id===me);
   if(old>=0&&!body.active)d.reactions.splice(old,1);else if(old<0&&body.active)d.reactions.push({post_key:body.post,player_id:me,reaction:body.reaction});return {ok:true};
  }));
  if(path==='moments/edit')return json(await update(d=>{const post=d.moments.find(p=>p.id===body.post&&p.player_id===me);if(post)post.caption=body.caption;return {ok:true}}));
  if(path==='moments/delete')return json(await update(d=>{d.moments=d.moments.filter(p=>p.id!==body.post||p.player_id!==me);return {ok:true}}));
  if(path==='moments/delete-comment')return json(await update(d=>{d.comments=d.comments.filter(p=>p.id!==body.id||p.player_id!==me);return {ok:true}}));
  if(['team-profile','adventure','access'].includes(path))return json({ok:true,teamProfile});
  return json({error:'This action is outside the interaction preview.'},404);
 }
 const prefix='/api/hunts/'+sampleRoom;
 window.fetch=(input,opts={})=>{
  const url=new URL(typeof input==='string'?input:input.url,location.href);
  if(url.origin!==location.origin||!url.pathname.startsWith('/api/'))return originalFetch(input,opts);
  if(url.pathname!==prefix&&!url.pathname.startsWith(prefix+'/'))return Promise.resolve(json({error:'Outside this preview competition.'},404));
  const headers=new Headers(opts.headers);
  const body=typeof opts.body==='string'?JSON.parse(opts.body):opts.body;
  return api(url.pathname.slice(prefix.length).replace(/^\//,''),opts.method||'GET',body,headers.get('Authorization')==='Bearer '+token);
 };
 window.XMLHttpRequest=class {
  constructor(){this.upload={}}
  open(method,url){
   this.url=new URL(url,location.href);
   if(!this.url.pathname.startsWith(prefix+'/')||this.url.origin!==location.origin)throw Error('Preview uploads stay on this device.');
   this.method=method;
  }
  setRequestHeader(){}
  send(body){
   const failure=nextFailure;nextFailure='';
   setTimeout(async()=>{
    this.upload.onprogress?.({lengthComputable:true,loaded:45,total:100});
    if(failure==='offline'){this.onerror?.();return}
    try{
     const response=await api(this.url.pathname.slice(prefix.length+1),this.method,body,true);
     this.status=response.status;this.response=await response.json();
     if(failure==='response'){this.ontimeout?.();return}
     this.upload.onprogress?.({lengthComputable:true,loaded:100,total:100});
     setTimeout(()=>this.onload?.(),180);
    }catch{this.onerror?.()}
   },450);
  }
 };
})();
