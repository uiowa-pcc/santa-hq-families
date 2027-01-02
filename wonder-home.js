import {initHomeDay} from "./home-day-ui.js?v=1";
import {homePlanTypes,homeIdeas,homePlanKey,homeValidDate,homeValidTime,homeDate,homeShift,homeMoveMonth,homeMonthGrid,homeCalendarEntries,changeHomePlan,readHomePlans,writeHomePlans,changeSeasonalPlan} from './wonder-planner.js?v=3';
const $h=id=>document.getElementById(id);
const hEl=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e};
let homeStorage;try{homeStorage=window.WonderSync?.storage||window.localStorage}catch{}
let homeRecords=readHomePlans(homeStorage),homeUnsaved=false,homeSelected=homeDate(),homeFocus=homeDate(),homeMode='home', editingEvent=null,homeUid=0;
const homeDay=typeof initHomeDay==='function'?initHomeDay({storage:homeStorage,onUpdate:()=>renderHome()}):null;
const newHomeId=()=>globalThis.crypto?.randomUUID?.()||'plan-'+Date.now().toString(36)+'-'+(++homeUid);
const asHomeDate=d=>new Date(d+'T12:00:00');
const formatHome=(d,options)=>new Intl.DateTimeFormat('en-US',options).format(asHomeDate(d));
const currentHomeDate=()=>homeDate();
const storageMessage=msg=>{$h('calendar-storage').textContent=msg;const h=$h('home-storage-status');h.textContent=msg;h.hidden=msg==='Calendar changes save on this device.'};
function refreshRecords(){if(!homeUnsaved)homeRecords=readHomePlans(homeStorage)}
function persistHome(){const ok=writeHomePlans(homeStorage,homeRecords);homeUnsaved=!ok;storageMessage(ok?(window.WonderSync?.status()||'Calendar changes save on this device.'):'Device storage is unavailable. Plans only last for this visit.');return ok}
function entriesFrom(start,end,holidays=true){
 const existing=homeCalendarEntries(homeRecords,homeStorage,start,end,holidays);
 const santa=(window.WonderSync?.christmas||[]).filter(r=>homeValidDate(r.date)&&r.date>=start&&r.date<=end).map(r=>({key:'santa:'+r.id,source:'santa',id:r.id,title:r.title,date:r.date,time:r.time,type:'Christmas plan',world:'Santa HQ',href:'./index.html',done:false}));
 return [...existing,...santa].sort((a,b)=>a.date.localeCompare(b.date)||Number(a.source==='holiday')-Number(b.source==='holiday')||(a.time||'99:99').localeCompare(b.time||'99:99')||a.title.localeCompare(b.title));
}
function navView(mode){homeMode=mode;for(const view of ['home','calendar','seasons']){$h(view+'-view').hidden=mode!==view;const nav=$h(view+'-nav');if(mode===view)nav.setAttribute('aria-current','page');else nav.removeAttribute('aria-current')}}
function homeRoute(){refreshRecords();const hash=window.location?.hash||'';const mode=hash==='#calendar'?'calendar':(hash==='#worlds'||hash==='#seasons')?'seasons':'home';navView(mode);renderHome();if(['#calendar','#home','#worlds','#seasons','#wonder-home'].includes(hash))window.scrollTo?.(0,0)}
function openHomeCalendar(date=currentHomeDate()){if(homeValidDate(date))homeSelected=date;navView('calendar');renderHome();if(window.location&&window.location.hash!=='#calendar')window.location.hash='#calendar'}
function agendaIcon(event){
 const title=event.title.toLowerCase();
 if(event.source==='holiday'||['Birthday','Celebration'].includes(event.type))return 'gift';
 if(/\b(library|book|reading|read)\b/.test(title))return 'book';
 if(event.id==='cocoa-cafe'||/\b(cocoa|coffee|chocolate|baking|bake)\b/.test(title))return 'cocoa';
 if(event.type==='To-do')return 'task';
 if(event.type==='School & activities'||event.type==='Tradition'||event.type==='Other')return 'calendar';
 return 'adventure';
}
const dayFit={Sunday:2.90,Monday:3.15,Tuesday:3.41,Wednesday:4.16,Thursday:3.39,Friday:2.30,Saturday:3.34};
function formatPlanTime(value){
 if(!homeValidTime(value))return '';
 const [hours,minutes]=value.split(':').map(Number);
 return (hours%12||12)+':'+String(minutes).padStart(2,'0')+(hours<12?' AM':' PM');
}
function drawPlanRow(event,showDate=false){
 const row=hEl('div','home-plan-row');row.dataset.source=event.source;row.dataset.done=String(event.done);row.dataset.icon=agendaIcon(event);row.dataset.dated=String(showDate);row.dataset.timed=String(homeValidTime(event.time));
 if(showDate){const d=hEl('div','home-plan-date');d.append(hEl('strong','',formatHome(event.date,{day:'numeric'})),hEl('span','',formatHome(event.date,{month:'short'})));row.append(d)}
 const body=hEl(event.source==='holiday'?'div':event.source==='santa'?'a':'button','home-plan-main');if(event.source==='santa'){body.href='./index.html';body.setAttribute('aria-label',event.title+' · Open in Santa HQ')}else if(event.source!=='holiday'){body.type='button';body.addEventListener('click',()=>openEditHome(event))}
 const title=hEl('span','home-plan-title',event.title),subtitle=hEl('span','home-plan-subtitle',event.source==='holiday'?'Holiday':event.source==='home'?event.type+(event.repeat==='yearly'?' · Yearly':''):event.world);
 const categoryNeeded=event.source!=='home'||event.type!=='Family activity'||event.repeat==='yearly';
 subtitle.hidden=!categoryNeeded;
 body.append(title,subtitle);
 if(homeValidTime(event.time)){const time=hEl('time','home-plan-time',formatPlanTime(event.time));time.setAttribute('datetime',event.time);body.append(time)}
 row.append(body);
 if(!['holiday','santa'].includes(event.source)){const check=hEl('button','home-check',event.done?'✓':'');check.type='button';check.setAttribute('aria-label',(event.done?'Undo completion: ':'Complete: ')+event.title);check.setAttribute('aria-pressed',String(event.done));check.addEventListener('click',()=>toggleHomeEvent(event));row.append(check)}else row.append(hEl('span','home-holiday-star',event.source==='santa'?'↗':'✦'));
 return row
}
function drawRows(hostId,emptyId,items,showDate=false){const host=$h(hostId);host.replaceChildren(...items.map(e=>drawPlanRow(e,showDate)));$h(emptyId).hidden=items.length>0}
function drawDashboard(){
 const today=currentHomeDate(),until=homeShift(today,6);
 if(homeFocus<today||homeFocus>until)homeFocus=today;
 const active=homeFocus,isToday=active===today;
 const weekday=formatHome(active,{weekday:'long'}),heading=$h('home-title');
 heading.textContent=weekday;heading.dataset.weekday=weekday.toLowerCase();
 heading.style?.setProperty('--day-fit',String((dayFit[weekday]||4.2)*.84));$h('home-date-label').textContent=formatHome(active,{month:'short',day:'numeric'});
 $h('home-today-heading').textContent=isToday?'Today’s plans':'Plans for '+formatHome(active,{weekday:'short'});
 const dayItems=entriesFrom(active,active);drawRows('home-today-plans','home-today-empty',dayItems);
 const dayPlans=dayItems.filter(e=>!['holiday','santa'].includes(e.source));const remaining=dayPlans.filter(e=>!e.done).length;$h('home-today-count').textContent=dayPlans.length&&remaining===0?'All done':dayPlans.length?remaining+' left':'';
 const week=entriesFrom(today,until),strip=$h('home-week');strip.replaceChildren();
 for(let i=0;i<7;i++){
  const date=homeShift(today,i),items=week.filter(e=>e.date===date),button=hEl('button','home-week-day');
  button.type='button';button.dataset.date=date;button.dataset.today=String(date===today);button.dataset.active=String(date===active);
  button.setAttribute('aria-pressed',String(date===active));button.setAttribute('aria-label',formatHome(date,{weekday:'long',month:'long',day:'numeric'})+', '+items.filter(e=>e.source!=='holiday').length+' plans'+(homeDay?.has(date)?', home day routine':''));
  button.append(hEl('span','',formatHome(date,{weekday:'short'})),hEl('strong','',formatHome(date,{month:'short',day:'numeric'})),hEl('i',(items.length||homeDay?.has(date))?'home-week-dot':'home-week-empty'));
  button.addEventListener('click',()=>{homeFocus=date;homeSelected=date;drawDashboard();drawCalendar();$h('home-week').children[i]?.focus?.()});strip.append(button)
 }
 const next=entriesFrom(homeShift(active,1),homeShift(active,30)).filter(e=>!e.done).slice(0,3);
 drawRows('home-upcoming-list','home-upcoming-empty',next,true);homeDay?.updateSummaries(homeFocus,homeSelected)
}
function drawCalendar(){
 const grid=homeMonthGrid(homeSelected),events=entriesFrom(grid[0].date<'1900-01-01'?'1900-01-01':grid[0].date,grid.at(-1).date>'2200-12-31'?'2200-12-31':grid.at(-1).date),host=$h('calendar-grid');host.replaceChildren();
 $h('calendar-month').textContent=formatHome(homeSelected,{month:'long',year:'numeric'});$h('calendar-day-title').textContent=formatHome(homeSelected,{weekday:'short',month:'long',day:'numeric'});
 const today=currentHomeDate();
 for(const d of grid){const items=events.filter(e=>e.date===d.date),button=hEl('button','home-calendar-day');button.type='button';button.dataset.date=d.date;button.dataset.inMonth=String(d.inMonth);button.dataset.selected=String(d.date===homeSelected);button.dataset.today=String(d.date===today);button.disabled=!homeValidDate(d.date);
  button.setAttribute('aria-label',formatHome(d.date,{weekday:'long',month:'long',day:'numeric',year:'numeric'})+', '+items.filter(e=>e.source!=='holiday').length+' plans'+(items.some(e=>e.source==='holiday')?', holiday':'')+(homeDay?.has(d.date)?', home day routine':''));button.setAttribute('aria-pressed',String(d.date===homeSelected));
  button.append(hEl('span','home-day-number',String(Number(d.date.slice(-2)))));const dots=hEl('span','home-day-dots');
  if(items.some(e=>e.source==='home'))dots.append(hEl('i','legend-dot plan-dot'));if(items.some(e=>['winter','love','santa'].includes(e.source)))dots.append(hEl('i','legend-dot activity-dot'));if(items.some(e=>e.source==='holiday'))dots.append(hEl('i','legend-dot holiday-dot'));if(homeDay?.has(d.date))dots.append(hEl('i','legend-dot home-day-dot'));button.append(dots);
  button.addEventListener('click',()=>{if(homeValidDate(d.date)){homeSelected=d.date;drawCalendar()}});host.append(button)
 }
 drawRows('calendar-day-list','calendar-day-empty',entriesFrom(homeSelected,homeSelected));
 const mode=$h('calendar-filter').value||'all',upcoming=entriesFrom(homeSelected,homeShift(homeSelected,29)).filter(e=>mode==='all'||(mode==='home'?e.source==='home':mode==='seasonal'?['winter','love'].includes(e.source):mode==='santa'?e.source==='santa':mode==='holiday'?e.source==='holiday':!['holiday','santa'].includes(e.source)&&!e.done));
 drawRows('calendar-upcoming-list','calendar-upcoming-empty',upcoming,true);homeDay?.updateSummaries(homeFocus,homeSelected)
}
function renderHome(){drawDashboard();drawCalendar()}
function freshEvent(event){
 if(event.source!=='home'||JSON.stringify(homeRecords.find(p=>p.id===event.id))===JSON.stringify(event.record))return true;
 const msg='This plan changed on another device. Close and reopen it before editing.';if(homePlanDialog.open)$h('home-dialog-status').textContent=msg;else storageMessage(msg);return false
}
function toggleHomeEvent(event){
 if(!freshEvent(event))return false;
 if(event.source==='home'){homeRecords=changeHomePlan(homeRecords,'toggle',event.id,event.date);persistHome()}
 else {const r=changeSeasonalPlan(homeStorage,event,'toggle');if(!r.ok){storageMessage(r.reason);return false}notifySeason(r.key);storageMessage('Seasonal activity updated.')}
 renderHome();return true
}
function notifySeason(key){try{window.dispatchEvent(new StorageEvent('storage',{key}))}catch{}}
const homePlanDialog=$h('home-plan-dialog'),homeTitleInput=$h('home-plan-title'),homeDateInput=$h('home-plan-date'),homeTimeInput=$h('home-plan-time'),homeTypeInput=$h('home-plan-type'),homeNoteInput=$h('home-plan-note'),homeRepeatInput=$h('home-plan-repeat'),homeIdeaSelect=$h('home-plan-idea');
for(const t of homePlanTypes){const option=hEl('option','',t);option.value=t;homeTypeInput.append(option)}
function refreshHomeIdeas(date){
 const existing=homeIdeaSelect.value;const month=Number(date.slice(5,7)),day=Number(date.slice(8,10)),winter=month===1||(month===12&&day>=26);
 homeIdeaSelect.replaceChildren();const blank=hEl('option','','Choose an idea (optional)');blank.value='';homeIdeaSelect.append(blank);
 const available=homeIdeas.filter(i=>!i.season||(i.season==='winter'&&winter));
 for(const idea of available){const option=hEl('option','',idea.title+' · '+idea.kind);option.value=idea.id;homeIdeaSelect.append(option)}
 homeIdeaSelect.value=available.some(i=>i.id===existing)?existing:'';
}
refreshHomeIdeas(currentHomeDate());
homeDateInput.addEventListener('change',()=>refreshHomeIdeas(homeDateInput.value));
function showPlanFields(isSeason){
 $h('home-plan-home-fields').hidden=isSeason;for(const field of [homeTitleInput,homeTypeInput,homeNoteInput,homeRepeatInput,homeTimeInput])field.disabled=isSeason;
 $h('home-season-detail').hidden=!isSeason;$h('home-season-link').hidden=!isSeason
}
function openAddHome(date,ideas=false){
 editingEvent=null;$h('home-dialog-source').textContent='Family plans';$h('home-dialog-title').textContent=ideas?'Find an activity':'Make a plan';$h('home-series-note').hidden=true;$h('home-plan-idea-field').hidden=false;showPlanFields(false);
 homeTitleInput.value='';homeTimeInput.value='';homeTypeInput.value=homePlanTypes[0];homeNoteInput.value='';homeRepeatInput.checked=false;homeIdeaSelect.value='';homeDateInput.min='1900-01-01';homeDateInput.max='2200-12-31';homeDateInput.value=homeValidDate(date)?date:currentHomeDate();refreshHomeIdeas(homeDateInput.value);homeIdeaSelect.value='';
 $h('home-edit-actions').hidden=true;$h('home-save-plan').textContent='Save plan';$h('home-dialog-status').textContent='';homePlanDialog.showModal();if(ideas)homeIdeaSelect.focus?.()
}
function openEditHome(event){
 editingEvent=event;const season=event.source!=='home';
 $h('home-dialog-source').textContent=season?event.world:'Family plans';$h('home-dialog-title').textContent=event.title;
 $h('home-plan-idea-field').hidden=true;showPlanFields(season);$h('home-series-note').hidden=season||event.repeat!=='yearly';
 if(season){$h('home-season-detail').textContent=event.note;$h('home-season-link').href=event.href;$h('home-season-link').textContent='Open '+event.world+' →';homeDateInput.value=event.date;homeDateInput.min=event.source==='winter'?(event.year-1)+'-12-01':event.year+'-02-01';homeDateInput.max=event.source==='winter'?event.year+'-03-31':event.year+'-02-'+new Date(event.year,2,0).getDate()}
 else {homeTitleInput.value=event.record.title;homeTimeInput.value=event.record.time||'';homeTypeInput.value=event.record.type;homeNoteInput.value=event.record.note;homeRepeatInput.checked=event.record.repeat==='yearly';homeDateInput.min='1900-01-01';homeDateInput.max='2200-12-31';homeDateInput.value=event.record.date}
 $h('home-edit-actions').hidden=false;$h('home-toggle-plan').textContent=event.done?'Undo completion':'Mark complete';$h('home-delete-plan').textContent=season?'Remove from calendar':event.repeat==='yearly'?'Delete yearly series':'Delete plan';$h('home-save-plan').textContent='Save changes';$h('home-dialog-status').textContent='';homePlanDialog.showModal()
}
homeIdeaSelect.addEventListener('change',()=>{const idea=homeIdeas.find(x=>x.id===homeIdeaSelect.value);if(idea){homeTitleInput.value=idea.title;homeTypeInput.value=idea.type;homeNoteInput.value=idea.detail}});
$h('home-plan-form').addEventListener('submit',e=>{
 e.preventDefault();if(editingEvent&&!freshEvent(editingEvent))return;const date=homeDateInput.value;
 if(!homeValidDate(date)){$h('home-dialog-status').textContent='Choose a valid date.';return}
 if(editingEvent&&editingEvent.source!=='home'){
  const result=changeSeasonalPlan(homeStorage,editingEvent,'move',date);if(!result.ok){$h('home-dialog-status').textContent=result.reason;return}
  notifySeason(result.key);storageMessage('Seasonal activity updated.');
 }else{
  if(!homeTitleInput.value.trim()){$h('home-dialog-status').textContent='Give your plan a name.';return}
  if(homeTimeInput.value&&!homeValidTime(homeTimeInput.value)){$h('home-dialog-status').textContent='Choose a valid time.';return}
  const value={title:homeTitleInput.value,date,time:homeTimeInput.value,type:homeTypeInput.value,note:homeNoteInput.value,repeat:homeRepeatInput.checked?'yearly':'none'};
  if(!editingEvent&&homeRecords.length>=500){$h('home-dialog-status').textContent='The local planner is full. Remove a plan to add another.';return}
  homeRecords=changeHomePlan(homeRecords,editingEvent?'edit':'add',editingEvent?.id||newHomeId(),value);persistHome()
 }
 if(homeMode==='calendar')homeSelected=date;else if(date>=currentHomeDate()&&date<=homeShift(currentHomeDate(),6)){homeFocus=date;homeSelected=date}homePlanDialog.close();renderHome()
});
$h('home-toggle-plan').addEventListener('click',()=>{if(editingEvent&&toggleHomeEvent(editingEvent))homePlanDialog.close()});
$h('home-delete-plan').addEventListener('click',()=>{
 if(!editingEvent||!freshEvent(editingEvent))return;
 const message=editingEvent.source==='home'?(editingEvent.repeat==='yearly'?'Delete the entire yearly series?':'Delete this plan?'):'Remove the date from your calendar? Your activity progress stays.';
 if(!window.confirm(message))return;
 if(editingEvent.source==='home'){homeRecords=changeHomePlan(homeRecords,'delete',editingEvent.id);persistHome()}
 else {const result=changeSeasonalPlan(homeStorage,editingEvent,'remove');if(!result.ok){$h('home-dialog-status').textContent=result.reason;return}notifySeason(result.key);storageMessage('Seasonal date removed.')}
 homePlanDialog.close();renderHome()
});
$h('home-close-plan').addEventListener('click',()=>homePlanDialog.close());homePlanDialog.addEventListener('click',e=>{if(e.target===homePlanDialog)homePlanDialog.close()});
$h('home-add-today').addEventListener('click',()=>openAddHome(homeFocus));$h('home-idea-today').addEventListener('click',()=>openAddHome(homeFocus,true));
for(const id of ['calendar-add','calendar-day-add'])$h(id).addEventListener('click',()=>openAddHome(homeSelected));$h('calendar-day-ideas').addEventListener('click',()=>openAddHome(homeSelected,true));
$h('calendar-prev').addEventListener('click',()=>{const d=homeMoveMonth(homeSelected,-1);if(homeValidDate(d)){homeSelected=d;drawCalendar()}});$h('calendar-next').addEventListener('click',()=>{const d=homeMoveMonth(homeSelected,1);if(homeValidDate(d)){homeSelected=d;drawCalendar()}});$h('calendar-today').addEventListener('click',()=>openHomeCalendar(currentHomeDate()));$h('calendar-filter').addEventListener('change',drawCalendar);
window.addEventListener('wonder-sync-change',()=>{homeUnsaved=false;refreshRecords();renderHome();homeDay?.refresh();});
window.addEventListener('hashchange',homeRoute);window.addEventListener('focus',()=>{refreshRecords();renderHome()});window.addEventListener('storage',e=>{if(!e.key||e.key===homePlanKey||e.key.startsWith('wonder-hq-winter-passport-v1:')||e.key.startsWith('wonder-hq-love-club-v1:')||e.key.startsWith('wonder-hq-home-day-v1:')){refreshRecords();renderHome()}});
homeRoute();
