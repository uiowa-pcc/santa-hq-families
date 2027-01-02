import {adventures,defaultWinterYear,localDate,winterBounds,validPlanDate,passportKey,readPassport,writePassport,updatePassport,progress,plannedAdventures,filteredAdventures} from './winter-passport.js?v=2';
const $w=id=>document.getElementById(id);
const createW=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el};
let storage;try{storage=window.WonderSync?.storage||window.localStorage}catch{}
let winterYear=defaultWinterYear(),passport=readPassport(storage,winterYear),statusFilter='all',kindFilter='all',topicFilter='all',selectedAdventure=null;
const stampSrc=a=>'./wonder-art/'+(a.art||'winter-stamp-'+a.id)+'.webp';
const dateText=date=>new Intl.DateTimeFormat('en-US',{weekday:'short',month:'short',day:'numeric'}).format(new Date(date+'T12:00:00'));
const yearSelect=$w('winter-year');
for(let y=winterYear-1;y<=winterYear+1;y++){const opt=createW('option','',String(y));opt.value=String(y);yearSelect.append(opt)}
yearSelect.value=String(winterYear);
function updateYear(){
 $w('winter-issue').textContent='Winter '+winterYear;
 $w('winter-passport-year').textContent='Winter '+winterYear;
 $w('winter-print-title').textContent='Winter '+winterYear+' Adventure Passport';
 drawWinter();
}
yearSelect.addEventListener('change',()=>{const year=Number(yearSelect.value);if(!Number.isInteger(year)||year<1900||year>2200)return;winterYear=year;passport=readPassport(storage,winterYear);statusFilter='all';kindFilter='all';topicFilter='all';$w('winter-kind').value='all';$w('winter-save-status').textContent=window.WonderSync?.status()||'Passport progress saves on this device.';updateYear()});
function persist(){
 const ok=writePassport(storage,winterYear,passport);
 $w('winter-save-status').textContent=ok?(window.WonderSync?.status()||'Passport progress saves on this device.'):'Device storage unavailable. Changes last for this visit.';
}
function drawWinter(){
 const count=progress(passport);
 $w('winter-count').textContent=count+' / '+adventures.length;
 $w('winter-progress').setAttribute('aria-valuemax',String(adventures.length));$w('winter-progress').setAttribute('aria-valuenow',String(count));$w('winter-progress-fill').style.width=(100*count/adventures.length)+'%';
 $w('winter-progress-caption').textContent=count===adventures.length?'Every winter stamp collected. What a season of memories!':count===0?'Pick an adventure and collect a stamp when you’ve done it.':count+' little winter '+(count===1?'memory':'memories')+' collected.';
 for(const b of $w('winter-status-filter').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.state===statusFilter));
 for(const b of $w('winter-topic-filter').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.topic===topicFilter));
 const list=filteredAdventures(passport,statusFilter,kindFilter,topicFilter);
 $w('winter-stamps').replaceChildren();
 for(const a of list){
  const entry=passport[a.id]||{},collected=!!entry.collectedOn;
  const b=createW('button','winter-stamp');b.type='button';b.dataset.id=a.id;b.dataset.topic=a.topic;b.dataset.collected=String(collected);
  b.setAttribute('aria-label',a.title+', '+(collected?'collected':entry.planDate?'planned '+dateText(entry.planDate):'not collected'));
  const frame=createW('span','winter-stamp-frame');
  const art=createW('span','winter-stamp-art');art.dataset.art=a.id;art.style.backgroundImage='url('+stampSrc(a)+')';art.setAttribute('aria-hidden','true');
  frame.append(art);
  if(collected){const seal=createW('span','winter-stamp-seal','✓');seal.setAttribute('aria-hidden','true');frame.append(seal)}
  const label=createW('span','winter-stamp-title',a.title);
  const meta=createW('span','winter-stamp-meta',collected?'Collected':entry.planDate?'Planned '+dateText(entry.planDate):a.time+' · '+a.kind);
  b.append(frame,label,meta);b.addEventListener('click',()=>openAdventure(a.id));$w('winter-stamps').append(b);
 }
 if(!list.length)$w('winter-stamps').append(createW('p','winter-empty','No adventures match these filters. Try a different view.'));
 $w('winter-surprise').disabled=filteredAdventures(passport,'needed',kindFilter,topicFilter).length===0;
 const planned=plannedAdventures(passport);$w('winter-planned-list').replaceChildren();$w('winter-plan-empty').hidden=planned.length>0;
 for(const a of planned){
  const b=createW('button','winter-planned-row');b.type='button';
  const d=createW('span','winter-planned-date',dateText(passport[a.id].planDate));
  const label=createW('span','winter-planned-name',a.title);const arrow=createW('span','winter-planned-arrow','›');arrow.setAttribute('aria-hidden','true');
  b.append(d,label,arrow);b.addEventListener('click',()=>openAdventure(a.id));$w('winter-planned-list').append(b);
 }
 $w('winter-print-gallery').replaceChildren();
 for(const a of adventures){
  const card=createW('article','winter-print-stamp');const art=createW('img','winter-print-art');art.src=stampSrc(a);art.alt='';
  card.append(art,createW('h2','',a.title),createW('p','',passport[a.id]?.collectedOn?'✓ Collected':'□ To collect'));$w('winter-print-gallery').append(card);
 }
}
$w('winter-status-filter').addEventListener('click',e=>{const b=e.target.closest('button[data-state]');if(!b)return;statusFilter=b.dataset.state;drawWinter()});
$w('winter-topic-filter').addEventListener('click',e=>{const b=e.target.closest('button[data-topic]');if(!b)return;topicFilter=b.dataset.topic;drawWinter()});
$w('winter-kind').addEventListener('change',()=>{kindFilter=$w('winter-kind').value;drawWinter()});
$w('winter-surprise').addEventListener('click',()=>{const choices=filteredAdventures(passport,'needed',kindFilter,topicFilter);if(choices.length)openAdventure(choices[Math.floor(Math.random()*choices.length)].id)});
$w('winter-print').addEventListener('click',()=>window.print());
const winterDialog=$w('winter-dialog');
function showAdventure(){
 const a=adventures.find(a=>a.id===selectedAdventure);if(!a)return;
 const entry=passport[a.id]||{},collected=!!entry.collectedOn;
 $w('winter-dialog-art').dataset.art=a.id;$w('winter-dialog-art').style.backgroundImage='url('+stampSrc(a)+')';
 $w('winter-dialog-meta').textContent=a.kind+' · '+a.time;
 $w('winter-dialog-title').textContent=a.title;
 $w('winter-dialog-desc').textContent=a.description;
 $w('winter-dialog-supplies').textContent=a.supplies;
 $w('winter-dialog-collected').hidden=!collected;
 $w('winter-dialog-collected').textContent=collected?'Stamp collected '+dateText(entry.collectedOn)+'.':'';
 $w('winter-collect').textContent=collected?'Undo collection':'Collect this stamp';
 $w('winter-plan-form').hidden=collected;
 const bounds=winterBounds(winterYear);const date=$w('winter-plan-date');date.min=bounds.min;date.max=bounds.max;date.value=entry.planDate||'';
 $w('winter-unplan').hidden=!entry.planDate;
}
function openAdventure(id){
 if(!adventures.some(a=>a.id===id))return;selectedAdventure=id;
 $w('winter-dialog-status').textContent='';showAdventure();winterDialog.showModal();
}
function applyAdventure(action,value,message){
 if(!selectedAdventure)return;passport=updatePassport(passport,winterYear,selectedAdventure,action,value);persist();drawWinter();showAdventure();$w('winter-dialog-status').textContent=message;
}
$w('winter-collect').addEventListener('click',()=>{
 if(!selectedAdventure)return;
 const collected=!!passport[selectedAdventure]?.collectedOn;applyAdventure(collected?'undo':'collect',localDate(),collected?'Stamp returned to your passport.':'A little winter memory collected!');
});
$w('winter-plan-form').addEventListener('submit',e=>{
 e.preventDefault();if(!selectedAdventure)return;const date=$w('winter-plan-date').value;
 if(!validPlanDate(winterYear,date)){$w('winter-dialog-status').textContent='Choose a date between December 1 and March 31 for this winter.';return}
 applyAdventure('plan',date,'Added to your winter plans.');
});
$w('winter-unplan').addEventListener('click',()=>applyAdventure('unplan',null,'Removed from your winter plans.'));
$w('winter-close').addEventListener('click',()=>winterDialog.close());
winterDialog.addEventListener('click',e=>{if(e.target===winterDialog)winterDialog.close()});
window.addEventListener('storage',e=>{if(e.key===passportKey(winterYear)){passport=readPassport(storage,winterYear);drawWinter();if(winterDialog.open)showAdventure()}});
updateYear();

window.addEventListener('wonder-sync-change',()=>{passport=readPassport(storage,winterYear);drawWinter();});
