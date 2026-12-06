/* Offline fictional competition transport. No production credentials or network. */
(() => {
 const review=parent.santaReview,room=review.room, session=review.session;
 const assets=review.assets, version=review.variant, scope=version+':'+room;
 const matches=review.hunts[room];
 const store=session[scope]??={found:[],photos:[],moments:[],reactions:[],comments:[],adventure:null,teams:{}};
 const smaller=room==='e'.repeat(32);
 const clues=['Red lights','Green lights','Blue lights','White lights','Pink lights','Rainbow lights'].map(name=>({name,category:'Colors'}));
 const hunt={id:room,title:matches,mode:smaller?'standalone':'mega',seed:smaller?'demo-standalone':'mega-v4-preview',theme:smaller?'colors':'',clueCount:smaller?clues.length:125,clues:smaller?clues:[],photoMode:!smaller};
 const ownId='review-team';
 let timestamp=review.createdAt,neighborScore=12;
 const seedPost={id:'friend-first',player_id:'neighbor-team',created_at:timestamp,caption:'The Snowflakes found this on their cocoa drive!'};
 review.advance=()=>{
  const team=Object.values(store.teams)[0];
  if(!team)return;
  const next=Array.from({length:hunt.clueCount},(_,i)=>i).find(i=>!team.found.includes(i));
  if(next!==undefined)team.found.push(next);
  neighborScore++;timestamp=Date.now();
  store.photos.push({id:'incoming-'+neighborScore,captureId:'incoming-'+neighborScore,playerId:'neighbor-team',
   nickname:'The Snowflakes',shared:true,teamPhoto:true,caption:'Another cocoa-drive memory!',createdAt:timestamp,
   encoded:assets['planner-art/lights.webp']});
 };
 const respond=(data,status=200)=>Response.json(data,{status});
 window.huntPlayPreview=version==='proposed';
 const originalFetch=window.fetch;
 window.fetch=async (input,opts={})=>{
  const url=new URL(String(input),'https://demo.invalid/');
  const [,,group,id,...parts]=url.pathname.split('/');
  if(group!=='hunts'||id!==room)return assets[url.pathname.slice(1)]?review.readAsset(assets[url.pathname.slice(1)]):respond({});
  if(review.offline)throw new TypeError('Preview is offline.');
  const route=parts.join('/');
  const body=typeof opts.body==='string'?JSON.parse(opts.body):opts.body;
  const token=opts.headers?.Authorization||body?.playerToken;
  const player=token&&Object.values(store.teams).find(team=>'Bearer '+team.token===token||team.token===token);
  if(!route)return respond({hunt,leaders:[{id:'neighbor-team',nickname:'The Snowflakes',score:neighborScore,avatar:'snowman'},...Object.values(store.teams).map(team=>({id:team.id,nickname:team.name,score:team.found.length}))].sort((a,b)=>b.score-a.score),nights:[],...(player?{myProgress:{found:player.found,direct:player.found,nights:{}},access:{pinSet:true,adventure:player.adventure},momentsActivity:timestamp}:{})});
  if(route==='join'||route==='resume'){
   const key=body.nickname.toLowerCase();
   let team=store.teams[key];
   if(route==='resume'&&(!team||team.pin!==body.pin))return respond({error:'That team name and PIN did not match. Try a team you joined in this demo.'},401);
   if(route==='join'&&team)return respond({error:'This team already exists. Choose Returning team.'},409);
   if(!team)team=store.teams[key]={id:ownId+'-'+Object.keys(store.teams).length,token:crypto.randomUUID().replaceAll('-','').repeat(2),name:body.nickname,pin:body.pin,found:[],adventure:null};
   return respond({playerId:team.id,playerToken:team.token,nickname:team.name});
  }
  if(!player)return respond({error:'Join a demo team first.'},401);
  if(route==='progress'){
   const found=new Set(player.found);for(const i of body.add||[])found.add(i);for(const i of body.remove||[])found.delete(i);player.found=[...found];return respond({});
  }
  if(route==='adventure'){if(body.setAdventure)player.adventure=body.adventure;return respond({})}
  if(route==='photos/upload'){
   const uploadId=body.get('uploadId');
   if(store.photos.some(photo=>photo.captureId===uploadId))return respond({progressSaved:true});
   const file=body.get('photo');
   const encoded=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file)});
   const shared=body.get('teamPhoto')==='1'||body.get('shared')==='1';
   const teamPhoto=body.has('teamPhoto')||body.has('privateMoment');
   const targets=teamPhoto?[]:JSON.parse(body.get('associations')||JSON.stringify([{index:Number(body.get('clueIndex'))}]));
   player.found=[...new Set(player.found.concat(targets.map(x=>x.index)))];
   for(const [i,target] of (teamPhoto?[{}]:targets).entries())store.photos.push({id:uploadId+i,captureId:uploadId,playerId:player.id,nickname:player.name,createdAt:Date.now(),teamPhoto,shared,clueIndex:target.index,caption:body.get('caption')||'',encoded});
   return respond({progressSaved:true});
  }
  if(route==='photos')return respond({photos:store.photos.filter(p=>p.shared||p.playerId===player.id).map(({encoded,...rest})=>rest)});
  if(route.startsWith('photos/file/')){
   const photo=store.photos.find(p=>p.id===parts.at(-1)&&(p.shared||p.playerId===player.id));
   return photo?review.readAsset(photo.encoded):respond({},404);
  }
  if(route==='moments/create'){
   const id=body.get('uploadId');
   if(!store.moments.some(post=>post.id===id)){
    const file=body.get('photos');
    const encoded=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file)});
    store.moments.push({id,player_id:player.id,created_at:Date.now(),caption:body.get('caption')||'',encoded});
   }
   return respond({id},201);
  }
  if(route==='moments')return respond({moments:[seedPost,...store.moments.map(({encoded,...post})=>post)],media:[{id:'friend-photo',moment_id:seedPost.id},...store.moments.map(post=>({id:post.id,moment_id:post.id}))],finds:[],reactions:store.reactions,comments:store.comments});
  if(route.startsWith('moments/media/')&&parts.at(-1)!=='friend-photo'){
   const post=store.moments.find(row=>row.id===parts.at(-1));
   return post?review.readAsset(post.encoded):respond({},404);
  }
  if(route==='moments/media/friend-photo')return review.readAsset(assets['planner-art/lights.webp']);
  if(route==='moments/react'){
   store.reactions=store.reactions.filter(row=>!(row.post_key===body.post&&row.reaction===body.reaction&&row.player_id===player.id));
   if(body.active)store.reactions.push({post_key:body.post,player_id:player.id,reaction:body.reaction});
   return respond({});
  }
  if(route==='moments/comment'){
   store.comments.push({post_key:body.post,player_id:player.id,id:crypto.randomUUID(),text:body.text,created_at:Date.now()});return respond({});
  }
  return respond({});
 };
 const rewrite=input=>assets[String(input).replace(/^\.\//,'')]||input;
 const proto=Element.prototype,set=proto.setAttribute,inner=Object.getOwnPropertyDescriptor(proto,'innerHTML');
 proto.setAttribute=function(name,value){return set.call(this,name,name==='src'?rewrite(value):value)};
 Object.defineProperty(proto,'innerHTML',{...inner,set(value){inner.set.call(this,String(value).replace(/\b(src|poster|srcset)=(["'])([^"']+)\2/g,(_,key,q,value)=>key+'='+q+rewrite(value)+q))}});
 document.addEventListener('click',event=>{
  if(event.target.closest('a.hunt-back,#quickLibrary')){event.preventDefault();review.open('library');}
 },true);
 document.addEventListener('DOMContentLoaded',()=>{
  const library=document.getElementById('quickFromLibrary');
  if(library)library.textContent='Photo library';
  const sources=document.getElementById('captureSources');
  const example=document.createElement('button');example.type='button';example.className='btn white';example.textContent='Use demo photo';
  example.onclick=async()=>{
   const blob=await (await originalFetch(assets['planner-art/lights.webp'])).blob();
   const files=new DataTransfer();files.items.add(new File([blob],'lights.webp',{type:blob.type}));
   const input=document.getElementById('photoCapture');
   input.files=files.files;input.dispatchEvent(new Event('change'));
  };
  sources?.append(example);
 });
 try{Object.defineProperty(navigator,'serviceWorker',{value:{register:()=>Promise.reject(new Error('Offline preview'))}})}catch{}
})();
