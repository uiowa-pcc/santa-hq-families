import test from 'node:test';
import assert from 'node:assert/strict';
import {springNature,springEggs,springYear,easterDate,springDefault,normalizeSpring,readSpring,saveSpring,findSpringEgg,toggleSpringNature,changeBasket,changeTrail} from './spring-data.js';
test('spring years and Easter dates',()=>{
 assert.equal(springYear(new Date(2026,11,25)),2027);assert.equal(springYear(new Date(2027,3,30)),2027);assert.equal(springYear(new Date(2027,4,1)),2028);
 assert.equal(easterDate(2026),'2026-04-05');assert.equal(easterDate(2027),'2027-03-28');assert.equal(easterDate(2028),'2028-04-16');assert.equal(easterDate(2038),'2038-04-25');
});
test('egg quest, nature journal, independent persistence',()=>{
 let p=springDefault();assert.equal(findSpringEgg(p,'robin').eggs,0);
 for(const egg of springEggs)p=findSpringEgg(p,egg.id);assert.equal(p.eggs,4);assert.equal(findSpringEgg(p,'blossoms').eggs,4);
 p=toggleSpringNature(p,'robin');p=toggleSpringNature(p,'seedlings');p=toggleSpringNature(p,'robin');assert.deepEqual(p.nature,['seedlings']);
 const map=new Map(),s={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};assert.equal(saveSpring(s,2027,p),true);assert.deepEqual(readSpring(s,2027),p);assert.deepEqual(readSpring(s,2028),springDefault());
 assert.equal(normalizeSpring({eggs:200,nature:['unknown','blossoms','blossoms']}).eggs,4);assert.deepEqual(normalizeSpring({nature:['unknown','blossoms','blossoms']}).nature,['blossoms']);
 assert.equal(saveSpring({setItem(){throw Error()}},2027,p),false);assert.deepEqual(readSpring({getItem:()=>'{bad'},2027),springDefault());
});
test('basket isolation, item completion and clue mutation',()=>{
 let p=springDefault();p=changeBasket(p,'add-basket','riley',null,'Riley');p=changeBasket(p,'add-basket','quinn',null,'Quinn');p=changeBasket(p,'add-item','riley','item1','Stickers');p=changeBasket(p,'toggle-item','riley','item1');assert.equal(p.baskets[0].items[0].done,true);assert.equal(p.baskets[1].items.length,0);
 p=changeBasket(p,'remove-item','riley','item1');assert.equal(p.baskets[0].items.length,0);p=changeBasket(p,'remove-basket','quinn');assert.equal(p.baskets.length,1);
 const original=p.trail.map(c=>c.id);p=changeTrail(p,'down',original[0]);assert.equal(p.trail[1].id,original[0]);p=changeTrail(p,'edit',original[0],{spot:'New spot',clue:'New clue'});assert.equal(p.trail[1].clue,'New clue');
 p=changeTrail(p,'add','custom',{spot:'Chair',clue:'Find the chair'});assert.equal(p.trail.length,6);p=changeTrail(p,'remove','custom');assert.equal(p.trail.length,5);p=changeTrail(p,'reset');assert.deepEqual(p.trail,springDefault().trail);
});
