/* Read-only view of the family's existing planner, store list, mail and hunts. */
function villageDate(d=new Date()){
 return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
}
function villageDayAfter(date){
 const day=new Date(date+'T12:00:00');day.setDate(day.getDate()+1);return villageDate(day);
}
const villageArtwork={
 door:'peppermint-art/north-pole-doorway.webp',santa:'peppermint-art/santa-with-peppermint-cocoa.webp',
 pin:'peppermint-art/peppermint-pinwheel.webp',lantern:'peppermint-art/christmas-lantern.webp',
 bakery:'village-art/bakery.webp',arch:'village-art/arch.webp',toy:'village-art/toy.webp',market:'village-art/bandstand.webp'
};
function villageImage(key,cls=''){return '<img class="'+cls+'" src="./'+villageArtwork[key]+'" alt="">'}
function villageSign(title,subtitle=''){return '<span class="hv-sign"><b>'+escapeHTML(title)+'</b>'+(subtitle?'<small>'+escapeHTML(subtitle)+'</small>':'')+'</span>'}
function villageButton(title,action,id='',date=''){
 return '<button type="button" data-action="village-'+action+'" data-id="'+escapeHTML(id)+'" data-date="'+escapeHTML(date)+'">'+escapeHTML(title)+' <span aria-hidden="true">›</span></button>';
}
function villagePlace(art,title,note,action,id='',date=''){
 const hunt=art==='arch';
 return '<button type="button" class="hv-place'+(hunt?' hv-hunt':'')+'" data-action="village-'+action+'" data-id="'+escapeHTML(id)+'" data-date="'+escapeHTML(date)+'"><span class="hv-site"><span class="hv-snow-bank" aria-hidden="true"></span>'+villageImage(art,'hv-building')+(hunt?villageImage('lantern','hv-lantern'):'')+'</span>'+villageSign(title,note)+'</button>';
}
const villageNearby=new Map();
let villageNearbyRequest=null;
let villageNearbyController=null;
let villageHuntFetch=null;
let villageHuntChecked=0;
window.addEventListener('santa-family-changed',()=>{
 villageNearby.clear();villageNearbyRequest=null;villageNearbyController?.abort();villageNearbyController=null;villageHuntFetch=null;villageHuntChecked=0;
 // The competition management list is scoped to the account that fetched it.
 appState.huntHQList=null;
 appState.huntHQSaves={};
 appState.huntHQBusy=new Set();
});
function villageNearbyKey(){
 const zip=holidayPlan().editorial?.nearZip||'',family=window.SANTA_FAMILY_ID;
 return family&&/^\d{5}$/.test(zip)?{key:family+':'+zip,zip}:null;
}
function refreshVillageNearby(){
 const context=villageNearbyKey();
 if(appState.page!=='dashboard'||!context||!navigator.onLine||!document.body.classList.contains('family-authenticated'))return;
 const {key,zip}=context;
 if(villageNearbyRequest===key||Date.now()-(villageNearby.get(key)?.at||0)<15*60*1000)return;
 villageNearbyRequest=key;
 const controller=new AbortController();
 villageNearbyController?.abort();villageNearbyController=controller;
 fetch('/api/near/events',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({zip,radius:25}),credentials:'same-origin',signal:controller.signal})
 .then(response=>response.ok?response.json():null)
 .then(result=>{
  if(controller.signal.aborted||villageNearbyKey()?.key!==key)return;
  villageNearby.set(key,{at:Date.now(),events:Array.isArray(result?.events)?result.events:[]});
  if(appState.page==='dashboard'&&!document.querySelector('#overlay.open'))render();
 }).catch(e=>{if(!controller.signal.aborted)villageNearby.set(key,{at:Date.now(),events:[]})})
 .finally(()=>{if(villageNearbyController===controller){villageNearbyRequest=null;villageNearbyController=null}});
}
function refreshVillageHunts(){
 const family=window.SANTA_FAMILY_ID;
 if(!family||!navigator.onLine||villageHuntFetch||Date.now()-villageHuntChecked<5*60*1000||!document.body.classList.contains('family-authenticated'))return;
 villageHuntChecked=Date.now();
 const request=fetch('/api/hunts/mine',{credentials:'same-origin',cache:'no-store'});
 villageHuntFetch=request;
 request.then(r=>r.ok?r.json():null).then(result=>{
  if(window.SANTA_FAMILY_ID!==family||villageHuntFetch!==request||!Array.isArray(result?.hunts))return;
  const changed=JSON.stringify(appState.huntHQList)!==JSON.stringify(result.hunts);
  appState.huntHQList=result.hunts;
  if(changed&&appState.page==='dashboard'&&!document.querySelector('#overlay.open'))render();
 }).catch(()=>{}).finally(()=>{if(villageHuntFetch===request)villageHuntFetch=null});
}
function villageActiveHunts(plan){
 const now=Date.now();
 return allHolidayHunts(plan).filter(h=>{
  const start=h.startAt||h.startsAt;
  return /^[a-f0-9]{32}$/i.test(h.id)&&!h.archived&&!h.ended&&!h.endedAt&&(!h.expiresAt||h.expiresAt>now)&&(!start||start<=now);
 });
}
function villageData(){
 const today=villageDate(),tomorrow=villageDayAfter(today),plan=holidayPlan(),catalog=window.christmasHomeActivity;
 const activities=[...(Array.isArray(plan.editorial?.items)?plan.editorial.items:[]),...(Array.isArray(settings.traditions)?settings.traditions:[]).filter(it=>it?.id!=null).map(it=>({key:'legacy-'+it.id,date:it.date,done:it.done,prep:it.plannerPrep,name:it.name,visibility:it.visibility}))].filter(it=>it&&it.date&&!it.done).map(it=>{
  const card=catalog?.(it.key)||plan.editorial?.nearEvents?.find(x=>x.key===it.key);
  return {...it,name:card?.name||it.name,elf:card?.art==='elf'};
 }).filter(it=>it.name);
 const publicPlans=activities.filter(it=>!it.elf&&(!window.Surprises?.enabled()||it.visibility==='family'));
 const current=publicPlans.filter(it=>it.date===today).sort((a,b)=>(a.attendance?.time||'99:99').localeCompare(b.attendance?.time||'99:99'))[0];
 const prep=publicPlans.find(it=>it.prep&&it.date===tomorrow);
 const elf=activities.some(it=>it.elf&&it.date===tomorrow);
 const task=plan.todos.find(it=>it&&!it.done&&it.date&&it.date<=tomorrow&&(!window.Surprises?.enabled()||it.visibility==='family'));
 const unread=(appState.messages||[]).filter(it=>!it.read).sort((a,b)=>String(b.createdAt).localeCompare(String(a.createdAt)));
 const purchases=[...appState.gifts.filter(it=>it.status==='To buy'),...plan.shoppingItems.filter(it=>!it.done)];
 const upcoming=villageNearby.get(villageNearbyKey()?.key)?.events?.filter(it=>it.status==='listed'&&it.date>today&&it.date<=villageDayAfter(villageDayAfter(villageDayAfter(tomorrow)))).sort((a,b)=>a.date.localeCompare(b.date)||(b.rank||0)-(a.rank||0))[0];
 const hunts=villageActiveHunts(plan),eve=today.endsWith('-12-24'),christmas=today.endsWith('-12-25');
 return {today,tomorrow,current,prep,elf,task,unread,purchases,upcoming,hunts,eve,christmas};
}
function villageSeasonalIdea(data){
 const shortIdeas=['extra-8','extra-14','extra-12','extra-5','extra-3','extra-16'];
 const editorial=holidayPlan().editorial||{};
 const taken=new Set((editorial.items||[]).filter(item=>(item.date||item.done)&&(!window.Surprises?.enabled()||item.visibility==='family')).map(item=>item.key));
 const familyAge=configuredChildren().map(c=>Number(c.age)).filter(age=>age>0);
 const age=familyAge.length?Math.min(...familyAge):3;
 const eligible=shortIdeas.map(key=>window.christmasHomeActivity?.(key))
  .filter(idea=>idea&&idea.age<=age&&!taken.has(idea.key));
 if(!eligible.length)return null;
 // Use the local calendar day so the idea stays put during a visit and rotates between days.
 const day=Math.floor(Date.parse(data.today+'T00:00:00Z')/86400000);
 const idea=eligible[day%eligible.length];
 return ['Try today · '+idea.name,'activity',idea.key,data.today];
}
function villageNotes(data){
 const {current,prep,task,upcoming,eve,christmas,purchases}=data;
 const picks=[];
 const scoped=window.Surprises?.enabled();
 const publicItem=item=>item&&(!scoped||item.visibility==='family');
 if(eve||christmas)picks.push([eve?'Christmas Eve checklist':'Christmas Morning','eve','',eve?'eve':'morning']);
 if(publicItem(current))picks.push(['Today · '+current.name,'activity',current.key,current.date]);
 if(publicItem(prep))picks.push(['Get ready · '+prep.name,'activity',prep.key,prep.date]);
 const tradition=window.SantaTraditions?.home(holidayPlan().editorial?.series,data.today,data.tomorrow,!scoped||window.Surprises?.unlocked());
 if(tradition)picks.push(tradition);
 if(publicItem(task))picks.push([task.name,'task',task.id]);
 const supply=purchases.find(item=>publicItem(item)&&!item.done&&item.status===undefined);
 if(supply)picks.push(['Pick up '+supply.name,'shop',supply.id]);
 if(!current&&!prep&&!tradition&&!publicItem(task)&&!eve&&!christmas){
  const idea=villageSeasonalIdea(data);
  if(idea)picks.push(idea);
 }
 if(upcoming&&!eve&&!christmas)picks.push([upcoming.name+' · Nearby','event',upcoming.id,upcoming.date]);
 const seen=new Set();
 return picks.filter(([label,action,id])=>{
  const key=id?action+':'+id:label;
  if(seen.has(key))return false;
  seen.add(key);return true;
 }).slice(0,3);
}
function villageDashboard(){
 const d=villageData(),sleeps=daysToChristmas(),notes=villageNotes(d);
 const name=settings.familyName?.trim(),kids=childIds().length>0;
 const hunt=d.hunts.length===1?d.hunts[0]:null;
 const saved=hunt?savedHuntProgress(hunt.id):null;
 const finds=saved?(new Set((hunt.mode==='mega'?(saved.directFound||saved.found):saved.found)||[])).size:0;
 const huntText=hunt?(saved?finds+' found · Continue':'Open '+(hunt.title||'your hunt')):d.hunts.length?d.hunts.length+' active hunts':'Find a hunt';
 return '<section class="hv-scene" aria-label="The Christmas village"><div class="hv-top"><div class="hv-santa-spot"><span class="hv-snow-bank"></span>'+villageImage('santa')+'</div>'+
 '<div class="hv-greeting"><span class="hv-count">'+villageImage('pin')+(sleeps===0?'Merry Christmas!':sleeps+' '+(sleeps===1?'sleep':'sleeps')+' until Christmas')+villageImage('pin')+'</span>'+(name&&!['Santa HQ','Our Christmas'].includes(name)?'<p class="hv-family">'+escapeHTML(name)+'</p>':'')+'<h1>'+(d.eve?'It’s Christmas Eve!':d.christmas?'Merry Christmas!':'Welcome to Santa HQ')+'</h1><p class="hv-tagline">Your Christmas, all in one place.</p></div>'+
 '</div><nav class="hv-street'+(kids?'':' hv-street-two')+'" aria-label="Village destinations">'+
 villagePlace('bakery','Christmas Plans','','plans')+
 (kids?'<button class="hv-gate" type="button" data-action="enter-kid"><span class="hv-snow-bank"></span>'+villageImage('door','hv-door')+villageSign('Kids View')+'</button>':'')+
 villagePlace('arch','Lights & Hunts',huntText,'hunts')+'</nav>'+
 (notes.length?'<div class="hv-notice" aria-label="For your Christmas">'+notes.map(([label,action,id='',date=''])=>'<button type="button" class="hv-village-post" data-action="village-'+action+'" data-id="'+escapeHTML(id)+'" data-date="'+escapeHTML(date)+'">'+escapeHTML(label)+'</button>').join('')+'</div>':'')+'</section>';

}
function villageMore(){
 return '<section><h1 class="heading hv-title">More</h1><div class="hv-more">'+[
  ['Lights & Hunts','hunts'],...(childIds().length?[['Santa Mail','mail'],['Kids View','kids']]:[]),['Profiles & sharing','family'],['Account settings','settings']
 ].map(([label,action])=>villageButton(label,action)).join('')+'<a class="hv-world-link" href="./wonder.html">Explore seasonal worlds <span aria-hidden="true">›</span></a></div></section>';
}
function villageOpenPlanner(page,key='',date='',event='',series=''){
 if(date)christmasPlanView.date=date;
 else if(page==='plan')delete christmasPlanView.date;
 if(page==='plan')christmasPlanView.period='Month';
 christmasPlanView.page=page;
 villagePlannerTarget={key,event,series,date};
 openHolidaySection('overview');
}
let villagePlannerTarget=null;
function villageFocus(e){
 if(!e)return;
 e.classList.add('hv-link-target');
 e.focus({preventScroll:true});e.scrollIntoView({block:'center'});
}
function handleVillageAction(action,el){
 const {id,date}=el.dataset;
 if(action==='plans'){modalClose();villageOpenPlanner('plan');return}
 if(action==='tradition'){modalClose();villageOpenPlanner('plan','',date,'',id);return}
 if(action==='activity'){modalClose();villageOpenPlanner('plan',id,date);return}
 if(action==='discover'){modalClose();villageOpenPlanner('discover','','',id);return}
 if(action==='event'){modalClose();villageOpenPlanner('discover','','',id);return}
 if(action==='elf'){modalClose();villageOpenPlanner('elf');return}
 if(action==='gifts'){modalClose();navigate('gifts');return}
 if(action==='budgets'){modalOpen('Gift budgets','<div class="kid-grid">'+childIds().map(kidCard).join('')+'</div>',villageButton('Edit budgets','settings'));return}
 if(action==='shop'){
  modalClose();appState.shoppingTab='open';appState.shoppingRecipient='all';navigate('shopping');
  if(id)villageFocus([...document.querySelectorAll('.pp-shop-row input[data-id]')].find(input=>input.dataset.id===id));
  return;
 }
 if(action==='eve'){
  modalClose();openHolidaySection('eve');
  if(date)document.getElementById('pp-phase-'+date)?.scrollIntoView({block:'start'});
  return;
 }
 if(action==='task'){
  modalClose();openHolidaySection('traditional');openHolidayEditor('todos',id);return;
 }
 if(action==='mail'){
  modalClose();if(id)expandedMail.add(id);navigate('mailbox');
  if(id)villageFocus([...document.querySelectorAll('[data-mail-row]')].find(row=>row.dataset.mailRow===id)?.querySelector('summary'));
  return;
 }
 if(action==='kids'){modalClose();enterKid();return}
 if(action==='family'||action==='settings'){modalClose();navigate(action);return}
 if(action==='hunts'){
  if(appState.page==='more'){modalClose();openHolidaySection('hunt');void loadHuntHQRounds();void loadUploadedHuntCharacters();return}
  const hunts=villageData().hunts;
  if(hunts.length===1){location.assign(holidayHuntLink(hunts[0].id));return}
  if(!hunts.length){openHolidaySection('hunt');void loadHuntHQRounds();void loadUploadedHuntCharacters();return}
  const links=hunts.map(h=>'<a class="secondary" href="'+escapeHTML(holidayHuntLink(h.id))+'">'+escapeHTML(h.title||'Lights Hunt')+'</a>').join('');
  modalOpen('Continue a Lights Hunt','<div class="hv-more">'+links+villageButton('Open the Adventure Library','hunt-library')+'</div>','');
  return;
 }
 if(action==='hunt-library'){modalClose();openHolidaySection('hunt');void loadHuntHQRounds();void loadUploadedHuntCharacters();return}

}
