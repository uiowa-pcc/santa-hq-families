window.christmasNearPlanner=function({root,app,modal,state,view,today,add,safe,open,notify,change,persist,lookup,saved,upsert,dayItems,art,long,onScheduled,inDay,onDay,showAtHome}){
 const query=view.nearQuery??={zip:state.nearZip||'',radius:'25',date:today,when:'week',type:'',free:false,age:''};
 let results=null,busy=false,sequence=0,loadedAt=0,loadedRange='',pendingRange='',draft=null,notice='',editing=false,homeEvent='',attendanceOptions=[];
 const api=async(path,params)=>{
  const response=await fetch('/api/near/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(params),credentials:'same-origin',cache:'no-store'});
  const body=await response.json();
  if(!response.ok)throw Error(body.error||'Discovery is unavailable.');
  return body;
 };
 const fmt=t=>t?new Date('2000-01-01T'+t).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}):'Time not published';
 const location=e=>[e.venue,e.address].filter(Boolean).join(' · ')||'Venue not published';
 const format=e=>long(e.date)+' · '+fmt(e.start)+(e.end?' – '+(e.endDate&&e.endDate!==e.date?long(e.endDate)+' · ':'')+fmt(e.end):'');
 const external=(url,title)=>{try{const u=new URL(url);return ['https:','http:'].includes(u.protocol)?'<a href="'+safe(u.href)+'" target="_blank" rel="noopener noreferrer">'+title+' ↗</a>':''}catch{return ''}};
 const isFree=e=>/^free\b/i.test(e.cost||'');
 const tags=e=>'<div class="meta near-meta"><span class="'+(isFree(e)?'near-free':!e.cost?'near-unknown':'')+'">'+safe(e.cost||'Cost not published')+'</span><span>'+safe(e.registration||(e.registrationUrl?'Registration link listed':'Registration not published'))+'</span>'+(e.distance!=null?'<span>≈'+e.distance+' mi</span>':'')+'</div>';
 const status=e=>({cancelled:'Organizer lists this event as canceled.',rescheduled:'Organizer lists this event as rescheduled.',postponed:'Organizer lists this event as postponed.',changed:'The source lists a different date, time or venue. Review before updating.',unknown:'Unable to verify the current listing. Check the organizer.'})[e.status]||'';
 const eventLink=url=>{try{const u=new URL(url);return u.hostname+u.pathname.replace(/\/$/,'')}catch{return ''}};
 const key=e=>state.custom.find(x=>x.local&&(x.local.id===e.id||eventLink(x.local.url)===eventLink(e.url)&&x.local.date===e.date&&x.local.start===e.start))?.key||'near-'+e.id;
 function clip(e){return Object.fromEntries(Object.entries(e).filter(([field])=>!['position','distance','image'].includes(field)))}
 const finished=e=>{
  if(!e.end)return false;
  try{const now=new Date(),localDate=now.toLocaleDateString('en-CA',{timeZone:e.zone}),localTime=now.toLocaleTimeString('en-GB',{timeZone:e.zone,hour:'2-digit',minute:'2-digit'});return (e.endDate||e.date)+'T'+e.end<localDate+'T'+localTime}catch{return false}
 };
 const dow=new Date(today+'T12:00:00Z').getUTCDay(),sat=add(today,dow===0?-1:(6-dow+7)%7);
 const weekend=e=>e.date<=add(sat,1)&&(e.endDate||e.date)>=sat;
 const during=(e,from,to)=>e.date<=to&&(e.endDate||e.date)>=from;
 const chosenDate=()=>query.when==='date'?query.date:'';
 const range=()=>chosenDate()>add(today,6)?chosenDate():'';
 const needsSearch=()=>!results||loadedRange!==range()||Date.now()-loadedAt>15*60*1000;
 const dateFilter=e=>chosenDate()?during(e,chosenDate(),chosenDate()):query.when==='weekend'?weekend(e):during(e,today,query.when==='today'?today:add(today,6));
 const rank=(a,b)=>(b.rank||0)-(a.rank||0)||(a.distance??999)-(b.distance??999)||Number(isFree(b))-Number(isFree(a))||a.date.localeCompare(b.date)||a.start.localeCompare(b.start);
 const graphic=e=>({'Lights':'lights','Workshops':'crafts','Baking':'ginger','Markets':'shopping','Santa visits':'gift','Library':'books','Performances':'music','Festivals':'decorations'})[e.type]||'cocoa';
 const thumbnail=e=>e.image?'<img class="near-art near-official" alt="" loading="lazy" referrerpolicy="no-referrer" src="'+safe(e.image)+'">':art(graphic(e),'near-art');
 const stage=(e,action)=>' data-near-action="'+action+'" data-index="'+results.events.indexOf(e)+'"';
 function eventCard(e){
  const it=saved(key(e));
  return '<article class="picture-card near-card">'+thumbnail(e)+'<div class="picture-info"><h3><button class="near-title"'+stage(e,'detail')+'>'+safe(e.name)+'</button></h3>'+
   '<p class="near-card-time">'+safe(format(e))+'</p><p class="near-card-place">'+safe(e.venue||'Venue not published')+(e.distance!=null?' · ≈'+e.distance+' mi':'')+'</p>'+
   '<span class="near-price '+(isFree(e)?'near-free':!e.cost?'near-unknown':'')+'">'+safe(e.cost||'Price unpublished')+'</span>'+
   '<div class="row near-card-actions"><button'+stage(e,'bucket')+' aria-pressed="'+!!it?.bucket+'">'+(it?.bucket?'♥ Saved':'♡ Save')+'</button><button class="near-add"'+stage(e,'schedule')+'>'+(it?.date?'On calendar':'Add to calendar')+'</button></div></div></article>';
 }
 function cardsMarkup(){
  if(chosenDate()&&chosenDate()<today)return '<p>Choose today or a future date to find events.</p>';
  if(busy&&!results)return '<p role="status">Checking local sources…</p>';
  if(!results)return '<p class="muted">'+safe(notice||'Enter a ZIP to see local events.')+'</p><button class="quiet" data-near-action="ideas">At-home ideas</button>';
  const types=[...new Set(results.events.map(x=>x.type))].sort();
  const eligible=results.events.filter(x=>!['cancelled','postponed'].includes(x.status)&&!finished(x)&&(!query.type||x.type===query.type)&&(!query.free||isFree(x))&&(!query.age||x.minAge==null||x.minAge<=Number(query.age))).sort(rank);
  const featured=query.when==='week'?eligible.filter(weekend).slice(0,3):[];
  const list=eligible.filter(x=>dateFilter(x)&&!featured.includes(x));
  const coverageNote={unsupported:'We haven’t found a verified calendar for this area yet.',temporary_failure:'Some local calendars couldn’t load. Available results may include recently checked listings.',checked:''}[results.coverage];
  const leads=results.leads||[];
  const checked=results.sources.filter(x=>x.checked).map(x=>x.checked).sort()[0];
  const selected=chosenDate()||today;
  const nearby=[...new Set(eligible.map(e=>e.date))].filter(day=>day>=today&&day!==selected)
   .sort((a,b)=>Math.abs(Date.parse(a)-Date.parse(selected))-Math.abs(Date.parse(b)-Date.parse(selected))).slice(0,2).sort();
  const otherDays=nearby.length?nearby:[add(selected,1)];
  const empty=!busy&&!featured.length&&!list.length?
   '<div class="near-empty"><strong>No listings for these filters</strong><div class="row">'+otherDays.map(day=>'<button data-near-action="nearby-date" data-value="'+safe(day)+'">'+safe(long(day))+'</button>').join('')+
   '<button data-near-action="ideas">At-home ideas</button></div></div>':'';
  return (featured.length?'<h3 class="near-list-heading">This weekend near you</h3><div class="grid near-grid">'+featured.map(eventCard).join('')+'</div>':'')+
   (list.length?'<h3 class="near-list-heading">'+(chosenDate()?safe(long(chosenDate())):query.when==='weekend'?'This weekend near you':query.when==='today'?'Today near you':featured.length?'More nearby':'Upcoming near you')+'</h3><div class="grid near-grid">'+list.slice(0,24).map(eventCard).join('')+'</div>':'')+
   empty+
   '<div class="near-controls row" aria-label="Event filters">'+(inDay?.()?[['free','Free']]:[['today','Today'],['weekend','This weekend'],['week','Next 7 days'],['free','Free']]).map(([value,label])=>'<button type="button" data-near-action="filter" data-value="'+value+'" aria-pressed="'+(value==='free'?query.free:query.when===value)+'">'+label+'</button>').join('')+'</div>'+
   '<details class="near-more-filters"><summary>Filters &amp; sources</summary><div class="near-filters"><label>Activity <select data-near-filter="type"><option value="">All types</option>'+types.map(x=>'<option '+(x===query.type?'selected':'')+'>'+safe(x)+'</option>').join('')+
   '</select></label><label>Child age (optional) <select data-near-filter="age"><option value="">Any age</option>'+[3,5,8,12,16].map(n=>'<option value="'+n+'" '+(Number(query.age)===n?'selected':'')+'>'+n+'</option>').join('')+'</select></label><button type="button" data-near-action="import">Add event from a link</button></div>'+
   '<p class="small muted">'+safe(results.sources.map(s=>s.name).join(' · '))+(checked?' · Checked '+safe(new Date(checked).toLocaleString()):'')+' · Distance is straight-line. ZIP data from <a href="https://www.geonames.org/">GeoNames</a>.</p></details>'+
   (busy?'<p class="small" role="status">Refreshing listings…</p>':'')+
   (notice||coverageNote?'<p class="small muted">'+safe(notice||coverageNote)+'</p>':'')+
   (leads.length?'<details class="near-more-filters"><summary>Local listings to check</summary><p class="small muted">Review &amp; add looks up available details for you to confirm.</p><ul>'+leads.map((x,i)=>'<li><div class="row">'+external(x.url,safe(x.title))+'<button type="button" data-near-action="review-lead" data-index="'+i+'" aria-label="Review and add '+safe(x.title)+'">Review &amp; add</button></div></li>').join('')+'</ul></details>':'');
 }
 function markup(){
  const form='<form id="near-search" class="row near-filters"><label>US ZIP <input name="zip" required pattern="[0-9]{5}" inputmode="numeric" autocomplete="postal-code" value="'+safe(query.zip)+'"></label><label class="check"><input name="remember" type="checkbox" '+(state.nearZip?'checked':'')+'> Remember ZIP</label><button class="primary">Find events</button>'+(query.zip?'<button type="button" data-near-action="location">Cancel</button>':'')+'</form>';
  return '<section class="section near-section" aria-labelledby="near-heading"><div class="near-heading"><div><h2 id="near-heading">Christmas Near You</h2>'+(inDay?.()?'':'<label>Event date <input type="date" data-near-filter="date" value="'+safe(chosenDate()||today)+'" min="'+today+'"></label>')+'</div>'+art('lights','near-hero-art')+'</div>'+
   (query.zip?'<div class="near-location row"><button type="button" data-near-action="location">'+safe(results?results.city+', '+results.state:query.zip)+' · Change ZIP</button><label>Radius <select data-near-filter="radius">'+[10,25,50,125].map(r=>'<option value="'+r+'" '+(r==query.radius?'selected':'')+'>'+r+' mi</option>').join('')+'</select></label></div>':'')+
   (!query.zip||editing?form:'')+(!query.zip?'<button class="quiet" type="button" data-near-action="import">Add event from a link</button>':'')+'<div id="near-results" aria-live="polite">'+cardsMarkup()+'</div></section>';
 }
 function refreshCards(){const region=app.querySelector('#near-results');if(region)region.innerHTML=cardsMarkup()}
 async function search(zip,radius){
  const requestRange=range();
  if(zip!==query.zip||radius!==query.radius||loadedRange!==requestRange)results=null;
  const ticket=++sequence;Object.assign(query,{zip,radius});busy=true;pendingRange=requestRange;notice='';refreshCards();
  try{const response=await api('events',{zip,radius,...(requestRange?{date:requestRange}:{})});if(ticket===sequence){results=response;loadedRange=requestRange;loadedAt=Date.now()}}
  catch(e){if(ticket===sequence){notice=e.message}}
  finally{
   if(ticket===sequence){
    busy=false;
    const section=app.querySelector('.near-section');
    if(section){
     const focused=root.activeElement?.dataset.nearFilter;
     section.outerHTML=markup();
     if(['date','radius'].includes(focused))app.querySelector('[data-near-filter="'+focused+'"]')?.focus({preventScroll:true});
    }
    if(homeEvent)openEvent(homeEvent);
   }
  }
 }
 root.addEventListener('error',e=>{if(e.target.matches?.('img.near-official')){e.target.classList.remove('near-official');e.target.src='./peppermint-art/christmas-lantern.webp'}},true);
 function useDate(day){query.date=day;query.when='date';notice=''}
 function attach(){if(app.querySelector('#near-results')&&(!busy||pendingRange!==range())&&query.zip&&!notice&&needsSearch()&&(!chosenDate()||chosenDate()>=today))search(query.zip,query.radius)}
 function refreshDate(){
  const input=app.querySelector('[data-near-filter="date"]');
  if(input)input.value=chosenDate()||today;
  if(query.zip&&(!busy||pendingRange!==range())&&(!chosenDate()||chosenDate()>=today)&&needsSearch())search(query.zip,query.radius);
  else refreshCards();
 }
 function openEvent(id){
  const index=results?.events.findIndex(e=>e.id===id&&!['cancelled','postponed'].includes(e.status))??-1;
  if(index>=0){homeEvent='';detail(results.events[index],index);return}
  if(busy){homeEvent=id;return}
  homeEvent='';app.querySelector('.near-section')?.scrollIntoView({block:'start'});
 }
 function duration(e){
  const minutes=t=>t?Number(t.slice(0,2))*60+Number(t.slice(3)):NaN;
  return Math.max(0,minutes(e.end)-minutes(e.start))||0;
 }
 function store(e,mode,attendance){
  const k=key(e), previous=lookup(k);
  const draft={key:k,visibility:previous?.visibility||'family',name:e.name,steps:e.description||'',category:'Local outings',art:'cocoa',age:e.minAge??0,duration:duration(e),prep:0,place:'Outing',supplies:[],local:clip(e)};
  if(previous)Object.assign(previous,draft);else state.custom.push(draft);
  const it=upsert(k);
  if(mode==='schedule'){it.date=attendance?.date||e.date;if(attendance){it.attendance=attendance;it.prep=attendance.prep}}
  if(mode==='bucket')it.bucket=true;
  if(modal.open)modal.close();if(mode==='schedule')onScheduled?.(it.date);change(mode==='schedule'?'Added to your calendar':'Saved to your bucket list');
 }
 function publishedDays(e){
  const days=[e.date];
  while(days.length<14&&days.at(-1)<(e.endDate||e.date))days.push(add(days.at(-1),1));
  return days;
 }
 function bounds(e,date){
  const multi=e.endDate&&e.endDate!==e.date;
  return {min:!multi||date===e.date?e.start:'',max:!multi||date===e.endDate?e.end:''};
 }
 function attendanceForm(e,picked=0,previous){
  const {event:chosen,date}=attendanceOptions[picked],{min,max}=bounds(chosen,date);
  const it=saved(key(chosen)),current=previous||it?.attendance||{};
  const hours=min&&max?'<label>Attendance time (optional)<input aria-describedby="near-hours" id="near-time" type="time" name="time" min="'+safe(min)+'" max="'+safe(max)+'" value="'+safe(current.time||'')+'"></label>':'<p class="small muted">Choose a date and check the organizer for hours on that date.</p>';
  open('Add to your calendar','<p><strong>'+safe(e.name)+'</strong><br>'+safe(location(chosen))+'</p><p id="near-hours" class="small">Published hours · '+safe(format(chosen))+'</p>'+external(chosen.url,'Original listing')+' '+external(chosen.registrationUrl,'Registration')+
   '<form id="near-attendance" class="form gap"><label>Attendance date<select name="occurrence" id="near-occurrence">'+attendanceOptions.map((o,i)=>'<option value="'+i+'" '+(i===picked?'selected':'')+'>'+safe(long(o.date)+(o.event.date===(o.event.endDate||o.event.date)&&o.event.start?' · '+fmt(o.event.start):''))+'</option>').join('')+'</select></label>'+
   hours+'<label class="check"><input type="checkbox" name="prep" '+(current.prep?'checked':'')+'> Show a preparation reminder the day before</label>'+
   '<label>Travel reminder on the calendar<select name="travel" '+(!min||!max?'disabled':'')+'>'+[0,15,30,45,60].map(x=>'<option value="'+x+'" '+(Number(current.travel)===x?'selected':'')+'>'+(x?x+' minutes before attendance':'No travel reminder')+'</option>').join('')+'</select></label>'+
   (dayItems(date).some(plan=>plan.key!==key(chosen)&&!plan.done)?'<p class="small muted">There are other plans on this date. Check your timing before saving.</p>':'')+
   '<button class="primary">'+(it?.date?'Update calendar entry':'Confirm event date')+'</button></form>');
 }
 function confirm(e){
  draft=e;
  const scheduled=saved(key(e));
  const related=scheduled?.date?[]:(results?.events||[]).filter(x=>x.id!==e.id&&x.name===e.name&&x.venue===e.venue&&!finished(x)&&!['cancelled','postponed'].includes(x.status));
  attendanceOptions=[e,...related].flatMap(event=>publishedDays(event).filter(date=>date>=today||date===scheduled?.date).map(date=>({event,date}))).sort((a,b)=>a.date.localeCompare(b.date)||a.event.start.localeCompare(b.event.start));
  const preferred=scheduled?.date||chosenDate();
  const picked=attendanceOptions.findIndex(x=>x.event.id===e.id&&x.date===preferred);
  const fallback=attendanceOptions.findIndex(x=>x.event.id===e.id);
  if(!attendanceOptions.length){notify('This event has ended.');return}
  attendanceForm(e,Math.max(0,picked<0?fallback:picked));
 }
 const fields=(e,required='')=>'<label>Name<input required maxlength="140" name="name" value="'+safe(e.name)+'"></label><label>Event date<input required type="date" name="date" value="'+safe(e.date)+'"></label><div class="row"><label>Start time<input type="time" name="start"'+required+' value="'+safe(e.start)+'"></label><label>End time<input type="time" name="end" value="'+safe(e.end)+'"></label></div><label>Venue<input name="venue" maxlength="160"'+required+' value="'+safe(e.venue)+'"></label><label>Address<input name="address" maxlength="200" value="'+safe(e.address)+'"></label><label>Cost<input name="cost" maxlength="100" value="'+safe(e.cost)+'"></label><label>Registration details<input name="registration" maxlength="120" value="'+safe(e.registration)+'"></label><label>Registration link<input name="registrationUrl" type="url" value="'+safe(e.registrationUrl)+'"></label>';
 function review(e,mode='extracted'){
  draft=e;
  const lead=mode.startsWith('lead');
  const guidance={lead:'Review the details from the listing and fill in any missing fields.', 'lead-manual':'Automatic lookup was unavailable. Enter the date, start time and venue from the listing.',manual:'Copy the details you can verify on the original listing.',extracted:'Check the extracted information before saving.'};
  const unavailable=['cancelled','postponed'].includes(e.status);
  open('Review event details','<p class="muted">'+safe(guidance[mode])+'</p>'+external(e.url,'Original listing')+
   (status(e)?'<p role="status" class="near-notice">'+safe(status(e))+'</p>':'')+
   '<form id="near-review" class="form"'+(lead?' data-review-lead':'')+'>'+fields(e,lead?' required':'')+'<div class="row"><button name="mode" value="bucket">Save to bucket list</button><button class="primary" name="mode" value="schedule"'+(unavailable?' disabled':'')+'>Add to calendar</button></div></form>');
 }
 function chooseListingDate(events,mode){
  draft=events;
  open('Choose an event date',events.map((x,i)=>'<p>'+safe(x.name+' · '+format(x))+' <button data-near-action="pick" data-index="'+i+'" data-mode="'+mode+'">Review</button></p>').join(''));
 }
 async function reviewLead(lead){
  const fallback={id:'link:',url:lead.url,name:lead.title.slice(0,140),status:'listed'};
  draft=fallback;
  open('Review event details','<p role="status">Checking the original listing…</p>'+external(lead.url,'Original listing')+
   '<div class="row"><button type="button" data-near-action="lead-manual">Enter details manually</button></div>');
  const pending=modal.querySelector('[data-near-action="lead-manual"]');
  const response=await api('import',{url:lead.url}).catch(()=>null);
  if(!modal.open||!modal.contains(pending))return;
  const events=response&&!response.stale?(response.events||[]).filter(x=>(x.endDate||x.date)>=today):[];
  const options=events.map(e=>({...e,id:'link:',url:lead.url}));
  if(options.length>1){chooseListingDate(options,'lead');return}
  review(options[0]||fallback,options.length?'lead':'lead-manual');
 }
 function detail(e,index){
  const it=saved(key(e)),k=safe(key(e));
  open(e.name,'<p><strong>'+safe(format(e))+'</strong><br>'+safe(location(e))+'</p>'+tags(e)+'<p>'+safe(e.description)+'</p>'+
   '<p>'+external(e.url,'Original listing')+' '+external(e.registrationUrl,'Registration')+'</p>'+
   (status(e)?'<p role="status" class="near-notice">'+safe(status(e))+'</p>':'')+
   (e.checked?'<p class="small">Last checked '+safe(new Date(e.checked).toLocaleString())+'</p>':'')+
   '<div class="row">'+(!it?'<button class="primary" data-near-action="schedule" data-index="'+index+'">Add to calendar</button><button data-near-action="bucket" data-index="'+index+'">Save to bucket list</button>':'<button data-near-action="refresh" data-key="'+k+'">Check for changes</button>')+
   (e.status==='changed'&&e.latest?'<button data-near-action="use-latest" data-key="'+k+'">Review new details</button>':'')+
   (it&&!it.date&&!['cancelled','postponed'].includes(e.status)?'<button class="primary" data-near-action="saved-schedule" data-key="'+k+'">Add to calendar</button>':'')+
   (it?.date?((it.visibility==='family'?'<button data-to-calendar="plan:'+k+'">Add to my calendar</button>':'')+'<button data-near-action="saved-schedule" data-key="'+k+'">Edit attendance</button><button data-done="'+k+'">'+(it.done?'Mark incomplete':'Mark complete')+'</button><button data-unschedule="'+k+'">Remove from calendar</button>'):'')+
   (it&&(it.done||it.date)&&it.visibility!=='private'?'<button type="button" data-tradition-action="activityMemory" data-series="'+k+'">Add a memory</button>':'')+
   (it?.bucket?'<button data-bucket-add="'+k+'">Remove from bucket list</button>':'')+'</div>');
 }
 async function check(e,k){
  let match,checked;
  try{
   if(query.zip&& !String(e.id).startsWith('link:')){
    const body=await api('events',{zip:query.zip,radius:125});match=body.events.find(x=>!x.curated&&x.id===e.id)||body.events.find(x=>!x.curated&&x.name===e.name&&x.venue===e.venue&&x.date===e.date);
    const source=body.sources.find(x=>x.name===match?.source);checked=source?.checked;if(source?.stale)match=null;
   }
   if(!match){
    const response=await api('import',{url:e.url});const options=response.events||[];
    checked=response.checked;
    if(!response.stale)match=options.find(x=>x.name.toLowerCase()===e.name.toLowerCase()&&x.date===e.date&&x.start===e.start)||(!String(e.id).startsWith('regional:')&&options.length===1?options[0]:null);
   }
  }catch{}
  const changed=match&&['date','start','end','venue'].some(f=>e[f]!==match[f]&&match[f]);
  const status=match?(['cancelled','postponed'].includes(match.status)?match.status:changed||match.status==='rescheduled'?'changed':'listed'):'unknown';
  const fresh={...e,status,checked:checked||e.checked,latest:status==='changed'?clip({...e,...match,id:e.id,status:'listed'}):undefined};
  if(lookup(k)?.local!==e)return;
  lookup(k).local=fresh;change();if(modal.open&&modal.querySelector('[data-near-action=refresh]')?.dataset.key===k)detail(fresh);
 }
 function choose(day,prefs){
  const savedEvents=state.custom.filter(x=>x.local&&saved(x.key)?.bucket&&!saved(x.key)?.date&&!saved(x.key)?.done).map(x=>x.local);
  const available=[...savedEvents,...[...(results?.events||[])].sort((a,b)=>(b.rank||0)-(a.rank||0)||Number(isFree(b))-Number(isFree(a)))];
  return available.find(e=>{
   if(e.date!==day||day<today||finished(e)||!e.start||['cancelled','postponed','changed','unknown'].includes(e.status)||saved(key(e))?.date)return false;
   if(e.minAge!=null&&prefs.age&&Number(prefs.age)<e.minAge)return false;
   if(prefs.cost==='0'&&!/^free\b/i.test(e.cost))return false;
   if(prefs.cost==='5'&&!/^free\b/i.test(e.cost))return false;
   if(prefs.mood==='simple'&&(e.distance==null||e.distance>12))return false;
   const minutes=t=>Number(t.slice(0,2))*60+Number(t.slice(3));
   const buffer=e.distance==null?30:e.distance>10?45:20;
   const starts=minutes(e.start)-buffer,ends=e.end?minutes(e.end)+buffer:minutes(e.start)+buffer+60;
   const plans=dayItems(day).filter(it=>!it.done);
   return !plans.some(it=>{
    const local=lookup(it.key)?.local;
    const time=it.attendance?.time||local?.start;
    if(!time)return false;
    const from=minutes(time)-(it.attendance?.travel||0);
    const to=local?.end?minutes(local.end):minutes(time)+(lookup(it.key)?.duration||60);
    return starts<to&&from<ends;
   });
  });
 }
 function suggestion(e){
  const travel=e.distance==null?'Travel time unavailable':e.distance>10?'Leave extra time for travel':'Allow time for the drive';
  return '<div class="near-suggestion">'+thumbnail(e)+'<div><span class="eyebrow">Local outing</span><br><strong>'+safe(e.name)+'</strong><p class="small">'+safe(fmt(e.start)+(e.end?' – '+fmt(e.end):''))+' · '+safe(e.venue||'Check venue')+'<br>'+safe(e.cost||'Price unpublished')+' · '+safe(travel)+'</p></div></div>'+
   '<div class="row"><button class="primary" data-near-action="accept-outing">Review outing</button></div>';
 }
 root.addEventListener('change',e=>{
  const el=e.target;
  if(el.id==='near-occurrence'){attendanceForm(draft,Number(el.value),{prep:el.form.elements.prep.checked});modal.querySelector('#near-occurrence')?.focus();return}
  if(!el.dataset.nearFilter)return;
  if(el.dataset.nearFilter==='date'){if(el.value){useDate(el.value);refreshDate()}return}
  if(el.dataset.nearFilter==='radius'){search(query.zip,el.value);return}
  query[el.dataset.nearFilter]=el.type==='checkbox'?el.checked:el.value;refreshCards();
  const next=app.querySelector('[data-near-filter="'+el.dataset.nearFilter+'"]');
  if(next?.closest('details'))next.closest('details').open=true;
  next?.focus({preventScroll:true});
 });
 root.addEventListener('submit',async e=>{
  const id=e.target.id;
  if(!['near-search','near-import','near-review','near-attendance'].includes(id))return;
  e.preventDefault();const data=Object.fromEntries(new FormData(e.target));
  if(id==='near-attendance'){
   const selected=attendanceOptions[Number(data.occurrence)];if(!selected)return;
   const {event,date}=selected,{min,max}=bounds(event,date),time=data.time||'',travel=Number(data.travel||0);
   if(time&&(!min||!max||time<min||time>max)){notify('Choose a time within the published hours.');return}
   if(travel&&!time){notify('Choose an attendance time for your travel reminder.');return}
   store(event,'schedule',{date,time,travel,prep:!!data.prep});return;
  }
  if(id==='near-search'){
   state.nearZip=data.remember?data.zip:'';
   if(data.zip!==query.zip)results=null;editing=false;persist();await search(data.zip,query.radius);
  }
  if(id==='near-import'){
   const raw=new URL(data.url);
   if(!['https:','http:'].includes(raw.protocol)||raw.username||raw.password){notify('Enter a public website link.');return}
   const url=raw.href;
   const submit=e.submitter;if(submit)submit.disabled=true;
   let events=[];try{events=(await api('import',{url})).events||[]}catch{}
   if(!submit?.isConnected||!modal.open)return;
   if(!events.length){review({id:'link:'+raw.origin+raw.pathname,url,status:'listed'},'manual');return}
   if(events.length===1){review(events[0]);return}
   chooseListingDate(events,'extracted');
  }
  if(id==='near-review'){
   if(e.target.hasAttribute('data-review-lead')){
    data.name=data.name.trim();data.venue=data.venue.trim();
    if(!data.name||!data.date||!data.start||!data.venue){notify('Enter the event name, date, start time and venue.');return}
   }
   if(data.registrationUrl&&!/^https?:\/\//i.test(data.registrationUrl)){notify('Enter an HTTP or HTTPS registration link.');return}
   if(data.end&&data.start&&data.end<=data.start&&(!draft.endDate||draft.endDate===draft.date)){notify('Enter an end time after the start time.');return}
   if(e.submitter.value==='schedule'&&['cancelled','postponed'].includes(draft.status)){notify('The organizer has marked this event '+draft.status+'.');return}
   const fresh={...draft,...data,id:draft.id.startsWith('link:')?'link:'+new URL(draft.url).origin+new URL(draft.url).pathname+'#'+data.date+'T'+data.start:draft.id};
   store(fresh,e.submitter.value);
  }
 });
 let proposal=null;
 root.addEventListener('click',e=>{
  const button=e.target.closest('[data-near-action]');if(!button)return;
  const {nearAction:action,index,key:k}=button.dataset;
  const item=results?.events[+index];
  if(action==='filter'){const v=button.dataset.value;if(v==='free'){query.free=!query.free;refreshCards()}else{query.when=v;refreshDate()}app.querySelector('[data-value="'+v+'"]')?.focus();}
  if(action==='nearby-date'&&inDay?.()){onDay?.(button.dataset.value);return}
  if(action==='nearby-date'){useDate(button.dataset.value);refreshDate();app.querySelector('[data-near-filter="date"]')?.focus()}
  if(action==='location'){editing=!editing;app.querySelector('.near-section').outerHTML=markup();if(editing)app.querySelector('[name=zip]')?.focus()}
  if(action==='detail'&&item)detail(item,+index);
  if(action==='widen'){const radius=app.querySelector('#near-search [name=radius]');if(radius)radius.value='50';search(query.zip,'50')}
  if(action==='ideas')showAtHome?.(chosenDate());
  if(action==='import')open('Add an event from a link','<form class="form" id="near-import"><label>Official event link<input name="url" type="url" maxlength="1500" required placeholder="https://"></label><button class="primary">Look up details</button></form>');
  if(action==='review-lead'){
   const lead=results?.leads?.[+index];
   if(lead&&external(lead.url,''))reviewLead(lead);
  }
  if(action==='lead-manual')review(draft,'lead-manual');
  if(action==='pick')review(draft[+index],button.dataset.mode);
  if(action==='schedule'&&item)(saved(key(item))?.date?detail(lookup(key(item)).local):confirm(item));
  if(action==='bucket'&&item){if(saved(key(item))?.bucket){saved(key(item)).bucket=false;change('Removed from bucket list')}else if(saved(key(item))?.date){saved(key(item)).bucket=true;change('Saved to your bucket list')}else store(item,'bucket')}
  if(action==='refresh'&&lookup(k)?.local){button.disabled=true;button.textContent='Checking…';check(lookup(k).local,k)}
  if(action==='use-latest'&&lookup(k)?.local?.latest)review(lookup(k).local.latest);
  if(action==='saved-schedule'&&lookup(k)?.local)confirm(lookup(k).local);
  if(action==='accept-outing'&&proposal)confirm(proposal);

 });
 return {markup,useDate,attach,detail,openEvent,choose,suggestion,summary(e){const plan=saved(key(e))?.attendance, time=plan?.time;return [time?'Attend at '+fmt(time):fmt(e.start),e.venue,plan?.travel?'Leave '+plan.travel+' min before':null,status(e)].filter(Boolean).join(' · ')},setProposal(e){proposal=e},async prepare(){if(query.zip&&!busy&&(!results||Date.now()-loadedAt>15*60*1000))await search(query.zip,query.radius)}};
};
