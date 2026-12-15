(()=>{
const room='a'.repeat(32),now=Date.now(),me='cocoa',found=new Set([5,6,7,8,9,10,11,12,13,14,15,16]),names=['Cocoa Crew','Snow Angels','Jingle Bells'],ids=[me,'snow','bells'];
let adventure=null,ended=false,photoMode=false,revision=1;
const mem=new Map(),storage={getItem:k=>mem.get(k)||null,setItem:(k,v)=>mem.set(k,String(v)),removeItem:k=>mem.delete(k)};
window.demoStore=storage;
storage.setItem('santa_hq_hunt_player_v2_'+room,JSON.stringify({playerId:me,token:'x'.repeat(64),nickname:names[0],found:[...found]}));
const s=fresh({mode:'surprise',items:presets.map(a=>({...a,on:a.on||a.id==='unique'})),zone:'America/Chicago'});
const photos=ids.map((playerId,i)=>({playerId,id:'p'+i,clueIndex:i+5,shared:true,createdAt:now-(i+1)*900000,caption:['Our first reindeer!','A wreath taller than us','Look at that bow!'][i]}));
const blobs={},moments=[],media=[],comments=[],reactions=[];
s.nominations={snow:'p1',bells:'p2'};
for(const [n,player_id] of ids.entries()){
 moments.push({id:'post'+n,player_id,created_at:now-5000*(3-n),caption:photos[n].caption});
 media.push({moment_id:'post'+n,id:'p'+n});
}
const teams=()=>ids.map((id,i)=>({id,name:names[i],nickname:names[i],avatar:'star',finds:i?Array.from({length:i===1?16:9},(_,n)=>n):[...found],total:i?(i===1?16:9):found.size,score:i?(i===1?16:9):found.size,rare:[2,1,3][i],variety:[4,6,3][i],days:[5,3,1][i],peak:[4,7,9][i],streak:1,late:0,pictures:1,minis:0,cheer:0,photos:photos.filter(p=>p.playerId===id&&p.shared&&!p.id.startsWith("p")).map(p=>({...p,url:'/photos/file/'+p.id})).concat(media.filter(m=>moments.find(row=>row.id===m.moment_id)?.player_id===id).map(m=>({id:m.id,url:'/media/'+m.id})))}));
function summary(){return {hunt:{id:room,mode:'mega',title:'Twinkle Trail',playMode:'competition',seed:'mega-v4-preview',clueCount:125,goal:100,awardHost:true,photoMode,ended,archived:ended,serverNow:Date.now(),endAt:now+(ended?-1:864000000)},leaders:teams().sort((a,b)=>b.score-a.score),myProgress:{found:[...found],direct:[...found],nights:{}},access:{pinSet:true,adventure},nights:[],finale:{mode:s.mode,phase:s.phase,revision,items:s.items,nominated:s.nominations[me],resolved:!!s.results.unique,updated:s.updated},awards:Object.values(s.results)}}
const network=window.fetch.bind(window),json=x=>new Response(JSON.stringify(x),{headers:{'Content-Type':'application/json'}});
window.fetch=async(input,opt={})=>{
 const url=String(input).split('?')[0],id=url.split('/').pop(),body=opt.body instanceof FormData?opt.body:JSON.parse(opt.body||'{}');
 if(url.endsWith('/manifest.json'))return json(window.demoManifest||{});
 if(url.startsWith('data:')||url.startsWith('blob:'))return network(url);
 if(/\/(file|media)\//.test(url))return blobs[id]?new Response(blobs[id]):network(window.demoAsset('./village-art/find-'+['reindeer','holiday-wreath','big-light-up-gift'][+id.slice(1)]+'.webp'));
 if(url.endsWith('/progress')){body.add.forEach(i=>found.add(i));body.remove.forEach(i=>found.delete(i));return json({ok:true})}
 if(url.endsWith('/finale')){
  if(body.action){try{change(s,body,{host:true,ended,me,teams:teams()});revision++}catch(e){return new Response(JSON.stringify({error:e.message}),{status:409})}}
  return json({host:true,me,teams:teams(),s:visible(s,me),revision,ended,photoMode})
 }
 if(url.endsWith('/photos'))return json({photos:photos.filter(p=>!p.id.startsWith("p"))});
 if(url.includes('/photos/delete/')){const i=photos.findIndex(p=>p.id===id);if(i>=0)photos.splice(i,1);return json({ok:true})}
 if(url.includes('/photos/visibility/')){photos.find(p=>p.id===id).shared=body.shared;return json({ok:true})}
 if(url.endsWith('/photos/upload')){
  const key=crypto.randomUUID();blobs[key]=body.get('photo');
  for(const a of JSON.parse(body.get('associations')||'[{"index":'+(body.get('clueIndex')||-1)+'}]'))photos.push({id:key,playerId:me,clueIndex:a.index,shared:body.get('shared')==='1',createdAt:Date.now(),caption:body.get('caption')});
  return json({ok:true,id:key})
 }
 if(url.endsWith('/moments/create')){
  const key=crypto.randomUUID();moments.push({id:key,player_id:me,created_at:Date.now(),caption:body.get('caption')});
  for(const file of body.getAll('photos')){let mid=key+media.length;blobs[mid]=file;media.push({id:mid,moment_id:key})}
  return json({id:key,mediaId:media.at(-1)?.id})
 }
 if(url.endsWith('/moments/comment'))comments.push({id:crypto.randomUUID(),player_id:me,text:body.text,post_key:body.post});
 if(url.endsWith('/moments/delete-comment')){const i=comments.findIndex(c=>c.id===body.id);if(i>=0)comments.splice(i,1)}
 if(url.endsWith('/moments/react')){
  const i=reactions.findIndex(r=>r.player_id===me&&r.reaction===body.reaction&&r.post_key===body.post);
  if(i>=0)reactions.splice(i,1);
  if(body.active)reactions.push({post_key:body.post,reaction:body.reaction,player_id:me});
 }
 if(url.includes('/moments'))return json({moments,media,comments,reactions,finds:[],closed:false});
 if(url.endsWith('/'+room))return json(summary());
 if(url.includes('/adventure')){if(body.setAdventure)adventure=body.adventure;return json({ok:true})}
 return json({});
};
window.demoEnd=()=>{ended=true;settle(s,teams(),'auto');revision++};
window.demoPhoto=v=>photoMode=v;
document.addEventListener('click',async e=>{
 const t=e.target.closest('[data-demo]');
 if(!t)return;
 if(t.dataset.demo==='reset')return location.reload();
 if(t.dataset.demo==='photo'){photoMode=!photoMode;t.textContent=photoMode?'Switch to Classic':'Switch to Photo Hunt'}
 if(t.dataset.demo==='end'){window.demoEnd();t.hidden=true;document.querySelector('[data-demo=photo]').hidden=true}
 await window.demoRefresh();
 document.querySelector('[data-mega-view='+ (ended?'scores':'play')+']').click();
});
})();
