// No network recognition. The app serves the English model and worker itself.
(()=>{
 const months='jan feb mar apr may jun jul aug sep oct nov dec'.split(' ');
 const valid=d=>/^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().startsWith(d);
 function parse(text,kind){
  const timed=['events','traditions'].includes(kind);
  const rows=[];
  for(const source of text.split(/\r?\n/)){
   let name=source.trim().replace(/^(?:[-*•✓]|\[ \])\s+/,'');
   if(!name)continue;
   let date='',time='',location='',notes='',price='',qty='',link='';
   const take=re=>{const m=name.match(re);if(m)name=name.replace(m[0],' ').trim();return m};
   if(kind!=='shopping'){
    link=take(/https?:\/\/[^\s]+/i)?.[0]||'';
    price=take(/\$\s*(\d+(?:\.\d{2})?)(?![\d.,])/ )?.[1]||'';
   }
   if(timed){
    const iso=take(/\b\d{4}-\d{2}-\d{2}\b/);
    const d=iso?null:take(/\b(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\.?\s+(\d{1,2})(?:st|nd|rd|th)?[,]?\s+(\d{4})\b/i)||take(/\b(\d{1,2})\/(\d{1,2})\/(\d{4})\b/);
    const pad=v=>String(v).padStart(2,'0');
    if(iso)date=iso[0];
    if(d)date=d[3]+'-'+pad(Number(d[1])||months.indexOf(d[1].slice(0,3).toLowerCase())+1)+'-'+pad(d[2]);
    if(!valid(date))date='';
    const t=take(/\b(1[0-2]|[1-9])(?::([0-5]\d))?\s*(am|pm)\b/i);
    if(t)time=pad(+t[1]%12+(/pm/i.test(t[3])?12:0))+':'+(t[2]||'00');
    if(!t)time=take(/\b(?:[01]\d|2[0-3]):[0-5]\d\b/)?.[0]||'';
    location=take(/(?:^|\s)(?:@|Location:|Venue:)\s*(.+)$/i)?.[1]||'';
    notes=[price?'$'+price:'',link].filter(Boolean).join(' ');
    if(rows.length&&!date&&(!name||/^(description|notes|cost):/i.test(name))){
     const prev=rows.at(-1);
     if(time&&!prev.time)prev.time=time;
     if(location&&!prev.location)prev.location=location;
     prev.notes=[prev.notes,name,notes].filter(Boolean).join(' ');continue;
    }
    if(!name&&date&&rows.length&&!rows.at(-1).date){
     const prev=rows.at(-1);prev.date=date;prev.time=time||prev.time;prev.location=location||prev.location;
     prev.notes=[prev.notes,notes].filter(Boolean).join(' ');continue;
    }
   }else if(kind==='gifts'){
    qty=take(/^(\d{1,3})\s*[x×]\s+/i)?.[1]||take(/\bqty:?\s*(\d{1,3})\b/i)?.[1]||'';
    notes=take(/\b(?:size|color|colour|preference)\s*[: ]\s*.+/i)?.[0]||'';
   }
   rows.push({name:name.replace(/^[,|:\s–-]+|[,|:\s–-]+$/g,'').replace(/\s+/g,' '),date,time,location,notes,price,qty,link});
  }
  return rows;
 }
 const clean=s=>String(s||'').trim().toLowerCase().replace(/\s+/g,' ');
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 let engine;
 async function recognize(canvas,signal){
  const url=name=>window.previewOCR?.[name]||new URL('./scan/'+name,document.baseURI).href;
  if(!window.Tesseract){
   engine??=new Promise((ok,fail)=>{
    const script=document.createElement('script');script.src=url('tesseract.min.js');
    script.onload=ok;script.onerror=()=>{engine=null;fail(Error('Reader unavailable'))};document.head.append(script);
   });
   await engine;
  }
  if(signal.aborted)return '';
  const reader=await Tesseract.createWorker('eng',1,{workerPath:url('worker.min.js'),workerBlobURL:false,
   corePath:url('tesseract-core-lstm.wasm.js')+(window.previewOCR?'#core.js':''),langPath:window.previewOCR?'https://preview.invalid/scan/':new URL('./scan/',document.baseURI).href,cacheMethod:'none',errorHandler:()=>{}});
  const stop=()=>reader.terminate();
  signal.addEventListener('abort',stop,{once:true});
  try{if(signal.aborted)return '';return (await reader.recognize(canvas)).data.text}
  finally{signal.removeEventListener('abort',stop);stop()}
 }
 async function photo(file){
  const img=new Image(),src=URL.createObjectURL(file);
  try{
   img.src=src;await img.decode();
   const canvas=document.createElement('canvas'),scale=Math.min(1,2200/Math.max(img.width,img.height));
   canvas.width=img.width*scale;canvas.height=img.height*scale;
   const ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
   return canvas;
  }finally{URL.revokeObjectURL(src)}
 }
 const drafts=new Map();
 let draftFamily;
 const draftPrefix='santa-hq-scan-draft:';
 function clearDrafts(account){
  drafts.clear();
  if(!account)return;
  for(const store of [localStorage,sessionStorage]){
   try{
    for(let i=store.length-1;i>=0;i--){
     const key=store.key(i);
     if(key?.startsWith(draftPrefix+account+':'))store.removeItem(key);
    }
   }catch{}
  }
 }
 function show({kind,save,choices=[],existing=[],valid=()=>true,defaultChoice,defaultDate}){
  if(document.querySelector('#scanReview'))return;
  const scope=window.SANTA_FAMILY_ID,account=window.SANTA_SCAN_ACCOUNT;
  const allowed=()=>scope&&scope===window.SANTA_FAMILY_ID&&account===window.SANTA_SCAN_ACCOUNT&&document.body.classList.contains('family-authenticated')&&valid();
  const viewer=account||scope;
  if(viewer!==draftFamily){drafts.clear();draftFamily=viewer}
  if(!allowed())return;
  const draftKey=JSON.stringify([kind,defaultChoice]);
  const key=draftPrefix+account+':'+draftKey;
  const storage=()=>kind==='gifts'?sessionStorage:localStorage;
  function readDraft(){
   if(account)try{
    const saved=JSON.parse(storage().getItem(key));
    if(saved?.expires>Date.now())return saved;
    storage().removeItem(key);
   }catch{}
   return drafts.get(draftKey);
  }
  const d=document.createElement('dialog');d.id='scanReview';d.setAttribute('aria-labelledby','scanTitle');
  const gift=kind==='gifts',timed=kind==='events'||kind==='traditions';
  const title={events:'Add events',gifts:'Add gift ideas',shopping:'Add shopping items',traditions:'Import activities'}[kind];
  d.innerHTML=`<style>
  #scanReview{color:#153f35;width:min(94vw,32rem);max-height:90dvh;padding:18px;border:1px solid #efd4d0;border-radius:22px;background:#fffaf6;overflow:auto;font:16px/1.4 Outfit,system-ui}
  #scanReview::backdrop{background:#173f3766}#scanReview h2{font:800 24px Outfit,system-ui;margin:0}
  #scanReview :is(input:not([type=checkbox]),select,textarea){display:block;background:white;font-size:16px;padding:9px;border:1px solid #b9c6bf;border-radius:10px;width:100%;min-width:0;min-height:44px;box-sizing:border-box}
  #scanReview label{display:block;font-weight:600;margin:5px 0;font-size:15px}
  #scanReview button,#scanReview summary,#scanReview label:has(input[type=file]){display:flex;align-items:center;justify-content:center;cursor:pointer;background:#f8e5e6;color:#93243f;border:none;border-radius:14px;padding:9px;min-height:44px;font:700 15px Outfit,system-ui}
  #scanReview article{border-top:1px solid #eed6d1;padding:6px 0}
  #scanReview .scan-row{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:start;gap:8px}
  #scanReview .scan-row label{overflow-wrap:anywhere}
  #scanReview .scan-row small{display:block;margin-left:32px}
  #scanReview .pair{display:grid;grid-template-columns:1fr 1fr;gap:8px;align-items:center}
  #scanReview .pair>*{min-width:0}#scanReview input[type=checkbox]{width:24px;height:24px;vertical-align:middle;accent-color:#166851}
  #scanReview footer{position:sticky;bottom:0;background:#fffaf6;padding:6px 0}#scanReview button[type=submit]{background:#ab2345;color:white;width:100%}
  #scanReview [hidden]{display:none!important}#scanReview small{color:#853450}
  </style><div class="pair"><h2 id="scanTitle">${title}</h2><button data-close>Close</button></div>
  <div class="pair"><button data-camera>Take photo</button><button data-library>Choose photo</button></div>
  <input hidden type="file" accept="image/*" capture="environment"><input hidden type="file" accept="image/*,.heic,.heif">
  <details data-source open><summary>Paste or type a list</summary><label>One item per line<textarea rows="4"></textarea></label><button data-review>Review list</button></details>
  <form hidden>${choices.length?`<label>${gift?'Recipient':timed?'Planner':'List'}<select>${choices.map(([id,title])=>`<option value="${esc(id)}" ${id===defaultChoice?'selected':''}>${esc(title)}</option>`).join('')}</select></label>`:''}
  ${gift?'<label hidden data-attach><input type="checkbox"> Attach a copy of this photo to saved gifts</label>':''}
  <small>Check each line before saving. Possible duplicates start unchecked.</small>
  <section></section><button type="button" data-line>＋ Add line</button><footer><button type="submit">Save selected</button></footer></form>
  <p role="status"></p>`;
  document.body.append(d);d.showModal();
  const $=s=>d.querySelector(s),status=t=>{$('[role=status]').textContent=t},form=$('form'),source=$('textarea');
  let canvas,operation,busy=false,completed=false;
  const guard=setInterval(()=>{if(!allowed())d.close()},350);
  function remember(){
   if(!allowed()||account!==window.SANTA_SCAN_ACCOUNT)return;
   const value=!completed&&(source.value.trim()||form.querySelector('article'))?{
    source:source.value,reviewed:!form.hidden,choice:$('select')?.value,expires:Date.now()+86400000,
    rows:[...form.querySelectorAll('article')].map(a=>({
     fields:readRow(a),id:a.dataset.rowId,include:a.querySelector('[type=checkbox]').checked,duplicate:a.dataset.duplicate==='true'
    }))
   }:null;
   if(value)drafts.set(draftKey,value);else drafts.delete(draftKey);
   if(account)try{
    if(value)storage().setItem(key,JSON.stringify(value));else storage().removeItem(key);
   }catch{}
  }
  d.addEventListener('input',remember);
  d.addEventListener('change',remember);
  window.addEventListener('pagehide',remember);
  d.onclose=()=>{
   clearInterval(guard);operation?.abort();remember();
   window.removeEventListener('pagehide',remember);
   if(!allowed())drafts.clear();
   canvas=null;d.remove();
  };
  $('[data-close]').onclick=()=>{if(!busy)d.close()};
  d.oncancel=e=>{if(busy)e.preventDefault()};
  const files=d.querySelectorAll('[type=file]');
  ['$camera','$library'].forEach((key,i)=>{
   const button=$('[data-'+key.slice(1)+']');
   button.onclick=()=>files[i].click();
   files[i].onchange=async()=>{
    const file=files[i].files[0];if(!file)return;
    files[i].value='';operation?.abort();const job=operation=new AbortController();
    status('Reading on this device…');
    try{
     const next=await photo(file);
     const text=await Promise.race([recognize(next,job.signal),new Promise((_,fail)=>setTimeout(fail,45000))]);
     if(job.signal.aborted||!allowed())return;
     if(!text.trim())throw Error();
     if(!form.hidden&&!confirm('Replace the current draft with this scan?'))return;
     canvas=next;if(gift){$('[data-attach]').hidden=false;$('[data-attach] input').checked=false}
     source.value=text;review();
    }catch{if(!job.signal.aborted){job.abort();status('Try a clearer screenshot or paste the text below. Your current list is unchanged.');$('[data-source]').open=true}}
   };
  });
  function readRow(article){
   return Object.fromEntries([...article.querySelectorAll('[data-field]')].map(i=>[i.dataset.field,i.value.trim()]));
  }
  function add(row,duplicate=false,include=!duplicate,id=crypto.randomUUID()){
   const a=document.createElement('article');
   const field=(key,label,type='text',extra='')=>`<label>${label}<input data-field="${key}" type="${type}" value="${esc(row[key])}" ${extra}></label>`;
   a.dataset.duplicate=duplicate;a.dataset.rowId=id;
   a.innerHTML=`<div class="scan-row"><label><input type="checkbox" ${include?'checked':''}> <span data-name></span><small></small></label><button type="button" data-edit aria-expanded="false">Edit</button></div><div data-fields hidden>`+
    field('name',timed?'Title':'Item','text','required maxlength="'+(gift?160:timed?80:100)+'"')+
    (timed?'<div class="pair">'+field('date',row.date?'Date':'Date needed','date','required')+(kind==='events'?field('time','Start','time'):'')+'</div>'+(kind==='events'?field('location','Location'):'')+field('notes','Notes'):
    gift?'<div class="pair">'+field('qty','Quantity','number','min="1" max="99"')+field('price','Price ($)','number','min="0" step="0.01"')+'</div>'+field('notes','Size or notes')+field('link','Product link','url'):'')+'</div>';
   const check=a.querySelector('[type=checkbox]'),fields=a.querySelector('[data-fields]'),edit=a.querySelector('[data-edit]');
   function expanded(open){
    fields.hidden=!open;edit.textContent=open?'Done':'Edit';edit.setAttribute('aria-expanded',String(open));
   }
   function updateLabel(){
    const {name,date,time}=readRow(a);
    a.querySelector('[data-name]').textContent=name||'Unnamed item';
    a.querySelector('small').textContent=[timed?(date?[date,time].filter(Boolean).join(' · '):'Date needed'):'',duplicate?'Possible duplicate':''].filter(Boolean).join(' · ');
    edit.setAttribute('aria-label',(fields.hidden?'Edit ':'Done editing ')+(name||'unnamed item'));
   }
   edit.onclick=()=>{expanded(fields.hidden);updateLabel()};
   fields.addEventListener('input',updateLabel);
   fields.addEventListener('invalid',()=>{expanded(true);updateLabel()},true);
   check.onchange=()=>{
    edit.disabled=!check.checked;
    for(const el of a.querySelectorAll('[data-field]'))el.disabled=!check.checked;
    if(!check.checked){expanded(false);updateLabel()}
   };
   check.onchange();
   if(include&&(!row.name||(timed&&!a.querySelector('[data-field="date"]').value)))expanded(true);
   updateLabel();$('section').append(a);
   return {expanded,updateLabel};
  }
  function review(){
   const rows=parse(source.value,kind);if(!rows.length)return status('Enter at least one line.');
   const seen=new Set(existing.map(clean));$('section').replaceChildren();
   for(const r of rows){const k=clean(r.name)+(timed?' '+r.date:'');add(r,seen.has(k));seen.add(k)}
   form.hidden=false;$('[data-source]').open=false;status('');remember();
  }
  $('[data-review]').onclick=()=>{operation?.abort();if(gift&&canvas&&source.value.trim()){canvas=null;$('[data-attach]').hidden=true}review()};
  const draft=readDraft();
  if(draft){
   source.value=draft.source;form.hidden=!draft.reviewed;$('[data-source]').open=!draft.reviewed;
   if(choices.some(([value])=>value===draft.choice)&&$('select'))$('select').value=draft.choice;
   for(const {fields,duplicate,include,id} of draft.rows)add(fields,duplicate,include,id);
   status('Draft restored.');
  }
  $('[data-line]').onclick=()=>{const row=add(defaultDate?{date:defaultDate}:{});row.expanded(true);row.updateLabel();remember()};
  form.onsubmit=async e=>{
   e.preventDefault();if(busy||!allowed())return;
   const selected=[...form.querySelectorAll('article')].filter(a=>a.querySelector('input').checked);
   const rows=selected.map(a=>({...readRow(a),importId:a.dataset.rowId}));
   if(!rows.length||rows.some(r=>!r.name))return status('Choose and name the items to save.');
   if(rows.some(r=>r.link&&!/^https?:\/\//i.test(r.link)))return status('Check the product link.');
   busy=true;operation?.abort();form.inert=true;
   try{
    await save(rows,$('select')?.value,gift&&canvas&&$('[data-attach] input').checked?canvas.toDataURL('image/jpeg',.74):'',i=>{selected[i].remove();remember()});
    completed=true;d.close();
   }catch(err){status(err.message||'Could not save. Try again.');$('[role=status]').scrollIntoView()}
   finally{busy=false;form.inert=false}
  };
 }
 window.SantaScan={parse,show,clearDrafts};
})();
