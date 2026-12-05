import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {projectFamilyProfile,mergeFamilyProfile,projectKidsTraditions} from './family-access.js';
import './tradition-tools.js';
const {dateList,inYear,ingredients,displayAmount}=globalThis.SantaTraditionTools;

test('counts and explicit end dates stay distinct at month and year boundaries',()=>{
 assert.equal(dateList({start:'2026-12-01',mode:'month'}).length,31);
 assert.deepEqual(dateList({start:'2026-12-22',mode:'eve'}),['2026-12-22','2026-12-23','2026-12-24']);
 assert.deepEqual(dateList({start:'2026-12-24',mode:'christmas'}),['2026-12-24','2026-12-25']);
 assert.equal(dateList({start:'2026-12-28',mode:'eve'}).length,0);
 assert.equal(dateList({start:'2026-12-28',mode:'month'}).length,4);
 assert.deepEqual(dateList({start:'2026-12-26',count:4,frequency:'weekend'}),['2026-12-26','2026-12-27','2027-01-02','2027-01-03']);
 assert.deepEqual(dateList({start:'2026-12-22',mode:'end',end:'2027-01-05',frequency:'weekly'}),['2026-12-22','2026-12-29','2027-01-05']);
 assert.deepEqual(dateList({start:'2026-12-24',count:2,frequency:'custom',weekdays:[5]}),['2026-12-25','2027-01-01']);
 assert.equal(dateList({start:'2026-02-30',count:1}).length,0);
 assert.equal(dateList({start:'2026-12-01',frequency:'custom',weekdays:[]}).length,0);
 assert.equal(inYear('2028-02-29',2029),'2029-02-28');
});

test('ingredient aggregation keeps ingredient identity and compatible unit dimensions',()=>{
 const groups=ingredients([
  {ingredient:{name:'All-purpose flour',amount:2,unit:'cup'},multiplier:2,entryId:'cookies'},
  {ingredient:{name:'all-purpose flour',amount:16,unit:'tbsp'},entryId:'gingerbread'},
  {ingredient:{name:'All-purpose flour',amount:120,unit:'g'},entryId:'loaf'},
  {ingredient:{name:'Almond flour',amount:1,unit:'cup'},entryId:'shortbread'}
 ]);
 assert.equal(groups.length,3);
 assert.equal(displayAmount(groups[0].unit,groups[0].contributions.reduce((a,b)=>a+b.amount,0)),'5 cups');
 assert.deepEqual(groups[0].contributions.map(row=>row.entryId),['cookies','gingerbread']);
 assert.equal(displayAmount(groups[1].unit,groups[1].contributions[0].amount),'120 g');
 assert.equal(displayAmount('cup',204),'4 ¼ cups');
 assert.equal(displayAmount('tsp',0.5),'½ teaspoon');
 assert.equal(displayAmount('cup',48),'1 cup');
 assert.equal(displayAmount('cup',24),'½ cup');
 assert.equal(displayAmount('cup',72),'1 ½ cups');
 assert.equal(displayAmount('tbsp',6),'2 tablespoons');
 assert.equal(displayAmount('lb',8),'½ pound');
 assert.equal(displayAmount('tbsp',2),'⅔ tablespoon');
 assert.equal(displayAmount('ml',12.5),'12.5 mL');
 assert.equal(displayAmount('each',2),'2 each');
});

