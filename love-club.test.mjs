import test from 'node:test';
import assert from 'node:assert/strict';
import {loveMissions,loveTemplates,loveYear,loveBounds,validLovePlan,normalizeLove,readLove,saveLove,updateLove,loveFiltered,loveProgress,lovePlans} from './love-club.js';
test('February issue, leap day and independent yearly progress',()=>{
 assert.equal(loveYear(new Date(2026,11,25)),2027);
 assert.equal(loveYear(new Date(2027,1,28)),2027);
 assert.equal(loveYear(new Date(2027,2,1)),2028);
 assert.deepEqual(loveBounds(2028),{min:'2028-02-01',max:'2028-02-29'});
 assert.equal(validLovePlan(2028,'2028-02-29'),true);
 for(const d of ['2027-02-29','2027-01-31','2027-03-01','2027-2-03'])assert.equal(validLovePlan(2027,d),false);
 const map=new Map(),s={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};
 let p=updateLove({},2027,'secret-note','plan','2027-02-13');
 p=updateLove(p,2027,'heart-cookies','plan','2027-02-10');
 assert.deepEqual(lovePlans(p).map(a=>a.id),['heart-cookies','secret-note']);
 p=updateLove(p,2027,'secret-note','complete','2027-02-13');
 assert.equal(loveProgress(p),1);assert.equal(lovePlans(p).length,1);
 assert.equal(loveFiltered(p,'Kindness','done').length,1);
 assert.equal(loveFiltered(p,'Family fun','todo').length,2);
 assert.equal(saveLove(s,2027,p),true);assert.deepEqual(readLove(s,2027),p);assert.deepEqual(readLove(s,2028),{});
 p=updateLove(p,2027,'secret-note','undo');assert.equal(p['secret-note'].planDate,'2027-02-13');assert.equal(loveProgress(p),0);
 p=updateLove(p,2027,'secret-note','unplan');assert.equal(p['secret-note'],undefined);
});
test('invalid data and unavailable storage remain harmless',()=>{
 assert.deepEqual(normalizeLove({'secret-note':{planDate:'2026-02-01',completedOn:'bad'},junk:{completedOn:'2027-02-02'}},2027),{});
 assert.deepEqual(readLove({getItem:()=>'{broken'},2027),{});
 const blocked={getItem(){throw Error()},setItem(){throw Error()}};
 assert.deepEqual(readLove(blocked,2027),{});assert.equal(saveLove(blocked,2027,{}),false);
 assert.equal(loveMissions.length,6);assert.equal(loveTemplates.length,4);
});
