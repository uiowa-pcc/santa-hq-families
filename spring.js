import {springNature,springEggs,springClues,springLetters,springKey,springYear,easterDate,springDefault,readSpring,saveSpring,findSpringEgg,toggleSpringNature,changeBasket,changeTrail} from './spring-data.js?v=1';
const $s=id=>document.getElementById(id);
const elS=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
const springStampSrc=id=>'./wonder-art/spring-stamp-'+id+'.webp';
let springStorage;try{springStorage=window.WonderSync?.storage||window.localStorage}catch{}
let springIssue=springYear(), springState=readSpring(springStorage,springIssue), springPanel='bunny', parentTool='basket', editClueId=null, uidCount=0;
const newSpringId=()=>globalThis.crypto?.randomUUID?.()||'spring-'+Date.now().toString(36)+'-'+(++uidCount);
const formatSpringDate=d=>new Intl.DateTimeFormat('en-US',{month:'long',day:'numeric',year:'numeric'}).format(new Date(d+'T12:00:00'));
const springYearSelect=$s('spring-year');
for(let y=springIssue-1;y<=springIssue+1;y++){const o=elS('option','',String(y));o.value=String(y);springYearSelect.append(o)}
springYearSelect.value=String(springIssue);
function saveS(){const ok=saveSpring(springStorage,springIssue,springState);$s('spring-storage').textContent=ok?(window.WonderSync?.status()||'Progress saves on this device.'):'Device storage unavailable. Changes last for this visit.';$s('spring-parent-storage').textContent=ok?'Basket lists and clue trails save on this device.':'Device storage unavailable. Changes last for this visit.'}
function renderSpringYear(){$s('spring-issue').textContent='Spring '+springIssue;$s('spring-easter-date').textContent='Easter · '+formatSpringDate(easterDate(springIssue));$s('spring-letter-date').textContent=formatSpringDate(easterDate(springIssue));drawEggs();drawNature();drawBaskets();drawTrail();renderSpringLetter()}
springYearSelect.addEventListener('change',()=>{const y=Number(springYearSelect.value);if(!Number.isInteger(y)||y<1900||y>2200)return;springIssue=y;springState=readSpring(springStorage,springIssue);$s('spring-egg-feedback').textContent='';$s('spring-storage').textContent=window.WonderSync?.status()||'Progress saves on this device.';$s('spring-parent-storage').textContent='Basket lists and clue trails save on this device.';renderSpringYear()});
function setSpringPanel(panel){if(!['bunny','journal','parents'].includes(panel))return;springPanel=panel;for(const p of ['bunny','journal','parents'])$s('spring-'+p).hidden=p!==panel;for(const b of $s('spring-nav').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.panel===panel))}
const parentDialog=$s('spring-parent-dialog');
$s('spring-nav').addEventListener('click',e=>{const b=e.target.closest('button[data-panel]');if(!b)return;if(b.dataset.panel==='parents'&&springPanel!=='parents'){
    const sync=window.WonderSync;
    $s('spring-parent-pin-field').hidden=!sync||sync.mode==='guest'||sync.parentUnlocked;
    $s('spring-parent-pin').value='';$s('spring-parent-error').textContent='';
    parentDialog.showModal()
  }else setSpringPanel(b.dataset.panel)});
$s('spring-parent-confirm').addEventListener('click',async()=>{
   const sync=window.WonderSync;
   if(sync&&sync.mode!=='guest'){
    const button=$s('spring-parent-confirm');button.disabled=true;
    try{await sync.unlockParents($s('spring-parent-pin').value);springState=readSpring(springStorage,springIssue);drawBaskets();drawTrail()}
    catch(e){$s('spring-parent-error').textContent=e.message;return}finally{button.disabled=false;$s('spring-parent-pin').value=''}
   }
   parentDialog.close();setSpringPanel('parents')
  });
