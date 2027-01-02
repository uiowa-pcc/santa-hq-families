// Reusable household day rhythms. A checkoff belongs only to the selected date.
import {homeValidDate,homeValidTime} from './wonder-planner.js';
export const homeDayPrefix='wonder-hq-home-day-v1:';
export const homeDayKey=date=>homeDayPrefix+date;
export const dayParts=['Morning','Midday','Afternoon','Evening'];
export const dayKinds=['Meals & care','Play','Move & explore','Learn & create','Quiet time','Home care','Grown-up time','Together time','Other'];
export const dayWho=['Everyone','Kids','Grown-ups'];
export const homeDayTypes={
 balanced:{title:'A balanced home day',description:'A little of everything, with room to breathe.',blocks:[
  ['Morning','Breakfast & get ready','Meals & care','Everyone','08:00'],['Morning','Independent play','Play','Kids',''],['Morning','Make or learn something','Learn & create','Kids',''],['Morning','Move our bodies','Move & explore','Everyone',''],
  ['Midday','Lunch','Meals & care','Everyone','12:00'],['Midday','Quiet books or rest','Quiet time','Kids',''],['Afternoon','Free play','Play','Kids',''],['Afternoon','Household reset','Home care','Everyone',''],['Afternoon','Grown-up recharge','Grown-up time','Grown-ups',''],['Evening','Dinner & family time','Together time','Everyone',''],['Evening','Bedtime routine','Meals & care','Kids','']
 ]},
 slow:{title:'A slow home day',description:'Rest, connection and a few easy anchors.',blocks:[
  ['Morning','Breakfast & slow start','Meals & care','Everyone',''],['Morning','Choose your own play','Play','Kids',''],['Midday','Lunch','Meals & care','Everyone',''],['Midday','Rest or quiet time','Quiet time','Everyone',''],['Afternoon','A little fresh air','Move & explore','Everyone',''],['Afternoon','Family story or movie','Together time','Everyone',''],['Evening','Dinner & bedtime','Meals & care','Everyone','']
 ]},
 productive:{title:'A home day with things to do',description:'Kid-friendly activity windows around home tasks and grown-up time.',blocks:[
  ['Morning','Breakfast & get ready','Meals & care','Everyone',''],['Morning','Independent play basket','Play','Kids',''],['Morning','Grown-up priority time','Grown-up time','Grown-ups',''],['Morning','Snack & move together','Move & explore','Everyone',''],['Midday','Lunch','Meals & care','Everyone',''],['Midday','Quiet books or rest','Quiet time','Kids',''],['Afternoon','Grown-up priority time','Grown-up time','Grown-ups',''],['Afternoon','Make something or play outside','Learn & create','Kids',''],['Afternoon','Tidy together','Home care','Everyone',''],['Evening','Dinner & wind down','Together time','Everyone','']
 ]}
};
export const dayIdeas=[
 ['Play','Build a LEGO creation','Kids'],['Play','Pretend-play invitation','Kids'],['Learn & create','Art cart creation','Kids'],['Learn & create','Read together','Everyone'],['Learn & create','Kitchen science','Everyone'],
 ['Move & explore','Backyard scavenger hunt','Everyone'],['Move & explore','Dance party','Everyone'],['Move & explore','Family walk','Everyone'],['Quiet time','Books, puzzles or audiobooks','Kids'],['Quiet time','Cozy quiet play','Kids'],['Home care','Ten-minute tidy','Everyone'],['Home care','Help prepare a meal','Everyone'],['Grown-up time','One priority task','Grown-ups'],['Grown-up time','Time for me','Grown-ups'],['Together time','Family game','Everyone'],['Together time','Movie and popcorn','Everyone'],['Meals & care','Snack & water break','Everyone']
];
const clean=(v,max)=>typeof v==='string'?v.trim().slice(0,max):'';
const validId=v=>typeof v==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(v);
export const validHomeDaySlot=slot=>slot==='usual'||homeValidDate(slot);
export function normalizeHomeDay(raw,slot){
 if(!validHomeDaySlot(slot)||!raw||typeof raw!=='object'||Array.isArray(raw)||!Array.isArray(raw.blocks))return null;
 const seen=new Set(),blocks=[];
 for(const b of raw.blocks.slice(0,40)){
  if(!b||!validId(b.id)||seen.has(b.id)||!clean(b.title,100))continue;
  seen.add(b.id);blocks.push({id:b.id,title:clean(b.title,100),part:dayParts.includes(b.part)?b.part:'Morning',kind:dayKinds.includes(b.kind)?b.kind:'Other',who:dayWho.includes(b.who)?b.who:'Everyone',time:homeValidTime(b.time)?b.time:'',done:slot!=='usual'&&b.done===true});
 }
 if(!blocks.length)return null;
 return {title:clean(raw.title,80)||'Our home day',blocks:dayParts.flatMap(part=>blocks.filter(b=>b.part===part))};
}
export function newHomeDay(type,id=()=>globalThis.crypto.randomUUID()){
 const preset=homeDayTypes[type];return {title:preset?.title||'Our home day',blocks:preset?preset.blocks.map(([part,title,kind,who,time])=>({id:id(),part,title,kind,who,time,done:false})):[]};
}
export function copyHomeDay(day,id=()=>globalThis.crypto.randomUUID()){
 return {title:day.title,blocks:day.blocks.map(b=>({...b,id:id(),done:false}))};
}
export function readHomeDay(storage,slot){try{return normalizeHomeDay(JSON.parse(storage.getItem(homeDayKey(slot))||'null'),slot)}catch{return null}}
export function saveHomeDay(storage,slot,day){try{if(!validHomeDaySlot(slot))return false;storage.setItem(homeDayKey(slot),JSON.stringify(normalizeHomeDay(day,slot)));return true}catch{return false}}
export function homeDayProgress(day){const total=day?.blocks.length||0,done=day?.blocks.filter(b=>b.done).length||0;return {done,total}}
