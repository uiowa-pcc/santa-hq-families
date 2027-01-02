import {dayParts,dayKinds,dayWho,dayIdeasForPart,blockFromIdea,homeDayTypes,newHomeDay,copyHomeDay,readHomeDay,saveHomeDay,homeDayProgress,homeDayPrefix} from './home-day-core.js';
const $=id=>document.getElementById(id);
const el=(tag,cls='',text)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node};
const button=(label,cls,fn)=>{const b=el('button',cls,label);b.type='button';b.addEventListener('click',fn);return b};
const clone=value=>value?JSON.parse(JSON.stringify(value)):null;
const equal=(a,b)=>JSON.stringify(a??null)===JSON.stringify(b??null);
const uid=()=>globalThis.crypto?.randomUUID?.()||'block-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
const dateLabel=date=>new Intl.DateTimeFormat('en-US',{weekday:'long',month:'long',day:'numeric'}).format(new Date(date+'T12:00:00'));
const fmtTime=t=>{if(!t)return '';const [h,m]=t.split(':').map(Number);return (h%12||12)+':'+String(m).padStart(2,'0')+(h>=12?' PM':' AM')};

export function initHomeDay({storage,onUpdate}){
 const dialog=$('home-day-dialog'),body=$('home-day-content'),actions=$('home-day-actions'),status=$('home-day-status'),dateText=$('home-day-date');
 let date='',screen='start',draft=null,base=null,displayed=null,usualDisplayed=null;
 const read=slot=>readHomeDay(storage,slot);
 const say=text=>status.textContent=text;
 const busyMessage='This routine changed on another device. Close and reopen it to see the latest version.';
 function saved(value){if(!saveHomeDay(storage,date,value)){say('Could not save this routine. Your edits are still here; try again.');return false}onUpdate();return true}
 function fresh(){if(equal(base,read(date)))return true;say(busyMessage);return false}
 function show(next){screen=next;body.replaceChildren();actions.replaceChildren();say('');if(next==='start')showStart();else if(next==='edit')showEditor();else showFollow()}
 function startEdit(value){base=read(date);draft=clone(value);show('edit')}
 function open(day){date=day;base=read(date);dateText.textContent=dateLabel(date);show(base?'follow':'start');dialog.showModal()}
 function close(){if(screen==='edit'&&!equal(base,draft)&&!window.confirm('Discard unsaved changes to this routine?'))return;dialog.close()}
 $('home-day-close').addEventListener('click',close);dialog.addEventListener('cancel',e=>{e.preventDefault();close()});
 function refresh(){if(!dialog.open)return;const current=read(date);if(screen==='follow'&&!equal(current,displayed))show(current?'follow':'start');else if(screen==='start'&&(current||!equal(usualDisplayed,read('usual'))))show(current?'follow':'start');else if(screen==='edit'&&!equal(base,current))say(busyMessage)}
 function summaryFor(slot,host){
  const day=read(slot),{done,total}=homeDayProgress(day);
  host.querySelector('.home-day-launch-title').textContent=day?'Your home day':'Plan a home day';
  host.querySelector('.home-day-launch-detail').textContent=day?(done===total?'Routine complete':done+' of '+total+' moments done'):'Make a flexible routine for this date';
  host.dataset.planned=String(!!day);host.onclick=()=>open(slot);
 }
 function updateSummaries(homeDate,calendarDate){summaryFor(homeDate,$('home-day-launch'));summaryFor(calendarDate,$('calendar-home-day-launch'))}
 function showStart(){
  body.append(el('p','home-day-intro','Choose a starting rhythm. Change anything, add optional times, and make it yours.'));
  const options=el('div','home-day-choices');
  const usual=read('usual');usualDisplayed=usual;
  const choice=(title,detail,handler,kind='')=>{const b=button('','home-day-choice '+kind,handler);b.append(el('strong','',title),el('span','',detail),el('span','home-day-choice-arrow','›'));options.append(b)};
  if(usual)choice('Use our usual routine','Copy your saved routine, with a fresh checklist.',()=>startEdit(copyHomeDay(usual,uid)),'usual');
  for(const [key,preset] of Object.entries(homeDayTypes))choice(preset.title,preset.description,()=>startEdit(newHomeDay(key,uid)));
  choice('Start from scratch','Build your own rhythm.',()=>startEdit(newHomeDay('blank',uid)));body.append(options);
 }
 function labeled(label,control){const wrap=el('label','home-day-field');wrap.append(el('span','',label),control);return wrap}
 function select(values,value,onChange){const node=el('select');for(const v of values){const option=el('option','',v);option.value=v;node.append(option)}node.value=value;node.onchange=()=>onChange(node.value);return node}
 function addBlock(part,idea){if(draft.blocks.length>=40){say('This routine can include up to 40 moments.');return}const block=blockFromIdea(part,idea,draft.blocks,uid);draft.blocks.push(block);show('edit');const field=body.querySelector('[data-block-id="'+block.id+'"] .home-day-block-title');field?.focus();if(idea&&idea[3]&&!block.time)say('That suggested time is already used. This activity is flexible; add a different time in Options.')}
 function move(id,direction){const b=draft.blocks.find(x=>x.id===id);if(!b)return;const list=draft.blocks.filter(x=>x.part===b.part),at=list.indexOf(b),other=list[at+direction];if(other){const a=draft.blocks.indexOf(b),c=draft.blocks.indexOf(other);[draft.blocks[a],draft.blocks[c]]=[draft.blocks[c],draft.blocks[a]];show('edit')}}
 function showEditor(){
  const title=el('input');title.maxLength=80;title.value=draft.title;title.oninput=()=>draft.title=title.value;
  body.append(labeled('Routine name',title),el('p','home-day-intro','Choose ideas for each part of the day. Suggested times can be changed or cleared; blank times stay flexible.'));
  for(const part of dayParts){
   const section=el('section','home-day-part');section.dataset.part=part;const heading=el('div','home-day-part-heading');heading.append(el('h3','',part),button('+ Add','home-day-small',()=>addBlock(part)));section.append(heading);
   const blocks=draft.blocks.filter(b=>b.part===part);
   if(!blocks.length)section.append(el('p','home-day-empty','Leave some breathing room, or add a moment.'));
   blocks.forEach((b,i)=>{
    const item=el('div','home-day-edit-block');item.dataset.blockId=b.id;
    const top=el('div','home-day-block-top'),input=el('input','home-day-block-title');input.value=b.title;input.maxLength=100;input.placeholder='e.g. Independent play';input.setAttribute('aria-label',part+' moment '+(i+1));input.oninput=()=>b.title=input.value;
    const more=el('details','home-day-block-options'),summary=el('summary','','Options');more.append(summary);
    const fields=el('div','home-day-fields'),time=el('input');time.type='time';time.value=b.time;time.oninput=()=>b.time=time.value;
    fields.append(labeled('Time (optional)',time),labeled('Who',select(dayWho,b.who,v=>b.who=v)),labeled('Type',select(dayKinds,b.kind,v=>b.kind=v)),labeled('Part of day',select(dayParts,b.part,v=>{b.part=v;show('edit')})));more.append(fields);
    const reorder=el('div','home-day-reorder'),up=button('↑','home-day-small',()=>move(b.id,-1)),down=button('↓','home-day-small',()=>move(b.id,1)),remove=button('Remove','home-day-remove',()=>{draft.blocks=draft.blocks.filter(x=>x.id!==b.id);show('edit')});
    up.disabled=i===0;down.disabled=i===blocks.length-1;up.setAttribute('aria-label','Move '+(b.title||'moment')+' up');down.setAttribute('aria-label','Move '+(b.title||'moment')+' down');reorder.append(up,down,remove);more.append(reorder);top.append(input,more);item.append(top);section.append(item);
   });
   const suggested=dayIdeasForPart(part),suggestion=(idea)=>{
    const b=button('','home-day-idea',()=>addBlock(part,idea));
    b.append(el('strong','',idea[1]),el('span','',fmtTime(idea[3])+' · '+idea[4]+' · '+idea[2]));return b
   };
   const suggestedLabel=el('p','home-day-suggestions-label','Suggested for '+part.toLowerCase());section.append(suggestedLabel);
   const featured=el('div','home-day-idea-list');for(const idea of suggested.slice(0,3))featured.append(suggestion(idea));section.append(featured);
   const ideas=el('details','home-day-ideas');ideas.append(el('summary','','More '+part.toLowerCase()+' ideas'));const picker=el('div','home-day-idea-list');
   for(const idea of suggested.slice(3))picker.append(suggestion(idea));
   ideas.append(picker);section.append(ideas);body.append(section);

  }
  actions.append(button('Cancel','home-secondary',()=>{if(!equal(base,draft)&&!window.confirm('Discard unsaved changes?'))return;show(read(date)?'follow':'start')}),button('Save routine','home-primary',()=>{
   if(!fresh())return;if(!draft.blocks.length||draft.blocks.some(x=>!x.title.trim())){say('Add a name to every moment, or remove the empty ones.');return}
   if(saved(draft)){base=read(date);show('follow')}
  }));
 }
 function showFollow(){
  const day=read(date);if(!day){show('start');return}displayed=day;
  const {done,total}=homeDayProgress(day);
  const top=el('div','home-day-follow-head'),header=el('div');header.append(el('h3','',day.title),el('p','',done+' of '+total+' moments done'));top.append(header,button('Edit routine','home-secondary',()=>startEdit(day)));body.append(top);
  const progress=el('progress','home-day-progress');progress.max=total;progress.value=done;progress.setAttribute('aria-label','Routine progress');body.append(progress);
  const next=day.blocks.find(x=>!x.done);if(next)body.append(el('p','home-day-next','Up next · '+next.title));else body.append(el('p','home-day-next','All done — enjoy the rest of your day.'));
  for(const part of dayParts){
   const blocks=day.blocks.filter(x=>x.part===part);
   const partNode=el('section','home-day-follow-part'),heading=el('div','home-day-part-heading');heading.append(el('h3','',part),button('+ Activity','home-day-small',()=>{startEdit(day);body.querySelector('[data-part="'+part+'"] .home-day-suggestions-label')?.scrollIntoView({block:'start'});body.querySelector('[data-part="'+part+'"] .home-day-idea')?.focus({preventScroll:true})}));partNode.append(heading);if(!blocks.length)partNode.append(el('p','home-day-empty','Open for whatever feels right.'));
   for(const b of blocks){
    const row=el('div','home-day-follow-row');row.dataset.done=String(b.done);const check=button(b.done?'✓':'','home-day-check',()=>{
     const latest=read(date);if(!equal(day,latest)){say(busyMessage);return}const updated=clone(latest);updated.blocks.find(x=>x.id===b.id).done=!b.done;if(saved(updated))show('follow')
    });check.setAttribute('aria-label',(b.done?'Undo ': 'Complete ')+b.title);check.setAttribute('aria-pressed',String(b.done));
    const text=el('div','home-day-follow-copy');text.append(el('strong','',b.title),el('span','',b.who+' · '+b.kind));row.append(check,text);if(b.time)row.append(el('time','',fmtTime(b.time)));partNode.append(row);
   }
   body.append(partNode)
  }
  actions.append(button('Save as our usual','home-secondary',()=>{
   if(read('usual')&&!window.confirm('Replace your usual routine? Existing dated routines will not change.'))return;
   if(saveHomeDay(storage,'usual',day)){onUpdate();say('Saved as your usual routine.')}else say('Could not save the usual routine.')
  }),button('Remove day','home-day-remove',()=>{if(!equal(day,read(date))){say(busyMessage);return}if(window.confirm('Remove this date’s routine? Your usual routine and calendar plans stay.'))if(saved(null))show('start')}));
 }
 return {updateSummaries,has:slot=>!!read(slot),refresh};
}
