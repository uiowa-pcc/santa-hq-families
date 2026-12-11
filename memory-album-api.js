export function memories(profile){
 const rows=profile?.holidayPlans?.editorial?.seriesMemories;
 return Array.isArray(rows)?rows:[];
}

export function memoryDate(now=new Date()){
 const parts=new Intl.DateTimeFormat('en-US',{timeZone:'America/Chicago',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
 const part=type=>parts.find(entry=>entry.type===type).value;
 return [part('year'),part('month'),part('day')].join('-');
}

export function validMemoryDate(value){
 if(typeof value!=='string'||!/^20\d{2}-\d{2}-\d{2}$/.test(value))return false;
 const parsed=new Date(value);
 return !isNaN(parsed.getTime())&&parsed.toISOString().startsWith(value);
}

// Compare-and-swap the household's existing Memory Book with concurrent planner writes.
export async function changeAlbum(db,household,key,operation){
 for(let attempt=0;attempt<6;attempt++){
  const row=await db.prepare("SELECT data FROM records WHERE household_id=? AND kind='profile' AND id='main' AND deleted=0").bind(household).first();
  if(!row)return 'missing';
  const profile=JSON.parse(row.data),rows=memories(profile),previous=rows.find(entry=>entry?.key===key);
  const next=operation(previous);
  if(!next)return previous?'unchanged':'missing';
  const nextRows=previous?rows.map(entry=>entry?.key===key?next:entry):[...rows,next];
  profile.holidayPlans??={};profile.holidayPlans.editorial??={};profile.holidayPlans.editorial.seriesMemories=nextRows;
  const data=JSON.stringify(profile);
  if(data.length>740000)return 'full';
  const updated=await db.prepare("UPDATE records SET data=?,updated_at=? WHERE household_id=? AND kind='profile' AND id='main' AND deleted=0 AND data=?")
   .bind(data,Date.now(),household,row.data).run();
  if(updated.meta.changes)return 'saved';
 }
 return 'retry';
}
