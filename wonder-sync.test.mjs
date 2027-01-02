import test from 'node:test';
import assert from 'node:assert/strict';
import {WonderStore,pendingKey} from './wonder-sync-client.js';
import {applyWonderPatches,parseWonderPatches,flattenWonderGroup} from './wonder-sync-core.js';
import {homePlanKey} from './wonder-planner.js';
import {passportKey} from './winter-passport.js';
import {springKey} from './spring-data.js';
const scope='a'.repeat(64);
class Memory {
 constructor(){this.data=new Map()}
 get length(){return this.data.size}
 key(i){return [...this.data.keys()][i]??null}
 getItem(k){return this.data.get(k)??null}
 setItem(k,v){this.data.set(k,String(v))}
 removeItem(k){this.data.delete(k)}
}
const plan=(id,title)=>({id,title,date:'2027-01-03',time:'',type:'Other',note:'',repeat:'none',done:[]});
const settle=async(s)=>{for(let i=0;i<100&&(s.busy||Object.keys(s.pending).length&&!s.issue);i++)await new Promise(r=>setTimeout(r,1));assert(!s.busy)};
const plans=s=>JSON.parse(s.storage.getItem(homePlanKey));
const setPlans=(s,v)=>s.storage.setItem(homePlanKey,JSON.stringify(v));
test('Two device clients share family records; guest plans stay separate, conflicts and offline pending edits recover',async()=>{
 let server={},offline=false,changed=0;
 const request=async(path,data)=>{
  await new Promise(r=>setTimeout(r,2));
  if(offline)throw Error('offline');
  if(!data)return {scope,records:server,christmas:[]};
  assert.equal(data.scope,scope);
  const p=parseWonderPatches(data.patches);assert(p);
  const x=applyWonderPatches(server,p);
  if(x.conflicts.length)throw Object.assign(Error('conflict'),{status:409,data:{scope,records:server,conflicts:x.conflicts}});
  server=x.records;return {scope,records:server};
 };
 const deviceA=new Memory(),deviceB=new Memory();
 const a=new WonderStore({deviceStorage:deviceA,request,sessionChanged:()=>changed++}),b=new WonderStore({deviceStorage:deviceB,request});
 a.mode='guest';setPlans(a,[plan('guest','Guest draft')]);a.connect(await request(''));b.connect(await request(''));
 assert.deepEqual(plans(a),[]);assert.equal(a.importable().length,1);a.importGuest();await settle(a);await b.refresh();assert.equal(plans(b)[0].title,'Guest draft');
 const pa=plan('a','A'),pb=plan('b','B');
 setPlans(a,[...plans(a),pa]);setPlans(b,[...plans(b),pb]);await Promise.all([settle(a),settle(b)]);await a.refresh();await b.refresh();
 assert.equal(plans(a).length,3);assert.equal(plans(b).length,3);
 setPlans(b,plans(b).map(p=>p.id==='a'?{...p,title:'Newer'}:p));await settle(b);
 setPlans(a,plans(a).map(p=>p.id==='a'?{...p,title:'Offline edit'}:p));await settle(a);
 assert.deepEqual(a.conflicts,['plan:a']);a.resolve(false);await settle(a);assert.equal(plans(a).find(p=>p.id==='a').title,'Newer');
 offline=true;setPlans(a,[...plans(a),plan('retry','Queued offline')]);await settle(a);assert(Object.keys(a.pending).length);
 assert(deviceA.key(1).startsWith(pendingKey(scope)+':'));assert(deviceA.getItem(homePlanKey).includes('Guest draft'));
 offline=false;const reopen=new WonderStore({deviceStorage:deviceA,request});reopen.connect(await request(''));assert(plans(reopen).some(p=>p.id==='retry'));await reopen.flush();await b.refresh();assert(plans(b).some(p=>p.id==='retry'));
 reopen.storage.setItem(passportKey(2027),JSON.stringify({'cocoa-cafe':{collectedOn:'2027-01-03',planDate:'2027-01-04'}}));await settle(reopen);await b.refresh();assert.equal(JSON.parse(b.get(passportKey(2027)))['cocoa-cafe'].collectedOn,'2027-01-03');
 a.mode='guest';assert.deepEqual(plans(a),[plan('guest','Guest draft')]);assert.equal(changed,0);
});
test('Private Easter content is never in the shared payload; family lock and scope isolate local drafts',async()=>{
 const local=new Memory(),initial={scope,records:{},access:{pinSet:true,unlocked:true}};
 const s=new WonderStore({deviceStorage:local,request:async(path,data)=>({scope,records:applyWonderPatches({},data.patches).records})});
 s.connect(initial);const key=springKey(2027),draft={eggs:2,baskets:[{id:'one',name:'Hidden present'}],trail:{clues:['Hidden clue']}};
 const flattened=flattenWonderGroup(key,draft);assert.deepEqual(flattened,{'spring:2027:eggs':2});
 s.set(key,JSON.stringify(draft));await settle(s);assert(!JSON.stringify(s.records).includes('Hidden'));
 s.parentUnlocked=false;assert(!JSON.stringify(s.get(key)).includes('Hidden'));
 const other=new WonderStore({deviceStorage:local,request:async()=>{}});other.connect({...initial,scope:'b'.repeat(64)});assert(!other.get(key).includes('Hidden'));assert.deepEqual(other.records,{});
});
