// Shared by the host dashboard and the guest hunt. Images always use team auth.
(()=>{
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const art=n=>'./village-art/'+n+'.webp';
const btn=(action,label,attrs='')=>`<button class="mf-btn" type="button" data-mf="${action}" ${attrs}>${label}</button>`;
const methods={auto:'Automatic',vote:'Team vote',host:'Host choice'};
let ctx={},room='',view,setup=false,localFile,uploadId,busy=false,editing;
const modal=document.createElement('dialog');
modal.className='mf-dialog';modal.setAttribute('aria-label','Mega Hunt awards');
document.body.append(modal);
const urls=[];
function clear(){while(urls.length)URL.revokeObjectURL(urls.pop())}
function temp(blob){const url=URL.createObjectURL(blob);urls.push(url);return url}
modal.onclose=()=>{clear();localFile=null;view=null};
modal.oncancel=e=>{if(busy)e.preventDefault()};
const auth=()=>ctx.state?.token?{Authorization:'Bearer '+ctx.state.token}:{};
async function request(body){
 if(ctx.simulate)return ctx.simulate(body);
 const form=body instanceof FormData;
 const r=await fetch('/api/hunts/'+room+(form?'/moments/create':'/finale'),{method:body?'POST':'GET',cache:'no-store',
  headers:{...auth(),...(body&&!form?{'Content-Type':'application/json'}:{})},body:form?body:JSON.stringify(body)});
 const d=await r.json();if(!r.ok)throw Error(d.error||'Please try again.');return d;
}
function frame(title,body){
 clear();
 modal.innerHTML=`<div class="mf-top"><h2>${esc(title)}</h2>${btn('exit','Done')}</div><div class="mf-body">${body}</div><p role="alert"></p>`;
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;
 for(const img of modal.querySelectorAll('[data-src]')){
  if(ctx.simulate){img.src=img.dataset.src;continue}
  fetch(img.dataset.src,{headers:auth(),cache:'no-store'}).then(r=>{if(!r.ok)throw Error();return r.blob()}).then(b=>{
   if(img.isConnected&&modal.open)img.src=temp(b)
  }).catch(()=>img.alt='Photo unavailable');
 }
}
function shelf(items,results){
 const cards=items.filter(a=>a.on).map(a=>{
  const r=results.find(r=>r.id===a.id);
  const label=r?(r.winners.join(' & ')||'No winner'):a.method==='vote'?'Voting pending':a.method==='host'?'Awaiting host':'Calculating…';
  const icon=({days:'christmas-tree',streak:'candy-cane',pictures:'bonus-camera',peak:'santa-sleigh',late:'glowing-star',minis:'light-up-snow-globe',cheer:'light-up-bell'})[a.metric];
  const trophy=({treasure:'rosette',explorer:'pennant',spirit:'pennant',unique:'rosette',picture:'rosette',days:'pennant',minis:'rosette',streak:'rosette',cheer:'pennant'})[a.id]||'cup';
  const badge=a.method==='auto'?icon:a.id==='unique'?'bonus-camera':null;
  return `<article class="mf-prize"><div class="mf-trophy"><img src="${art(trophy)}" alt="">${badge?`<img class="mf-emblem" src="${art('find-'+badge)}" alt="">`:''}</div>${a.surprise?'<small class="mf-reveal">Surprise award</small>':''}<h3>${esc(a.title)}</h3><strong>${esc(label)}</strong><small>${esc(r?.description||methods[a.method])}${r?.score?' · '+r.score+' '+esc(r.score===1&&r.unit==='votes'?'vote':r.unit):''}</small></article>`;
 });
 const rows=[];
 for(let i=0;i<cards.length;i+=2)rows.push(`<div class="mf-shelf"><img class="mf-back" src="${art('empty-shelf')}" alt="">${cards.slice(i,i+2).join('')}</div>`);
 return '<h2>Trophy Shelf</h2>'+ (rows.join('')||'No awards selected.');
}
let seenRevision=0,session=0;
const api=window.MegaAwards={recommended,connect:c=>ctx=c,shelf,
 reset(){session++;seenRevision=0;ctx.state.nominations={};modal.close();modal.replaceChildren()},
 async syncFeed(){
  const f=ctx.state?.finale;
  if(!f||seenRevision===f.revision)return false;
  room=ctx.room;
  const token=ctx.state.token;
  try{
   const data=await request();
   if(ctx.state.token!==token)return false;
   ctx.state.nominations=data.s.nominations;seenRevision=data.revision;
   return true;
  }catch{return false}
 },
 nominated:id=>Object.values(ctx.state?.nominations||{}).includes(id)};
const options=(choices,current)=>Object.entries(choices).map(([k,v])=>`<option value="${k}" ${k===current?'selected':''}>${esc(v)}</option>`).join('');
const styles=[
 ['classic','Classic Awards','The original three trophies.'],
 ['surprise','Surprise Awards','Classic plus up to three earned surprises.'],
 ['custom','Customize Awards','Pick awards, names and how teams win.']
];
function recommended(){
 return {mode:'surprise',items:presets.map(a=>({...a,on:a.on||a.id==='unique'})),zone:Intl.DateTimeFormat().resolvedOptions().timeZone};
}
function settings(){
 editing=structuredClone(configure(view.s.items));
 const mode=view.s.mode||'custom',zone=view.revision?view.s.zone||'America/Chicago':view.s.zone||Intl.DateTimeFormat().resolvedOptions().timeZone;
 const available=metrics;
 const zones=[...new Set([zone,...(['America/New_York','America/Chicago','America/Denver','America/Los_Angeles','America/Anchorage','Pacific/Honolulu']),...(Intl.supportedValuesOf?.('timeZone')||[])])];
 const custom=editing.map((a,i)=>{
  if(a.id==='unique')return '';
  return `<div class="mf-row" data-row="${i}"><label><input type="checkbox" data-toggle ${a.on?'checked':''}> ${esc(a.title)}</label>
  <details ${a.on?'':'hidden'}><summary>${methods[a.method]} · Edit</summary>
  <label>Award name<input data-title maxlength="48" value="${esc(a.title)}"></label>
  <label>Winner chosen by<select data-method>${options(methods,a.method)}</select></label>
  <label ${a.method==='auto'?'':'hidden'}>Statistic<select data-stat>${options(available,a.metric)}</select></label></details></div>`;
 }).join('');
 frame('Finale awards',styles.map(([key,title,line])=>`<label class="mf-style"><input type="radio" name="awardMode" value="${key}" ${key===mode?'checked':''}><span>${title}<small>${line}</small></span></label>`).join('')+
 `<div class="mf-row"><label><input type="checkbox" id="mf-bonus" ${editing[3].on?'checked':''}> Most Unique Find</label><small>Optional bonus sticker · Teams vote on shared photos.</small></div>
 <div id="mf-custom" ${mode==='custom'?'':'hidden'}>
 <label>Bonus name<input id="mf-bonus-name" maxlength="48" value="${esc(editing[3].title)}"></label>
 ${custom}</div>
 <details id="mf-zone-box" ${mode==='classic'?'hidden':''}><summary>Hunt time · ${esc(zone.replaceAll('_',' '))}</summary>
 <label>Time zone<select id="mf-zone">${options(Object.fromEntries(zones.map(z=>[z,z.replaceAll('_',' ')])),zone)}</select></label>
 <small>Find days use local dates. Evening starts at 8 pm. Cheers count once per other team.</small></details>`+btn('settings',setup?'Use these awards':'Save awards'));
}
const pic=p=>p?`<img class="mf-photo" alt="${esc(p.caption||'Hunt photo')}" data-src="${esc(p.url)}"><small>${esc(p.caption)}</small>`:'';
function bonus(){
 const {s,teams,me}=view,t=teams.find(t=>t.id===me);
 if(!t||s.phase!=='waiting'||s.results.unique||!s.items.some(a=>a.on&&a.id==='unique'))return modal.close();
 const current=s.nominations[me];
 const privatePhotos=(ctx.state?.photos||[]).filter(p=>p.playerId===me&&!p.shared).map(p=>({id:p.id,url:'/api/hunts/'+room+'/photos/file/'+p.id}));
 frame(s.items.find(a=>a.id==='unique').title,`<p>Bonus sticker · No points. Choose one unusual display. Sharing makes it visible to everyone in this hunt. Replacing a nomination keeps the previous post.</p>
 <div class="mf-picks">${btn('camera','Take Photo')}${btn('library','Choose Photo')}</div>
 <input hidden type="file" accept="image/*" capture="environment" id="mf-camera"><input hidden type="file" accept="image/*" id="mf-library">
 <div id="mf-ready" hidden><img class="mf-photo" alt="Your selection"><label>Caption (optional)<input maxlength="160" id="mf-caption"></label>${btn('upload','Share & nominate')}</div>
 ${ctx.simulate?btn('sample','Try a sample photo'):''}
 ${t.photos.length?'<h3>Your shared photos</h3>':''}<div class="mf-grid">${t.photos.map(p=>`<div>${pic(p)}${current===p.id?'<strong>★ Current nomination</strong>':btn('nominate',current?'Replace nomination':'Nominate',`data-id="${esc(p.id)}"`)}</div>`).join('')}</div>
 ${privatePhotos.length?'<h3>Private photos</h3><p>Select a photo to review before sharing a copy.</p>':''}<div class="mf-grid">${privatePhotos.map(p=>`<div>${pic(p)}${btn('copy','Review',`data-id="${esc(p.id)}"`)}</div>`).join('')}</div>`);
}
function review(file){
 localFile=file;uploadId=crypto.randomUUID().replaceAll('-','');
 const box=modal.querySelector('#mf-ready');box.hidden=false;
 box.querySelector('img').src=temp(file);box.scrollIntoView({block:'nearest'});
}
function overview(){
 const {s,host,me,teams,ended}=view;
 const awards=s.items.filter(a=>a.on);
 const unique=awards.find(a=>a.id==='unique');
 const voted=awards.some(a=>a.method==='vote');
 let html=ended?shelf(s.items,Object.values(s.results)):awards.map(a=>`<div class="mf-row"><strong>${esc(a.title)}</strong><small>${esc(a.method==='auto'?metrics[a.metric]:methods[a.method])}</small></div>`).join('')||'<p>No awards selected.</p>';
 if(!ended&&s.mode==='surprise')html='<p>Up to three extra trophies will be revealed at the finale.</p>'+html;
 if(!ended&&s.mode!=='classic')html+='<small>Hunt time · '+esc(s.zone||'America/Chicago')+'</small>';
 if(!ended&&host)html+=btn('edit','Edit awards');
 if(ended&&me&&unique&&s.phase==='waiting'&&!s.results.unique)html+=btn('bonus',s.nominations[me]?'View or replace nomination':'Nominate a find');
 if(ended&&voted&&host&&s.phase==='waiting')html+=`<p>Opening voting locks nominations for everyone.</p><label>Votes per team, per award<select id="mf-limit"><option>1</option><option>2</option><option>3</option></select></label>${btn('open','Open voting')}`;
 if(ended)for(const a of awards){
  if(s.results[a.id])continue;
  const select=a.method==='host'&&host,ballot=a.method==='vote'&&s.phase==='open'&&me;
  if(!select&&!ballot)continue;
  const pool=eligible(s,a,teams).filter(t=>select||t.id!==me),mine=s.mine[a.id]||[];
  html+=`<section class="mf-row" data-award="${a.id}"><h3>${esc(a.title)}</h3><p>${select?'Select winners, including ties.':mine.length+' of '+s.limit+' votes used · Votes are final'}</p><div class="mf-grid">${pool.map(t=>{
   const photo=t.photos.find(p=>p.id===s.nominations[t.id])||t.photos[0];
   return `<div>${pic(photo)}${select?`<label><input type="checkbox" value="${t.id}"> ${esc(t.name)}</label>`:`<strong>${esc(t.name)}</strong>${mine.includes(t.id)?'<small>✓ Your vote</small>':mine.length<s.limit?btn('vote','Vote',`data-id="${t.id}"`):''}`}</div>`;
  }).join('')||'No eligible entries.'}</div>${select?btn('select','Finalize award'):''}</section>`;
 }
 if(ended&&voted&&host&&s.phase==='open')html+=btn('close','Close voting');
 frame(ended?'Hunt finale':'Awards',html+btn('reload','Refresh'));
}
async function run(fn){
 if(busy)return;
 busy=true;
 try{await fn()}catch(e){
  if(!modal.open)frame('Awards','');
  modal.querySelector('[role=alert]').textContent=e.message;
 }finally{busy=false}
}
async function update(body){
 const generation=session,result=await request(body);
 if(generation!==session)throw Error('Team changed. Reopen the hunt.');
 view=result;
 if(ctx.state)ctx.state.nominations=view.s.nominations;
 if(body){
  await ctx.refresh?.();
  window.huntMoments?.redrawAwards();
 }
}
document.addEventListener('click',e=>{
 const target=e.target.closest('[data-finale-open],[data-finale-bonus],[data-finale-host],[data-finale-setup]');
 if(!target)return;
 run(async()=>{
  setup=target.hasAttribute('data-finale-setup');
  room=target.dataset.finaleHost||ctx.room;
  if(setup){view={s:api.draft||recommended(),photoMode:!!document.querySelector('[data-action="holiday-hunt-photo-mode"]')?.checked};return settings()}
  frame(target.hasAttribute('data-finale-bonus')?'Choose a photo':'Awards','Loading…');await update();
  if(target.hasAttribute('data-finale-bonus'))bonus();
  else if(target.dataset.finaleHost&&!view.ended&&view.host)settings();
  else overview();
 });
});
modal.onchange=e=>{
 const el=e.target,row=el.closest('[data-row]');
 if(el.files?.[0])review(el.files[0]);
 if(el.name==='awardMode'){
  modal.querySelector('#mf-custom').hidden=el.value!=='custom';
  modal.querySelector('#mf-zone-box').hidden=el.value==='classic';
 }
 if(el.id==='mf-zone')modal.querySelector('#mf-zone-box summary').textContent='Hunt time · '+el.value.replaceAll('_',' ');
 if(!row)return;
 const a=editing[row.dataset.row];
 if(el.matches('[data-toggle]')){
  a.on=el.checked;const details=row.querySelector('details');details.hidden=!a.on;details.open=a.on;
 }
 if(el.matches('[data-method]')){
  a.method=el.value;row.querySelector('summary').textContent=methods[a.method]+' · Edit';
  row.querySelector('[data-stat]').parentElement.hidden=a.method!=='auto';
 }
};
modal.onclick=e=>{
 const button=e.target.closest('[data-mf]');if(!button)return;
 run(async()=>{
  const {mf:action,id}=button.dataset,section=button.closest('[data-award]');
  const body={action,award:section?.dataset.award};
  if(action==='exit')return modal.close();
  if(action==='edit')return settings();
  if(action==='bonus')return bonus();
  if(action==='camera'||action==='library')return modal.querySelector('#mf-'+action).click();
  if(action==='sample')return review(await ctx.sample());
  if(action==='copy'){
   const r=await fetch('/api/hunts/'+room+'/photos/file/'+id,{headers:auth(),cache:'no-store'});
   if(!r.ok)throw Error('Photo unavailable.');
   return review(await r.blob());
  }
  if(action==='settings'){
   modal.querySelectorAll('[data-row]').forEach(row=>{
    const i=+row.dataset.row;
    editing[i].title=row.querySelector('[data-title]').value;
    editing[i].metric=row.querySelector('[data-stat]').value;
   });
   editing[3].on=modal.querySelector('#mf-bonus').checked;
   editing[3].title=modal.querySelector('#mf-bonus-name').value||presets[3].title;
   const mode=modal.querySelector('[name=awardMode]:checked').value;

   body.config=configuration({mode,items:editing,zone:modal.querySelector('#mf-zone').value});
   body.revision=view.revision;
   if(setup){api.draft=body.config;return modal.close()}
  }
  if(action==='open')body.limit=+modal.querySelector('#mf-limit').value;
  if(action==='select'){
   body.teams=[...section.querySelectorAll(':checked')].map(el=>el.value);
   if(!confirm(body.teams.length?'Lock these winners?':'Finalize without a winner?'))return;
  }
  if(action==='close'&&!confirm('Close voting and lock the results?'))return;
  if(action==='vote')body.team=id;
  if(action==='nominate')body.photo=id;
  if(action==='upload'){
   const form=new FormData();
   form.append('uploadId',uploadId);form.append('caption',modal.querySelector('#mf-caption').value);
   form.append('photos',await ctx.resizeForHunt(localFile),'bonus.jpg');
   const result=await request(form);window.huntMoments?.shared(result.id);
   body.action='nominate';body.photo=result.mediaId;
  }
  await update(action==='reload'?undefined:body);
  if(body.action==='nominate')bonus();else overview();
 });
};
})();

