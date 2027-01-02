import test from 'node:test';
import assert from 'node:assert/strict';
import {newHomeDay,copyHomeDay,normalizeHomeDay,homeDayKey,readHomeDay,saveHomeDay,homeDayProgress,dayParts,dayIdeasForPart,blockFromIdea,dayKinds,dayWho} from './home-day-core.js';
import {cleanWonderRecord,flattenWonderGroup,inflateWonderGroup,parseWonderPatches,applyWonderPatches,diffWonderGroup} from './wonder-sync-core.js';
import {WonderStore} from './wonder-sync-client.js';
const date='2027-01-03',key=homeDayKey(date),scope='b'.repeat(64);
let id=0;const getId=()=>String(++id);
const memory=()=>{const m=new Map();return {get length(){return m.size},key:i=>[...m.keys()][i],getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}};
test('Day rhythms are flexible, editable, date-specific, and reusable without completion carryover',()=>{
 const day=newHomeDay('balanced',getId);
 assert(day.blocks.some(x=>!x.time));assert(day.blocks.some(x=>x.who==='Grown-ups'));assert(day.blocks.some(x=>x.who==='Kids'));
 assert.deepEqual([...new Set(day.blocks.map(b=>b.part))],dayParts);
 day.blocks[0].done=true;assert.deepEqual(homeDayProgress(day),{done:1,total:day.blocks.length});
 const storage=memory();assert(saveHomeDay(storage,date,day));assert.equal(readHomeDay(storage,date).blocks[0].done,true);
 assert.equal(readHomeDay(storage,'2027-01-04'),null);
 assert(saveHomeDay(storage,'usual',day));assert.equal(readHomeDay(storage,'usual').blocks[0].done,false);
 const tomorrow=copyHomeDay(readHomeDay(storage,'usual'),getId);assert.notEqual(tomorrow.blocks[0].id,day.blocks[0].id);
 assert(saveHomeDay(storage,'2027-01-04',tomorrow));assert.equal(readHomeDay(storage,'2027-01-04').blocks[0].done,false);
 assert(saveHomeDay(storage,date,null));assert.equal(readHomeDay(storage,date),null);assert(readHomeDay(storage,'usual'));
 assert.equal(normalizeHomeDay(day,'2027-02-31'),null);
});
test('Shared protocol validates routine records, scopes by date, rejects malformed data and preserves independent records',()=>{
 const day=newHomeDay('slow',getId),later=newHomeDay('productive',getId);
 assert.equal(cleanWonderRecord('routine:2027-02-31',day),undefined);
 assert.equal(cleanWonderRecord('routine:private',day),undefined);
 assert.equal(cleanWonderRecord('routine:'+date,{}),undefined);
 const clean=cleanWonderRecord('routine:'+date,{...day,private:'never transmitted',blocks:day.blocks.map(b=>({...b,secret:'discard'}))});
 assert(!JSON.stringify(clean).includes('secret'));
 const initial=flattenWonderGroup(key,day);assert.deepEqual(inflateWonderGroup(key,initial),clean);
 const patches=diffWonderGroup(key,null,day);assert.deepEqual(parseWonderPatches(patches),patches);
 const two=applyWonderPatches(initial,[{key:'routine:2027-01-04',base:null,value:later}]);assert(!two.conflicts.length);assert.equal(Object.keys(two.records).length,2);
 const changed={...day,title:'Changed'};
 const one=applyWonderPatches(two.records,[{key:'routine:'+date,base:clean,value:normalizeHomeDay(changed,date)}]);assert(!one.conflicts.length);
 const stale=applyWonderPatches(one.records,[{key:'routine:'+date,base:clean,value:normalizeHomeDay({...day,title:'Old edit'},date)}]);assert.deepEqual(stale.conflicts,['routine:'+date]);
});
test('Family storage syncs routine and fresh usual copies, separates signed-out drafts',async()=>{
 let server={};const request=async(path,data)=>{if(!data)return {scope,records:server};const result=applyWonderPatches(server,parseWonderPatches(data.patches));if(result.conflicts.length)throw Object.assign(Error('conflict'),{status:409,data:{scope,records:server,conflicts:result.conflicts}});server=result.records;return {scope,records:server}};
 const a=new WonderStore({deviceStorage:memory(),request}),b=new WonderStore({deviceStorage:memory(),request});
 a.mode='guest';saveHomeDay(a.storage,date,newHomeDay('slow',getId));a.connect(await request());b.connect(await request());
 assert.equal(readHomeDay(a.storage,date),null);assert.equal(a.importable().length,1);
 const day=newHomeDay('balanced',getId);saveHomeDay(a.storage,date,day);while(a.busy)await new Promise(r=>setTimeout(r,1));await b.refresh();assert.deepEqual(readHomeDay(b.storage,date),day);
 const altered=readHomeDay(b.storage,date);altered.blocks[0].done=true;saveHomeDay(b.storage,date,altered);while(b.busy)await new Promise(r=>setTimeout(r,1));await a.refresh();assert(readHomeDay(a.storage,date).blocks[0].done);
 saveHomeDay(a.storage,'usual',altered);while(a.busy)await new Promise(r=>setTimeout(r,1));await b.refresh();assert.equal(readHomeDay(b.storage,'usual').blocks[0].done,false);
 a.mode='guest';assert.equal(readHomeDay(a.storage,date).title,'A slow home day');
});

test('Activity recommendations are time-specific, editable and avoid exact duplicate times',()=>{
 const windows={Morning:[7*60,11*60+30],Midday:[11*60+30,14*60],Afternoon:[14*60,17*60],Evening:[17*60,21*60]};
 const names=new Set();
 for(const part of dayParts){
  const ideas=dayIdeasForPart(part);assert(ideas.length>=9);
  for(const [kind,title,who,time,duration] of ideas){
   assert(dayKinds.includes(kind)&&dayWho.includes(who)&&duration);
   const [h,m]=time.split(':').map(Number),minutes=h*60+m;assert(minutes>=windows[part][0]&&minutes<=windows[part][1]);
   names.add(title);
  }
  const idea=ideas[0],block=blockFromIdea(part,idea,[],getId);assert.equal(block.time,idea[3]);assert.equal(block.title,idea[1]);assert.equal(block.done,false);
  assert.equal(blockFromIdea(part,idea,[block],getId).time,'');
 }
 assert(names.size>=35);assert.equal(blockFromIdea('Morning',null,[],getId).time,'');
});
