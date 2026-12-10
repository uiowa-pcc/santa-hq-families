/* The existing annual Memory Book and photo capture flows share one private album. */
(() => {
 const api=window.SantaMemoryCapture,exports=window.SantaMemoryExports;
 const safe=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const uuid=value=>/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(value||'');
 const date=()=>api.today();
 let dialog,popup,rows=[],year='',filter='',scope='',phase=0,family='',preferredFocus,albumSource;
 const allowed=()=>!window.Surprises?.enabled()||window.Surprises.unlocked();
 const photo=row=>uuid(row.mailPhotoId||row.photoId)?'/api/private/memory-photo/'+(row.mailPhotoId||row.photoId):
  /^data:image\/jpeg;base64,[\w+/=]+$/i.test(row.photo||'')?row.photo:'';
 const named=row=>row.source||albumSource?.(row.seriesKey)||'Family memories';
 const sorted=()=>rows.filter(r=>r&&!r.removed&&r.date?.startsWith(year+'-')).sort((a,b)=>a.date.localeCompare(b.date)||a.key.localeCompare(b.key));
 const selected=()=>sorted().filter(row=>!filter||named(row)===filter);
 const nice=day=>new Date(day+'T12:00:00').toLocaleDateString(undefined,{month:'long',day:'numeric',year:'numeric'});
 function cancel(){
  phase++;rows=[];scope='';albumSource=null;family='';dialog?.close();dialog?.replaceChildren();popup?.close();popup=null;
 }
 window.addEventListener('santa-surprises-locked',cancel);
 window.addEventListener('pagehide',cancel);
 function setup(){
  if(!dialog){
   dialog=document.createElement('dialog');dialog.className='christmas-memory-dialog';
   dialog.setAttribute('aria-labelledby','christmas-memory-title');document.body.append(dialog);
   dialog.addEventListener('close',()=>{if(!dialog.open){dialog.replaceChildren();preferredFocus?.focus();preferredFocus=null;}});
  }
  if(!dialog.open){preferredFocus=document.activeElement;dialog.showModal();}
 }
 function screen(title,body){
  setup();
  dialog.innerHTML='<header class="christmas-memory-header"><h2 id="christmas-memory-title" tabindex="-1">'+safe(title)+'</h2><button type="button" aria-label="Close Christmas Memories" data-memory-close>×</button></header>'+body;
  dialog.querySelector('[data-memory-close]').onclick=()=>dialog.close();
  dialog.querySelector('h2').focus({preventScroll:true});
 }
 function options(values,chosen){
  return values.map(value=>'<option value="'+safe(value)+'" '+(value===chosen?'selected':'')+'>'+safe(value||'All memories')+'</option>').join('');
 }
 async function open(config={}){
  if(!allowed()){window.Surprises.request();return}
  if(config.family!==undefined)family=config.family;
  if(config.source)albumSource=config.source;
  year=config.year||year||date().slice(0,4);filter='';
  if(config.rows)rows=config.rows.filter(row=>!row.removed);
  const attempt=++phase;
  screen('Christmas Memories','<p role="status">Opening your family album…</p>');
  try{
   await api.retry();
   const result=await api.list();
   if(attempt!==phase||!allowed()||!dialog.open)return;
   rows=result.memories;scope=result.scope;
   render();
  }catch(error){
   if(attempt!==phase||!allowed()||!dialog.open)return;
   render('Reconnect to refresh your private album. '+(rows.length?'Showing memories already on this device.':''));
  }
 }
 const card=(row,interactive)=>'<article class="christmas-memory-card">'+(photo(row)?'<img src="'+safe(photo(row))+'" alt="'+safe(row.prompt||'Family Christmas memory')+'" '+(interactive?'loading="lazy"':'')+'>':'')+
  '<div><small>'+safe(nice(row.date))+' · '+safe(named(row))+'</small><h3>'+safe(row.prompt||'Christmas memory')+'</h3>'+(row.note?'<p>'+safe(row.note)+'</p>':'')+
  (interactive?'<button type="button" data-memory-edit="'+safe(row.key)+'">Edit or remove</button>':'')+'</div></article>';
 function render(status=''){
  const years=[...new Set([year,date().slice(0,4),...rows.map(row=>row.date?.slice(0,4)).filter(y=>/^\d{4}$/.test(y))])].sort().reverse();
  const types=[...new Set(sorted().map(named))].sort();
  const items=selected();
  screen('Christmas Memories','<div class="christmas-memory-cover"><div><small>OUR FAMILY ALBUM</small><h3>Christmas '+safe(year)+'</h3><p>Little moments to keep, year after year.</p></div><img src="./peppermint-art/wrapped-gifts.webp" alt=""></div>'+
   '<div class="christmas-memory-filters"><label>Year<select id="memory-year">'+options(years,year)+'</select></label><label>Show<select id="memory-filter">'+options(['',...types],filter)+'</select></label></div>'+
   '<div class="christmas-memory-actions"><button type="button" class="primary" data-memory-add>Add a memory</button><button type="button" data-memory-book '+(!items.length?'disabled':'')+'>Look back at our Christmas!</button></div>'+
   (items.length?'<section class="christmas-memory-grid" aria-label="Saved memories">'+items.map(row=>card(row,true)).join('')+'</section>':'<p class="christmas-memory-empty">Your Christmas story starts with one little memory.</p>')+
   '<p role="status">'+safe(status)+'</p>');
  dialog.querySelector('#memory-year').onchange=e=>{year=e.target.value;filter='';render();dialog.querySelector('#memory-year').focus();};
  dialog.querySelector('#memory-filter').onchange=e=>{filter=e.target.value;render();dialog.querySelector('#memory-filter').focus();};
  dialog.querySelector('[data-memory-add]').onclick=()=>compose({date:year===date().slice(0,4)?date():year+'-12-25'},true);
  dialog.querySelector('[data-memory-book]').onclick=showBook;
  dialog.querySelectorAll('[data-memory-edit]').forEach(button=>button.onclick=()=>edit(rows.find(row=>row.key===button.dataset.memoryEdit)));
 }
 function compose(meta={},back=false){
  if(!allowed()){window.Surprises.request();return;}
  screen('Add a memory',(meta.prompt?'<p class="christmas-memory-context">'+safe(meta.prompt)+(meta.date?' · '+safe(nice(meta.date)):'')+'</p>':'')+
   '<form class="christmas-memory-form"><div class="christmas-memory-picker"><button type="button" data-memory-pick="camera">Take a Photo</button><button type="button" data-memory-pick="library">Choose a Photo</button></div>'+
   '<input type="file" id="memory-pick-camera" accept="image/*" capture="environment" hidden><input type="file" id="memory-pick-library" accept="image/*" hidden>'+
   '<img class="christmas-memory-preview" alt="Selected photo" hidden>'+
   (!meta.prompt?'<label>Memory title <input name="prompt" maxlength="140" placeholder="A little Christmas moment"></label>':'')+
   (!meta.fixedDate?'<label>Date <input name="date" type="date" required value="'+safe(meta.date||date())+'"></label>':'')+
   '<label>Caption (optional)<textarea name="note" maxlength="600" rows="3"></textarea></label>'+
   '<p class="christmas-memory-context">Only your household can see this album.</p><p role="status"></p>'+
   '<div class="christmas-memory-actions"><button type="submit" class="primary" disabled>Save to Christmas Memories</button>'+(back?'<button type="button" data-back-album>Back to album</button>':'')+'</div></form>');
  const form=dialog.querySelector('form'),preview=form.querySelector('img'),submit=form.querySelector('[type=submit]'),status=form.querySelector('[role=status]');
  let file,key,objectUrl,permission=scope?Promise.resolve(scope):api.permission().catch(()=>null);
  const clean=()=>{if(objectUrl){URL.revokeObjectURL(objectUrl);objectUrl=''}};
  const observer=new MutationObserver(()=>{if(!form.isConnected){clean();observer.disconnect()}});
  observer.observe(dialog,{childList:true});
  for(const button of form.querySelectorAll('[data-memory-pick]')){
   const input=form.querySelector('#memory-pick-'+button.dataset.memoryPick);
   button.onclick=()=>{input.value='';input.click()};
   input.onchange=()=>{const picked=input.files[0];if(!picked)return;file=picked;key=crypto.randomUUID();clean();objectUrl=URL.createObjectURL(file);preview.src=objectUrl;preview.hidden=false;submit.disabled=false;status.textContent='';};
  }
  form.querySelector('[data-back-album]')?.addEventListener('click',()=>render());
  form.onsubmit=async event=>{
   event.preventDefault();if(!file||submit.disabled||!allowed())return;
   submit.disabled=true;status.textContent='Saving your memory…';
   const data=new FormData(form);
   try{
    const household=await permission||await api.permission();
    if(!household||!form.isConnected||!allowed())return;
    const day=data.get('date')||meta.date||date();
    const result=await api.save(file,{...meta,date:day,note:String(data.get('note')||''),prompt:meta.prompt||data.get('prompt')||'Christmas memory'},household,key);
    if(!form.isConnected||!allowed())return;
    if(result.pending){status.textContent='Saved on this device. It will sync when you reconnect and unlock your album.';return;}
    clean();await open({year:day.slice(0,4),rows,family});
   }catch(error){status.textContent=error.message;}
   finally{submit.disabled=false;}
  };
 }
 function edit(row){
  if(!row||!allowed())return;
  screen('Edit this memory','<form class="christmas-memory-form"><label>Caption<textarea name="note" maxlength="600" rows="4">'+safe(row.note)+'</textarea></label><p role="status"></p><div class="christmas-memory-actions"><button type="submit" class="primary">Save caption</button><button type="button" data-remove-memory>Remove from album</button><button type="button" data-edit-back>Back</button></div></form>');
  const form=dialog.querySelector('form'),status=form.querySelector('[role=status]');
  async function update(action){
   if(!allowed())return;
   for(const button of form.querySelectorAll('button'))button.disabled=true;
   try{
    await api.edit(scope||await api.permission(),row.key,action,new FormData(form).get('note'));
    if(!form.isConnected||!allowed())return;
    await open({year,rows,family});
   }catch(error){status.textContent=error.message;for(const button of form.querySelectorAll('button'))button.disabled=false;}
  }
  form.onsubmit=e=>{e.preventDefault();void update('caption')};
  form.querySelector('[data-remove-memory]').onclick=e=>{
   if(e.target.dataset.confirm){void update('remove');return;}
   e.target.dataset.confirm='1';e.target.textContent='Yes, remove from album';status.textContent='The original photo stays where it was saved.';
  };
  form.querySelector('[data-edit-back]').onclick=()=>render();
 }
 function showBook(){
  const fullYear=sorted();
  if(!allowed()||!fullYear.length)return;
  const printable=()=>'<div class="christmas-book-cover"><img src="./peppermint-art/peppermint-and-candy-canes.webp" alt=""><small>SANTA HQ</small><h2>Christmas Memory Book</h2><p>'+safe(year)+'</p><p>'+safe(family||'Our family Christmas')+'</p></div>'+
   fullYear.map(row=>card(row,false)).join('');
  screen('Christmas Memory Book · '+year,'<label class="christmas-book-name">Family name on cover (optional)<input id="memory-book-family" maxlength="70" value="'+safe(family)+'"></label><div class="christmas-memory-actions"><button type="button" data-print-book>Print preview</button><button type="button" class="primary" data-pdf-book>Download PDF</button><button type="button" data-download-memories>Download photos and captions</button><button type="button" data-book-back>Back to album</button></div><p role="status"></p><div class="christmas-book-preview">'+printable()+'</div>');
  dialog.querySelector('#memory-book-family').oninput=e=>{family=e.target.value;dialog.querySelector('.christmas-book-preview').innerHTML=printable();};
  dialog.querySelector('[data-book-back]').onclick=()=>render();
  dialog.querySelector('[data-print-book]').onclick=async ()=>{
   popup?.close();popup=window.open('','_blank');
   if(!popup){dialog.querySelector('[role=status]').textContent='Allow pop-ups to open Print preview.';return;}
   const printing=popup;
   printing.document.body.textContent='Preparing your Christmas Memory Book…';
   try{
    const stage=document.createElement('div');stage.innerHTML=printable();
    const cover=stage.querySelector('.christmas-book-cover img');
    cover.src=dialog.querySelector('.christmas-book-cover img').src;
    for(const image of stage.querySelectorAll('.christmas-memory-card img')){
     const response=await fetch(image.getAttribute('src'),{credentials:'same-origin',cache:'no-store'});
     if(!response.ok)throw Error('One of the saved photos could not be opened.');
     const blob=await response.blob();
     image.src=await new Promise((resolve,reject)=>{
      const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(reader.error);reader.readAsDataURL(blob);
     });
    }
    if(!allowed()||printing.closed)return;
    const css=document.querySelector('link[data-christmas-memories]').href;
    printing.document.open();
    printing.document.write('<!doctype html><html lang="en"><meta charset="utf-8"><title>Christmas Memory Book '+safe(year)+'</title><link rel="stylesheet" href="'+safe(css)+'"><body class="christmas-book-print"><button type="button" onclick="print()">Print or Save as PDF</button>'+stage.innerHTML+'</body></html>');
    printing.document.close();printing.opener=null;
   }catch(error){
    printing.close();
    if(dialog.open)dialog.querySelector('[role=status]').textContent=error.message;
   }
  };
  for(const [selector,action] of [['[data-pdf-book]',()=>exports.book(fullYear.map(row=>({...row,source:named(row)})),year,family,photo,allowed)],['[data-download-memories]',()=>exports.archive(fullYear.map(row=>({...row,source:named(row)})),year,photo,allowed)]]){
   dialog.querySelector(selector).onclick=async event=>{
    const button=event.currentTarget,status=dialog.querySelector('[role=status]');
    button.disabled=true;status.textContent='Preparing your private download…';
    try{await action();status.textContent='Your download is ready.'}
    catch(error){status.textContent=error.message;}
    finally{button.disabled=false;}
   };
  }
 }
 window.ChristmasMemories={open,compose};
 document.addEventListener('click',event=>{
  const button=event.target.closest('[data-memories-phase]');
  if(button)compose({source:button.dataset.memoriesPhase,prompt:button.dataset.memoriesPhase,date:date().slice(0,4)+'-12-'+(button.dataset.memoriesPhase==='Christmas Eve'?'24':'25')});
 });
})();
