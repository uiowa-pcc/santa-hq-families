// Read existing, still credited finds. No added event logging or private media reads.
export async function activityStats(all,teams,people,photos,zone,photoMode,until){
 const format=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',hourCycle:'h23'});
 const recap=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Chicago'});
 const byId=new Map(people.map(p=>[p.id,{found:new Set(JSON.parse(p.found_json)),dates:new Map(),pictures:new Set(),cheers:new Set(),late:0,minis:0}]));
 const targets=new Map();
 const finds=await all('SELECT player_id,clue,found_at,source FROM hunt_moment_finds WHERE hunt_id=?');
 for(const f of finds){
  const t=byId.get(f.player_id);
  if(!t||!Number.isSafeInteger(f.found_at)||f.found_at<=0||f.found_at>=until)continue;
  targets.set('night:'+f.player_id+':'+recap.format(f.found_at),f.player_id);
  if(f.source||!t.found.has(f.clue))continue;
  const parts=Object.fromEntries(format.formatToParts(f.found_at).map(p=>[p.type,+p.value]));
  const day=Date.UTC(parts.year,parts.month-1,parts.day)/86400000;
  t.dates.set(day,(t.dates.get(day)||0)+1);
  if(parts.hour>=20)t.late++;
 }
 const nights=new Map((await all('SELECT id,clues_json FROM hunt_nights WHERE hunt_id=?')).map(n=>[n.id,JSON.parse(n.clues_json)]));
 for(const p of await all('SELECT p.* FROM hunt_night_progress p JOIN hunt_nights n ON n.id=p.night_id WHERE n.hunt_id=?')){
  const clues=nights.get(p.night_id),found=new Set(JSON.parse(p.found_json)),t=byId.get(p.player_id);
  if(t&&p.updated_at>0&&p.updated_at<until&&clues?.length&&clues.every((_,i)=>found.has(i)))t.minis++;
 }
 {
  const links=await all(`SELECT a.night_id,a.clue_index,c.player_id,c.created_at FROM hunt_capture_clues a JOIN hunt_captures c ON c.id=a.capture_id
   WHERE c.hunt_id=? AND c.shared=1 AND c.removed=0
   UNION SELECT '',clue_index,player_id,created_at FROM hunt_photos WHERE hunt_id=? AND shared=1
   UNION SELECT night_id,clue_index,player_id,created_at FROM hunt_night_photos WHERE hunt_id=? AND shared=1`);
  for(const p of links){
   if(!(p.created_at>0&&p.created_at<until))continue;
   const t=byId.get(p.player_id),index=p.night_id?nights.get(p.night_id)?.[p.clue_index]?.megaIndex:p.clue_index;
   if(t?.found.has(index))t.pictures.add(index);
  }
 }
 for(const post of await all('SELECT id,player_id,created_at FROM hunt_moments WHERE hunt_id=?')){
  if(post.created_at<until)targets.set(post.id,post.player_id);
 }
 for(const p of photos)if(p.created_at<until&&p.prefix==='photos/file/'){
  targets.set('legacy:'+p.id,p.player_id);
  targets.set('night:'+p.player_id+':'+recap.format(p.created_at),p.player_id);
 }
 // Collapse both reactions and all comments to one credit per other team.
 const interactions=await all(`SELECT player_id,post_key,NULL AS at_time FROM hunt_moment_reactions WHERE hunt_id=?
  UNION SELECT player_id,post_key,created_at FROM hunt_moment_comments WHERE hunt_id=?
  UNION SELECT player_id,post_key,NULL FROM hunt_legacy_photo_reactions WHERE hunt_id=?
  UNION SELECT player_id,post_key,created_at FROM hunt_legacy_photo_comments WHERE hunt_id=?`);
 for(const row of interactions){
  if(row.at_time!==null&&!(row.at_time>0&&row.at_time<until))continue;
  const other=targets.get(row.post_key);
  if(other!==row.player_id&&byId.has(other))byId.get(row.player_id)?.cheers.add(other);
 }
 for(const team of teams){
  const t=byId.get(team.id),days=[...t.dates.keys()].sort((a,b)=>a-b);
  let last,run=0,streak=0;
  for(const day of days){run=day===last+1?run+1:1;last=day;streak=Math.max(streak,run)}
  Object.assign(team,{days:days.length,streak,peak:Math.max(0,...t.dates.values()),late:t.late,minis:t.minis,
    pictures:t.pictures.size,cheer:t.cheers.size});
  if([...t.dates.values()].reduce((n,v)=>n+v,0)!==team.total){
   team.days=team.streak=team.peak=team.late=null;
  }
 }
}