$s('spring-parent-cancel').addEventListener('click',()=>parentDialog.close());
parentDialog.addEventListener('click',e=>{if(e.target===parentDialog)parentDialog.close()});
function setParentTool(tool){if(!['basket','trail','letter'].includes(tool))return;parentTool=tool;for(const t of ['basket','trail','letter'])$s('spring-'+t).hidden=t!==tool;for(const b of $s('spring-parent-tabs').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.tool===tool))}
$s('spring-parent-tabs').addEventListener('click',e=>{const b=e.target.closest('button[data-tool]');if(b)setParentTool(b.dataset.tool)});
function drawEggs(){
 const n=springState.eggs,total=springEggs.length,done=n===total;
 $s('spring-egg-count').textContent=n+' / '+total;$s('spring-egg-progress').replaceChildren();$s('spring-egg-progress').setAttribute('aria-valuenow',String(n));
 for(const [i,egg] of springEggs.entries()){const e=elS('span','spring-egg');e.dataset.color=egg.color;e.dataset.found=String(i<n);e.setAttribute('aria-hidden','true');$s('spring-egg-progress').append(e)}
 $s('spring-egg-label').textContent=done?'Bunny helper certificate':'Clue '+(n+1);
 $s('spring-egg-clue').textContent=done?'You found every egg! You’re an official Bunny helper. Happy spring!':springEggs[n].clue;
 $s('spring-replay').hidden=!done;
 const grid=$s('spring-egg-grid');grid.replaceChildren();
 for(const area of springNature){const collected=springEggs.slice(0,n).some(a=>a.id===area.id),b=elS('button','spring-egg-location');b.type='button';b.disabled=collected||done;b.dataset.area=area.id;const art=elS('span','spring-tile-art');art.dataset.springArt=area.id;art.setAttribute('aria-hidden','true');if(collected){const seal=elS('span','spring-found-seal','✓');art.append(seal)}b.append(art,elS('span','spring-tile-title',area.title));b.setAttribute('aria-label',area.title+(collected?', egg found':''));b.addEventListener('click',()=>{const prev=springState.eggs;springState=findSpringEgg(springState,area.id);if(springState.eggs>prev){saveS();$s('spring-egg-feedback').textContent='You found an egg!';drawEggs()}else $s('spring-egg-feedback').textContent='Not here yet — try another picture.'});grid.append(b)}
}
$s('spring-replay').addEventListener('click',()=>{springState={...springState,eggs:0};saveS();$s('spring-egg-feedback').textContent='';drawEggs()});
function drawNature(){const host=$s('spring-nature-grid');host.replaceChildren();$s('spring-nature-count').textContent=springState.nature.length+' / '+springNature.length;for(const a of springNature){const got=springState.nature.includes(a.id),card=elS('article','spring-nature-card'),art=elS('div','spring-nature-art');art.dataset.springArt=a.id;art.setAttribute('aria-hidden','true');const text=elS('div','spring-nature-text');const b=elS('button','spring-secondary',got?'✓ Found — undo':'Mark found');b.type='button';b.setAttribute('aria-pressed',String(got));b.addEventListener('click',()=>{springState=toggleSpringNature(springState,a.id);saveS();drawNature()});text.append(elS('h3','',a.title),elS('p','',a.hint),b);card.append(art,text);card.dataset.found=String(got);host.append(card)}}
function printSpring(kind,children){const print=$s('spring-print-sheet');print.dataset.kind=kind;print.replaceChildren(...children);window.print()}
$s('spring-print-journal').addEventListener('click',()=>{const title=elS('h1','','Spring '+springIssue+' Field Journal'),grid=elS('div','spring-print-journal-grid');for(const a of springNature){const card=elS('article','spring-print-discovery'),im=elS('img','');im.src=springStampSrc(a.id);im.alt='';card.append(im,elS('h2','',a.title),elS('p','',a.hint),elS('p','',springState.nature.includes(a.id)?'✓ Found':'□ Found'));grid.append(card)}printSpring('journal',[title,grid])});
function drawBaskets(){const host=$s('spring-baskets');host.replaceChildren();const items=springState.baskets.flatMap(b=>b.items);$s('spring-basket-total').textContent=items.filter(i=>i.done).length+' / '+items.length+' ready';
 if(!springState.baskets.length)host.append(elS('p','spring-empty','Add a basket for each person or one for the whole family.'));
 for(const b of springState.baskets){const card=elS('article','spring-basket-card'),heading=elS('div','spring-basket-heading');const remove=elS('button','spring-text','Remove basket');remove.type='button';remove.addEventListener('click',()=>{if(window.confirm('Remove this basket and its items?')){springState=changeBasket(springState,'remove-basket',b.id);saveS();drawBaskets()}});heading.append(elS('h4','',b.name),remove);card.append(heading);
 for(const i of b.items){const row=elS('div','spring-basket-item'),label=elS('label',''),check=elS('input','');check.type='checkbox';check.checked=i.done;check.addEventListener('change',()=>{springState=changeBasket(springState,'toggle-item',b.id,i.id);saveS();drawBaskets()});label.append(check,elS('span','',i.name));const del=elS('button','spring-text','×');del.type='button';del.setAttribute('aria-label','Remove '+i.name);del.addEventListener('click',()=>{springState=changeBasket(springState,'remove-item',b.id,i.id);saveS();drawBaskets()});row.append(label,del);card.append(row)}
 const form=elS('form','spring-inline-form'),inp=elS('input',''),add=elS('button','spring-secondary','Add');inp.placeholder='Add a basket item';inp.required=true;inp.maxLength=100;inp.setAttribute('aria-label','New item for '+b.name);add.type='submit';form.append(inp,add);form.addEventListener('submit',e=>{e.preventDefault();if(!inp.value.trim())return;springState=changeBasket(springState,'add-item',b.id,newSpringId(),inp.value);saveS();drawBaskets()});card.append(form);host.append(card)}
}
$s('spring-add-basket').addEventListener('submit',e=>{e.preventDefault();const input=$s('spring-basket-name');if(!input.value.trim())return;springState=changeBasket(springState,'add-basket',newSpringId(),null,input.value);input.value='';saveS();drawBaskets()});
function drawTrail(){const host=$s('spring-trail-list');host.replaceChildren();$s('spring-trail-count').textContent=springState.trail.length+' clues';$s('spring-print-trail').disabled=!springState.trail.length;
 if(!springState.trail.length)host.append(elS('p','spring-empty','Add a clue below to start your hunt.'));
 for(const [i,c] of springState.trail.entries()){const card=elS('article','spring-trail-card'),step=elS('span','spring-trail-number',String(i+1)),copy=elS('div','spring-trail-copy');copy.append(elS('h4','',c.spot||'Custom clue'),elS('p','',c.clue));const tools=elS('div','spring-trail-actions');
 for(const [action,label,disabled] of [['up','↑',i===0],['down','↓',i===springState.trail.length-1],['edit','Edit',false],['remove','Remove',false]]){const b=elS('button','spring-text',label);b.type='button';b.disabled=disabled;b.setAttribute('aria-label',action+' clue '+(i+1));b.addEventListener('click',()=>{if(action==='edit'){editClueId=c.id;$s('spring-edit-spot').value=c.spot;$s('spring-edit-text').value=c.clue;$s('spring-edit-dialog').showModal()}else{springState=changeTrail(springState,action,c.id);saveS();drawTrail()}});tools.append(b)}
 card.append(step,copy,tools);host.append(card)}
}
const preset=$s('spring-clue-preset'),blank=elS('option','','Write my own');blank.value='';preset.append(blank);
for(const p of springClues){const o=elS('option','',p.spot);o.value=p.id;preset.append(o)}
preset.addEventListener('change',()=>{const p=springClues.find(c=>c.id===preset.value);$s('spring-clue-spot').value=p?.spot||'';$s('spring-clue-text').value=p?.clue||''});
$s('spring-add-clue').addEventListener('submit',e=>{e.preventDefault();const text=$s('spring-clue-text'),spot=$s('spring-clue-spot');if(!text.value.trim())return;springState=changeTrail(springState,'add',newSpringId(),{spot:spot.value,clue:text.value});text.value='';spot.value='';preset.value='';saveS();drawTrail()});
$s('spring-reset-trail').addEventListener('click',()=>{if(window.confirm('Replace your current clues with the sample trail?')){springState=changeTrail(springState,'reset');saveS();drawTrail()}});
$s('spring-edit-cancel').addEventListener('click',()=>{$s('spring-edit-dialog').close();editClueId=null});
$s('spring-edit-form').addEventListener('submit',e=>{e.preventDefault();const clue=$s('spring-edit-text').value;if(!clue.trim()||!editClueId)return;springState=changeTrail(springState,'edit',editClueId,{spot:$s('spring-edit-spot').value,clue});saveS();drawTrail();$s('spring-edit-dialog').close();editClueId=null});
$s('spring-print-trail').addEventListener('click',()=>{const grid=elS('div','spring-print-clue-grid');for(const [i,c] of springState.trail.entries()){const card=elS('article','spring-print-clue'),img=elS('img','');img.src=springStampSrc('egg-garden');img.alt='';card.append(img,elS('span','spring-print-clue-number','Clue '+(i+1)),elS('p','',c.clue));grid.append(card)}printSpring('trail',[elS('h1','','Easter Bunny’s Egg Hunt'),grid])});
const letterTemplate=$s('spring-letter-template');
for(const t of springLetters){const o=elS('option','',t.label);o.value=t.id;letterTemplate.append(o)}
letterTemplate.value=springLetters[0].id;$s('spring-letter-text').value=springLetters[0].text;
function renderSpringLetter(){const name=$s('spring-letter-to').value.trim();$s('spring-letter-dear').textContent=name?'Dear '+name+',':'Dear little friend,';$s('spring-letter-message').textContent=$s('spring-letter-text').value||'Your message goes here.'}
letterTemplate.addEventListener('change',()=>{const t=springLetters.find(x=>x.id===letterTemplate.value);if(t){$s('spring-letter-text').value=t.text;renderSpringLetter()}});
for(const id of ['spring-letter-text','spring-letter-to'])$s(id).addEventListener('input',renderSpringLetter);
$s('spring-letter-form').addEventListener('submit',e=>{e.preventDefault();const letter=$s('spring-letter-preview').cloneNode(true);for(const n of letter.querySelectorAll('[id]'))n.removeAttribute('id');letter.removeAttribute('id');printSpring('letter',[letter])});
window.addEventListener('storage',e=>{if(e.key===springKey(springIssue)){springState=readSpring(springStorage,springIssue);drawEggs();drawNature();drawBaskets();drawTrail()}});
renderSpringYear();setSpringPanel('bunny');setParentTool('basket');

window.addEventListener('wonder-sync-change',()=>{springState=readSpring(springStorage,springIssue);if(window.WonderSync?.mode==='family'&&!window.WonderSync.parentUnlocked&&springPanel==='parents'){setSpringPanel('bunny');$s('spring-edit-dialog').close();$s('spring-parent-dialog').close();$s('spring-letter-text').value=springLetters[0].text;$s('spring-letter-to').value='';}renderSpringYear();});