const family={familyName:'Test',children:[{id:'a',name:'Reed'}],
 traditions:[{id:'legacy',name:'Old family plan',visibility:'family'}],
 holidayPlans:{
  shoppingItems:[
   {id:'shared-paper',name:'Paper',visibility:'family',source:'tradition',taskKind:'series',taskId:'advent',seriesEntryId:'ordinary'},
   {id:'hidden-supply',name:'DO NOT EXPOSE SKATES',visibility:'family',source:'tradition',taskKind:'series',taskId:'advent',seriesEntryId:'unrevealed'},
   {id:'hidden-book',name:'DO NOT EXPOSE BOOK PURCHASE',visibility:'family',source:'storybook',taskId:'story',taskKind:'series'}
  ],
  editorial:{
   series:[
    {key:'story',kind:'storybook',name:'DO NOT EXPOSE STORY NAME',start:'2026-12-01',visibility:'private',surprise:true,shareGeneric:true,
     entries:[{id:'book-night',date:'2026-12-05',title:'DO NOT EXPOSE READING TITLE',steps:'DO NOT EXPOSE WRAPPING STEPS',wrapped:true}]},
    {key:'memory',kind:'memory',visibility:'private',entries:[]},
    {key:'advent',kind:'advent',visibility:'family',tz:'America/Chicago',entries:[
     {id:'ordinary',date:'2026-12-05',title:'Paper chain',supplies:['Paper']},
     {id:'unrevealed',date:'2026-12-05',title:'DO NOT EXPOSE ADVENT TITLE',private:true,revealGeneric:true,revealOn:'2099-12-05',prepText:'DO NOT EXPOSE ADVENT PREP'},
     {id:'hidden-extra',date:'2026-12-06',title:'DO NOT EXPOSE HIDDEN SLOT',private:true},
     {id:'revealed',date:'2026-12-05',title:'Revealed craft',private:true,revealOn:'2000-01-01',prepText:'DO NOT EXPOSE PAST PREP'},
     {id:'reference',date:'2026-12-05',title:'DO NOT EXPOSE LINK',ref:{entryId:'book-night',seriesKey:'story'}}
    ]}
   ],
   seriesBooks:[{key:'private-book',title:'DO NOT EXPOSE BOOK LIBRARY',visibility:'private'}],
   seriesCatalog:[{key:'recipe',kind:'baking',title:'Cookie recipe',visibility:'family'}],
   seriesMemories:[{key:'secret-note',note:'DO NOT EXPOSE MEMORY NOTE',photo:'data:image/jpeg;base64,AAAA',visibility:'private'}]
  }
 }
};
test('locked projection redacts private data and only shows allowed entries',()=>{
 const profile=projectFamilyProfile(family,false),ed=profile.holidayPlans.editorial;
 assert(!JSON.stringify(profile).includes('DO NOT EXPOSE'));
 assert(!JSON.stringify(profile).includes('data:image'));
 assert.deepEqual(profile.holidayPlans.shoppingItems.map(i=>i.id),['shared-paper']);
 assert.equal(ed.series.find(r=>r.key==='story').entries[0].title,'Storybook night');
 assert.deepEqual(ed.series.find(r=>r.key==='advent').entries.map(e=>[e.id,e.title]),[
  ['ordinary','Paper chain'],['unrevealed','Advent surprise'],['revealed','Revealed craft']
 ]);
 assert(!ed.seriesMemories&&!ed.seriesBooks);
 assert.equal(projectFamilyProfile(family,true).holidayPlans.editorial.seriesMemories[0].key,'secret-note');
});

test('locked writes and old clients preserve hidden content, links, preparations and history',()=>{
 const projected=projectFamilyProfile(family,false),plan=projected.holidayPlans;
 const story=plan.editorial.series.find(r=>r.key==='story');
 story.entries[0].title='FORGED';
 const advent=plan.editorial.series.find(r=>r.key==='advent');
 advent.entries[0].status='done';
 advent.entries.push({id:'hidden-extra',title:'FORGED',date:'2026-12-06'});
 plan.editorial.seriesMemories=[{key:'secret-note',visibility:'family',note:'FORGED'}];
 const edited=mergeFamilyProfile(family,projected,{unlocked:false,adult:false});
 const ed=edited.holidayPlans.editorial;
 assert.equal(ed.series.find(r=>r.key==='story').entries[0].wrapped,true);
 assert.equal(ed.series.find(r=>r.key==='advent').entries.find(e=>e.id==='ordinary').status,'done');
 assert.equal(ed.series.find(r=>r.key==='advent').entries.find(e=>e.id==='hidden-extra').title,'DO NOT EXPOSE HIDDEN SLOT');
 assert.equal(ed.seriesMemories[0].note,'DO NOT EXPOSE MEMORY NOTE');
 assert.equal(ed.series.find(r=>r.key==='advent').entries.find(e=>e.id==='reference').ref.seriesKey,'story');
 const nonTraditionEdit=mergeFamilyProfile(edited,{familyName:'Updated'},{unlocked:true,adult:true,preserveMissing:true});
 assert.deepEqual(nonTraditionEdit.holidayPlans.editorial,edited.holidayPlans.editorial);
});

