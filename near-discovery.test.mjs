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

const norman=[
 {title:'Norman Events',description:'Holiday Cheer: 12/3/2026',url:'https://www.visitnorman.com/events/'},
 {title:'Norman’s annual Winterfest celebration',description:'Saturday, Dec. 5 from 3 p.m.',url:'https://www.news9.com/oklahoma-city-news/norman-winterfest-holiday-festival'},
 {title:'Norman Christmas Parade',description:'December 2026, dates TBD',url:'https://www.normanchristmasparade.com/'},
 {title:'Norman Free Holiday events guide',description:'A list of seasonal activities',url:'https://unrelated.example/events/'},
 {title:'Norman Holiday Parade',description:'11/1/2025',url:'https://example.com/events/past'},
];
assert.deepEqual(indexedLeads(norman,'Norman','OK',from,to).map(x=>x.date),['2026-12-03','','']);
console.log('PASS numeric dates, credible undated leads, and exclusion of stale or generic listings');
const {handleNearEvents,organizerEvent}=await import('./near-events.js');
const location={city:'Norman',state:'OK',zone:'America/Chicago'};
const winter='<h1>Winterfest</h1><p>Saturday, Dec 5, 2026</p><p>3:00 - 6:00 PM</p><p>200 S Jones Ave</p>';
const parade='<h1>Norman Christmas Holiday Parade</h1><p>December 5, 2026</p><p>201 W Gray St Norman, OK 73069</p><p>6:00 PM to 7:00 PM</p>';
const cityURL='https://www.normanok.gov/events/winterfest';
const tourismURL='https://www.visitnorman.com/event/norman-christmas-holiday-parade/893/';
const w=organizerEvent(winter,cityURL,location),p=organizerEvent(parade,tourismURL,location);
assert.deepEqual([w.date,w.start,w.end,p.date,p.start,p.end],['2026-12-05','15:00','18:00','2026-12-05','18:00','19:00']);
assert.equal(w.cost,'');
assert.equal(organizerEvent(winter+'<p>Cancelled</p>',cityURL,location),null);
assert.equal(organizerEvent(winter.replace('5, 2026','32, 2026'),cityURL,location),null);
console.log('PASS organizer event fallback for Norman Winterfest and Holiday Parade');

const importConfig={NEAR_ORGANIZER_PAGES:JSON.stringify({'OK:norman':[{url:cityURL,zone:location.zone}]})};
const importListing=url=>handleNearEvents(new Request('https://preview.example/api/near/import',{
 method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({url})
}),importConfig).then(r=>r.json());
const realFetch=globalThis.fetch;
let imports=0;
try{
 globalThis.fetch=async (url,options)=>{
  imports++;
  assert.equal(url,cityURL);
  assert.equal(options.redirect,'manual');
  return new Response('<h1>City navigation</h1><main><h1>Find services</h1>'+winter+'</main>');
 };
 const {events:[prefill]}=await importListing(cityURL);
 assert.deepEqual([prefill.date,prefill.start,prefill.venue],['2026-12-05','15:00','200 S Jones Ave, Norman, OK']);
 assert.deepEqual((await importListing(cityURL)).events,[prefill]);
 assert.deepEqual((await importListing('https://www.normanok.gov.example/events/winterfest')).events,[]);
 assert.deepEqual((await importListing('https://www.normanok.gov/events/')).events,[]);
 assert.equal(imports,1);

 const feedURL='https://downtowniowacity.com/event/the-nutcracker/';
 let feedReads=0;
 globalThis.fetch=async url=>{
  feedReads++;
  assert.equal(new URL(url).pathname,'/wp-json/tribe/events/v1/events');
  const listing={id:1,url:feedURL,title:'The Nutcracker',start_date:'2026-12-05 19:30:00',venue:{venue:'The Englert Theatre'}};
  return Response.json({events:[listing,{...listing,id:2,url:feedURL.replace('the-nutcracker','another-event')}]});
 };
 const {events:feedMatches}=await importListing(feedURL);
 assert.deepEqual(feedMatches.map(e=>[e.date,e.start,e.venue]),[['2026-12-05','19:30','The Englert Theatre']]);
 assert.deepEqual((await importListing(feedURL)).events,feedMatches);
 assert.equal(feedReads,1);
}finally{globalThis.fetch=realFetch}
console.log('PASS draft autofill from organizer pages and feeds, cache reuse, exact URL matching and unsupported-link handling');
