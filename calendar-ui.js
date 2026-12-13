window.openFamilyCalendar=({profile,names,scope,open,modal,safe,focus})=>{
 const {rows,ics,categories,category}=HQCalendar;
 let zone=Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC';
 const year=new Date().getFullYear();
 let all=rows(profile,names,zone,year),selected=new Set(focus?[focus]:[]),revision=0,sub=false,follow=new Set(),exclude=new Set();
 const included=row=>!exclude.has(row.id)&&(selected.has(row.id)||sub&&follow.has(category(row)));
 const live=()=>modal.open&&modal.querySelector('[data-calendar-panel]')&&scope===window.SANTA_FAMILY_ID;
 const status=text=>{if(live())modal.querySelector('[data-cal-status]').textContent=text};
 async function api(action,selection){
  const res=await fetch('/api/calendar',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,selection,revision,follow:[...follow],exclude:[...exclude],zone,year}),cache:'no-store'});
  const data=await res.json();
  if(!res.ok)throw Error(data.error||'Calendar unavailable. Reconnect and try again.');
  return data;
 }
 function present(r){
  return '<b>'+safe(r.title)+'</b><br>'+safe([r.date,r.time?r.time+' · '+r.zone:'All day',r.location,r.notes].filter(Boolean).join(' · '));
 }
 function draw(){
  const groups=[...new Set(all.map(r=>r.group))];
  open('Add to My Calendar',`<div class="form" data-calendar-panel>
  <div class="row"><button data-act="file" aria-pressed="${!sub}">Add events once</button><button data-act="subscription" aria-pressed="${sub}">Keep my calendar updated</button></div>
  <p>${sub?'Read-only. Anyone with the link can read the selected events and their updates. Refresh timing depends on the calendar app.':'Save a copy (.ics). Later changes stay in Santa HQ.'}</p>
  <p role="status" data-cal-status></p>
  ${sub?`<fieldset><legend>Include current and future activities</legend>${Object.entries(categories).map(([key,label])=>`<label class="check"><input type="checkbox" data-follow="${key}" ${follow.has(key)?'checked':''}> ${safe(label)}</label>`).join('')}</fieldset>`:''}
  ${all.length?'':'No eligible family plans yet.'}
  ${groups.map((g,i)=>`<details ${i===0||all.some(r=>r.group===g&&included(r))?'open':''}><summary>${safe(g)} (${all.filter(r=>r.group===g).length})</summary><label class="check"><input type="checkbox" data-group="${i}"> Select group</label>${all.map((r,j)=>r.group===g?`<label class="check"><input type="checkbox" data-id="${j}" ${included(r)?'checked':''}><span>${present(r)} <small data-category-status></small></span></label>`:'').join('')}</details>`).join('')}
  <button class="primary" data-act="save"></button>
  ${sub&&revision?'<button data-act="replace">Regenerate link</button><button data-act="disconnect">Disconnect</button>':''}
  <div data-result></div></div>`);
  const panel=modal.querySelector('[data-calendar-panel]'),save=panel.querySelector('[data-act=save]');
  function count(){
   save.disabled=!selected.size&&!follow.size;
   save.textContent=(sub?revision?'Update subscription':'Connect My Calendar':'Save calendar file')+(sub&&follow.size?'':' ('+selected.size+')');
   panel.querySelectorAll('[data-id]').forEach(input=>{
    const row=all[+input.dataset.id];
    input.checked=included(row);
    const inherited=sub&&follow.has(category(row));
    input.closest('label').querySelector('[data-category-status]').textContent=
     inherited?(exclude.has(row.id)?'Excluded from '+categories[category(row)]:'Included through '+categories[category(row)]):'';
   });
   panel.querySelectorAll('[data-group]').forEach(box=>{
    const group=all.filter(r=>r.group===groups[+box.dataset.group]);
    box.checked=group.every(included);
    box.indeterminate=!box.checked&&group.some(included);
   });
  }
  count();
  panel.onchange=e=>{
   const box=e.target;
   if(box.dataset.follow){box.checked?follow.add(box.dataset.follow):follow.delete(box.dataset.follow);count();return}
   panel.querySelectorAll('[data-id]').forEach(input=>{
    const r=all[+input.dataset.id];
    if(input!==box&&r.group!==groups[+box.dataset.group])return;
    if(box.checked){
     exclude.delete(r.id);
     if(!sub||!follow.has(category(r)))selected.add(r.id);
    }else{
     selected.delete(r.id);
     if(sub&&follow.has(category(r)))exclude.add(r.id);
    }
   });
   count();
  };
  panel.onclick=async e=>{
   const act=e.target.closest('button')?.dataset.act;
   if(!act||!live()||panel.inert)return;
   const list=all.filter(r=>selected.has(r.id));
   panel.inert=true;
   try{
    if(act==='file')return openFamilyCalendar({profile,names,scope,open,modal,safe,focus});
    if(act==='subscription'){
     if(!window.Surprises?.adult()){modal.close();window.Surprises.request('admin');return}
     const result=await api('preview');
     if(!live()||!panel.isConnected)return;
     all=result.all;revision=result.revision;sub=true;
     if(revision)zone=result.zone;
     follow=new Set(result.follow||[]);exclude=new Set(result.exclude||[]);
     selected=new Set(all.filter(r=>revision?result.ids.includes(r.id):selected.has(r.id)).map(r=>r.id));
     draw();return;
    }
    if(!sub){
     const file=await ics(list,scope);
     if(!live())return;
     const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([file],{type:'text/calendar;charset=utf-8'}));
     a.download='Santa-HQ.ics';panel.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
     status('Open the file in your calendar. Import it only once.');return;
    }
    if(['disconnect','replace'].includes(act)&&!confirm('Stop the current link? Copies already imported may remain.'))return;
    const result=await api(act==='disconnect'?act:act==='replace'||!revision?'connect':'update',list);
    if(!live()||!panel.isConnected)return;
    revision=result.revision||0;
    draw();
    if(result.url&&window.Surprises?.adult()&&!document.hidden){
     const box=modal.querySelector('[data-result]');
     box.innerHTML='<label>Private link · copy now<input readonly></label><details><summary>How to connect</summary><p>Skylight → My Skylight → Synced Calendars → Sync new calendar → Calendar URL. Paste and tap Done.</p><p>Apple Calendar → Calendars → Add Subscription Calendar. Google Calendar on desktop → Other calendars → From URL. Outlook → Add calendar → Subscribe from web.</p></details>';
     const clear=()=>{box.replaceChildren();document.removeEventListener('visibilitychange',clear);modal.removeEventListener('close',clear)};
     document.addEventListener('visibilitychange',clear);modal.addEventListener('close',clear);
     box.querySelector('input').value=result.url;box.querySelector('input').focus();box.querySelector('input').select();
    }else status(revision?'Subscription updated.':'Link disconnected.');
   }catch(err){status(err.message||'Try again when connected.')}finally{panel.inert=false}
  };
 }
 draw();
};
