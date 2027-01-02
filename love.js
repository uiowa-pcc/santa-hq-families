import {loveMissions,loveTemplates,loveYear,loveBounds,loveDate,loveKey,validLovePlan,readLove,saveLove,updateLove,loveProgress,loveFiltered,lovePlans} from './love-club.js?v=1';
const $l=id=>document.getElementById(id);
const elL=(tag,cls,txt)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(txt!==undefined)el.textContent=txt;return el};
let loveStorage;try{loveStorage=window.WonderSync?.storage||window.localStorage}catch{}
let loveIssue=loveYear(), loveState=readLove(loveStorage,loveIssue),loveKind='all',loveStatus='all',featureId=null,openId=null,noteStyle='classic';
const loveDateText=d=>new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',weekday:'short'}).format(new Date(d+'T12:00:00'));
const selectYear=$l('love-year');
for(let y=loveIssue-1;y<=loveIssue+1;y++){const o=elL('option','',String(y));o.value=String(y);selectYear.append(o)}
selectYear.value=String(loveIssue);
function refreshYear(){ $l('love-issue').textContent='February '+loveIssue;drawLove(); }
selectYear.addEventListener('change',()=>{const y=Number(selectYear.value);if(!Number.isInteger(y)||y<1900||y>2200)return;loveIssue=y;loveState=readLove(loveStorage,loveIssue);loveKind='all';loveStatus='all';featureId=null;$l('love-status').value='all';$l('love-save-status').textContent=window.WonderSync?.status()||'Mission progress saves on this device.';refreshYear()});
function persistLove(){ $l('love-save-status').textContent=saveLove(loveStorage,loveIssue,loveState)?(window.WonderSync?.status()||'Mission progress saves on this device.'):'Device storage unavailable. Changes last for this visit.'}
function drawFeature(){
 const todo=loveFiltered(loveState,'all','todo');
 const mission=todo.find(a=>a.id===featureId)||todo[0];
 featureId=mission?.id||null;
 $l('love-feature-art').dataset.loveArt=featureId||'thankful-hearts';
 $l('love-feature-title').textContent=mission?mission.title:'A season of kindness!';
 $l('love-feature-description').textContent=mission?mission.category+' · '+mission.time:'All six missions are complete. Keep sharing little acts of love.';
 $l('love-feature-open').disabled=!mission;
 $l('love-feature-open').textContent=mission?'Open mission':'All complete';
 $l('love-random').disabled=todo.length<2;
}
function drawLove(){
 const total=loveProgress(loveState);$l('love-count').textContent=total+' / '+loveMissions.length;
 const hearts=$l('love-hearts');hearts.replaceChildren();hearts.setAttribute('aria-valuenow',String(total));
 for(let i=0;i<loveMissions.length;i++){const h=elL('span','love-heart',i<total?'♥':'♡');h.setAttribute('aria-hidden','true');h.dataset.done=String(i<total);hearts.append(h)}
 drawFeature();
 for(const b of $l('love-filter').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.kind===loveKind));
 const grid=$l('love-cards');grid.replaceChildren();
 const items=loveFiltered(loveState,loveKind,loveStatus);
 for(const m of items){const e=loveState[m.id]||{},done=!!e.completedOn;const b=elL('button','love-mission-card');b.type='button';b.dataset.id=m.id;b.dataset.done=String(done);b.setAttribute('aria-label',m.title+', '+(done?'completed':e.planDate?'planned '+loveDateText(e.planDate):'not completed'));
 const frame=elL('span','love-card-art');frame.dataset.loveArt=m.id;frame.setAttribute('aria-hidden','true');
 if(done){const seal=elL('span','love-card-seal','✓');frame.append(seal)}
 b.append(frame,elL('span','love-card-name',m.title),elL('span','love-card-meta',done?'Completed':e.planDate?'Planned '+loveDateText(e.planDate):m.category+' · '+m.time));b.addEventListener('click',()=>openLoveMission(m.id));grid.append(b)}
 if(!items.length)grid.append(elL('p','love-empty','No missions match these filters.'));
 const planned=lovePlans(loveState);$l('love-planned-list').replaceChildren();$l('love-plan-empty').hidden=!!planned.length;
 for(const m of planned){const row=elL('button','love-plan-row');row.type='button';row.append(elL('span','love-plan-date',loveDateText(loveState[m.id].planDate)),elL('strong','',m.title),elL('span','love-plan-arrow','›'));row.addEventListener('click',()=>openLoveMission(m.id));$l('love-planned-list').append(row)}
}
$l('love-filter').addEventListener('click',e=>{const b=e.target.closest('button[data-kind]');if(!b)return;loveKind=b.dataset.kind;drawLove()});
$l('love-status').addEventListener('change',()=>{loveStatus=$l('love-status').value;drawLove()});
$l('love-feature-open').addEventListener('click',()=>{if(featureId)openLoveMission(featureId)});
$l('love-random').addEventListener('click',()=>{const list=loveFiltered(loveState,'all','todo').filter(a=>a.id!==featureId);if(list.length){featureId=list[Math.floor(Math.random()*list.length)].id;drawFeature();$l('love-feature-title').focus?.()}});
const loveDialog=$l('love-dialog');
function drawLoveDialog(){const m=loveMissions.find(a=>a.id===openId);if(!m)return;const e=loveState[m.id]||{};const done=!!e.completedOn;
 $l('love-dialog-art').dataset.loveArt=m.id;$l('love-dialog-meta').textContent=m.category+' · '+m.time;$l('love-dialog-title').textContent=m.title;$l('love-dialog-desc').textContent=m.description;$l('love-dialog-supplies').textContent=m.supplies;
 $l('love-complete').textContent=done?'Undo completion':'Mark complete';$l('love-plan-form').hidden=done;const date=$l('love-plan-date');const bounds=loveBounds(loveIssue);date.min=bounds.min;date.max=bounds.max;date.value=e.planDate||'';$l('love-unplan').hidden=!e.planDate;
}
function openLoveMission(id){if(!loveMissions.some(a=>a.id===id))return;openId=id;$l('love-dialog-status').textContent='';drawLoveDialog();loveDialog.showModal()}
function applyLove(action,value,msg){if(!openId)return;loveState=updateLove(loveState,loveIssue,openId,action,value);persistLove();drawLove();drawLoveDialog();$l('love-dialog-status').textContent=msg}
$l('love-complete').addEventListener('click',()=>{const done=!!loveState[openId]?.completedOn;applyLove(done?'undo':'complete',loveDate(),done?'Mission is ready to do again.':'A little more love in the world!')});
$l('love-plan-form').addEventListener('submit',e=>{e.preventDefault();const value=$l('love-plan-date').value;if(!validLovePlan(loveIssue,value)){$l('love-dialog-status').textContent='Choose a day in February '+loveIssue+'.';return}applyLove('plan',value,'Added to your February plans.')});
$l('love-unplan').addEventListener('click',()=>applyLove('unplan',null,'Removed from your plans.'));
$l('love-close').addEventListener('click',()=>loveDialog.close());
loveDialog.addEventListener('click',e=>{if(e.target===loveDialog)loveDialog.close()});
window.addEventListener('storage',e=>{if(e.key===loveKey(loveIssue)){loveState=readLove(loveStorage,loveIssue);drawLove();if(loveDialog.open)drawLoveDialog()}});
const templateSelect=$l('love-template');
for(const t of loveTemplates){const o=elL('option','',t.name);o.value=t.id;templateSelect.append(o)}
templateSelect.value=loveTemplates[0].id;$l('love-message').value=loveTemplates[0].message;
function renderLoveNote(){const to=$l('love-to').value.trim(),from=$l('love-from').value.trim(),msg=$l('love-message').value;
 $l('love-note-dear').textContent=to?'Dear '+to+',':'Dear you,';
 $l('love-note-message').textContent=msg||'Your message goes here.';
 $l('love-note-from').textContent=from?'With love, '+from:'With love';
 $l('love-note-preview').dataset.noteStyle=noteStyle;
 for(const b of $l('love-note-styles').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.style===noteStyle));
}
templateSelect.addEventListener('change',()=>{const t=loveTemplates.find(t=>t.id===templateSelect.value);if(t){$l('love-message').value=t.message;renderLoveNote()}});
for(const id of ['love-to','love-from','love-message'])$l(id).addEventListener('input',renderLoveNote);
$l('love-note-styles').addEventListener('click',e=>{const b=e.target.closest('button[data-style]');if(b&&['classic','pink','cherry'].includes(b.dataset.style)){noteStyle=b.dataset.style;renderLoveNote()}});
$l('love-note-form').addEventListener('submit',e=>{e.preventDefault();const copy=$l('love-note-preview').cloneNode(true);for(const child of copy.querySelectorAll('[id]'))child.removeAttribute('id');copy.removeAttribute('id');$l('love-print-sheet').replaceChildren(copy);window.print()});
renderLoveNote();refreshYear();

window.addEventListener('wonder-sync-change',()=>{loveState=readLove(loveStorage,loveIssue);drawLove();});
