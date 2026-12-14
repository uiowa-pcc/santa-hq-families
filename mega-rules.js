export const metrics={total:'Most unique finds',rare:'Most rare & legendary finds',variety:'Most clue categories explored',late:'Most finds after 8 pm Central'};
export const presets=[
 ['champion','Twinkle Trail Champion','auto','total'],
 ['treasure','North Pole Treasure Hunter','auto','rare'],
 ['explorer','Christmas Magic Explorer','auto','variety'],
 ['unique','Most Unique Find','vote'],
 ['picture','Picture Perfect','vote'],
 ['spirit','Christmas Spirit Award','host'],
 ['owl','Night Owl','auto','late'],
 ['custom','Custom Award','host']
].map(([id,title,method,metric='total'],i)=>({id,title,method,metric,on:i<3}));
export function configure(items){
 if(!Array.isArray(items)||items.length!==presets.length)throw Error('Check your award list.');
 return presets.map(({id},i)=>{
  const a=items[i];
  if(a?.id!==id||!['host','vote','auto'].includes(a.method)||!Object.hasOwn(metrics,a.metric)||typeof a.title!=='string'||!a.title.trim()||a.title.length>48)throw Error('Check award names and methods.');
  return {id,title:a.title.trim(),method:a.method,metric:a.metric,on:a.on===true};
 });
}
export const fresh=items=>({items:configure(items),phase:'waiting',nominations:{},votes:{},results:{},limit:1});
export function eligible(s,a,teams){
 return teams.filter(t=>a.id!=='unique'||t.photos.some(p=>p.id===s.nominations[t.id]));
}
function snapshot(a,teams,score,unit){
 return {...a,winners:teams.map(t=>t.name),winnerAvatars:teams.map(t=>t.avatar||''),score,unit,
 description:a.method==='auto'?metrics[a.metric]:a.method==='vote'?'Team vote':'Host choice'};
}
export function settle(s,teams,method){
 for(const a of s.items.filter(a=>a.on&&a.method===method&&!s.results[a.id])){
  const points=t=>method==='auto'?t[a.metric]:teams.filter(v=>s.votes[a.id]?.[v.id]?.includes(t.id)).length;
  const pool=eligible(s,a,teams),high=Math.max(0,...pool.map(points));
  s.results[a.id]=snapshot(a,high?pool.filter(t=>points(t)===high):[],high,
   method==='vote'?'votes':({total:'finds',rare:'rare & legendary finds',variety:'categories',late:'evening finds'})[a.metric]);
 }
}
export function change(s,b,{host,me,ended,teams}){
 const awards=s.items.filter(a=>a.on),a=awards.find(a=>a.id===b.award);
 const voting=awards.some(a=>a.method==='vote');
 if(b.action==='nominate'){
  if(!me||s.phase!=='waiting'||!awards.some(a=>a.id==='unique')||s.results.unique||!teams.find(t=>t.id===me)?.photos.some(p=>p.id===b.photo))throw Error('Choose your own shared photo before voting.');
  s.nominations[me]=b.photo;
  return;
 }
 if(b.action==='vote'){
  if(!me||!ended||s.phase!=='open'||a?.method!=='vote'||me===b.team||!eligible(s,a,teams).some(t=>t.id===b.team))throw Error('Choose another eligible team during voting.');
  const votes=s.votes[a.id]??={};
  const mine=votes[me]??=[];
  if(mine.includes(b.team)||mine.length>=s.limit)throw Error('Your team has already voted.');
  mine.push(b.team);
  return;
 }
 if(!host)throw Error('Only the host can do that.');
 if(!ended&&b.action==='settings'){
  s.items=configure(b.items);s.updated=Date.now();return;
 }
 if(ended&&b.action==='open'&&voting&&s.phase==='waiting'&&[1,2,3].includes(b.limit)){
  s.limit=b.limit;s.phase='open';return;
 }
 if(ended&&b.action==='close'&&s.phase==='open'){
  settle(s,teams,'vote');s.phase='closed';return;
 }
 if(ended&&b.action==='select'&&a?.method==='host'&&!s.results[a.id]&&Array.isArray(b.teams)){
  const winners=eligible(s,a,teams).filter(t=>b.teams.includes(t.id));
  if(winners.length!==b.teams.length)throw Error('Check the selected teams.');
  s.results[a.id]=snapshot(a,winners,null,'');return;
 }
 throw Error('This action is no longer available.');
}
export function visible(s,me){
 const {votes,nominations,...rest}=s;
 return {...rest,nominations:s.items.some(a=>a.on&&a.id==='unique')?nominations:{},
 mine:Object.fromEntries(Object.entries(votes).map(([id,v])=>[id,v[me]||[]]))};
}
