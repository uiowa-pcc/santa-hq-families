import {cleanWonderState,wonderGroup,flattenWonderGroup,inflateWonderGroup,diffWonderGroup,parseWonderPatches,sameWonder} from './wonder-sync-core.js';
import {normalizeSpring} from './spring-data.js';
export const pendingKey=scope=>'wonder-hq-pending-v1:'+scope;
const scopeOK=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s);
const scopePrefix='wonder-hq-parent-local-v1:';
const safeJSON=(value,fallback)=>{try{return JSON.parse(value)}catch{return fallback}};
const known=key=>!!wonderGroup(key);
export class WonderStore {
 constructor({deviceStorage,request,notify=()=>{},sessionChanged=()=>{}}){
  this.local=deviceStorage;this.request=request;this.notify=notify;this.sessionChanged=sessionChanged;
  this.persisted=new Map();this.mode='checking';this.scope=null;this.records={};this.pending={};this.christmas=[];this.conflicts=[];this.busy=false;this.issue='';this.durable=true;this.parentUnlocked=false;this.pinSet=false;this.counter=0;
  this.storage={getItem:k=>this.get(k),setItem:(k,v)=>this.set(k,v)};
 }
 effective(){const result={...this.records};for(const [key,p] of Object.entries(this.pending)){if(p.value===null)delete result[key];else result[key]=p.value}return result}
 readLocal(k){try{return this.local?.getItem(k)??null}catch{return null}}
 writeLocal(k,v){if(!this.local)throw Error('Device storage unavailable');this.local.setItem(k,v)}
 persist(){
  if(!this.scope)return;
  const prefix=pendingKey(this.scope)+':';
  try{
   for(const [key,old] of [...this.persisted])if(!Object.hasOwn(this.pending,key)){
    const storageKey=prefix+key;if(this.readLocal(storageKey)===old)this.local.removeItem(storageKey);this.persisted.delete(key);
   }
   for(const [key,p] of Object.entries(this.pending)){
    const value=JSON.stringify({key:p.key,base:p.base,value:p.value});
    if(this.persisted.get(key)!==value){this.writeLocal(prefix+key,value);this.persisted.set(key,value)}
   }
   this.durable=true
  }catch{this.durable=false}
 }
 readPending(){
  const prefix=pendingKey(this.scope)+':';
  try{for(let i=0;i<this.local.length;i++){
   const key=this.local.key(i);if(!key?.startsWith(prefix))continue;
   const raw=this.readLocal(key),item=safeJSON(raw,null),p=parseWonderPatches([item])?.[0];
   if(p&&key===prefix+p.key){this.pending[p.key]={...p,nonce:++this.counter};this.persisted.set(p.key,raw)}
  }}catch{}
 }
 connect(data){
  if(!scopeOK(data?.scope)||!data.records||typeof data.records!=='object')throw Error('Family sync is unavailable.');
  this.scope=data.scope;this.name=String(data.householdName||'Your family').slice(0,70);this.records=cleanWonderState(data.records);
  this.christmas=Array.isArray(data.christmas)?data.christmas:[];this.pinSet=!!data.access?.pinSet;this.parentUnlocked=!!data.access?.unlocked;
  this.mode='family';this.readPending();this.issue='';this.notify(true);
 }
 parentKey(key){return scopePrefix+this.scope+':'+wonderGroup(key).year}
 get(key){
  if(!known(key))return this.readLocal(key);
  if(this.mode==='guest')return this.readLocal(key);
  if(this.mode!=='family')return null;
  const group=inflateWonderGroup(key,this.effective());
  if(wonderGroup(key).kind==='spring'&&this.parentUnlocked){
   const draft=safeJSON(this.readLocal(this.parentKey(key)),null);
   if(draft){const p=normalizeSpring(draft);group.baskets=p.baskets;group.trail=p.trail}
  }
  return JSON.stringify(group);
 }
 set(key,value){
  if(!known(key)||this.mode==='guest'){this.writeLocal(key,value);return}
  if(this.mode!=='family')throw Error('Reconnect to your family account.');
  const wanted=safeJSON(value,null),before=safeJSON(this.get(key),null);
  if(wonderGroup(key).kind==='spring'&&this.parentUnlocked){
   const p=normalizeSpring(wanted);
   // Easter surprises intentionally never enter the family sync payload.
   this.writeLocal(this.parentKey(key),JSON.stringify({baskets:p.baskets,trail:p.trail}));
  }
  for(const patch of diffWonderGroup(key,before,wanted))this.queue(patch);
  this.persist();this.notify(false);this.flush();
 }
 queue(p){
  const base=this.pending[p.key]?.base??this.records[p.key]??null;
  // Keep an outstanding base even when it is null (an unsynced new record).
  const original=Object.hasOwn(this.pending,p.key)?this.pending[p.key].base:base;
  if(sameWonder(original,p.value)&&!this.sending?.has(p.key)){delete this.pending[p.key];return}
  this.pending[p.key]={key:p.key,base:original,value:p.value,nonce:++this.counter};
 }
 guestRecords(){
  const data={};
  try{for(let i=0;i<this.local.length;i++){
   const key=this.local.key(i);if(known(key))Object.assign(data,flattenWonderGroup(key,safeJSON(this.readLocal(key),null)));
  }}catch{}
  return cleanWonderState(data);
 }
 importable(){const current=this.effective();return Object.entries(this.guestRecords()).filter(([k])=>!Object.hasOwn(current,k)&&!Object.hasOwn(this.pending,k))}
 importGuest(){for(const [key,value] of this.importable())this.queue({key,base:null,value});this.persist();this.notify(true);this.flush()}
 async refresh(){
  if(this.busy||this.mode!=='family')return;
  this.busy=true;
  try{
   const data=await this.request('/api/wonder/state');
   if(data.scope!==this.scope){this.sessionChanged();return}
   this.records=cleanWonderState(data.records);this.christmas=Array.isArray(data.christmas)?data.christmas:[];
   this.pinSet=!!data.access?.pinSet;this.parentUnlocked=!!data.access?.unlocked;
   if(!this.conflicts.length)this.issue='';
   this.notify(true);
  }catch(e){if(e.status===401||e.status===403){this.sessionChanged();return}this.issue='Offline — family changes will sync when you reconnect.';this.notify(false)}
  finally{this.busy=false;this.notify(false)}
  if(!this.conflicts.length)this.flush();
 }
 async flush(){
  if(this.mode!=='family'||this.busy||this.conflicts.length||!Object.keys(this.pending).length)return;
  this.busy=true;const sent=Object.values(this.pending).slice(0,100);this.sending=new Map(sent.map(p=>[p.key,p]));this.notify(false);
  let success=false;
  try{
   const data=await this.request('/api/wonder/state',{scope:this.scope,patches:sent.map(({key,base,value})=>({key,base,value}))});
   if(data.scope!==this.scope){this.sessionChanged();return}
   this.records=cleanWonderState(data.records);
   for(const p of sent){
    const next=this.pending[p.key];if(!next)continue;
    if(next.nonce===p.nonce||sameWonder(next.value,this.records[p.key]))delete this.pending[p.key];
    else this.pending[p.key]={...next,base:p.value};
   }
   this.persist();this.issue='';success=true;
  }catch(e){
   if(e.status===401||e.status===403){this.sessionChanged();return}
   if(e.status===409&&e.data?.scope===this.scope&&Array.isArray(e.data.conflicts)){
    this.records=cleanWonderState(e.data.records);
    this.conflicts=e.data.conflicts.filter(k=>this.pending[k]);
    this.issue='A plan changed on another device. Choose which version to keep.';
   }else this.issue=e.status===413?'Family storage is full. Pending edits remain on this device.':'Sync paused — your pending changes are kept on this device.';
   this.persist();
  }finally{this.busy=false;this.sending=null;this.notify(success||!!this.conflicts.length)}
  if(success&&Object.keys(this.pending).length)queueMicrotask(()=>this.flush());
 }
 resolve(useMine){
  for(const key of this.conflicts){const p=this.pending[key];if(!p)continue;
   if(useMine)this.pending[key]={...p,base:this.records[key]??null,nonce:++this.counter};else delete this.pending[key];
  }
  this.conflicts=[];this.issue='';this.persist();this.notify(true);this.flush();
 }
 status(){
  if(this.mode==='checking')return 'Checking your family account…';
  if(this.mode==='guest')return 'On this device · Sign in to sync across devices';
  if(this.mode==='kids')return 'Return to family Home to sign in. Family plans are hidden in Kids View.';
  if(this.mode!=='family')return this.issue||'Family sync unavailable. Reconnect to continue.';
  if(this.conflicts.length)return this.issue;
  if(!this.durable&&Object.keys(this.pending).length)return 'Changes not backed up yet — keep this page open.';
  if(this.issue)return this.issue;
  if(this.busy||Object.keys(this.pending).length)return 'Saving family changes…';
  return 'Synced with your family';
 }
}
