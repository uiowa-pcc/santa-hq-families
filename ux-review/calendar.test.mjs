import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {calendarApi} from '../calendar-api.js';
const store=new DatabaseSync(':memory:');
store.exec('CREATE TABLE households(id TEXT PRIMARY KEY); INSERT INTO households VALUES ("home"),("other"); CREATE TABLE records(household_id TEXT,kind TEXT,id TEXT,deleted INTEGER,data TEXT,updated_at INTEGER);'.replaceAll('"',"'"));
const p={traditions:[{id:'a',visibility:'family',name:'Santa, cocoa; 🎄'.repeat(10),notes:'Hi\nEND:VEVENT',time:'17:00',date:'2026-12-14',zone:'America/Chicago'},{id:'b',name:'secret',date:'2026-12-01',visibility:'private'}],holidayPlans:{editorial:{series:[{key:'c',kind:'kindness',visibility:'family',entries:[{id:'d',date:'2026-12-20',title:'Give'},{id:'e',date:'2026-12-21',private:true,title:'secret'}]}],items:[{key:'elf-0',visibility:'family',date:'2026-12-12'}],seriesMemories:[{note:'secret'}]}}};
store.prepare("INSERT INTO records VALUES('home','profile','main',0,?,?)").run(JSON.stringify(p),Date.now());
for(let i=0;i<2;i++)store.exec(readFileSync('0013_calendar_links.sql','utf8'));
assert.deepEqual(JSON.parse(store.prepare('SELECT data FROM records').get().data),p);
const db={prepare:sql=>({bind:(...args)=>({first:()=>store.prepare(sql).get(...args),run:()=>({meta:store.prepare(sql).run(...args)})})})};
const call=(obj,family='home',verified=true,path='/api/calendar')=>calendarApi({db,family,verified,path,request:new Request('https://local.test'+path,obj?{method:'POST',body:JSON.stringify(obj)}:{})});
assert.equal((await call({},'home',false)).status,403);
const {all}=await (await call({action:'preview'})).json();
assert.equal(all.length,2);
const req={action:'connect',selection:all,revision:0};
assert.equal((await call(req,'other')).status,409);
const a=await (await call(req)).json();
const read=link=>call(null,null,false,new URL(link.url).pathname);
const text=await (await read(a)).text();
assert.match(text,/DTSTART:20261214T230000Z/);assert.match(text,/VALUE=DATE:20261220/);
assert(!text.includes('secret'));assert.equal(text.split('\r\nEND:VEVENT').length,3);
assert(text.split('\r\n').every(l=>Buffer.byteLength(l)<=75));
p.traditions[0].date='2026-12-15';p.holidayPlans.editorial.series=[];
store.prepare("UPDATE records SET data=?,updated_at=?").run(JSON.stringify(p),Date.now()+5000);
const moved=await (await read(a)).text();
assert(!moved.includes('Give'));assert(moved.includes('20261215T230000Z'));
assert.equal(moved.match(/UID:.*/)[0],text.match(/UID:.*/)[0]);
const b=await (await call({...req,revision:a.revision,selection:(await (await call({action:'preview'})).json()).all})).json();
assert.equal((await read(a)).status,404);
await call({action:'disconnect',revision:b.revision});assert.equal((await read(b)).status,404);
const c=await (await call({action:'connect',selection:[],follow:['events'],revision:0,zone:'America/Chicago'})).json();
assert(c.url);
p.holidayPlans.editorial.items.push(
 {key:'tradition-idea-recipe-sugar-cookies',visibility:'family',date:'2026-12-20'},
 {key:'occurrence-recipe',activityKey:'tradition-idea-recipe-sugar-cookies',visibility:'family',date:'2026-12-21'},
 {key:'occurrence-recipe-private',activityKey:'tradition-idea-recipe-sugar-cookies',visibility:'private',date:'2026-12-24'},
 {key:'occurrence-prompt',activityKey:'tradition-idea-prompt-0',visibility:'family',date:'2026-12-20'},
 {key:'occurrence-private-family-activity',activityKey:'legacy-b',visibility:'family',date:'2026-12-20'},
 {key:'tradition-idea-prompt-0',visibility:'family',date:'2026-12-20'},
 {key:'tradition-idea-book-0',visibility:'private',date:'2026-12-20'}
);
p.traditions.push({id:'later',name:'New family event',date:'2026-12-22',time:'18:30',visibility:'family'});
store.prepare("UPDATE records SET data=?,updated_at=?").run(JSON.stringify(p),Date.now()+6000);
const future=await (await read(c)).text();
assert.match(future,/SUMMARY:New family event/);
const recipes=ics=>ics.split('BEGIN:VEVENT').filter(event=>event.includes('SUMMARY:Decorated sugar cookies'));
const originalRecipes=recipes(future);
assert.equal(originalRecipes.length,2);
assert.match(originalRecipes[0],/DTSTART;VALUE=DATE:20261220/);
assert.match(originalRecipes[1],/DTSTART;VALUE=DATE:20261221/);
assert.notEqual(originalRecipes[0].match(/UID:.*/)[0],originalRecipes[1].match(/UID:.*/)[0]);
p.holidayPlans.editorial.items.find(item=>item.key==='occurrence-recipe').date='2026-12-26';
store.prepare("UPDATE records SET data=?,updated_at=?").run(JSON.stringify(p),Date.now()+6250);
const afterMove=recipes(await (await read(c)).text());
assert.equal(afterMove.length,2);
assert.match(afterMove[0],/DTSTART;VALUE=DATE:20261220/);
assert.match(afterMove[1],/DTSTART;VALUE=DATE:20261226/);
assert.equal(afterMove[1].match(/UID:.*/)[0],originalRecipes[1].match(/UID:.*/)[0]);
assert(!future.includes('Our funniest Christmas moment'));
assert(!future.includes('The Snowy Day'));
assert.match(future,/DTSTART:20261223T003000Z/);
assert(!future.includes('secret'));
const preview=await (await call({action:'preview',zone:'America/Los_Angeles'})).json();
assert.deepEqual(preview.follow,['events']);
assert.equal(preview.zone,'America/Chicago');
const overlap=await (await call({action:'update',selection:preview.all,follow:['events'],revision:c.revision})).json();
assert(overlap.revision);
assert.equal((await (await read(c)).text()).split('SUMMARY:New family event').length,2);
const excluded=await (await call({action:'update',selection:[],follow:['events'],exclude:['custom:later'],revision:overlap.revision})).json();
assert(excluded.revision);
assert(!(await (await read(c)).text()).includes('New family event'));
p.traditions.find(row=>row.id==='later').name='Renamed family event';
p.traditions.find(row=>row.id==='later').date='2026-12-23';
store.prepare("UPDATE records SET data=?,updated_at=?").run(JSON.stringify(p),Date.now()+6500);
assert(!(await (await read(c)).text()).includes('Renamed family event'));
const restored=await (await call({action:'update',selection:[],follow:['events'],exclude:[],revision:excluded.revision})).json();
assert(restored.revision);
const rescheduled=await (await read(c)).text();
assert.match(rescheduled,/SUMMARY:Renamed family event/);
assert.match(rescheduled,/DTSTART:20261224T003000Z/);
p.traditions=p.traditions.filter(row=>row.id!=='later');
store.prepare("UPDATE records SET data=?,updated_at=?").run(JSON.stringify(p),Date.now()+7000);
assert(!(await (await read(c)).text()).includes('Renamed family event'));
console.log('PASS migration preservation, scope, calendar formatting, stable IDs, removal, rotation, revocation');