/* Final-days character changes: one focused host dialog, available from Manage Hunt or Tools. */
(()=>{
 const esc=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
 let room='',options=null,busy=false,pending=null;
 const modal=document.createElement('dialog');
 modal.className='final-days-swaps';
 modal.setAttribute('aria-labelledby','swap-character-title');
 document.body.append(modal);
 const style=document.createElement('style');
 style.textContent='dialog.final-days-swaps{box-sizing:border-box;position:fixed;inset:0;margin:auto;width:min(440px,calc(100% - 28px));height:fit-content;min-height:0;max-height:85dvh;overflow:auto;overscroll-behavior:contain;border:1px solid #f0ccd1;border-radius:22px;padding:22px;background:#fffdf6;color:#233f36;box-shadow:0 18px 60px #132b2352;font:600 16px/1.4 Outfit,system-ui,sans-serif;text-align:left}.final-days-swaps::backdrop{background:#17362c99}.final-days-swaps h2{font-size:24px;margin:0 0 8px;line-height:1.15;color:#9f1c39}.final-days-swaps p{font-size:14px;line-height:1.5;margin:8px 0 15px}.final-days-swaps label{display:grid;gap:6px;font-weight:750;margin:14px 0;font-size:14px}.final-days-swaps select,.final-days-swaps input{width:100%;min-height:46px;font:inherit;padding:10px;border:1px solid #acbcb1;border-radius:12px;background:white;color:#233f36;box-sizing:border-box}.final-days-swaps .swap-submit{background:#235945;color:white;border:0;border-radius:12px;min-height:48px;width:100%;font:inherit;font-weight:800;cursor:pointer}.final-days-swaps button:disabled{opacity:.5}.final-days-swaps .swap-close{border:0;background:transparent;color:#235945;font:inherit;font-weight:750;min-height:44px;text-decoration:underline;width:100%;cursor:pointer}.final-days-swaps .swap-note{padding:12px;border-radius:12px;background:#e9f2e8;color:#274438;font-size:13px}.final-days-swaps [role=alert]:not(:empty){padding:12px;border-radius:12px;background:#ffedf1;color:#962441}.final-days-swaps [role=status]:empty{display:none}.final-days-swaps [hidden]{display:none!important}';
 document.head.append(style);
 const post=async (path,body)=>{
  const result=await fetch(path,{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  const data=await result.json();if(!result.ok)throw Object.assign(Error(data.error||'Could not update the hunt.'),{status:result.status});return data;
 };
 const request=body=>post('/api/hunts/'+room+'/manage',body);
 const needsVerification=e=>e.status===403&&/Verify your grown-up account/i.test(e.message);
 const header='<h2 id="swap-character-title">Swap unfound characters</h2><p>Make the last few days a little more magical. Choose a character nobody has found yet and replace it with something you can spot nearby.</p>';
 const close='<button type="button" class="swap-close" data-swap-close>Done</button>';
 function verify(message=''){
  modal.innerHTML='<h2 id="swap-character-title">Grown-up verification</h2><p>Verify your Santa HQ account to swap characters. Use your account password (not your hunt team PIN).</p><form data-swap-verify><label>Account password<input name="password" type="password" autocomplete="current-password" maxlength="128" required></label><button type="submit" class="swap-submit">Verify &amp; continue</button></form><p role="status" aria-live="polite" data-swap-status>'+esc(message)+'</p>'+close;
  modal.querySelector('input')?.focus();
 }
 function showError(e){
  if(needsVerification(e)){verify();return;}
  modal.innerHTML=header+'<p role="alert">'+esc(e.message)+'</p>'+(e.status===401?'<p><a href="./">Sign in to your hosting family account</a>, then reopen the hunt.</p>':e.status>=500?'<button type="button" class="swap-submit" data-swap-retry>Try again</button>':'')+close;
 }
 function render(message=''){
  const list=options?.eligible||[];
  modal.innerHTML=header+(options?.reason?'<div class="swap-note">'+esc(options.reason)+'</div>':!list.length?'<div class="swap-note">All characters are protected by existing finds or photos.</div>':
  '<div class="swap-note"><strong>'+list.length+' available to swap</strong> · '+options.protectedCount+' protected by finds or photos. The 125-clue board and every score stay the same.</div>'+
  '<form><label>Character to replace<select name="old" required><option value="">Choose an unfound character</option>'+list.map(c=>'<option value="'+c.index+'">'+esc(c.name)+'</option>').join('')+'</select></label>'+
  '<label>New character<select name="replacement" required><option value="">Choose a replacement</option>'+options.suggestions.map(n=>'<option>'+esc(n)+'</option>').join('')+'<option value="__custom">Enter my own character…</option></select></label>'+
  '<label data-swap-custom hidden>Character name<input name="custom" maxlength="40" placeholder="e.g. Christmas gnome"></label>'+
  '<button type="submit" class="swap-submit">Swap character</button></form>')+
  '<p role="status" aria-live="polite" data-swap-status>'+esc(message)+'</p>'+close;
  if(pending){
   const form=modal.querySelector('form');
   if(form&&list.some(c=>c.index===pending.index&&c.name===pending.expectedName)){
    form.elements.old.value=String(pending.index);
    if(options.suggestions.includes(pending.name))form.elements.replacement.value=pending.name;
    else{form.elements.replacement.value='__custom';form.elements.custom.value=pending.name;modal.querySelector('[data-swap-custom]').hidden=false;form.elements.custom.required=true;}
   }
   pending=null;
  }
 }
 async function open(id){
  if(!/^[a-f0-9]{32}$/.test(id)||busy)return;
  room=id;options=null;pending=null;busy=true;
  modal.innerHTML=header+'<p role="status">Checking which characters can be swapped…</p>'+close;
  if(!modal.open)modal.showModal();
  try{options=await request({action:'swap-options'});render();}
  catch(e){showError(e);}
  finally{busy=false;}
 }
 modal.addEventListener('cancel',e=>{if(busy)e.preventDefault()});
 modal.addEventListener('click',e=>{if(busy)return;if(e.target.closest('[data-swap-retry]')){void open(room);return;}if(e.target.closest('[data-swap-close]'))modal.close()});
 modal.addEventListener('change',e=>{
  if(e.target.name!=='replacement')return;
  const custom=modal.querySelector('[data-swap-custom]'),input=custom.querySelector('input');
  custom.hidden=e.target.value!=='__custom';input.required=!custom.hidden;if(!custom.hidden)input.focus();
 });
 modal.addEventListener('submit',async e=>{
  e.preventDefault();if(busy)return;
  const form=e.target;
  if(form.hasAttribute('data-swap-verify')){
   busy=true;form.querySelector('button').disabled=true;
   modal.querySelector('[data-swap-status]').textContent='Verifying account…';
   let verified=false;
   try{
    await post('/api/access/verify',{password:form.elements.password.value});
    verified=true;
    form.elements.password.value='';
    options=await request({action:'swap-options'});
    render(pending?'Verified! Review your selection and tap Swap character to save.':'');
    void window.SantaFamilies?.refresh?.();
   }catch(e){
    form.elements.password.value='';
    if(verified)showError(e);
    else{modal.querySelector('[data-swap-status]').textContent=e.message;form.querySelector('button').disabled=false;form.elements.password.focus();}
   }finally{busy=false;}
   return;
  }
  const selected=options?.eligible.find(c=>c.index===Number(form.elements.old.value));
  const name=(form.elements.replacement.value==='__custom'?form.elements.custom.value:form.elements.replacement.value).trim();
  if(!selected||!name)return;
  if(!confirm('Replace '+selected.name+' with '+name+' for everyone in this hunt?'))return;
  busy=true;form.querySelector('button').disabled=true;
  modal.querySelector('[data-swap-status]').textContent='Saving replacement…';
  try{
   options=await request({action:'swap-character',index:selected.index,expectedName:selected.name,name,revision:options.revision});
   render(selected.name+' was replaced with '+name+'. Choose another character if you’d like.');
   window.dispatchEvent(new Event('hunt-characters-changed'));
  }catch(e){
   if(needsVerification(e)){pending={index:selected.index,expectedName:selected.name,name};verify('Your verification expired. Verify again to continue.');}
   else{
    try{options=await request({action:'swap-options'});render(e.message)}
    catch(refreshError){if(needsVerification(refreshError)){pending={index:selected.index,expectedName:selected.name,name};verify();}else{modal.querySelector('[data-swap-status]').textContent=e.message;form.querySelector('button').disabled=false;}}
   }
  }finally{busy=false;}
 });
 document.addEventListener('click',e=>{
  const button=e.target.closest('[data-character-swaps]');
  if(button){e.preventDefault();void open(button.dataset.characterSwaps)}
 });
})();
