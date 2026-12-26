import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync('tracker-destinations.js','utf8');
const data=vm.runInNewContext(source+';trackerDestinations');
const tracker=readFileSync('kid-tracker.js','utf8');
test('16 scenes each with at least 11 distinct, specific facts',()=>{
 assert.equal(Object.keys(data).length,16);
 for(const [key,scene] of Object.entries(data)){
  assert.ok(scene.facts.length>=11,key);
  assert.equal(new Set(scene.facts).size,scene.facts.length,key);
 }
 assert.ok(Object.values(data).reduce((n,s)=>n+s.facts.length,0)>200);
 assert.match(data.auckland.facts[0],/pineapple/);
 assert.match(data.london.facts[0],/mince pie/);
 assert.match(data.capetown.facts[0],/summer/);
});
test('fact timer, count, repeat visit advancement, pause and wrap',()=>{
 const output={},scheduled={callback:null,delay:0},scenes={0:data.london,1:data.auckland};
 const ctx=vm.createContext({scenes,route:'tracker',cityIndex:null,reducedMotion:{matches:false},document:{hidden:false},expandedMap:false,
  setTimeout:(fn,delay)=>{scheduled.callback=fn;scheduled.delay=delay;return 1},clearTimeout:()=>{scheduled.callback=null},
  put:(id,value)=>{output[id]=value},$:id=>({get textContent(){return output[id]},set textContent(v){output[id]=v}})});
 const code=tracker.slice(tracker.indexOf('const factPositions='),tracker.indexOf('// Public-domain melodies'));
 const select=tracker.slice(tracker.indexOf('function selectCityFact('),tracker.indexOf('function openCity('));
 vm.runInContext(code+select,ctx);
 const run=code=>vm.runInContext(code,ctx);
 run('selectCityFact(0);cityIndex=0;displayFact();syncFactTimer()');
 assert.equal(output.cityFact,scenes[0].facts[0]);assert.equal(output.factCount,'1 / '+scenes[0].facts.length);
 assert.equal(scheduled.delay,10000);
 scheduled.callback();assert.equal(output.cityFact,scenes[0].facts[1]);
 run('selectCityFact(0);displayFact()');assert.equal(output.cityFact,scenes[0].facts[1]);
 run('cityIndex=null;selectCityFact(0);cityIndex=0;displayFact()');assert.equal(output.cityFact,scenes[0].facts[2]);
 run('factsPaused=true;syncFactTimer()');assert.equal(scheduled.callback,null);
 run('advanceFact(true)');assert.equal(output.factAnnouncement,scenes[0].facts[3]);
 run('factPositions.set(0,scenes[0].facts.length-1);advanceFact()');assert.equal(output.cityFact,scenes[0].facts[0]);
 run('selectCityFact(1);cityIndex=1;displayFact()');assert.equal(output.cityFact,scenes[1].facts[0]);
 run('factsPaused=null;reducedMotion.matches=true;syncFactTimer()');assert.equal(scheduled.callback,null);
});
