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
function entry(f,ended,q='',friends=false){
 const bonus=f.items.find(a=>a.id==='unique'&&a.on);
 const can=bonus&&f.phase==='waiting'&&!f.resolved&&(!ended||bonus.method!=='auto');
 if(q&&(!can||!('most unique find bonus '+bonus?.title).toLowerCase().includes(q.toLowerCase())))return '';
 return `<div class="mf-entry">${can&&!friends?`<button type="button" class="mf-bonus" data-finale-bonus><img src="${art('find-bonus-camera')}" alt=""><span><small>BONUS · No points</small>${esc(bonus.title)}<small>${f.nominated?'✓ Nominated · Change photo':'Choose a photo'}</small></span></button>`:''}
 <button type="button" data-finale-open>${f.phase==='open'?'Vote now':ended?'Finale & voting':f.updated?'Awards updated · View':f.mode==='surprise'?'Surprise Awards':'View awards'}</button></div>`;
}
let seenRevision=0,session=0;
const api=window.MegaAwards={connect:c=>ctx=c,entry,shelf,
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
function settings(){
 editing=structuredClone(configure(view.s.items));
 const mode=view.s.mode||'custom',zone=view.revision?view.s.zone||'America/Chicago':view.s.zone||Intl.DateTimeFormat().resolvedOptions().timeZone;
 const available=Object.fromEntries(Object.entries(metrics).filter(([key])=>key!=='pictures'||view.photoMode));
 const zones=[...new Set([zone,...(['America/New_York','America/Chicago','America/Denver','America/Los_Angeles','America/Anchorage','Pacific/Honolulu']),...(Intl.supportedValuesOf?.('timeZone')||[])])];
 const custom=editing.map((a,i)=>{
  if(a.id==='unique'||a.id==='pictures'&&!view.photoMode)return '';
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
 if(!t||s.phase!=='waiting'||s.results.unique||!s.items.some(a=>a.on&&a.id==='unique'))return overview();
 const current=s.nominations[me];
 const privatePhotos=(ctx.state?.photos||[]).filter(p=>p.playerId===me&&!p.shared).map(p=>({id:p.id,url:'/api/hunts/'+room+'/photos/file/'+p.id}));
 frame(s.items.find(a=>a.id==='unique').title,`<p>Choose one unusual display. Sharing makes it visible to everyone in this hunt. Replacing a nomination keeps the previous post.</p>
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
 if(me&&unique&&s.phase==='waiting'&&!s.results.unique)html+=btn('bonus',s.nominations[me]?'View or replace nomination':'Nominate a find');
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
  if(setup){view={s:api.draft||{mode:'classic',items:presets},photoMode:!!document.querySelector('[data-action="holiday-hunt-photo-mode"]')?.checked};return settings()}
  frame('Awards','Loading…');await update();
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
   if(!view.photoMode)editing.find(a=>a.id==='pictures').on=false;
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
