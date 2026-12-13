import {discoverArea} from './near-discovery.js';
import postal from './near-postal.js';

const DISTRICT='https://downtowniowacity.com/wp-json/tribe/events/v1/events';
const MUSEUM='https://ncsml.org/wp-json/tribe/events/v1/events';
const NL='https://northliberty-ia.whofi.com/calendar';
const CORAL='https://www.coralville.org/316/Aisle-of-Lights';
const PARKS='https://data.cityofnewyork.us/resource/w3wp-dpdi.json';
const BOULDER='https://calendar.colorado.edu/api/2/events';
const sources=[
 {id:'iowa',name:'Iowa City Downtown District',center:[41.66,-91.53],reach:18,zone:'America/Chicago'},
 {id:'coral',name:'City of Coralville',center:[41.676,-91.581],reach:5,zone:'America/Chicago'},
 {id:'northliberty',name:'North Liberty Community Library',center:[41.749,-91.598],reach:4,zone:'America/Chicago'},
 {id:'museum',name:'National Czech & Slovak Museum & Library',center:[41.9661675,-91.6617761],reach:3,zone:'America/Chicago'},
 {id:'nyc',name:'NYC Parks',center:[40.73,-73.95],reach:22,zone:'America/New_York'},
 {id:'boulder',name:'University of Colorado Boulder',center:[40.01,-105.27],reach:18,zone:'America/Denver'},
];
// Published December 13 schedules checked on that date. Each row expires
// with its occurrence and keeps a link to the organizer for live changes.
const DECEMBER_13='2026-12-13';
const regionalListings=[
 ['aisle-of-lights','Aisle of Lights','17:00','21:00','Throughout Coralville','Coralville, IA',[41.676,-91.581],'Candlelit sidewalks around Coralville.','Free',CORAL],
 ['river-landing','Christmas at Iowa River Landing','12:00','16:00','Iowa River Landing','919 E. 2nd Ave., Coralville, IA',[41.682,-91.560],'Horse-drawn carriage rides and holiday treats. Santa is listed from 1 to 3 p.m.','Free',CORAL],
 ['hawkeye-skate','Hawkeye Skating Club Winter Show','13:00','14:00','BODYARMOR Ice Arena','1451 Coral Ridge Ave., Coralville, IA',[41.696,-91.606],'Figure skating performances with the Orchestra Iowa Youth Choirs.','Free',CORAL],
 ['morrison','Aisle of Lights in S.T. Morrison Park','16:30','18:30','S.T. Morrison Park','1513 7th St., Coralville, IA',[41.678,-91.586],'Decorate a luminaria and enjoy cocoa by the fire.','Free',CORAL],
 ['city-hall','Santa and Trains at Coralville City Hall','16:30','19:00','Coralville City Hall','1512 7th St., Coralville, IA',[41.678,-91.586],'See Santa in his sleigh, watch model trains, and enjoy holiday treats.','Free',CORAL],
 ['amana','Tannenbaum Forest','11:00','16:00','Festhalle Barn','4707 220th Trail, Amana, IA',[41.800,-91.869],'Walk through decorated Christmas trees. Santa is listed from noon to 3 p.m.','Free-will donation','https://amanacolonies.com/things-to-do/festivals/tannenbaum-forest/'],
 ['skate-with-santa','Skate with Santa','13:30','15:30','ImOn Ice','1100 Rockford Rd SW, Cedar Rapids, IA',[41.973,-91.690],'Public skating with holiday crafts and cookie decorating.','$15 per skater','https://www.creventslive.com/events/2026/skate-with-santa'],
 ['coggon','Christmas in Coggon','14:00','16:00','Pillard Park','118 E. Main St., Coggon, IA',[42.281,-91.530],'Outdoor holiday activities and live reindeer. See the listing for updates.','','https://centralcitygo.org/event/christmas-in-coggon/'],
 ['vander-veer','Poinsettia and Lights Display','10:00','16:00','Vander Veer Conservatory','215 W. Central Park Ave., Davenport, IA',[41.544,-90.575],'Self-guided holiday display with poinsettias and lights.','Free','https://www.davenportiowa.com/cms/One.aspx?pageId=9121391&portalId=6481456'],
 ['winter-lights','Winter Lights at Quad City Botanical Center','17:00','21:00','Quad City Botanical Center','2525 4th Ave., Rock Island, IL',[41.509,-90.569],'Glowing gardens with cocoa and outdoor s’mores. Last entry at 8:30 p.m.','$12 adults, $8 ages 2–15','https://www.simpletix.com/e/winter-lights-2026-powered-by-midamerican-tickets-299732'],
 ['winter-wonderscape','Winter Wonderscape','17:00','21:00','Reiman Gardens','1407 University Blvd., Ames, IA',[42.011,-93.638],'Walk through holiday lights and see miniature trains. Last entry window is 7:30 to 8 p.m.','Timed tickets','https://reimangardens.com/winter-wonderscape']
];
function regionalEvents(now){
 const zone='America/Chicago',today=tzDate(zone,now);
 if(today>DECEMBER_13||plus(today,14)<=DECEMBER_13)return [];
 return regionalListings.map(([id,name,start,end,venue,address,position,description,cost,url])=>({
  ...event({id:id==='aisle-of-lights'?'coral:aisle-of-lights':'regional:'+id,name,start:DECEMBER_13+'T'+start,end:DECEMBER_13+'T'+end,venue,address,position,description,cost,url,zone,source:new URL(url).hostname}),
  rank:4,curated:true
 }));
}
const TTL=4*60*60*1000, STALE=24*60*60*1000, memory=new Map();
export function publicUrl(value){
 try{const u=new URL(value);return ['https:','http:'].includes(u.protocol)&&!u.username&&!u.password?u.href:''}catch{return ''}
}
function clean(value,max=260){
 const cleaned=String(value??'').replace(/<[^>]*>/g,' ').replace(/&(?:amp|quot|apos|nbsp|lt|gt|#\d+|#x[\da-f]+);/gi,e=>{
  const names={'&amp;':'&','&quot;':'"','&apos;':"'",'&nbsp;':' ','&lt;':'<','&gt;':'>'};
  const n=e[2]?.toLowerCase()==='x'?parseInt(e.slice(3,-1),16):Number(e.slice(2,-1));
  return names[e.toLowerCase()]||(n>0&&n<=0x10ffff?String.fromCodePoint(n):' ');
 }).replace(/\s+/g,' ').trim();
 if(cleaned.length<=max)return cleaned;
 return cleaned.slice(0,max+1).replace(/\s+\S*$/,'').slice(0,max).trimEnd()+'…';
}
function when(value){const m=String(value||'').match(/^(\d{4}-\d{2}-\d{2})(?:[T ](\d{2}:\d{2}))?/);return m?[m[1],m[2]||'']:['','']}
function onsite(lat,lon){
 if(lat==null||lon==null||lat===''||lon==='')return null;
 const a=Number(lat),b=Number(lon);
 return Math.abs(a)<=90&&Math.abs(b)<=180&&(a!==0||b!==0)?[a,b]:null;
}
export function miles(a,b){
 const r=Math.PI/180, h=Math.sin((b[0]-a[0])*r/2)**2+Math.cos(a[0]*r)*Math.cos(b[0]*r)*Math.sin((b[1]-a[1])*r/2)**2;
 return 3959*2*Math.asin(Math.sqrt(Math.min(1,h)));
}
function key(value){return clean(value,300).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]/g,'')}
function category(value){
 const s=String(value).toLowerCase();
 if(/\bsanta\b/.test(s))return 'Santa visits';
 if(/aisle of lights|lantern|luminaria|tree lighting|festival of lights|holiday lights|light show/.test(s))return 'Lights';
 if(/market|bazaar/.test(s))return 'Markets';
 if(/nutcracker|concert|performance|christmas carol|sing.along|ballet|theater|theatre/.test(s))return 'Performances';
 if(/cookie|gingerbread|baking/.test(s))return 'Baking';
 if(/craft|ornament|workshop/.test(s))return 'Workshops';
 if(/library|storytime/.test(s))return 'Library';
 if(/festival/.test(s))return 'Festivals';
 return 'Community';
}
function relevance(title,description=''){
 const seasonal=/christmas|aisle of lights|(?:^|\b)(?:santa|hanukkah|kwanzaa|nutcracker|gingerbread|luminaria|holiday|winter festival|winter wonderland|winter village)\b/i;
 const family=/story\s*time|all ages|family[- ]friendly|for families|for children|for kids|mornings at the museum|baby & toddler/i;
 if(/support group|open call to artists|unrated horror|rare exports|staff only|graduate students|faculty\/staff|application deadline|ballroom and latin social dancing/i.test(title+' '+description))return 0;
 if(seasonal.test(title))return family.test(description)?5:4;
 if(family.test(title))return 3;
 if(seasonal.test(description)&&family.test(description))return 2;
 return 0;
}
function relevant(row,hints=''){return row.rank>0||relevance(row.name,hints)>0}
function publishedCost(cost,description){
 if(cost)return cost;
 return /\b(?:free admission|free entry|admission (?:is )?free|free and open to the public|free for the entire weekend|this (?:event|program|workshop) is free)\b/i.test(clean(description,2500))?'Free':'';
}
function publishedMin(text){
 const m=clean(text,1200).match(/\bages?\s+(\d{1,2})\s*(?:\+|and (?:up|older)|(?:to|[-–])\s*\d)/i);
 return m?Number(m[1]):null;
}
function event(o){
 const [date,start]=when(o.start),[endDate,end]=when(o.end);
 const name=clean(o.name,140),url=publicUrl(o.url);
 if(!name||!date||!url)return null;
 const status=o.status||(/^cancel(?:l)?ed\b/i.test(name)?'cancelled':/^postponed\b/i.test(name)?'postponed':'listed');
 return {id:String(o.id),name:name.replace(/^(?:cancel(?:l)?ed|postponed)\s*:\s*/i,''),date,start,endDate,end,zone:o.zone||'',venue:clean(o.venue,160),address:clean(o.address,200),description:clean(o.description,700),cost:clean(publishedCost(o.cost,o.description),100),rank:relevance(name,clean(o.description,1200)),registration:clean(o.registration,120),registrationUrl:publicUrl(o.registrationUrl),url,position:o.position||null,type:category(name+' '+(o.hints||'')),status,source:o.source,image:publicUrl(o.image),minAge:Number.isInteger(o.minAge)?o.minAge:null};
}
function tzDate(zone='America/Chicago',now=new Date()){return new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).format(now)}
function plus(date,days){const d=new Date(date+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+days);return d.toISOString().slice(0,10)}
async function request(url,html=false){
 const r=await fetch(url,{redirect:'manual',signal:AbortSignal.timeout(16000),headers:{accept:html?'text/html':'application/json'}});
 if(!r.ok)throw Error('Source unavailable');
 if(Number(r.headers.get('content-length'))>3500000)throw Error('Response too large');
 const reader=r.body.getReader(), decoder=new TextDecoder();
 let body='',size=0;
 for(;;){const {value,done}=await reader.read();if(done)break;size+=value.length;if(size>3500000){await reader.cancel();throw Error('Response too large')}body+=decoder.decode(value,{stream:true})}
 body+=decoder.decode();
 return html?body:JSON.parse(body);
}
async function shared(origin,cacheKey,read){
 const url=new URL('/__near_cache/'+encodeURIComponent(cacheKey),origin);
 const cache=globalThis.caches?.default;
 let cached;
 try{cached=cache?await cache.match(new Request(url.href)):null}catch{}
 const disk=cached?await cached.json().catch(()=>null):null;
 if(disk&&Date.now()-Date.parse(disk.checked)<TTL)return disk;
 const saved=memory.get(cacheKey);
 if(saved&&Date.now()-saved.at<TTL)return saved.value;
 const operation=(async()=>{
  let events;
  try{events=await read()}catch(err){const older=saved?.value||disk;if(older&&Date.now()-Date.parse(older.checked)<STALE)return {...older,stale:true};throw err}
  const value={checked:new Date().toISOString(),events};
  if(cache)await cache.put(url.href,new Response(JSON.stringify(value),{headers:{'Content-Type':'application/json','Cache-Control':'public, max-age='+STALE/1000}})).catch(()=>{});
  if(memory.size>=80)memory.delete(memory.keys().next().value);
  memory.set(cacheKey,{at:Date.now(),value});
  return value;
 })();
 return operation;
}
function tribe(x,s){
 const v=Array.isArray(x.venue)?x.venue[0]||{}:x.venue||{};
 return event({id:s.id+':'+x.id,name:x.title,start:x.start_date,end:x.end_date,zone:x.timezone||s.zone,venue:v.venue,address:[v.address,v.city,v.state].filter(Boolean).join(', '),position:onsite(v.geo_lat,v.geo_lng),image:x.image?.url,description:x.description,cost:x.cost,url:x.url,registrationUrl:/\b(?:register|registration|tickets? required)\b/i.test(clean(x.description,2000))?x.website:'',source:s.name,minAge:publishedMin(x.description),hints:x.categories?.map(c=>c.name).join(' '),status:/cancel/i.test(String(x.event_status||''))?'cancelled':/postpon/i.test(String(x.event_status||''))?'postponed':undefined});
}
function park(x,s){
 return event({id:'nyc:'+x.guid,name:x.title,start:x.starttime,end:x.endtime,zone:s.zone,venue:x.location||x.parknames,position:onsite(...String(x.coordinates||'').split(',')),image:x.image?.url?.replace(/^http:/,'https:'),description:x.description,cost:x.cost||(/\bfree\b/i.test(x.categories||'')?'Free':''),registrationUrl:x.registration_url?.url,registration:x.registration_description,url:x.link?.url?.replace(/^http:/,'https:'),source:s.name,minAge:publishedMin(x.description),hints:x.categories});
}
function campus(x,s){
 const e=x.event;
 if(!e||e.private||!e.location_name&&!e.location||e.experience==='virtual'||/employee|graduate program|GPMP|staff celebration/i.test(e.title))return [];
 return (e.event_instances||[]).flatMap(({event_instance:i})=>{
  const row=event({id:'boulder:'+i.id,name:e.title,start:i.start,end:i.end,zone:s.zone,venue:e.location_name||e.location,address:e.address,position:onsite(e.geo?.latitude,e.geo?.longitude),image:e.photo_url,description:e.description_text,cost:e.ticket_cost||(e.free?'Free':''),registration:e.has_register?'Registration listed':'',registrationUrl:e.ticket_url,url:e.localist_url||e.url,source:s.name,minAge:publishedMin(e.description_text),hints:[e.description_text,...(e.tags||[])].join(' '),status:e.status==='canceled'?'cancelled':undefined});
  return row&&relevant(row,e.description_text)?[row]:[];
 });
}
function libraryEvents(html,s,from,to){
 const range=html.match(/>([A-Z][a-z]+) (\d{1,2}) (\d{4}) to ([A-Z][a-z]+) (\d{1,2}) (\d{4})</);
 if(!range)throw Error('Library date range unavailable');
 const months='January February March April May June July August September October November December'.split(' ');
 const parts=html.split(/<a href="(https:\/\/northliberty-ia\.whofi\.com\/calendar\/event\/\d+)" target="_blank" class="text-gray-900[^"]*">/);
 const result=[];
 const clock=(h,m,period)=>String(Number(h)%12+(period.toLowerCase()==='pm'?12:0)).padStart(2,'0')+':'+m;
 for(let i=1;i<parts.length;i+=2){
  const url=parts[i],body=parts[i+1];
  const title=clean(body.split('<span class="visually-hidden"')[0],140);
  const details=clean(body,2200);
  const dateTime=details.match(/\b(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday), ([A-Z][a-z]+) (\d{1,2})(?:st|nd|rd|th) (\d{1,2}):(\d{2}) (am|pm) - (\d{1,2}):(\d{2}) (am|pm)/i);
  if(!dateTime||!relevance(title,details)||!details.includes('In Person'))continue;
  const [,month,day,sh,sm,sp,eh,em,ep]=dateTime,number=months.indexOf(month);
  if(number<0)continue;
  const year=number<months.indexOf(range[1])?range[6]:range[3];
  const date=year+'-'+String(number+1).padStart(2,'0')+'-'+day.padStart(2,'0');
  if(date<from||date>=to)continue;
  const description=clean(body.match(/description_div"[^>]*>[\s\S]*?<p[^>]*>([\s\S]*?)<\/p>/)?.[1],300);
  const registration=/>Register(?: Now)?</i.test(body)?'Registration listed':'';
  result.push(event({id:'northliberty:'+url.split('/').at(-1),name:title,start:date+'T'+clock(sh,sm,sp),end:date+'T'+clock(eh,em,ep),zone:s.zone,venue:s.name,description,registration,registrationUrl:registration?url:'',url,source:s.name}));
 }
 return result.filter(Boolean);
}
async function community(s,from,to){
 if(s.id==='northliberty')return libraryEvents(await request(NL,true),s,from,to);
 if(s.id==='coral'){
  const html=await request(CORAL,true);
  const published=clean(html,160000);
  const entry=published.match(/Sunday, December (\d{1,2}), (\d{4}) Light luminarias on Sunday from (\d{1,2}):(\d{2}) to (\d{1,2}):(\d{2}) pm/i);
  if(!entry)throw Error('Coralville listing format changed');
  const [,day,year,sh,sm,eh,em]=entry,date=year+'-12-'+day.padStart(2,'0');
  if(date<from||date>=to)return [];
  return [event({id:'coral:aisle-of-lights',name:'Aisle of Lights',start:date+'T'+(Number(sh)+12)+':'+sm,end:date+'T'+(Number(eh)+12)+':'+em,zone:s.zone,venue:'Throughout Coralville',description:'See luminarias along neighborhood sidewalks. Check the city listing for related activities and their times.',cost:/free and open to the public/i.test(published)?'Free public viewing':'',url:CORAL,source:s.name,status:/aisle of lights (?:is |has been )?cancel(?:led|ed)/i.test(published)?'cancelled':undefined})];
 }
 if(s.id==='iowa'||s.id==='museum'){
  const endpoint=s.id==='iowa'?DISTRICT:MUSEUM;
  const query=new URLSearchParams({start_date:from,end_date:to,per_page:'50'});
  const first=await request(endpoint+'?'+query);
  const rest=await Promise.all(Array.from({length:Math.min(2,Math.max(0,Number(first.total_pages)-1))},(_,i)=>request(endpoint+'?'+query+'&page='+(i+2))));
  return [first,...rest].flatMap(p=>p.events||[]).map(x=>tribe(x,s)).filter(row=>row&&relevant(row,row.description));
 }
 if(s.id==='nyc'){
  const q=new URLSearchParams({$limit:'400'});
  return (await request(PARKS+'?'+q)).filter(x=>x.starttime?.slice(0,10)>=from&&x.starttime.slice(0,10)<to).map(x=>park(x,s)).filter(row=>row&&relevant(row,row.description));
 }
 const q=new URLSearchParams({start:from,end:to,pp:'100'});
 const first=await request(BOULDER+'?'+q);
 const second=first.page?.total>1?await request(BOULDER+'?'+q+'&page=2'):null;
 return [first,second].flatMap(p=>(p?.events||[]).flatMap(x=>campus(x,s)));
}
async function civicCatalog(city,state,from,to){
 const terms=city.toLowerCase().split(/[^a-z0-9]+/).filter(t=>t.length>2);
 if(!terms.length)return [];
 const q=new URLSearchParams({q:city+' events',only:'datasets',limit:'12'});
 const catalog=await request('https://api.us.socrata.com/api/catalog/v1?'+q);
 const candidates=(catalog.results||[]).flatMap(x=>{
  const r=x.resource||{},domain=x.metadata?.domain||'';
  if(!/^[a-z0-9.-]+\.gov$/i.test(domain)||!/^[a-z0-9]{4}-[a-z0-9]{4}$/.test(r.id||'')||r.id==='w3wp-dpdi')return [];
  const identity=[domain,r.name,...(x.classification?.domain_tags||[])].join(' ').toLowerCase();
  if(!terms.every(t=>identity.includes(t))||!/events|calendar/i.test(r.name||'')||/permit|historical|archive|previous/i.test(r.name||''))return [];
  const columns=new Set(r.columns_field_name||[]);
  const col=(...names)=>names.find(n=>columns.has(n));
  const start=col('start_datetime','start_date_time','event_start_date','event_start','start_time','starttime','event_date','eventdate');
  const title=col('title','event_title','event_name','eventname');
  const venue=col('venue','venue_name','event_venue','event_location','location_name','parknames');
  const link=col('event_url','event_link','url','link','website');
  return start&&title&&venue&&link?[{r,domain,start,title,venue,link}]:[];
 }).slice(0,2);
 const data=await Promise.allSettled(candidates.map(async ({r,domain,start,title,venue,link})=>{
  const params=new URLSearchParams({$limit:'200',$where:start+" >= '"+from+"T00:00:00' AND "+start+" < '"+to+"T00:00:00'"});
  const feed=await request('https://'+domain+'/resource/'+r.id+'.json?'+params);
  return feed.flatMap(x=>{
   const row=event({id:'civic:'+r.id+':'+(x.event_id||x.guid||x[link]?.url||x[link]),name:x[title],start:x[start],end:x.end_datetime||x.end_time||x.endtime,venue:x[venue],position:onsite(x.latitude,x.longitude)||onsite(...String(x.coordinates||'').split(',')),url:x[link]?.url||x[link],cost:x.cost||x.admission,description:x.description||x.event_description,source:'Public civic calendars',hints:[x.categories,x.event_type].filter(Boolean).join(' ')});
   return row&&row.position&&relevant(row,row.description)?[row]:[];
  });
 }));
 if(candidates.length&&data.every(x=>x.status==='rejected'))throw Error('Civic feed unavailable');
 return data.flatMap(x=>x.status==='fulfilled'?x.value:[]);
}
export function dedupe(rows){
 const result=[];
 for(const row of rows){
  const same=result.findIndex(x=>x.date===row.date&&x.start===row.start&&((row.id===x.id)||key(x.name)===key(row.name)&&(key(x.venue)===key(row.venue)||x.position&&row.position&&miles(x.position,row.position)<0.15)));
  if(same<0)result.push(row);
  else if(result[same].status==='listed'&&row.status!=='listed')result[same]=row;
 }
 return result;
}
export function structuredEvents(html,url){
 const rows=[];
 function collect(x){
  if(!x||typeof x!=='object')return;
  if(Array.isArray(x)){x.forEach(collect);return}
  if((Array.isArray(x['@type'])?x['@type']:[x['@type']]).some(t=>typeof t==='string'&&/(?:^|\/)(?:Event|MusicEvent|ChildrensEvent|Festival|TheaterEvent|DanceEvent|EducationEvent|FoodEvent)$/i.test(t))){
   const location=Array.isArray(x.location)?x.location[0]:x.location,address=location?.address;
   const offer=Array.isArray(x.offers)?x.offers[0]:x.offers;
   const cost=offer?.price!=null?(String(offer.price)==='0'?'Free':[offer.priceCurrency,offer.price].filter(Boolean).join(' ')):'';
   const status=String(x.eventStatus||'').split('/').at(-1);
   const row=event({id:'link:'+url+'#'+String(x.startDate||''),name:x.name,description:x.description,start:x.startDate,end:x.endDate,zone:String(x.startDate||'').match(/(?:[+-]\d\d:\d\d|Z)$/)?.[0],url,venue:location?.name,address:typeof address==='string'?address:[address?.streetAddress,address?.addressLocality,address?.addressRegion].filter(Boolean).join(', '),position:onsite(location?.geo?.latitude,location?.geo?.longitude),cost,registrationUrl:offer?.url,registration:'',source:new URL(url).hostname,status:{EventCancelled:'cancelled',EventPostponed:'postponed',EventRescheduled:'rescheduled'}[status]});
   if(row)rows.push(row);
  }
  for(const v of Object.values(x))if(v&&typeof v==='object')collect(v);
 }
 for(const m of html.matchAll(/<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script\s*>/gi)){
  try{collect(JSON.parse(m[1]))}catch{}
 }
 return dedupe(rows).slice(0,12);
}
// A trusted single-event page can supply date and time even without JSON-LD.
export function organizerEvent(html,url,{city,state,zone}){
 const main=html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1]||html;
 const headings=[...main.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)];
 const slug=key(new URL(url).pathname.split('/').filter(Boolean).findLast(part=>/[a-z]/i.test(part)));
 const heading=headings.length===1?headings[0]:headings.find(h=>key(h[1])===slug);
 if(!heading)return null;
 const name=clean(heading[1],140);
 const fields=main.slice(heading.index+heading[0].length,heading.index+heading[0].length+45000);
 const block=/<\/?(?:div|p|span|time|dt|dd|h[2-6]|li|br|section|address)\b[^>]*>/gi;
 const lines=fields.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi,'').split(block).map(x=>clean(x)).filter(Boolean).slice(0,70);
 const head=lines.join(' · ');
 if(/\b(?:cancelled|canceled|postponed|rescheduled)\b/i.test(name+' '+head))return null;
 const match=head.match(/\b(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\.?\s+(\d{1,2}),?\s+(20\d{2})\b/i);
 if(!match)return null;
 const timestamp=Date.parse(match[0]+' 12:00 UTC');
 if(!Number.isFinite(timestamp)||new Date(timestamp).getUTCDate()!==Number(match[2]))return null;
 const date=new Date(timestamp).toISOString().slice(0,10);
 const range=head.match(/\b(\d{1,2}):(\d{2})\s*(AM|PM)?\s*(?:[-–—]|\bto\b)\s*(\d{1,2}):(\d{2})\s*(AM|PM)\b/i);
 if(!range)return null;
 const time=(hours,minutes,period)=>{
  const hh=Number(hours);
  return hh>=1&&hh<=12&&Number(minutes)<60?String(hh%12+(period.toUpperCase()==='PM'?12:0)).padStart(2,'0')+':'+minutes:'';
 };
 const start=time(range[1],range[2],range[3]||range[6]),end=time(range[4],range[5],range[6]);
 if(!start||!end||end<=start)return null;
 const address=lines.find(x=>/^\d{1,5}\s+[A-Za-z].{1,140}\b(?:Ave(?:nue)?|St(?:reet)?|Rd|Road|Dr(?:ive)?|Blvd|Boulevard)\b/i.test(x));
 if(!address)return null;
 const location=address.toLowerCase().includes(city.toLowerCase())?address:address+', '+city+', '+state;
 return event({id:'organizer:'+url+':'+date,name,start:date+'T'+start,end:date+'T'+end,zone,venue:location,url,source:new URL(url).hostname});
}
function configuredOrganizerPages(env,city,state){
 try{
  const records=JSON.parse(env.NEAR_ORGANIZER_PAGES||'{}')[state+':'+city.toLowerCase()]||[];
  return records.slice(0,3).filter(x=>x?.url&&typeof x.zone==='string');
 }catch{return []}
}
async function verifyDiscovered(leads,env,origin,city,state){
 const approved=new Set(String(env.NEAR_VERIFY_HOSTS||'').split(',').map(x=>x.trim().toLowerCase()).filter(Boolean));
 const configured=configuredOrganizerPages(env,city,state);
 const seen=new Set();
 const selected=[...configured,...leads].filter(lead=>{
  const url=publicUrl(lead.url);
  if(!url||!approved.has(new URL(url).hostname)||seen.has(url))return false;
  seen.add(url);return true;
 }).slice(0,4);
 const rows=[];
 let unavailable=false;
 for(let i=0;i<selected.length;i+=2){
  const batch=await Promise.allSettled(selected.slice(i,i+2).map(lead=>shared(origin,'discovered:v3:'+lead.url,async()=>{
   const html=await request(lead.url,true);
   const structured=structuredEvents(html,lead.url);
   if(!lead.zone)return structured;
   const fallback=organizerEvent(html,lead.url,{city,state,zone:lead.zone});
   return (structured.length?structured:fallback?[fallback]:[]).map(row=>({...row,organizerCity:city}));
  })));
  for(const item of batch){
   if(item.status==='rejected'){unavailable=true;continue}
   if(item.value.stale)unavailable=true;
   rows.push(...item.value.events.map(row=>({...row,checked:item.value.checked})));
  }
 }
 return {rows:dedupe(rows.filter(row=>relevant(row,row.description))),unavailable};
}
function importUrl(input){
 const url=new URL(input);
 const allowed={
  'downtowniowacity.com':/^\/event\/[a-z0-9/_-]+$/i,
  'www.icpl.org':/^\/events\/\d+\/[a-z0-9-]+\/?$/i,
  'www.nycgovparks.org':/^\/events\/\d{4}\/\d\d\/\d\d\/[a-z0-9-]+\/?$/i,
  'calendar.colorado.edu':/^\/event\/[a-z0-9_-]+\/?$/i,
  'northliberty-ia.whofi.com':/^\/calendar\/event\/\d+$/i,
  'www.coralville.org':/^\/316\/Aisle-of-Lights\/?$/i,
  'ncsml.org':/^\/event\/[a-z0-9/_-]+$/i,
  'www.normanok.gov':/^\/events\/[a-z0-9-]+\/?$/i,
  'www.visitnorman.com':/^\/event\/[a-z0-9-]+\/\d+\/?$/i
 };
 return url.protocol==='https:'&&!url.port&&!url.username&&!url.password&&Object.hasOwn(allowed,url.hostname)&&allowed[url.hostname].test(url.pathname)?url.origin+url.pathname:'';
}
function importOrganizer(env,link){
 try{
  for(const area of Object.keys(JSON.parse(env.NEAR_ORGANIZER_PAGES||'{}'))){
   const [state,city]=area.split(':');
   if(!city||!state)continue;
   const page=configuredOrganizerPages(env,city,state).find(x=>importUrl(x.url)===link);
   if(page)return {city:city.replace(/\b[a-z]/g,letter=>letter.toUpperCase()),state,zone:page.zone};
  }
 }catch{}
 return null;
}
function communityListing(origin,s,offset=0){
 const from=plus(tzDate(s.zone),offset),to=plus(from,14);
 return shared(origin,'pilot:'+s.id+':'+from,()=>community(s,from,to));
}
async function listingFromFeed(origin,link){
 const byHost={'downtowniowacity.com':'iowa','ncsml.org':'museum','www.coralville.org':'coral',
  'northliberty-ia.whofi.com':'northliberty','www.nycgovparks.org':'nyc','calendar.colorado.edu':'boulder'};
 const source=sources.find(s=>s.id===byHost[new URL(link).hostname]);
 if(!source)return null;
 const listing=await communityListing(origin,source).catch(()=>null);
 if(!listing||listing.stale)return null;
 const match=listing.events.filter(e=>publicUrl(e.url)&&importUrl(e.url)?.replace(/\/$/,'')===link.replace(/\/$/,''));
 return match.length?{...listing,events:match}:null;
}
export async function handleNearEvents(req,env={},url=new URL(req.url)){
 const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
 if(req.method!=='POST')return json({error:'Method unavailable.'},405);
 if(req.headers.get('origin')&&req.headers.get('origin')!==url.origin)return json({error:'Origin unavailable.'},403);
 if(!req.headers.get('content-type')?.startsWith('application/json'))return json({error:'Expected JSON.'},415);
 const reader=req.body?.getReader();
 if(!reader)return json({error:'Enter a ZIP or an event link.'},400);
 let data='',size=0;const decoder=new TextDecoder();
 for(;;){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>2400){await reader.cancel();return json({error:'Request too large.'},413)}data+=decoder.decode(value,{stream:true})}
 let params;try{params=JSON.parse(data+decoder.decode());if(!params||typeof params!=='object')throw Error()}catch{return json({error:'Invalid request.'},400)}
 if(url.pathname==='/api/near/import'){
  let link='';
  try{link=importUrl(params.url)}catch{}
  if(!link)return json({events:[],reason:'Automatic extraction is unavailable for this website. Enter the details from the original listing.'});
  const feed=await listingFromFeed(url.origin,link);
  if(feed)return json(feed);
  try{return json(await shared(url.origin,'import:v2:'+link,async()=>{
   const html=await request(link,true);
   const structured=structuredEvents(html,link);
   if(structured.length)return structured;
   const organizer=importOrganizer(env,link);
   const fallback=organizer&&organizerEvent(html,link,organizer);
   return fallback?[fallback]:[];
  }))}catch{return json({events:[],reason:'The listing could not be read. Enter any details you can verify.'})}
 }
 const zip=typeof params.zip==='string'?params.zip:'', radius=Number(params.radius||25);
 if(!/^\d{5}$/.test(zip)||![10,25,50,125].includes(radius))return json({error:'Enter a five-digit US ZIP and choose 10, 25, 50 or 125 miles.'},400);
 if(!Object.hasOwn(postal,zip))return json({error:'This ZIP is missing from the current US postal lookup. Try a nearby ZIP or add a listing from a link.'},422);
 const [city,state,lat,lon]=postal[zip],origin=[lat,lon];
 const eligible=sources.filter(s=>miles(origin,s.center)<=radius+s.reach);
 const utcToday=tzDate('UTC'),requested=params.date;
 const distanceInDays=(Date.parse(requested+'T12:00:00Z')-Date.parse(utcToday+'T12:00:00Z'))/86400000;
 if(requested!==undefined&&(typeof requested!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(requested)||!Number.isFinite(distanceInDays)||Math.abs(distanceInDays)>366||
  plus(utcToday,distanceInDays)!==requested))return json({error:'Choose a date within the next year.'},400);
 // Keep a few days of overlap for users near UTC date boundaries and multi-day listings.
 const offset=requested?Math.max(0,Math.floor((distanceInDays-2)/11)*11):0;
 const loads=eligible.map(s=>({name:s.name,load:communityListing(url.origin,s,offset)}));
 const civicFrom=plus(utcToday,offset);
 if(!eligible.length)loads.push({name:'Public civic calendar lookup',load:shared(url.origin,'civic:'+state+':'+city+':'+civicFrom,()=>civicCatalog(city,state,civicFrom,plus(civicFrom,14)))});
 const [responses,pilot]=await Promise.all([Promise.allSettled(loads.map(s=>s.load)),discoverArea({env,city,state,from:civicFrom,to:plus(civicFrom,14)}).catch(()=>({status:'temporary_failure',leads:[]}))]);
 const verified=await verifyDiscovered(pilot.leads,env,url.origin,city,state);
 const report=responses.map((r,i)=>({name:loads[i].name,checked:r.status==='fulfilled'?r.value.checked:null,stale:r.status==='fulfilled'&&!!r.value.stale}));
 if(pilot.checked||pilot.diagnostic)report.push({name:'Web discovery'+(pilot.diagnostic?' ('+pilot.diagnostic+')':''),checked:pilot.checked||null,stale:pilot.status==='temporary_failure'});
 for(const row of verified.rows)if(!report.some(src=>src.name===row.source))report.push({name:row.source,checked:row.checked,stale:verified.unavailable});
 const imageHosts=new Set(String(env.NEAR_IMAGE_HOSTS||'').split(',').map(h=>h.trim().toLowerCase()).filter(Boolean));
 const rows=dedupe([...responses.flatMap(r=>r.status==='fulfilled'?r.value.events:[]),...verified.rows.filter(e=>e.date>=civicFrom&&e.date<plus(civicFrom,14)),...regionalEvents()]).flatMap(e=>{
  const src=eligible.find(s=>s.name===e.source);
  const distance=e.position?miles(origin,e.position):null;
  if(distance!==null?distance>radius:e.organizerCity!==city&&(!src||miles(origin,src.center)>radius))return [];
  return [{...e,image:e.image.startsWith('https:')&&imageHosts.has(new URL(e.image).hostname)?e.image:'',checked:report.find(r=>r.name===e.source)?.checked||undefined,distance:distance===null?null:Math.round(distance*10)/10}];
 }).sort((a,b)=>a.date.localeCompare(b.date)||a.start.localeCompare(b.start)||(a.distance??999)-(b.distance??999));
 const communityCoverage=eligible.length>0||rows.some(e=>e.source==='Public civic calendars');
 const coverage=pilot.status==='temporary_failure'||verified.unavailable||report.some(s=>s.name!=='Web discovery (Missing search configuration)'&&(!s.checked||s.stale))?'temporary_failure':communityCoverage||rows.length?'checked':'unsupported';
 return json({city,state,events:rows,sources:report,communityCoverage,coverage,leads:pilot.leads.filter(lead=>!rows.some(e=>e.url===lead.url))});
}