test('real client rebase merges separate same-tradition edits and rejects same-field conflicts',()=>{
 const script=readFileSync(new URL('./family-sync.js',import.meta.url),'utf8');
 const rebase=runInNewContext('('+script.slice(script.indexOf('function rebaseProfile('),script.indexOf('async function flush(')).trim()+')');
 const previous=structuredClone(family),deviceA=structuredClone(family),deviceB=structuredClone(family);
 deviceA.holidayPlans.editorial.series[2].entries[0].status='done';
 deviceB.holidayPlans.editorial.series[2].entries[0].date='2026-12-07';
 const merged=rebase(previous,deviceA,deviceB).holidayPlans.editorial.series[2].entries[0];
 assert.equal(merged.status,'done');
 assert.equal(merged.date,'2026-12-07');
 deviceB.holidayPlans.editorial.series[2].entries[0].status='skipped';
 assert.throws(()=>rebase(previous,deviceA,deviceB),/conflicts with a newer change/);
});

test('Kids View receives only opted-in kindness and generic story or Advent text',()=>{
 const copy=structuredClone(family),today=new Date().toISOString().slice(0,10);
 const rows=copy.holidayPlans.editorial.series;
 rows[0].tz='UTC';rows[0].entries[0].date=today;
 rows[2].tz='UTC';rows[2].entries[1].date=today;
 rows.push({key:'kind',kind:'kindness',visibility:'family',reveal:true,tz:'UTC',entries:[
  {id:'today',date:today,title:'Offer to put the books away'},
  {id:'private',date:today,title:'DO NOT EXPOSE PRIVATE KINDNESS',private:true}]});
 assert.deepEqual(projectKidsTraditions(copy),['Storybook night','Advent surprise','Offer to put the books away']);
});

test('concurrent additions of the same ingredient keep the first shopping ID and merge references',()=>{
 const original=structuredClone(family);
 const planned=original.holidayPlans.editorial.series.find(r=>r.key==='advent');
 planned.entries.push({id:'other-ordinary',date:'2026-12-06',title:'Holiday loaf'});
 const refs=(entryId,amount)=>[{seriesKey:'advent',entryId,amount}];
 const row={name:'Flour',source:'tradition',visibility:'family',ingredientKey:'flour|volume',ingredientUnit:'cup',done:false};
 original.holidayPlans.shoppingItems.push({...row,id:'first-flour',done:true,ingredientRefs:refs('ordinary',48)});
 const newDevice=projectFamilyProfile(original,false);
 newDevice.holidayPlans.shoppingItems.push({...row,id:'second-flour',ingredientRefs:refs('other-ordinary',96)});
 newDevice.holidayPlans.shoppingItems.push({...row,id:'weighted-flour',ingredientKey:'flour|metric weight',ingredientUnit:'g',ingredientRefs:refs('ordinary',120)});
 const merged=mergeFamilyProfile(original,newDevice,{unlocked:false,adult:false});
 const flour=merged.holidayPlans.shoppingItems.filter(i=>i.name==='Flour');
 assert.deepEqual(flour.map(i=>i.id),['first-flour','weighted-flour']);
 assert.equal(flour[0].done,true);
 assert.deepEqual(flour[0].ingredientRefs.map(ref=>ref.amount),[48,96]);
});

test('a shared Advent link exposes only an allowed source and keeps the original occurrence',()=>{
 const current=structuredClone(family);
 const ed=current.holidayPlans.editorial;
 ed.items=[{key:'public-plan',date:'2026-12-05',visibility:'family',done:false},{key:'private-plan',date:'2026-12-05',visibility:'private',done:false}];
 const shared=projectFamilyProfile(current,false);
 const advent=shared.holidayPlans.editorial.series.find(row=>row.key==='advent');
 const entry=advent.entries.find(row=>row.id==='ordinary');
 entry.ref={activityKey:'public-plan'};
 const saved=mergeFamilyProfile(current,shared,{unlocked:false,adult:false});
 const reopened=projectFamilyProfile(saved,false);
 const projection=reopened.holidayPlans.editorial.series.find(row=>row.key==='advent');
 assert.deepEqual(projection.entries.find(row=>row.id==='ordinary').ref,{activityKey:'public-plan'});
 assert.equal(reopened.holidayPlans.editorial.items.length,1);
 projection.entries.find(row=>row.id==='ordinary').ref={activityKey:'private-plan'};
 const refused=mergeFamilyProfile(saved,reopened,{unlocked:false,adult:false});
 assert.deepEqual(projectFamilyProfile(refused,false).holidayPlans.editorial.series.find(row=>row.key==='advent').entries.find(row=>row.id==='ordinary').ref,{activityKey:'public-plan'});
});
