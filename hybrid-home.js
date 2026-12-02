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
 const activities=[...(Array.isArray(plan.editorial?.items)?plan.editorial.items:[]),...(Array.isArray(settings.traditions)?settings.traditions:[]).filter(it=>it?.id!=null).map(it=>({key:'legacy-'+it.id,date:it.date,done:it.done,prep:it.plannerPrep,name:it.name}))].filter(it=>it&&it.date&&!it.done).map(it=>{
  const card=catalog?.(it.key)||plan.editorial?.nearEvents?.find(x=>x.key===it.key);
  return {...it,name:card?.name||it.name,elf:card?.art==='elf'};
 }).filter(it=>it.name);
 const publicPlans=activities.filter(it=>!it.elf);
 const current=publicPlans.filter(it=>it.date===today).sort((a,b)=>(a.attendance?.time||'99:99').localeCompare(b.attendance?.time||'99:99'))[0];
 const prep=publicPlans.find(it=>it.prep&&it.date===tomorrow);
 const elf=activities.some(it=>it.elf&&it.date===tomorrow);
 const task=plan.todos.find(it=>it&&!it.done&&it.date&&it.date<=tomorrow);
 const unread=(appState.messages||[]).filter(it=>!it.read).sort((a,b)=>String(b.createdAt).localeCompare(String(a.createdAt)));
 const purchases=[...appState.gifts.filter(it=>it.status==='To buy'),...plan.shoppingItems.filter(it=>!it.done)];
 const upcoming=villageNearby.get(villageNearbyKey()?.key)?.events?.filter(it=>it.status==='listed'&&it.date>today&&it.date<=villageDayAfter(villageDayAfter(villageDayAfter(tomorrow)))).sort((a,b)=>a.date.localeCompare(b.date)||(b.rank||0)-(a.rank||0))[0];
 const hunts=villageActiveHunts(plan),eve=today.endsWith('-12-24'),christmas=today.endsWith('-12-25');
 return {today,tomorrow,current,prep,elf,task,unread,purchases,upcoming,hunts,eve,christmas};
}
function villageNotes(data){
 const {prep,elf,task,upcoming,tomorrow,eve,christmas}=data;
 const notes=[];
 if(prep)notes.push(['Get ready for '+prep.name,'activity',prep.key,prep.date]);
 if(task)notes.push([task.name,'task',task.id]);
 if(elf)notes.push(['Tonight’s private elf setup','elf','',tomorrow]);
 if(eve||christmas)notes.push([eve?'Christmas Eve checklist':'Christmas Morning','eve','',eve?'eve':'morning']);
 if(upcoming&&!eve&&!christmas)notes.push([upcoming.name+' · Nearby','event',upcoming.id,upcoming.date]);
 return notes;
}
function villageMagic(data){
 if(data.eve)return ['Leave a little note for Santa','eve','','eve'];
 if(data.christmas)return ['Make a Christmas morning memory','eve','','morning'];
 if(data.current&&data.prep)return null;
 const {editorial}=holidayPlan();
 const ages=configuredChildren().map(child=>Number(child.age||child.guideAge)).filter(age=>age>=1&&age<=17);
 const minAge=ages.length?Math.min(...ages):null;
 const candidates=(window.christmasHomeIdeas?.()||[]).filter(a=>a.duration<=(data.current?15:20)&&a.prep<=5&&a.art!=='elf'&&(!minAge||a.age<=minAge)&&!editorial?.items?.some(it=>it.key===a.key&&(it.date||it.done)));
 const suggestion=candidates.find(a=>editorial?.inspiration?.includes(a.key))||candidates[0];
 return suggestion?[suggestion.name,'activity',suggestion.key,data.today]:null;
}
function villageDashboard(){
 const d=villageData(),sleeps=daysToChristmas(),notes=villageNotes(d),magic=villageMagic(d);
 const name=settings.familyName||'Santa HQ';
 const hunt=d.hunts.length===1?d.hunts[0]:null;
 const saved=hunt?savedHuntProgress(hunt.id):null;
 const finds=saved?(new Set((hunt.mode==='mega'?(saved.directFound||saved.found):saved.found)||[])).size:0;
 const huntText=hunt?(saved?finds+' found · Continue':'Open '+(hunt.title||'your hunt')):d.hunts.length?d.hunts.length+' active hunts · Choose one':'Explore the Adventure Library';
 const buy=d.purchases[0];
 return '<section class="hv-scene" aria-label="The Christmas village"><div class="hv-top"><div class="hv-santa-spot"><span class="hv-snow-bank"></span>'+villageImage('santa')+'</div>'+
 '<div class="hv-greeting"><span class="hv-count">'+villageImage('pin')+(sleeps===0?'Merry Christmas!':sleeps+' '+(sleeps===1?'sleep':'sleeps')+' until Christmas')+villageImage('pin')+'</span><p class="hv-family">'+escapeHTML(name)+'</p><h1>'+(d.eve?'It’s Christmas Eve!':d.christmas?'Merry Christmas!':'Welcome to the village')+'</h1></div>'+
 '<button class="hv-gate" type="button" data-action="enter-kid"><span class="hv-snow-bank"></span>'+villageImage('door','hv-door')+villageSign('Kids View')+'</button></div>'+
 '<nav class="hv-street" aria-label="Village destinations">'+
 villagePlace('bakery','Christmas Plans',d.current?'Today · '+d.current.name:d.eve?'Christmas Eve checklist':d.christmas?'Christmas Morning':d.prep?'Get ready · '+d.prep.name:'Find something to do',d.current||d.prep&&!d.eve&&!d.christmas?'activity':d.eve||d.christmas?'eve':'discover',(d.current||d.prep&&!d.eve&&!d.christmas&&d.prep)?.key,d.current?.date||(d.eve?'eve':d.christmas?'morning':d.prep?.date||d.today))+
 villagePlace('arch','Lights & Hunts',huntText,'hunts')+
 villagePlace('toy','Gifts',d.christmas?'See confirmed gifts':appState.gifts.length?'Board & Compare':'Save a gift idea',d.christmas?'eve':'gifts','',d.christmas?'morning':'')+
 villagePlace('market','Shopping List',d.purchases.length===1?'Need: '+buy.name:d.purchases.length?d.purchases.length+' items to pick up':'All caught up','shop',d.purchases.length===1?buy.id:'')+'</nav>'+
 (magic||notes.length||d.unread.length?'<div class="hv-notice">'+(magic?'<button type="button" class="hv-letter" data-action="village-'+magic[1]+'" data-id="'+escapeHTML(magic[2])+'" data-date="'+escapeHTML(magic[3])+'">'+villageImage('pin')+'<span><b>A little magic for today</b><small>'+escapeHTML(magic[0])+'</small></span></button>':'')+
 (d.unread.length?'<button type="button" class="hv-village-post" data-action="village-mail" data-id="'+escapeHTML(d.unread[0].id)+'"><span>Santa Mail</span> · '+d.unread.length+' unread '+(d.unread.length===1?'letter':'letters')+' ›</button>':'')+
 (notes.length?'<button type="button" class="hv-village-post" data-action="village-post"><span>Family updates</span> · '+escapeHTML(notes.length===1?notes[0][0]:notes.length+' to see')+' ›</button>':'')+'</div>':'')+'</section>';
}
function villageMore(){
 return '<section><h1 class="heading hv-title">More</h1><div class="hv-more">'+[
  ['Lights & Hunts','hunts'],['Santa Mail','mail'],['Kids View','kids'],['Family profiles & sharing','family'],['Account settings','settings']
 ].map(([label,action])=>villageButton(label,action)).join('')+'</div></section>';
}
function villageOpenPlanner(page,key='',date='',event=''){
 if(date)christmasPlanView.date=date;
 christmasPlanView.page=page;
 villagePlannerTarget={key,event};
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
 if(action==='post'){
  const notes=villageNotes(villageData());
  if(notes.length===1){const [,action,id,date]=notes[0];handleVillageAction(action,{dataset:{id,date}});return}
  modalOpen('Family updates','<p>Timely updates for your family.</p><div class="hv-more">'+notes.map(args=>villageButton(...args)).join('')+'</div>','');
 }
}
