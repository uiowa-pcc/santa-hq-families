/* Santa HQ family accounts: cookie sessions, private households, offline queue. No Worker URL or admin token for guests. */
(function(){
'use strict';
const E=v=>escapeHTML(String(v??''));
const ui={user:null,family:null,queue:{},busy:false,reading:false,timer:null,connected:false,lastError:'',signature:'',applying:false,invite:new URL(location.href).searchParams.get('invite')||'',verify:new URL(location.href).searchParams.get('verify')||'',reset:new URL(location.href).searchParams.get('reset')||'',emailEnabled:false,pendingEmail:'',started:false};
let reviewOpen=false, access=null, revision=null, privacyEpoch=0, lockPending=false, lastActivity=0, accessIntent='', gateStage='', accessBusy=false, profileOnServer=null;
const G=document.getElementById('familyGate');
const LOCAL_PREFIX='santa_hq_multi_queue_';
const profileFields=['familyName','child1','child2','budget1','budget2','children','adults','grownupPin','traditions','holidayPlans'];

function qKey(){return LOCAL_PREFIX+(ui.family?.id||'guest')}
function saveQueue(){if(ui.family&&!access)localStorage.setItem(qKey(),JSON.stringify(ui.queue))}
function countQueue(){return Object.keys(ui.queue).length}
function feedback(message){const n=document.getElementById('familyError');if(n){n.textContent=message||'';n.hidden=!message}}
async function api(route,data){
  const response=await fetch(route,{method:data===undefined?'GET':'POST',credentials:'same-origin',cache:'no-store',headers:data===undefined?{}:{'Content-Type':'application/json'},...(data===undefined?{}:{body:JSON.stringify(data)})});
  let result;try{result=await response.json()}catch{result={}};
  if(!response.ok){
    if(access&&response.status===403&&result.error==='Verify your grown-up account first.'&&!route.startsWith('/api/access/'))showWorkshop('admin');
    throw Object.assign(Error(result.error||`Request failed (${response.status}).`),{status:response.status});
  }
  return result;
}
const escapeInput=v=>E(v).replace(/`/g,'');
function gate(){
  G.hidden=false;
  const mode=G.dataset.mode||'register',invite=!!ui.invite;
  const signing=mode==='signin';
  const emailNote=ui.emailEnabled?'Email verification and password reset links are available.':'Email delivery is not configured yet. You can still create an account and use a one-time recovery code from Settings.';
  let fields='',title='',lede='',footer='';
  if(mode==='register'||mode==='signin'){
    title=signing?'Welcome back!':'Your Christmas, all in one place.';
    lede=invite?'You have been invited to plan Christmas together. Sign in or create your account to join this family.':'Make plans, find festive things to do, and keep your traditions, memories and lists together.';
    fields=`<form id="familyAuthForm" class="fa-form">
      <label>Email address<input name="email" type="email" autocomplete="email" required placeholder="you@example.com" value="${E(ui.pendingEmail)}"></label>
      <label>Password<input name="password" type="password" autocomplete="${signing?'current-password':'new-password'}" required minlength="${signing?1:12}" placeholder="${signing?'Your password':'At least 12 characters'}"></label>
      ${!signing?`<p class="fa-help">Use a unique password of at least 12 characters. ${E(emailNote)}</p>`:''}
      ${!signing&&!invite?`<details><summary>Add people (optional)</summary>
        <p class="fa-help">Plan on your own or add people now. You can change this later in Settings.</p>
        <label>Adults<textarea name="adultNames" rows="2" maxlength="720" placeholder="One name per line"></textarea></label>
        <label>Children<textarea name="childNames" rows="2" maxlength="360" placeholder="One name per line"></textarea></label>
      </details>`:''}
      <p id="familyError" class="fa-error" role="alert" hidden></p><button class="primary fa-submit" type="submit">${signing?'Sign in':'Create account'}</button></form>`;
    footer=`<div class="fa-bottom">${signing?'New to Santa HQ?':'Already have an account?'} <button type="button" data-fa="toggle">${signing?'Create an account':'Sign in'}</button></div>${signing?'<div class="fa-bottom"><button data-fa="forgot" type="button">Forgot password?</button> · <button data-fa="recover" type="button">Use recovery code</button></div>':''}`;
  }else if(mode==='forgot'){
    title='Reset your password';lede=ui.emailEnabled?'Enter your email to receive a secure reset link.':'Email resets are not yet enabled by the site owner. If you saved a recovery code, use that instead.';
    fields=`<form id="familyForgotForm" class="fa-form"><label>Email address<input name="email" type="email" autocomplete="email" required value="${E(ui.pendingEmail)}"></label><p id="familyError" class="fa-error" role="alert" hidden></p><button class="primary fa-submit" type="submit" ${ui.emailEnabled?'':'disabled'}>Send reset link</button></form>`;
    footer='<div class="fa-bottom"><button type="button" data-fa="recover">Use recovery code</button> · <button type="button" data-fa="signin">Back to sign in</button></div>';
  }else if(mode==='reset'||mode==='recover'){
    const withCode=mode==='recover';title=withCode?'Use your recovery code':'Choose a new password';lede=withCode?'Enter the recovery code you saved in Settings. It can only be used once.':'This link can be used once and expires 45 minutes after it was requested.';
    fields=`<form id="${withCode?'familyRecoveryForm':'familyResetForm'}" class="fa-form">${withCode?`<label>Account email<input type="email" name="email" required value="${E(ui.pendingEmail)}"></label><label>Your one-time recovery code<input name="code" required autocomplete="off" placeholder="XXXX-XXXX-XXXX-XXXX-XXXX-XXXX-XXXX-XXXX"></label>`:''}
      <label>New password<input type="password" name="password" required minlength="12" maxlength="128" autocomplete="new-password" placeholder="At least 12 characters"></label><label>Confirm password<input type="password" name="confirmPassword" required minlength="12" maxlength="128" autocomplete="new-password"></label>
      <p id="familyError" class="fa-error" role="alert" hidden></p><button class="primary fa-submit" type="submit">Change password</button></form>`;
    footer='<div class="fa-bottom"><button type="button" data-fa="signin">Back to sign in</button></div>';
  }else if(mode==='pending'){
    title='Check your inbox';lede=ui.emailEnabled?`We sent a verification link to ${E(ui.pendingEmail||'your email address')}. Open it to activate your account.`:`Your account needs email verification, but sending is currently unavailable. Ask the site owner to enable email delivery.`;
    fields=`<form id="familyResendForm" class="fa-form"><label>Email address<input name="email" type="email" required value="${E(ui.pendingEmail)}"></label><p id="familyError" class="fa-error" role="alert" hidden></p><button class="primary fa-submit" type="submit" ${ui.emailEnabled?'':'disabled'}>Resend verification email</button></form>`;
    footer='<div class="fa-bottom"><button type="button" data-fa="signin">Back to sign in</button></div>';
  }else if(mode==='sent'||mode==='verified'){
    title=mode==='verified'?'Email confirmed!':'Check your email';lede=mode==='verified'?'Your email address is verified. Sign in to open Santa HQ.':'If the account exists, a link is on its way. Check your inbox and spam folder.';
    footer='<div class="fa-bottom"><button type="button" data-fa="signin">Back to sign in</button></div>';
  }
  G.innerHTML=`<div class="fa-shell"><div class="fa-art"><img src="./icon-192.png" alt="" onerror="this.style.display='none'"><span class="fa-wordmark">santa hq<span>.</span></span></div>
    <span class="fa-kicker">PLAN AND CELEBRATE CHRISTMAS</span><h1>${title}</h1><p class="fa-lede">${lede}</p>${fields}${footer}<div class="fa-private">🔒 Your plans stay with your account. You choose what to share.</div></div>`;
}
function updateStatus(){
  const online=ui.connected&&countQueue()===0&&!ui.lastError;
  const dot=document.getElementById('topSyncDot');if(dot){dot.classList.toggle('online',online);dot.title=online?'Santa HQ synced':countQueue()?`${countQueue()} offline edits waiting`:'Waiting for connection';}
  const side=document.querySelector('#sideSync span');if(side)side.textContent=online?'Family HQ synced':countQueue()?`${countQueue()} edits waiting to sync`:'Sync needs attention';
}
function enqueue(kind,key,data,deleted=false){
  if(!ui.connected||ui.applying||!ui.family)return;
  const k=kind+':'+key+(access&&!access.unlocked&&kind==='profile'?':shared':'');
  const profileEdit=access&&kind==='profile', pending=ui.queue[k];
  ui.queue[k]={private:!!access?.unlocked,kind,id:key,data:deleted?null:structuredClone(data),deleted,
    baseline:profileEdit?(pending?.baseline??profileOnServer):undefined,revision:profileEdit?(pending?.revision??revision):undefined,nonce:crypto.randomUUID()};
  saveQueue();updateStatus();schedule();
}
function rebaseProfile(base,draft,remote){
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const keyed=new Map([['adults','id'],['traditions','id'],['todos','id'],['eve','id'],['shoppingItems','id'],['items','key'],['nearEvents','key'],['series','key'],['seriesBooks','key'],['seriesCatalog','key'],['seriesMemories','key'],['seriesRefs','entryId'],['ingredientRefs','entryId'],['entries','id']]);
 const record=value=>value&&typeof value==='object'&&!Array.isArray(value);
 function rebase(was,wanted,now,field){
  if(same(was,wanted))return now;
  if(same(was,now)||same(wanted,now))return wanted;
  const itemKey=keyed.get(field);
  if(itemKey&&(was===undefined||Array.isArray(was))&&Array.isArray(wanted)&&Array.isArray(now)){
   const toMap=rows=>new Map(rows.map(row=>[String(row?.[itemKey]),row]));
   const earlier=toMap(was||[]), patch=toMap(wanted), latest=toMap(now);
   if([earlier,patch,latest].some(map=>map.has('undefined')))throw Error('Review the conflicting saved edit before continuing.');
   for(const key of new Set([...earlier.keys(),...patch.keys()])){
    const merged=rebase(earlier.get(key),patch.get(key),latest.get(key));
    if(merged===undefined)latest.delete(key);else latest.set(key,merged);
   }
   return [...latest.values()];
  }
  if((record(was)||was===undefined&&['holidayPlans','editorial'].includes(field))&&record(wanted)&&record(now)){
   const merged={...now};
   for(const key of Object.keys(wanted)){
    const value=rebase(was?.[key],wanted[key],now[key],key);
    if(value===undefined)delete merged[key];else Object.defineProperty(merged,key,{value,enumerable:true,configurable:true,writable:true});
   }
   return merged;
  }
  throw Error('This edit conflicts with a newer change on another device. Your pending edit is still on this device.');
 }
 return rebase(base,draft,remote);
}
async function flush(){
  if(!ui.connected||ui.busy||!ui.family)return;
  ui.busy=true;
  try{
    const pending=Object.entries(ui.queue);
    if(access)pending.sort(([,a],[,b])=>Number(!!a.private)-Number(!!b.private));
    for(const [k,op] of pending){
      if(access&&(!access.unlocked&&(op.private||op.kind!=='profile')||!revision&&op.kind==='profile'))continue;
      const scopedProfile=access&&op.kind==='profile', sharedScope=scopedProfile&&!op.private;
      const statePath='/api/private/state'+(sharedScope?'?view=shared':'');
      const write=(data,expected)=>api('/api/private/write',{kind:op.kind,id:op.id,data,deleted:op.deleted,...(op.preserveMissing?{recoveryUpdatedAt:op.recoveryUpdatedAt}:{}),
        ...(scopedProfile?{revision:expected,preserveMissing:op.preserveMissing===true,...(sharedScope?{scope:'shared'}:{})}:{})});
      let result;
      try{result=await write(op.data,op.revision??revision)}catch(err){
        if(!scopedProfile||err.status!==409||!op.baseline)throw err;
        const remote=await api(statePath);
        if(op.private&&!remote.access.unlocked)throw err;
        const current=remote.records.find(row=>row.kind==='profile')?.data;
        if(!current)throw err;
        result=await write(rebaseProfile(op.baseline,op.data,current),remote.revision);
      }
      if(ui.queue[k]?.nonce===op.nonce)delete ui.queue[k];
      if(scopedProfile){
        const current=await api(statePath);
        if(!op.private||current.access.unlocked){
          const server=current.records.find(row=>row.kind==='profile')?.data||{};
          if(access?.unlocked===op.private){revision=current.revision;profileOnServer=server;}
          const next=ui.queue[k];
          if(next&&next.nonce!==op.nonce){
            next.data=rebaseProfile(op.data,next.data,server);
            next.baseline=server;next.revision=current.revision;
          }
        }
      }
      if(op.preserveMissing){
        const remaining=JSON.parse(localStorage.getItem(qKey())||'{}');
        if(remaining[k]?.nonce===op.nonce){delete remaining[k];localStorage.setItem(qKey(),JSON.stringify(remaining));}
      }
      saveQueue();
    }
    ui.lastError='';
  }catch(err){ui.lastError=err.message;if(access)showToast(err.message);else console.warn('Santa HQ sync:',err);}
  finally{ui.busy=false;updateStatus();}
}
function schedule(){clearTimeout(ui.timer);ui.timer=setTimeout(flush,250)}
function overlayPending(collection,kind){
  const result=[...collection];
  for(const item of Object.values(ui.queue).filter(x=>x.kind===kind)){
    const n=result.findIndex(x=>x.id===item.id);if(n>=0)result.splice(n,1);
    if(!item.deleted)result.push(item.data);
  }
  return result;
}
async function applyRemote(rows,claimedGiftIds=[],thankYouClaims=[]){
  const gifts=overlayPending(rows.filter(r=>r.kind==='gift'&&!r.deleted).map(r=>r.data),'gift');
  const mail=overlayPending(rows.filter(r=>r.kind==='mail'&&!r.deleted).map(r=>r.data),'mail');
  const p=(access?.unlocked?ui.queue['profile:main']:ui.queue['profile:main:shared'])?.data||rows.find(r=>r.kind==='profile'&&r.id==='main'&&!r.deleted)?.data||{};
  const signature=JSON.stringify({gifts,mail,p,claimedGiftIds,thankYouClaims});
  appState.thankYouClaims=thankYouClaims;
  appState.claimedGiftIds=new Set(claimedGiftIds);
  if(signature===ui.signature)return;
  ui.applying=true;
  try{
    if(!access){await rawReplaceGifts(gifts);await rawReplaceMail(mail);}
    installGiftRecords(gifts);appState.messages=mail;
    settings={...DEFAULT,...Object.fromEntries(profileFields.filter(k=>p[k]!==undefined).map(k=>[k,p[k]]))};
    if(!access)rawSaveSettings();ui.signature=signature;
    const active=document.activeElement;
    const typing=active&&active.matches('input,select,textarea,[contenteditable]')&&active.closest('#content,#overlay,#kidPortal');
    const plannerDialog=document.getElementById('family-planner-host')?.shadowRoot?.querySelector('dialog[open]');
    if(plannerDialog&&!plannerDialog.dataset.refreshAfterClose){
      plannerDialog.dataset.refreshAfterClose='true';
      plannerDialog.addEventListener('close',()=>{
        delete plannerDialog.dataset.refreshAfterClose;
        if(plannerDialog.isConnected&&ui.started&&!appState.kidActive)render();
      },{once:true});
    }
    if(!plannerDialog&&!typing&&ui.started&&!appState.kidActive)render();
  }finally{ui.applying=false;updateStatus()}
}
async function refresh(){
  if(!ui.connected||ui.reading||document.hidden)return;
  ui.reading=true;
  try{
    if(access){await syncFamilyAccess();return}
    await flush();if(countQueue())return;
    const r=await api('/api/private/state');await applyRemote(r.records,r.claimedGiftIds,r.thankYouClaims);
    ui.lastError='';
  }catch(err){ui.lastError=err.message;console.warn('Santa HQ refresh:',err)}
  finally{ui.reading=false;updateStatus()}
}
const rawPutGift=putGift,rawRemoveGift=removeGift,rawReplaceGifts=replaceGifts,rawReplaceMail=replaceMail,rawPutMail=putMail,rawSaveSettings=saveSettingsLocal;
putGift=async g=>{const result=access?undefined:await rawPutGift(g);enqueue('gift',g.id,g);return result};
removeGift=async (id,ids)=>{const result=access?undefined:await rawRemoveGift(id,ids);enqueue('gift',id,null,true);return result};
putMail=async m=>{if(!access)await rawPutMail(m);enqueue('mail',m.id,m)};
saveSettingsLocal=function(){if(!access)rawSaveSettings();enqueue('profile','main',Object.fromEntries(profileFields.map(k=>[k,settings[k]])))};
function adapter(){return {
  putGift:async g=>{enqueue('gift',g.id,g);return true},deleteGift:async id=>{enqueue('gift',id,null,true);return true},
  enrichGift:async (gift,title,image,allowed)=>{
    if(!ui.connected||!allowed())return;
    await flush();
    if(ui.queue['gift:'+gift.id]||!allowed()||appState.editingId===gift.id||JSON.stringify(appState.gifts.find(item=>item.id===gift.id))!==JSON.stringify(gift))return;
    const result=await api('/api/private/gift-metadata',{id:gift.id,expected:gift,title,image});
    return result.gift;
  },
  putMail:async m=>{enqueue('mail',m.id,m);return true},
  putProfile:async p=>{enqueue('profile','main',{...Object.fromEntries(profileFields.map(k=>[k,settings[k]])),...p});return true},
  getAllGiftIds:async()=>{const r=await api('/api/private/state');return r.records.filter(x=>x.kind==='gift'&&!x.deleted).map(x=>x.id)}
}}
async function activate(data,{firstUse=false}={}){
  // This part is intentionally family-scoped: a second family using the same browser cannot read the first family's IndexedDB.
  if(db)db.close();
  ui.user=data.user;ui.family=data.family;ui.connected=false;ui.signature='';window.SANTA_FAMILY_ID=data.family.id;
  window.SANTA_SCAN_ACCOUNT=data.draftScope||null;
  access=data.access?.enabled?data.access:null;lockPending=!!access&&sessionStorage.getItem('santa-lock-pending')==='1';
  try{ui.queue=access?{}:JSON.parse(localStorage.getItem(qKey())||'{}')}catch{ui.queue={}}
  db=access?null:await initDB();settings={...DEFAULT};appState.claimedGiftIds=new Set();appState.thankYouClaims=[];installGiftRecords([]);appState.messages=[];appState.kidActive=false;
  document.body.classList.remove('kid-open');document.getElementById('kidPortal').hidden=true;
  const initialView=firstUse?null:new URLSearchParams(location.search).get('view');
  appState.page=({gifts:'gifts',plans:'traditions','lights-hunt':'traditions','santa-mail':'mailbox',family:'family',settings:'settings'})[initialView]||'dashboard';
  if(appState.page==='traditions')appState.holidayView=initialView==='lights-hunt'?'hunt':'overview';
  ui.connected=true;appState.cloud=adapter();appState.online=true;
  if(access){if(!await prepareDeviceStorage()){ui.connected=false;return}await syncFamilyAccess(true);if(!profileOnServer)throw Error('Reconnect to verify family access on this device.')}else{const r=await api('/api/private/state');await applyRemote(r.records,r.claimedGiftIds,r.thankYouClaims);}
  ui.started=true;window.dispatchEvent(new CustomEvent('santa-family-changed',{detail:{familyId:data.family.id}}));document.body.classList.add('family-authenticated');G.hidden=true;render();updateStatus();
  if(countQueue())schedule();
  if(access&&ui.invite){showWorkshop('invite');return}
  if(ui.invite){
    // An existing signed-in account can use a friend's invitation to join their house.
    if(confirm('Join the family that invited you? Your current household data will stay separate.')){
      try{const joined=await api('/api/auth/accept',{invite:ui.invite});ui.invite='';history.replaceState({},'',location.pathname);await activate(joined);return}catch(e){showToast(e.message)}
    }
  }
  ui.invite='';history.replaceState({},'',location.pathname+location.hash);
  openPendingSharedGift();
}
async function check(){
  G.innerHTML='<div class="fa-shell fa-loading">Opening your Christmas planner…</div>';G.hidden=false;
  try{const caps=await api('/api/auth/capabilities');ui.emailEnabled=!!caps.emailEnabled}catch(err){console.warn('Account email capabilities:',err)}
  if(ui.verify){
    try{await api('/api/auth/verify',{token:ui.verify});G.dataset.mode='verified'}
    catch(err){G.dataset.mode='pending';ui.pendingEmail='';}
    ui.verify='';history.replaceState({},'',location.pathname);gate();return;
  }
  if(ui.reset){G.dataset.mode='reset';gate();return;}
  try{let r=await api('/api/auth/me');if(r.authorize){await api('/api/access/authorize',{});r=await api('/api/auth/me');}if(r.authenticated){await activate(r);return}if(r.kidsMode){location.replace('./kids.html');return}}
  catch(e){console.warn('Unable to check session:',e)}
  G.dataset.mode='register';gate();
}
function pendingLocal(){return !!localStorage.getItem(qKey())&&localStorage.getItem(qKey())!=='{}'}
function removeLocalCopies(){
 return new Promise((resolve,reject)=>{
  localStorage.removeItem('santa_hq_settings_'+ui.family.id);
  const request=indexedDB.deleteDatabase('santa_hq_family_'+ui.family.id);
  request.onsuccess=()=>resolve();request.onerror=()=>reject(request.error);
  request.onblocked=()=>reject(Error('Close other Santa HQ tabs so this device can finish securing its local data.'));
 });
}
async function prepareDeviceStorage(){
 try{
  if(pendingLocal()){
   G.innerHTML='<div class="fa-shell fa-loading"><div><h2>Finish syncing this device</h2><p>Grown-ups need to sync earlier edits before family access opens on this device.</p><button class="primary" type="button" data-sw="restore">Continue as a grown-up</button></div></div>';
   G.hidden=false;return false;
  }
  await removeLocalCopies();
  return true;
 }catch(err){
  G.innerHTML='<div class="fa-shell fa-loading"><div><h2>Secure this device</h2><p>'+E(err.message)+'</p><button class="primary" type="button" data-sw="reload">Try again</button></div></div>';G.hidden=false;return false;
 }
}
const visibility=(value='family',locked=false)=>'<label class="sw-visibility">Who can see this?<select name="visibility" '+(locked?'aria-describedby="surpriseVisibilityHint"':'')+'><option value="family" '+(value==='family'?'selected':'')+'>Family</option><option value="private" '+(value!=='family'?'selected':'')+'>Private Surprise</option></select></label>'+(locked?'<small id="surpriseVisibilityHint">Unlock surprises to save a private item.</small>':'');
window.santaVisibility=visibility;
function protectedView(){
 if(['gifts','planning','wrapping','morning','mailbox','settings','family'].includes(appState.page))return appState.page;
 if(appState.page==='traditions'&&christmasPlanView.page==='elf'&&appState.holidayView==='overview')return 'elf';
 return '';
}
function updateLockButton(){
 let button=document.getElementById('swLockSurprises');
 if(!button){button=document.createElement('button');button.type='button';button.className='sw-lock-surprises';button.id='swLockSurprises';button.dataset.sw='lock';button.textContent='Lock Surprises';document.getElementById('studioShell')?.append(button);}
 button.hidden=!access?.unlocked;
}
function clearExpiredDisplay(){
 if(access?.unlocked&&access.until<=Date.now()){dropProtected();void lockSurprises();return true}
 return false;
}
function dropProtected(){
 if(!access)return;
 privacyEpoch++;access={...access,unlocked:false,adult:false,until:0};
 appState.claimedGiftIds=new Set();appState.thankYouClaims=[];installGiftRecords([]);appState.messages=[];appState.giftImage='';appState.editingId=null;appState.priceQuotes={};
 giftPreviewCache.clear();
 window.dispatchEvent(new Event('santa-surprises-locked'));
 settings={...DEFAULT,child1:'',child2:'',children:[],budget1:0,budget2:0};
 profileOnServer=null;ui.signature='';revision=null;
 modalClose();
 const overlay=document.getElementById('overlay');overlay?.querySelectorAll('#modalHeader,#modalBody,#modalFooter').forEach(node=>node.replaceChildren());
 document.getElementById('content')?.replaceChildren();
 document.getElementById('familyAccessPrompt')?.remove();
 clearSectionToast();updateLockButton();
}
function notifyOtherTabs(){localStorage.setItem('santa-access-revoked',crypto.randomUUID())}
async function syncFamilyAccess(force=false){
 if(lockPending&&!await finishPendingLock())return;
 const epoch=privacyEpoch, wasUnlocked=access.unlocked;
 if(!force){
  const status=await api('/api/access/status');
  if(epoch!==privacyEpoch)return;
  if(access.unlocked&&!status.unlocked){dropProtected();return syncFamilyAccess(true)}
  if(access.adult&&!status.adult&&appState.page==='settings'){appState.page='more';settings={...DEFAULT};ui.signature='';render()}
  access=status;
  await flush();if(Object.values(ui.queue).some(op=>access.unlocked||!op.private))return;
 }
 const state=await api('/api/private/state');
 if(epoch!==privacyEpoch)return;
 if(access.unlocked&&!state.access.unlocked)dropProtected();
 access=state.access;revision=state.revision;kindnessReports=new Set(state.kindnessReports||[]);
 profileOnServer=state.records.find(record=>record.kind==='profile')?.data||{};
 // Pending private edits stay in memory and cannot overlay locked responses.
 if(!access.unlocked){
  const queued=ui.queue;ui.queue={};
  try{await applyRemote(state.records,state.claimedGiftIds,state.thankYouClaims)}finally{ui.queue=queued}
 }else await applyRemote(state.records,state.claimedGiftIds,state.thankYouClaims);
 if(ui.started&&(force||wasUnlocked!==access.unlocked))render();
}
async function finishPendingLock(){
 try{await api('/api/access/lock',{});lockPending=false;sessionStorage.removeItem('santa-lock-pending');return true}
 catch{return false}
}
async function lockSurprises(){
 if(accessBusy){dropProtected();lockPending=true;sessionStorage.setItem('santa-lock-pending','1');notifyOtherTabs();void finishPendingLock();return}
 // Do not navigate away from pending writes. Once lock starts, hide the protected DOM immediately.
 accessBusy=true;
 try{
  const hasEdits=countQueue();
  dropProtected();lockPending=true;sessionStorage.setItem('santa-lock-pending','1');notifyOtherTabs();
  if(!await finishPendingLock()){showToast('Surprises are hidden. Reconnect to finish locking.');return}
  await syncFamilyAccess(true);
  if(hasEdits)showToast('This device still has pending edits. Reopen Surprises to finish saving them.');
 }catch(e){showToast(e.message)}
 finally{accessBusy=false}
}
function workshopHTML(stage){
 const verify=['setup','admin','change','restore','invite'].includes(stage)&&!access?.adult;
 const setPIN=['setup','change','restore'].includes(stage)&&!access?.pinSet||stage==='change'&&!verify;
 const setup=stage==='setup'||setPIN;
 let heading=verify&&!setup?'Grown-up verification':'Santa’s Secret Workshop';
 const label=verify?'Account password':setPIN?'Choose a four-digit PIN':'Four-digit PIN';
 const pinInput=(name,title)=>`<label>${title}<span class="sw-pin"><input name="${name}" type="password" class="sw-pin-input" required pattern="[0-9]{4}" maxlength="4" inputmode="numeric" autocomplete="off"><i aria-hidden="true"></i><i aria-hidden="true"></i><i aria-hidden="true"></i><i aria-hidden="true"></i></span></label>`;
 const fields=verify?'<label>Account password<input name="password" type="password" autocomplete="current-password" required maxlength="128"></label>':stage==='invite'?'':pinInput('pin',label)+(setPIN?pinInput('confirm','Confirm PIN'):'');
 const description=verify?(setup?'Verify your account to create a PIN.':'Verify your account to continue.'):setPIN?'Keep gifts and other surprises private.':stage==='invite'?'Join the family that invited you?':'Enter your PIN to see gifts and other surprises.';
 return `<section class="sw-entrance"><div class="sw-entrance-art"><img alt="" src="./peppermint-art/north-pole-doorway.webp"></div><div class="sw-entrance-form"><span class="sw-eyebrow">Grown-ups’ entrance</span><h1>${heading}</h1><p>${description}</p><form class="sw-access-form" data-stage="${stage}">${fields}<p class="sw-form-error" role="alert" hidden></p><button class="primary" type="submit">${verify?'Verify account':setPIN?'Save PIN':stage==='invite'?'Join family':'Unlock Surprises'}</button></form><div class="sw-links">${stage==='unlock'?'<button class="plain-btn" type="button" data-sw="change">Forgot PIN?</button>':''}<button class="plain-btn" type="button" data-sw="close">${setup?'Set up later':'Back to family'}</button></div></div></section>`;
}
function showWorkshop(intent='unlock'){
 if(!access)return;
 accessIntent=intent;
 gateStage=intent==='unlock'&&!access.pinSet?'setup':intent;
 let dialog=document.getElementById('familyAccessPrompt');
 if(!dialog){
  dialog=document.createElement('dialog');dialog.id='familyAccessPrompt';dialog.setAttribute('aria-label','Santa’s Secret Workshop');
  document.body.append(dialog);
 }
 dialog.innerHTML=workshopHTML(gateStage);
 if(!dialog.open)dialog.showModal();
 dialog.querySelector('input')?.focus();
}
function classifyRows(){
 const profile=profileOnServer||{}, plan=profile.holidayPlans||{},ed=plan.editorial||{};
 const labels={traditions:'Tradition',todos:'Preparation',eve:'Christmas Eve or Morning',shoppingItems:'Shopping item',items:'Scheduled activity',nearEvents:'Local outing'};
 return [['traditions',profile.traditions,'id'],['todos',plan.todos,'id'],['eve',plan.eve,'id'],['shoppingItems',plan.shoppingItems,'id'],['items',ed.items,'key'],['nearEvents',ed.nearEvents,'key']].flatMap(([kind,rows,idKey])=>(rows||[])
  .filter(item=>item.visibility==null&&!item.private&&!item.privateElf&&!['elf','gift'].includes(item.source)&&!/^elf[-_:]/i.test(item.key||item.activityKey||''))
  .map(item=>({kind,id:String(item[idKey]),name:item.name||item.key||'Untitled preparation',label:labels[kind],date:item.date||''})));
}
function accessSettingsHTML(){
 const review=classifyRows();
 return `<section class="settings-card full"><h3>Surprises and family access</h3><label>Automatic relock <select id="sw-idle">${[2,5,15,30].map(v=>'<option value="'+v+'" '+(v===access.idleMinutes?'selected':'')+'>'+v+' minutes</option>').join('')}</select></label><p>Entering Kids View always locks surprises.</p><div class="actions-inline"><button class="secondary" type="button" data-sw="change">Change PIN</button><button class="secondary" type="button" data-fa="invite">Invite someone to plan with you</button><button class="secondary" type="button" data-fa="signout">Sign out</button></div><details class="settings-advanced"><summary>Account recovery</summary><div class="actions-inline"><button class="secondary" type="button" data-fa="new-recovery">Create recovery code</button><button class="secondary" type="button" data-fa="legacy">Restore original Santa HQ backup</button></div></details>${review.length?'<details id="sw-older-review" '+(reviewOpen?'open':'')+'><summary>Review older plans and supplies ('+review.length+')</summary><p>Older items are private until you review them.</p><ul class="sw-review">'+review.map((r,i)=>'<li><span>'+E(r.name)+'<small>'+E(r.label+(r.date?' · '+r.date:''))+'</small></span><span><button class="plain-btn" type="button" data-sw="classify" data-i="'+i+'" data-visibility="family">Share with family</button><button class="plain-btn" type="button" data-sw="classify" data-i="'+i+'" data-visibility="private">Keep private</button></span></li>').join('')+'</ul></details>':''}</section>`;
}
document.addEventListener('input',e=>{
 const field=e.target;if(!field.classList.contains('sw-pin-input'))return;
 field.value=field.value.replace(/[^0-9]/g,'').slice(0,4);
 [...field.parentElement.querySelectorAll('i')].forEach((slot,i)=>{slot.textContent=i<field.value.length?'●':'';slot.classList.toggle('sw-cursor',i===field.value.length)});
 const form=field.form;
 if(field.value.length===4&&form.dataset.stage==='unlock')form.requestSubmit();
 else if(field.value.length===4&&field.name==='pin')form.elements.confirm?.focus();
});
document.addEventListener('submit',async e=>{
 const form=e.target;if(!form.matches('.sw-access-form'))return;
 e.preventDefault();if(accessBusy)return;accessBusy=true;
 const btn=form.querySelector('button[type=submit]');btn.disabled=true;
 const stage=form.dataset.stage,values=Object.fromEntries(new FormData(form)),fail=form.querySelector('.sw-form-error');
 try{
  if(values.password!==undefined){
   await api('/api/access/verify',{password:values.password});
   access={...access,adult:true};
   if(stage==='admin'&&!access.unlocked){showWorkshop('unlock');return}
   if(stage==='admin'){form.closest('dialog')?.close();render();return}
   showWorkshop(stage);return;
  }
  if(stage==='invite'){
   const data=await api('/api/auth/accept',{invite:ui.invite});
   ui.invite='';history.replaceState({},'',location.pathname);form.closest('dialog')?.close();await activate(data);return;
  }
  if(values.confirm!==undefined&&values.confirm!==values.pin)throw Error('The PINs don’t match.');
  const outcome=await api(values.confirm!==undefined?'/api/access/pin':'/api/access/unlock',{pin:values.pin});
  access={...access,unlocked:true,pinSet:true,until:outcome.until};
  if(stage==='restore'||pendingLocal()){
   if(!access.adult){showWorkshop('restore');return}
   const raw=JSON.parse(localStorage.getItem(qKey())||'{}');
   const remote=await api('/api/private/state');
   const current=new Map(remote.records.map(row=>[row.kind+':'+row.id,row]));
   const conflicts=Object.values(raw).filter(op=>{
     const existing=current.get(op.kind+':'+op.id);
     return existing&&(!!existing.deleted!==!!op.deleted||!op.deleted&&JSON.stringify(existing.data)!==JSON.stringify(op.data));
   });
   if(!confirm(conflicts.length
     ? 'Some pending edits change items already saved online. Apply the versions from this device? Cancel to leave both copies untouched.'
     : 'Sync pending edits from this device? Other saved items will stay in your family.'))return;
   for(const op of Object.values(raw)){op.private=true;op.preserveMissing=true;op.recoveryUpdatedAt=current.get(op.kind+':'+op.id)?.updated_at??null;}
   ui.queue=raw;ui.connected=true;revision=remote.revision;
   await flush();if(countQueue())throw Error(ui.lastError||'Earlier edits could not sync. Try again when connected.');
   localStorage.removeItem(qKey());await removeLocalCopies();location.reload();return;
  }
  form.closest('dialog')?.close();
  await syncFamilyAccess(true);
  if(!protectedView())showToast('Surprises unlocked.');
 }catch(err){
  if(access){fail.hidden=false;fail.textContent=err.message;}
  if(form.elements.pin){form.elements.pin.value='';form.elements.pin.dispatchEvent(new Event('input',{bubbles:true}));form.elements.pin.focus();}
 }finally{btn.disabled=false;accessBusy=false}
});
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-sw]');if(!b||!access)return;
 switch(b.dataset.sw){
  case 'lock':await lockSurprises();break;
  case 'change':showWorkshop('change');break;
  case 'restore':showWorkshop('restore');break;
  case 'reload':location.reload();break;
  case 'close':if(!b.closest('dialog'))navigate('dashboard');else b.closest('dialog').close();break;
  case 'classify':{
   if(!access.unlocked||!access.adult)return showWorkshop('admin');
   const row=classifyRows()[Number(b.dataset.i)];if(!row)return;
   const plans=settings.holidayPlans, data=row.kind==='traditions'?settings.traditions:['items','nearEvents'].includes(row.kind)?plans.editorial[row.kind]:plans[row.kind];
   const item=data.find(x=>String(x.id??x.key)===row.id);if(!item)return;
   if(b.dataset.visibility==='family'&&!confirm('Share “'+row.name+'” with your family? It can appear in shared calendars and lists.'))return;
   reviewOpen=true;item.visibility=b.dataset.visibility;
   saveSettingsLocal();await flush();await syncFamilyAccess(true);
   if(!countQueue())showToast(b.dataset.visibility==='family'?'Shared with family.':'Kept private.');
   break;
  }
 }
});
document.addEventListener('change',async e=>{
 if(e.target.id!=='sw-idle'||!access?.adult)return;
 try{await api('/api/access/settings',{minutes:Number(e.target.value)});await syncFamilyAccess(true)}catch(err){showToast(err.message)}
});
function keepAccessActive(e){
 if(!e.isTrusted||!access?.unlocked||Date.now()-lastActivity<45000||!e.target.closest('#content,#overlay'))return;
 lastActivity=Date.now();const epoch=privacyEpoch;
 api('/api/access/activity',{}).then(r=>{if(epoch===privacyEpoch)access.until=r.until}).catch(()=>{if(epoch===privacyEpoch)void lockSurprises()});
}
document.addEventListener('pointerdown',keepAccessActive);document.addEventListener('keydown',keepAccessActive);
setInterval(()=>{if(access)clearExpiredDisplay()},1000);
window.addEventListener('beforeunload',event=>{if(access&&countQueue()){event.preventDefault();event.returnValue=''}});
function accountHTML(){
  if(access)return accessSettingsHTML();
  const verified=!!ui.user?.emailVerified;
  return `<section class="settings-card full fa-account"><h3>Your private family account</h3>
  <p>Signed in as <strong>${E(ui.user?.email)}</strong> · ${E(ui.family?.name)}. Other households cannot see your gifts or traditions.</p>
  <p style="margin-bottom:10px"><strong>Email:</strong> ${verified?'✓ Verified':ui.emailEnabled?'Not verified yet':'Email verification not configured by the site owner'}</p>
  <div class="actions-inline"><button class="secondary" type="button" data-fa="invite">Invite someone to plan with you</button>
  ${ui.emailEnabled&&!verified?'<button class="secondary" type="button" data-fa="send-verification">Verify my email</button>':''}
  <button class="secondary" type="button" data-fa="new-recovery">Create recovery code</button>
  <button class="secondary" type="button" data-fa="legacy">Restore original Santa HQ backup</button><button class="secondary" type="button" data-fa="signout">Sign out</button></div>
  <p class="helper" style="margin-top:12px">Save a recovery code somewhere secure so you can reset your password even without email access. Creating a new code invalidates the old one. Your private changes sync across signed-in devices.</p>
  ${ui.lastError?`<p class="fa-error">Sync problem: ${E(ui.lastError)}</p>`:''}</section>`;
}
// The old Firebase controls are hidden; this account panel lives in existing Settings.
const oldRender=render;
render=function(){
 if(access){
  clearExpiredDisplay();
  const content=document.getElementById('content'), section=protectedView();
  if(section&&(!access.unlocked||section==='settings'&&!access.adult)){
   clearSectionToast();renderNav();
   content.dataset.page=appState.page;
   content.innerHTML=workshopHTML(section==='settings'?'admin':access.pinSet?'unlock':'setup');
   updateLockButton();return;
  }
 }
 oldRender();
 if(appState.page==='settings')document.getElementById('content')?.querySelector('.settings-grid')?.insertAdjacentHTML('afterbegin',accountHTML());
 if(access)updateLockButton();
 updateStatus();
};
function legacyDB(){return new Promise((resolve,reject)=>{const request=indexedDB.open('santa_hq_data',2);request.onupgradeneeded=()=>{const d=request.result;for(const kind of ['gifts','mail'])if(!d.objectStoreNames.contains(kind))d.createObjectStore(kind,{keyPath:'id'})};request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error)})}
async function readLegacy(){const old=await legacyDB();try{return await new Promise((resolve,reject)=>{const t=old.transaction(['gifts','mail'],'readonly');const g=t.objectStore('gifts').getAll(),m=t.objectStore('mail').getAll();t.oncomplete=()=>resolve({gifts:g.result||[],messages:m.result||[]});t.onerror=()=>reject(t.error)})}finally{old.close()}}
async function importLegacy(){
  try{
    const old=await readLegacy();
    if(!old.gifts.length&&!old.messages.length){showToast('No original gifts found on this device. Import a backup in Settings instead.');return}
    if(!confirm(`Copy ${old.gifts.length} gifts and ${old.messages.length} Santa letters from the original Santa HQ on this device into ${ui.family.name}? Your old records will remain untouched. Download a backup first.`))return;
    const targetGifts=new Map(appState.gifts.map(g=>[g.id,g]));
    for(const g of old.gifts)if(g?.id&&g.name&&!targetGifts.has(g.id)){targetGifts.set(g.id,g);await putGift(g)}
    for(const m of old.messages)if(m?.id&&!appState.messages.some(x=>x.id===m.id))await putMail(m);
    const oldSettings=JSON.parse(localStorage.getItem('santa_hq_settings')||'{}');
    for(const k of profileFields)if(oldSettings[k]!==undefined)settings[k]=oldSettings[k];
    saveSettingsLocal();await flush();await refresh();render();
    showToast(countQueue()?'Copied locally; sync when connected.':'Original Santa HQ records copied into your family.');
  }catch(err){console.error(err);showToast('Could not import original records. You can still use a downloaded backup.')}
}
async function signout(){
  await flush();
  if(countQueue()){showToast('Some changes have not synced. Please reconnect and retry before signing out.');return}
  if(!confirm('Sign out of Santa HQ on this device? Your synced plans and lists will stay in your account.'))return;
  try{await api('/api/auth/logout',{});}catch(err){showToast('Unable to sign out: '+err.message);return}
  ui.connected=false;appState.online=false;appState.cloud=null;ui.started=false;
  const oldId=ui.family?.id;
  window.SantaScan?.clearDrafts(window.SANTA_SCAN_ACCOUNT);
  if(db)db.close();db=null;window.SANTA_FAMILY_ID='';window.SANTA_SCAN_ACCOUNT=null;
  document.body.classList.remove('family-authenticated','kid-open');
  document.getElementById('kidPortal').hidden=true;
  appState.claimedGiftIds=new Set();appState.thankYouClaims=[];installGiftRecords([]);appState.messages=[];ui.user=null;ui.family=null;
  ui.queue={};window.dispatchEvent(new CustomEvent('santa-family-changed',{detail:{familyId:null}}));
  // Clear local cached family records on sign-out; private server records remain intact.
  if(oldId){localStorage.removeItem(LOCAL_PREFIX+oldId);localStorage.removeItem('santa_hq_settings_'+oldId);indexedDB.deleteDatabase('santa_hq_family_'+oldId)}
  access=null;revision=null;profileOnServer=null;lockPending=false;document.getElementById('swLockSurprises')?.remove();
  G.dataset.mode='signin';gate();
}
G.addEventListener('submit',async e=>{
  const form=e.target,id=form.id;
  if(!['familyAuthForm','familyForgotForm','familyResetForm','familyRecoveryForm','familyResendForm'].includes(id))return;
  e.preventDefault();feedback('');const values=Object.fromEntries(new FormData(form));
  const button=form.querySelector('button[type=submit]');if(button)button.disabled=true;
  try{
    if(id==='familyAuthForm'){
      const signing=G.dataset.mode==='signin';ui.pendingEmail=String(values.email||'');
      const {adultNames,childNames,...credentials}=values;
      const isNewHousehold=!signing&&!ui.invite;
      const names=value=>String(value||'').split(/\r?\n/).map(name=>name.trim()).filter(Boolean);
      const adults=names(adultNames),children=names(childNames).map((name,i)=>({id:String(i+1),name,icon:i%2?'heart':'star',budget:0}));
      if(adults.length>12||children.length>6||[...adults,...children.map(child=>child.name)].some(name=>name.length>50)){
        feedback('Use up to 12 adults and 6 children, with names of 50 characters or fewer.');return;
      }
      const payload={...credentials,...(ui.invite?{invite:ui.invite}:{}),...(isNewHousehold?{adults:adults.map(name=>({id:makeAdultId(),name})),children}:{}),...(!signing?{deferSurprisesSetup:true}:{})};
      const result=await api(signing?'/api/auth/login':'/api/auth/register',payload);
      if(result.verificationPending){ui.invite='';ui.pendingEmail=result.email;G.dataset.mode='pending';gate();return;}
      if(!signing&&ui.invite)ui.invite='';
      await activate(result,{firstUse:!signing});return;
    }
    if(id==='familyForgotForm'){ui.pendingEmail=values.email;await api('/api/auth/forgot',{email:values.email});G.dataset.mode='sent';gate();return;}
    if(id==='familyResendForm'){ui.pendingEmail=values.email;await api('/api/auth/verify-request',{email:values.email});showToast('If the account exists, a verification link will be sent.');return;}
    if(id==='familyResetForm'||id==='familyRecoveryForm'){
      if(values.password!==values.confirmPassword){feedback('The passwords do not match.');return;}
      const route=id==='familyResetForm'?'/api/auth/reset':'/api/auth/recovery/reset';
      await api(route,id==='familyResetForm'?{token:ui.reset,password:values.password}:{email:values.email,code:values.code,password:values.password});
      ui.reset='';history.replaceState({},'',location.pathname);G.dataset.mode='signin';gate();showToast('Password changed. Sign in with the new password.');return;
    }
  }catch(err){
    if(/Verify your email/i.test(err.message)){G.dataset.mode='pending';gate();return;}
    feedback(err.message);
  }finally{if(button?.isConnected)button.disabled=false;}
});
document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-fa]');if(!b)return;
  const act=b.dataset.fa;
  if(act==='toggle'){G.dataset.mode=G.dataset.mode==='signin'?'register':'signin';gate();return;}
  if(['signin','forgot','recover'].includes(act)){G.dataset.mode=act==='recover'?'recover':act;gate();return;}
  if(act==='legacy'){document.getElementById('importFile')?.click();return;}
  if(act==='signout'){await signout();return;}
  if(act==='send-verification'){
    try{await api('/api/auth/verify-request',{email:ui.user.email});showToast('Check your email for a verification link.')}catch(err){showToast(err.message)}
    return;
  }
  if(act==='new-recovery'){
    const password=prompt('Enter your current password to create a one-time account recovery code:');if(!password)return;
    try{
      const result=await api('/api/auth/recovery/new',{password});
      modalOpen('Save your recovery code',`<p class="helper">Copy this code to a private, safe place. It is shown only now, works once, and replaces your previous recovery code.</p><div class="field"><label>Recovery code</label><input id="familyRecoveryCode" aria-label="Recovery code" readonly value="${E(result.code)}" style="font-family:monospace;font-size:14px" onclick="this.select()"></div>`,`<button class="secondary" type="button" data-fa="copy-recovery">Copy code</button><button class="primary" type="button" data-action="close">I've saved it</button>`);
    }catch(err){showToast(err.message)}return;
  }
  if(act==='copy-recovery'){
    const value=document.getElementById('familyRecoveryCode')?.value;
    if(!value)return;
    try{await navigator.clipboard.writeText(value);showToast('Recovery code copied. Save it somewhere private.')}catch{prompt('Copy your recovery code:',value)}
    return;
  }
  if(act==='invite'&&access&&!access.adult){showWorkshop('admin');return;}
 if(act==='invite'){
    try{const r=await api('/api/auth/invite',{});if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(r.inviteUrl);showToast('Private planning invitation copied. Expires in seven days.')}else prompt('Copy this private family invitation:',r.inviteUrl)}
    catch(err){showToast(err.message)}
  }
});
window.addEventListener('online',()=>{if(ui.connected)refresh()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&ui.connected)refresh()});
setInterval(()=>{if(ui.connected)refresh()},15000);
let enteringKids=false;
function lockParentDisplay(){
 document.body.classList.remove('family-authenticated');
 document.querySelectorAll('.app,#mobileNav,#mobileAdd,#overlay,#kidPortal').forEach(el=>{el.hidden=true});
}
window.addEventListener('pagehide',event=>{if(access){if(access.unlocked)dropProtected();lockParentDisplay()}else if(event.persisted)lockParentDisplay()});
window.addEventListener('pageshow',event=>{if(event.persisted)location.reload()});
window.addEventListener('storage',event=>{
 if(event.key==='santa-access-revoked'&&event.newValue&&access){dropProtected();lockPending=true;void syncFamilyAccess(true);return}
 if(event.key==='santa-hq-kid-lock'&&event.newValue&&ui.connected){
  lockParentDisplay();if(db)db.close();location.replace('./kids.html');
 }
});
async function switchToKids(options={}){
 if(enteringKids)return;
 if(!ui.connected){showToast('A grown-up must sign in first.');return}
 if(!childIds().length){
  modalOpen('Who’s visiting the North Pole?','<p>Add a child profile so Santa HQ can keep their letters and creations together.</p>','<button type="button" class="secondary" data-action="close">Later</button><button type="button" class="primary" data-action="village-settings">Set up a child profile</button>');
  return;
 }
 enteringKids=true;
 try{
  await flush();
  if(countQueue())throw Error('Please reconnect and sync your changes before opening Kids View.');
  if(access){dropProtected();lockPending=true;sessionStorage.setItem('santa-lock-pending','1');notifyOtherTabs();}
  await api('/api/kids/enter',{});
  if(access){lockPending=false;sessionStorage.removeItem('santa-lock-pending');}
  if(options.kindness)sessionStorage.setItem('santa-kindness-post',JSON.stringify(options.kindness));
  if(access){notifyOtherTabs();location.replace('./kids.html');return}
  const oldId=ui.family.id;
  ui.connected=false;ui.started=false;window.SANTA_FAMILY_ID='';window.SANTA_SCAN_ACCOUNT=null;appState.online=false;appState.cloud=null;
  lockParentDisplay();
  if(db)db.close();db=null;appState.claimedGiftIds=new Set();appState.thankYouClaims=[];installGiftRecords([]);appState.messages=[];settings={...DEFAULT};
  try{
   localStorage.removeItem(LOCAL_PREFIX+oldId);localStorage.removeItem('santa_hq_settings_'+oldId);
   localStorage.setItem('santa-hq-kid-lock',crypto.randomUUID());
   indexedDB.deleteDatabase('santa_hq_family_'+oldId);
  }catch{}
  location.replace('./kids.html');
 }catch(error){enteringKids=false;if(access)void syncFamilyAccess(true);showToast(error.message)}
}
let kindnessReports=new Set();
function kindnessReported(seriesKey,entryId){
 const key=seriesKey+'|'+entryId;
 return kindnessReports.has(key)||appState.messages.some(m=>m.kindnessReport===key)||sessionStorage.getItem('santa-kindness-sent:'+key)==='1';
}
async function confirmImportedGifts(ids){
 const scope=ui.family?.id;
 if(!ui.connected||!scope)return new Set();
 try{
  await flush();
  if(scope!==ui.family?.id)return new Set();
  const state=await api('/api/private/state');
  if(scope!==ui.family?.id||access&&!state.access?.unlocked)return new Set();
  return new Set(state.records.filter(row=>row.kind==='gift'&&!row.deleted&&ids.includes(row.id)).map(row=>row.id));
 }catch{
  return new Set();
 }
}
window.SantaFamilies={api,confirmImportedGifts,switchToKids,kindnessReported,isConnected:()=>ui.connected,family:()=>ui.family,refresh,queueCount:countQueue};
window.Surprises={enabled:()=>!!access,unlocked:()=>!!access?.unlocked,adult:()=>!!access?.adult,request:showWorkshop};
window.SantaCloudSync={isConnected:()=>ui.connected,refresh};
(async()=>{for(let i=0;i<80;i++){if(db&&document.querySelector('#desktopNav .nav-btn'))break;await new Promise(r=>setTimeout(r,80))}await check()})();
})();
