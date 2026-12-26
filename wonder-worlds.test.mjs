import test from 'node:test';
import assert from 'node:assert/strict';
import {worlds, seasonalSpotlight,winterIdeas} from './wonder-worlds.js';
test('each calendar month maps to exactly one seasonal spotlight',()=>{
 for(let month=0;month<12;month++){
  assert.equal(worlds.filter(w=>w.months.includes(month+1)).length,1);
  assert.ok(seasonalSpotlight(new Date(2027,month,15)));
 }
 for(let d=1;d<=25;d++)assert.equal(seasonalSpotlight(new Date(2026,11,d)).id,'santa');
 for(let d=26;d<=31;d++)assert.equal(seasonalSpotlight(new Date(2026,11,d)).id,'winter');
 assert.equal(seasonalSpotlight(new Date(2027,0,31)).id,'winter');
 assert.equal(seasonalSpotlight(new Date(2027,1,1)).id,'love');
 assert.equal(seasonalSpotlight(new Date(2027,0,1)).id,'winter');
});
test('only live destinations have links and Christmas always stays reachable',()=>{
 assert.equal(worlds.find(w=>w.id==='santa').href,'./index.html');
 assert.equal(worlds.find(w=>w.id==='winter').href,'./winter.html');
 assert.equal(worlds.find(w=>w.id==='love').href,'./love.html');
 assert.equal(worlds.find(w=>w.id==='spring').href,'./spring.html');
 assert.ok(worlds.filter(w=>!w.ready).every(w=>!w.href));
 assert.equal(new Set(worlds.map(w=>w.id)).size,worlds.length);
 assert.ok(winterIdeas.some(i=>i.kind==='Outdoors'));
});
