import assert from 'node:assert/strict';
import {discoverArea,indexedLeads} from './near-discovery.js';
const from='2026-12-02',to='2026-12-16';
const cases=[
 ['Norman','OK','Winterfest','December 5, 2026','https://www.normanok.gov/events/winterfest'],
 ['Boise','ID','Holiday Fest','Dec 03 2026','https://visitboise.com/events/holiday-fest-a-seasonal-celebration/'],
 ['Manhattan','KS','Spirit of the Holidays Lighted Parade','December 4, 2026','https://business.manhattan.org/eventcalendar/Details/lighted-parade'],
 ['Northfield','MN','Winter Walk','December 10, 2026','https://www.northfieldchamber.com/winter-walk/'],
 ['Lanesboro','MN','Free Holiday Party','December 5, 2026','https://www.lanesboro.com/events/free-holiday-party']
];
const makeStore=()=>{const data=new Map();return {get:async key=>data.get(key),put:async(key,value)=>data.set(key,JSON.parse(value))}};
for(const [city,state,title,description,url] of cases){
 const rows=[{title,description,url},{title,description,url:url+'?source=duplicate'},{title,description:'December 1, 2025',url:url+'old'}];
 assert.deepEqual(indexedLeads(rows,city,state,from,to).map(x=>x.title),[title]);
 const env={NEAR_DISCOVERY_CACHE:makeStore(),NEAR_SEARCH_KEY:'fixture'};
 let calls=0;
 const fetcher=async()=>{calls++;return Response.json({web:{results:rows}})};
 const input={env,city,state,from,to,fetcher};
 const [a,b]=await Promise.all([discoverArea(input),discoverArea(input)]);
 assert.deepEqual(a,b);assert.equal(a.status,'checked');assert.equal(a.leads.length,1);assert.equal(calls,2);
 assert.deepEqual(await discoverArea(input),a);assert.equal(calls,2);
 console.log('PASS indexed discovery and shared cache:',city,state);
}
const input={city:'Sample',state:'IA',from,to,fetcher:async()=>Response.json({web:{results:[]}})};
const env={NEAR_DISCOVERY_CACHE:makeStore(),NEAR_SEARCH_KEY:'fixture'};
assert.equal((await discoverArea({...input,env:{}})).status,'unsupported');
assert.equal((await discoverArea({...input,env:{...env,NEAR_DISCOVERY_CACHE:makeStore()},fetcher:async()=>new Response('',{status:429})})).status,'temporary_failure');
assert.deepEqual((await discoverArea({...input,env})).leads,[]);
console.log('PASS unsupported, provider failure, and successful empty response');
