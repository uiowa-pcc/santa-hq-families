import test from 'node:test';
import assert from 'node:assert/strict';
import {homeDate,homeValidDate,homeValidTime,homeShift,homeYearOccurrence,homeMonthGrid,homeMoveMonth,homeOccurrences,normalizeHomePlans,readHomePlans,writeHomePlans,changeHomePlan,seasonalOccurrences,changeSeasonalPlan,homeCalendarEntries,homeObservances} from './wonder-planner.js';
import {readPassport,writePassport,updatePassport,progress} from './winter-passport.js';
import {readLove,saveLove,updateLove,loveProgress} from './love-club.js';
const memory=()=>{const m=new Map();return {getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)}};
test('dates, month grid, and annual recurrence including leap years',()=>{
 assert.equal(homeValidDate('2027-02-29'),false);assert.equal(homeValidDate('2028-02-29'),true);
 assert.equal(homeShift('2027-02-28',1),'2027-03-01');assert.equal(homeMoveMonth('2027-01-31',1),'2027-02-28');
 assert.equal(homeYearOccurrence('2028-02-29',2027),null);assert.equal(homeYearOccurrence('2028-02-29',2029),'2029-02-28');
 const grid=homeMonthGrid('2027-01-25');assert.equal(grid.length,42);assert.equal(grid[0].date,'2026-12-27');assert.equal(grid.filter(d=>d.inMonth).length,31);
});
test('custom plans, recurrence, occurrence-specific completion, edit and delete',()=>{
 let p=changeHomePlan([],'add','a',{title:'Family tradition',date:'2027-02-28',type:'Tradition',repeat:'yearly',note:'Bring cocoa'});
 p=changeHomePlan(p,'add','b',{title:'Library',date:'2027-02-10',type:'Family activity',repeat:'none'});
 assert.equal(homeOccurrences(p,'2027-01-01','2028-03-01').length,3);
 p=changeHomePlan(p,'toggle','a','2028-02-28');
 assert.equal(homeOccurrences(p,'2027-02-28','2027-02-28')[0].done,false);
 assert.equal(homeOccurrences(p,'2028-02-28','2028-02-28')[0].done,true);
 p=changeHomePlan(p,'edit','a',{date:'2027-02-27'});assert.deepEqual(p[0].done,[]);
 p=changeHomePlan(p,'delete','b');assert.equal(p.length,1);
 const s=memory();assert.equal(writeHomePlans(s,p),true);assert.deepEqual(readHomePlans(s),p);assert.deepEqual(normalizeHomePlans([{id:'x',title:'bad',date:'2027-99-30'}]),[]);
 assert.equal(writeHomePlans({setItem(){throw Error()}},p),false)
});
test('calendar joins winter and love source plans without copying; move, complete, undo, unplan',()=>{
 const s=memory();let w=updatePassport({},2027,'cocoa-cafe','plan','2026-12-29');writePassport(s,2027,w);
 let l=updateLove({},2027,'secret-note','plan','2027-02-05');saveLove(s,2027,l);
 let entries=seasonalOccurrences(s,'2026-12-01','2027-02-28');assert.equal(entries.length,2);
 const winter=entries.find(e=>e.source==='winter'),love=entries.find(e=>e.source==='love');
 assert.equal(changeSeasonalPlan(s,winter,'move','2027-04-03').ok,false);
 assert.equal(changeSeasonalPlan(s,winter,'move','2027-01-01').ok,true);
 assert.equal(readPassport(s,2027)['cocoa-cafe'].planDate,'2027-01-01');
 assert.equal(changeSeasonalPlan(s,winter,'toggle').ok,false,'stale calendar record rejected');
 entries=seasonalOccurrences(s,'2026-12-01','2027-02-28');const moved=entries.find(e=>e.source==='winter');
 assert.equal(changeSeasonalPlan(s,moved,'toggle').ok,true);assert.equal(progress(readPassport(s,2027)),1);
 assert.equal(changeSeasonalPlan(s,moved,'toggle').ok,true);assert.equal(progress(readPassport(s,2027)),0);
 assert.equal(changeSeasonalPlan(s,love,'toggle').ok,true);assert.equal(loveProgress(readLove(s,2027)),1);
 assert.equal(changeSeasonalPlan(s,love,'remove').ok,true);assert.equal(loveProgress(readLove(s,2027)),1);assert.equal(readLove(s,2027)['secret-note'].planDate,undefined);
 assert.equal(seasonalOccurrences(s,'2026-12-01','2027-02-28').length,1);
});
test('holiday references and sorted combined agenda',()=>{
 const s=memory(),p=changeHomePlan([],'add','x',{title:'Family dinner',type:'Celebration',date:'2027-03-28'});
 const a=homeCalendarEntries(p,s,'2027-03-28','2027-03-28');assert.equal(a.length,2);assert.equal(a[0].title,'Family dinner');assert.equal(a[1].title,'Easter');assert.equal(a[1].source,'holiday');
 assert.equal(homeObservances('2027-11-01','2027-11-30')[0].date,'2027-11-25');
});

test('optional event times normalize old records, persist, sort and clear safely',()=>{
 const storage=memory();
 const plans=normalizeHomePlans([
  {id:'old',title:'Untimed family event',date:'2027-01-09',type:'Family activity'},
  {id:'evening',title:'Cocoa',date:'2027-01-09',time:'16:30',type:'Family activity',repeat:'yearly'},
  {id:'morning',title:'Library',date:'2027-01-09',time:'10:00',type:'Family activity'},
  {id:'invalid',title:'Invalid clock',date:'2027-01-10',time:'24:00',type:'Other'}
 ]);
 assert.equal(plans[0].time,'');assert.equal(plans[3].time,'');
 assert.equal(homeValidTime('00:00'),true);assert.equal(homeValidTime('23:59'),true);assert.equal(homeValidTime('7:00'),false);
 writeHomePlans(storage,plans);
 const events=homeCalendarEntries(readHomePlans(storage),storage,'2027-01-09','2027-01-09',false);
 assert.deepEqual(events.map(p=>p.id),['morning','evening','old']);
 assert.equal(homeOccurrences(plans,'2028-01-09','2028-01-09')[0].time,'16:30');
 const changed=changeHomePlan(plans,'edit','morning',{time:''});
 assert.equal(changed.find(p=>p.id==='morning').time,'');
});

test('New Year’s Eve and New Year’s Day plus passport plans cross the calendar year',()=>{
 const s=memory();writePassport(s,2027,updatePassport({},2027,'new-year-countdown','plan','2026-12-31'));
 const entries=homeCalendarEntries([],s,'2026-12-31','2027-01-01');
 assert.deepEqual(entries.map(e=>e.title),['Noon Year’s Eve','New Year’s Eve','New Year’s Day']);
 assert.equal(changeSeasonalPlan(s,entries[0],'toggle').ok,true);
 assert.equal(readPassport(s,2027)['new-year-countdown'].collectedOn.length,10);
});
