import test from 'node:test';
import assert from 'node:assert/strict';
import {adventures,defaultWinterYear,winterBounds,validPlanDate,readPassport,writePassport,updatePassport,normalizePassport,plannedAdventures,filteredAdventures,progress} from './winter-passport.js';
test('winter issue dates, boundaries and calendar validity',()=>{
 assert.equal(defaultWinterYear(new Date(2026,11,25)),2027);
 assert.equal(defaultWinterYear(new Date(2027,0,1)),2027);
 assert.equal(defaultWinterYear(new Date(2027,3,1)),2028);
 assert.deepEqual(winterBounds(2027),{min:'2026-12-01',max:'2027-03-31'});
 assert.equal(validPlanDate(2028,'2028-02-29'),true);
 for(const d of ['2027-02-29','2026-11-30','2027-04-01','2027-02-31','2027-2-01'])assert.equal(validPlanDate(2027,d),false);
});
test('year-specific persistence, planning, collection and undo',()=>{
 const map=new Map(), storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};
 let p=updatePassport({},2027,'cocoa-cafe','plan','2027-01-10');
 p=updatePassport(p,2027,'color-hunt','plan','2027-01-03');
 assert.deepEqual(plannedAdventures(p).map(a=>a.id),['color-hunt','cocoa-cafe']);
 p=updatePassport(p,2027,'color-hunt','collect','2027-01-03');
 assert.equal(progress(p),1);
 assert.equal(plannedAdventures(p).length,1);
 assert.equal(filteredAdventures(p,'collected','Outdoors').length,1);
 assert.equal(filteredAdventures(p,'needed','all').length,adventures.length-1);
 assert.equal(writePassport(storage,2027,p),true);
 assert.deepEqual(readPassport(storage,2027),p);
 assert.deepEqual(readPassport(storage,2028),{});
 p=updatePassport(p,2027,'color-hunt','undo');
 assert.equal(progress(p),0);
 assert.equal(p['color-hunt'].planDate,'2027-01-03');
 p=updatePassport(p,2027,'color-hunt','unplan');
 assert.equal(p['color-hunt'],undefined);
});
test('invalid and blocked storage recover safely',()=>{
 assert.deepEqual(normalizePassport({'cocoa-cafe':{planDate:'2028-01-01',collectedOn:'bad'},unknown:{collectedOn:'2027-01-02'}},2027),{});
 assert.deepEqual(readPassport({getItem:()=>'{broken'},2027),{});
 const blocked={getItem(){throw Error()},setItem(){throw Error()}};
 assert.deepEqual(readPassport(blocked,2027),{});
 assert.equal(writePassport(blocked,2027,{}),false);
});

test('New Year is a complete passport theme with separate progress and cross-year plans',()=>{
 const season=2027;
 assert.equal(filteredAdventures({},'all','all','winter').length,8);
 assert.equal(filteredAdventures({},'all','all','new-year').length,5);
 let p=updatePassport({},season,'new-year-countdown','plan','2026-12-31');
 assert.equal(plannedAdventures(p)[0].id,'new-year-countdown');
 p=updatePassport(p,season,'new-year-countdown','collect','2026-12-31');
 assert.equal(progress(p),1);
 assert.equal(filteredAdventures(p,'collected','all','new-year').length,1);
 assert.equal(filteredAdventures(p,'collected','all','winter').length,0);
});
