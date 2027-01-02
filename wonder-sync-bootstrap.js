import {WonderStore} from './wonder-sync-client.js';
const $=id=>document.getElementById(id);
const request=async(path,data)=>{
 const response=await fetch(path,{credentials:'same-origin',cache:'no-store',method:data===undefined?'GET':'POST',...(data===undefined?{}:{headers:{'Content-Type':'application/json'},body:JSON.stringify(data),keepalive:JSON.stringify(data).length<45000})});
 const result=await response.json().catch(()=>({}));
 if(!response.ok)throw Object.assign(Error(result.error||'Could not connect to your family.'),{status:response.status,data:result});
 return result;
};
let local;try{local=window.localStorage}catch{}
const bar=document.createElement('section');bar.className='wonder-account-bar';bar.setAttribute('aria-label','Family account');bar.innerHTML='<div class="wonder-account-copy"><strong id="wonder-account-name">Wonder HQ</strong><span id="wonder-account-state" role="status">Checking family account…</span></div><div class="wonder-account-actions"><button type="button" id="wonder-account-signin" hidden>Sign in</button><button type="button" id="wonder-account-sync" hidden>Refresh</button><button type="button" id="wonder-account-import" hidden>Import device plans</button><button type="button" id="wonder-account-logout" hidden>Sign out</button><a href="./index.html" class="wonder-account-santa">Santa HQ</a></div><div id="wonder-account-conflict" hidden><p>Pending changes conflict with a newer family update.</p><button type="button" id="wonder-account-mine">Keep my changes</button><button type="button" id="wonder-account-theirs">Use family version</button></div>';
document.querySelector('header.wonder-chrome').after(bar);
const dialog=document.createElement('dialog');dialog.className='wonder-auth-dialog';dialog.innerHTML='<form id="wonder-auth-form"><h2>Sign in to your family</h2><p>Use your existing Santa HQ account. No new account needed.</p><label>Email<input type="email" name="email" autocomplete="email" required></label><label>Password<input type="password" name="password" autocomplete="current-password" required></label><p id="wonder-auth-error" role="alert"></p><button type="submit">Sign in</button> <button type="button" id="wonder-auth-close">Cancel</button><p><a href="./index.html">Create an account or reset your password in Santa HQ</a></p></form>';
document.body.append(dialog);
let started=false,reloadPending=false;
document.querySelector('main').inert=true;
function changed(){if(reloadPending)return;reloadPending=true;location.reload()}
function render(redraw){
 const family=store.mode==='family',guest=store.mode==='guest';
 $('wonder-account-name').textContent=family?store.name:store.mode==='kids'?'Kids View':'Wonder HQ';
 $('wonder-account-state').textContent=store.status();
 $('wonder-account-signin').hidden=!guest;$('wonder-account-sync').hidden=!family&&store.mode!=='unavailable';
 $('wonder-account-import').hidden=!family||!store.importable().length;
 $('wonder-account-logout').hidden=!family;$('wonder-account-conflict').hidden=!store.conflicts.length;
 $('wonder-account-sync').disabled=store.busy;$('wonder-account-logout').disabled=store.busy||Object.keys(store.pending).length>0;
 if(started&&redraw)window.dispatchEvent(new Event('wonder-sync-change'));
 for(const id of ['calendar-storage','winter-save-status','love-save-status','spring-storage']){
  const elem=$(id);if(elem)elem.textContent=store.status();
 }
 if(started)document.querySelector('main').inert=['checking','kids','unavailable'].includes(store.mode);
}
const store=new WonderStore({deviceStorage:local,request,notify:render,sessionChanged:changed});window.WonderSync=store;
$('wonder-account-signin').onclick=()=>dialog.showModal();$('wonder-auth-close').onclick=()=>dialog.close();
$('wonder-auth-form').onsubmit=async e=>{
 e.preventDefault();const form=e.currentTarget,submit=form.querySelector('[type=submit]');submit.disabled=true;$('wonder-auth-error').textContent='';
 try{const vals=new FormData(form);await request('/api/auth/login',{email:String(vals.get('email')),password:String(vals.get('password'))});form.reset();dialog.close();location.reload()}
 catch(err){$('wonder-auth-error').textContent=err.message}finally{submit.disabled=false}
};
$('wonder-account-sync').onclick=()=>store.mode==='family'?store.refresh():location.reload();
$('wonder-account-import').onclick=()=>{const count=store.importable().length;if(count&&confirm('Import '+count+' device-only plans or activity records into '+store.name+'? Existing family records will not be replaced.'))store.importGuest()};
$('wonder-account-mine').onclick=()=>{if(confirm('Replace the conflicting family records with your pending changes?'))store.resolve(true)};
$('wonder-account-theirs').onclick=()=>{if(confirm('Discard your conflicting edits and keep the newer family records?'))store.resolve(false)};
$('wonder-account-logout').onclick=async()=>{if(Object.keys(store.pending).length)return;try{await request('/api/auth/logout',{});location.reload()}catch(err){store.issue=err.message;render(false)}};
store.unlockParents=async pin=>{
 if(store.mode==='guest')return true;
 if(store.mode!=='family')throw Error('Sign in as a grown-up first.');
 if(!store.pinSet)throw Error('Set up your grown-up PIN in Santa HQ Settings first.');
 if(!store.parentUnlocked){await request('/api/access/unlock',{pin});store.parentUnlocked=true}
 return true;
};
async function boot(){
 try{
  let me=await request('/api/auth/me');
  if(me.authorize&&!me.kidsMode){await request('/api/access/authorize',{});me=await request('/api/auth/me')}
  if(me.kidsMode){store.mode='kids'}
  else if(!me.authenticated){store.mode='guest'}
  else store.connect(await request('/api/wonder/state'));
 }catch(err){store.mode='unavailable';store.issue='Could not check your family account. Refresh to reconnect.'}
 render(false);
 const page=document.body.dataset.wonderPage;
 // Dynamic imports use a single bootstrap so authenticated records are loaded before any planner can edit them.
 const entries={home:()=>import('./wonder-home.js?v=8'),winter:()=>import('./winter.js?v=3'),love:()=>import('./love.js?v=2'),spring:()=>import('./spring.js?v=2')};
 await entries[page]?.();started=true;render(true);if(store.mode==='family')store.flush();
 const reconnect=async()=>{if(store.mode==='family')await store.refresh();else if(store.mode==='guest')try{const me=await request('/api/auth/me');if(me.authenticated||me.kidsMode||me.authorize)changed()}catch{}};
 window.addEventListener('focus',reconnect);window.addEventListener('online',reconnect);window.addEventListener('pageshow',e=>{if(e.persisted)reconnect()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)reconnect()});
 setInterval(()=>{if(!document.hidden)reconnect()},20000);
 if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(()=>{});
}
boot();
