export const metrics={
 total:'Most unique finds',rare:'Most rare & legendary finds',variety:'Most categories explored',
 days:'Most days with finds',streak:'Longest daily finding streak',pictures:'Most distinct finds with shared photos',
 peak:'Most finds in one day',late:'Most finds from 8 pm to midnight',minis:'Most completed mini hunts',
 cheer:'Most other teams cheered on'
};
const units={total:'finds',rare:'rare & legendary finds',variety:'categories',days:'days',streak:'days in a row',pictures:'photographed finds',peak:'finds in one day',late:'evening finds',minis:'mini hunts',cheer:'teams cheered on'};
const thresholds={streak:3,pictures:4,minis:2,cheer:2,peak:8,late:4,days:3};
export function zoneName(zone){
 try{return new Intl.DateTimeFormat('en',{timeZone:zone||'America/Chicago'}).resolvedOptions().timeZone}
 catch{throw Error('Choose a valid hunt time zone.')}
}
export function configuration(input){
 const mode=Array.isArray(input)?'custom':input?.mode;
 if(!['classic','surprise','custom'].includes(mode))throw Error('Choose an award style.');
 const items=configure(Array.isArray(input)?input:input.items);
 const bonus=items.find(a=>a.id==='unique');
 bonus.method='vote';
 return {mode,zone:zoneName(input.zone),items:mode==='custom'?items:presets.map(a=>({...a,on:a.on||a.id==='unique'&&bonus.on}))};
}
// Select categories only. Every qualifying leader keeps the full tie.
function surprise(s,teams){
 if(s.mode!=='surprise'||s.revealed)return;
 s.revealed=true;
 const participants=teams.filter(t=>t.total>0||t.cheer>0||t.minis>0);
 if(participants.length<2)return;
 const seen=new Set();
 const leaders=metric=>{
  const high=Math.max(...participants.map(t=>t[metric]));
  return participants.filter(t=>t[metric]===high&&high>0);
 };
 for(const key of ['total','variety','rare'])for(const t of leaders(key))seen.add(t.id);
 const candidates=Object.keys(thresholds).flatMap(metric=>{
  if(teams.some(t=>!Number.isFinite(t[metric])))return [];
  const winners=leaders(metric);
  if(!winners.length||winners.length===participants.length||winners[0][metric]<thresholds[metric])return [];
  return [{metric,winners,family:['streak','days'].includes(metric)?'attendance':metric}];
 });
 const families=new Set(),recognized=new Set();
 const coverage=c=>c.winners.filter(t=>!seen.has(t.id)).length;
 while(families.size<3){
  const next=candidates.filter(c=>!families.has(c.family)&&c.winners.some(t=>!recognized.has(t.id)))
   .sort((a,b)=>coverage(b)-coverage(a))[0];
  if(!next)break;
  const award=s.items.find(a=>a.metric===next.metric&&a.method==='auto');
  award.on=true;award.surprise=true;
  families.add(next.family);
  for(const t of next.winners){recognized.add(t.id);seen.add(t.id)}
 }
}
export const presets=[
 ['champion','Twinkle Trail Champion','auto','total'],
 ['treasure','North Pole Treasure Hunter','auto','rare'],
 ['explorer','Christmas Magic Explorer','auto','variety'],
 ['unique','Most Unique Find','vote'],
 ['picture','Picture Perfect','vote'],
 ['spirit','Christmas Spirit Award','host'],
 ['owl','Night Owl','auto','late'],
 ['custom','Custom Award','host'],
 ['days','Merry Mile Maker','auto','days'],
 ['streak','Candy Cane Streak','auto','streak'],
 ['pictures','Shutterbug Elf','auto','pictures'],
 ['peak','Sleigh Ride Sprint','auto','peak'],
 ['minis','Mini Hunt Maestro','auto','minis'],
 ['cheer','North Pole Cheer Squad','auto','cheer']
].map(([id,title,method,metric='total'],i)=>({id,title,method,metric,on:i<3}));
export function configure(items){
 if(Array.isArray(items)&&items.length===8)items=items.concat(presets.slice(8));
 if(!Array.isArray(items)||items.length!==presets.length)throw Error('Check your award list.');
 return presets.map(({id},i)=>{
  const a=items[i];
  if(a?.id!==id||!['host','vote','auto'].includes(a.method)||!Object.hasOwn(metrics,a.metric)||typeof a.title!=='string'||!a.title.trim()||a.title.length>48)throw Error('Check award names and methods.');
  return {id,title:a.title.trim(),method:a.method,metric:a.metric,on:a.on===true};
 });
}
export const fresh=items=>({...configuration(items),phase:'waiting',nominations:{},votes:{},results:{},limit:1});
export function eligible(s,a,teams){
 return teams.filter(t=>a.id!=='unique'||t.photos.some(p=>p.id===s.nominations[t.id]));
}
function snapshot(a,teams,score,unit){
 return {...a,winners:teams.map(t=>t.name),winnerAvatars:teams.map(t=>t.avatar||''),score,unit,
 description:a.method==='auto'?metrics[a.metric]:a.method==='vote'?'Team vote':'Host choice'};
}
export function settle(s,teams,method){
 if(method==='auto')surprise(s,teams);
 for(const a of s.items.filter(a=>a.on&&a.method===method&&!s.results[a.id])){
  const points=t=>method==='auto'?t[a.metric]:teams.filter(v=>s.votes[a.id]?.[v.id]?.includes(t.id)).length;
  const pool=eligible(s,a,teams),high=pool.some(t=>!Number.isFinite(points(t)))?null:Math.max(0,...pool.map(points));
  s.results[a.id]=snapshot(a,high?pool.filter(t=>points(t)===high):[],high,
   method==='vote'?'votes':units[a.metric]);
  if(high===null)s.results[a.id].description='Incomplete activity history';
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
  Object.assign(s,configuration(b.config||b.items));s.updated=Date.now();return;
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
