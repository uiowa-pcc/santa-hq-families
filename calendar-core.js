// One explicit allowlist for file downloads, subscription previews and the Worker.
(()=>{
 const visible=r=>r?.visibility==='family'&&!r.private&&!r.privateElf&&!r.projected&&!r.surprise&&
  !['gift','elf','memory'].includes(r.kind)&&r.art!=='elf'&&!['gift','elf','memory','storybook'].includes(r.source)&&!/^elf[-_:]/i.test(r.key||'');
 const valid=d=>/^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().startsWith(d);
 const clock=t=>/^([01]\d|2[0-3]):[0-5]\d$/.test(t);
 function rows(profile,names,zone,year){
  const list=[],p=profile.holidayPlans||{},ed=p.editorial||{};
  function add(id,group,title,date,time='',location='',notes='',tz=zone){
   if(!title||typeof title!=='string'||!valid(date)||time&&!clock(time))return;
   list.push({id,group,title,date,time:time||'',location:String(location||''),notes:String(notes||''),zone:tz||zone});
  }
  for(const t of profile.traditions||[])if(visible(t)&&t.id)
   add('custom:'+t.id,'Events',t.name,t.date,t.time,t.location,t.notes,t.zone);
  for(const it of ed.items||[])if(visible(it)){
   const card=ed.nearEvents?.find(c=>c.key===it.key&&visible(c)),local=card?.local;
   const activityKey=it.activityKey||it.key;
   const familyActivity=typeof it.activityKey==='string'&&it.activityKey.startsWith('legacy-')&&(profile.traditions||[]).find(t=>'legacy-'+t.id===activityKey&&visible(t)&&!t.event);
   const title=card?.name||familyActivity?.name||(Object.hasOwn(names,activityKey)?names[activityKey]:'');
   add('plan:'+it.key,'Events',title,it.date,it.attendance?.time||it.time||local?.start,
    [local?.venue,local?.address].filter(Boolean).join(', '),local?.description,local?.zone);
  }
  for(const t of ed.series||[])if(visible(t)&&!t.wrap&&['kindness','advent','movie','baking','storybook'].includes(t.kind)&&(!t.lifecycle||t.lifecycle==='active'))
   for(const e of t.entries||[])if(e.id&&!e.projected&&!e.private&&!e.ref&&!e.revealOn&&e.status!=='skipped')
    add('tradition:'+t.key+':'+e.id,t.name||t.kind,e.title,e.date);
  for(const t of p.eve||[])if(visible(t)&&t.id)
   add('holiday:'+year+':'+t.id,'Eve & Morning',t.name,year+(t.phase==='morning'?'-12-25':'-12-24'));
  return [...new Map(list.map(r=>[r.id,r])).values()].sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
 }
 const stamp=ms=>new Date(ms).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
 function start(row){
  if(!row.time)return 'DTSTART;VALUE=DATE:'+row.date.replaceAll('-','');
  const target=Date.parse(row.date+'T'+row.time+':00Z');
  const fmt=new Intl.DateTimeFormat('en-CA',{timeZone:row.zone,year:'numeric',month:'2-digit',day:'2-digit',hourCycle:'h23',hour:'2-digit',minute:'2-digit'});
  let instant=target;
  for(let i=0;i<4;i++){
   const a=Object.fromEntries(fmt.formatToParts(instant).map(x=>[x.type,x.value]));
   const delta=target-Date.UTC(+a.year,+a.month-1,+a.day,+a.hour,+a.minute);
   if(!delta)return 'DTSTART:'+stamp(instant);
   instant+=delta;
  }
  throw Error('Check the clock change for '+row.title);
 }
 const encode=s=>s.replace(/\\/g,'\\\\').replace(/\r\n?|\n/g,'\\n').replace(/[,;]/g,'\\$&').replace(/[\x00-\x1f\x7f]/g,'');
 const utf=new TextEncoder();
 function fold(line){
  let out='',n=0;
  for(const ch of line){const len=utf.encode(ch).length;if(n+len>75){out+='\r\n ';n=1}out+=ch;n+=len}
  return out;
 }
 async function hash(s){
  return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',utf.encode(s))),b=>b.toString(16).padStart(2,'0')).join('');
 }
 async function ics(list,scope,updated=Date.now()){
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Santa HQ//Family Christmas//EN','CALSCALE:GREGORIAN'];
  for(const r of list){
   lines.push('BEGIN:VEVENT','UID:'+await hash(JSON.stringify([scope,r.id]))+'@santa-hq','DTSTAMP:'+stamp(updated),
    'LAST-MODIFIED:'+stamp(updated),'SEQUENCE:'+Math.max(0,Math.floor(updated/1000)-1577836800),start(r),'SUMMARY:'+encode(r.title));
   if(r.location)lines.push('LOCATION:'+encode(r.location));
   if(r.notes)lines.push('DESCRIPTION:'+encode(r.notes));
   lines.push('END:VEVENT');
  }
  return [...lines,'END:VCALENDAR',''].map(fold).join('\r\n');
 }
 const categories={events:'Events',traditions:'Traditions',holiday:'Christmas Eve & Morning'};
 const category=row=>row.id.startsWith('tradition:')?'traditions':row.id.startsWith('holiday:')?'holiday':'events';
 globalThis.HQCalendar={rows,ics,valid,hash,categories,category};
})();
