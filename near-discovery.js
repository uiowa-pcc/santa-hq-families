// Provider candidates are kept separate from confirmed organizer records.
const SEARCH='https://api.search.brave.com/res/v1/web/search';
const CACHE_SECONDS=7*86400;
const pending=new Map();
const month='January February March April May June July August September October November December'.split(' ');
const seasonal=/christmas|holiday|winterfest|winter walk|nutcracker|santa|lighted parade|tree lighting|hanukkah|gingerbread/i;
function publicListing(value){
 try{
  const url=new URL(value);
  if(url.protocol==='https:'&&!url.username&&!url.password&&!url.port&&url.hostname.includes('.')&&!/^\d/.test(url.hostname))return url;
 }catch{}
 return null;
}
function dateIn(text){
 const match=text.match(/\b(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\.?\s+(\d{1,2}),?\s+(20\d{2})\b/i);
 const numeric=text.match(/\b(\d{1,2})\/(\d{1,2})\/(20\d{2})\b/);
 const standard=text.match(/\b(20\d{2})-(\d{2})-(\d{2})\b/);
 if(!match&&!numeric&&!standard)return '';
 const m=match?month.findIndex(name=>name.toLowerCase().startsWith(match[1].toLowerCase().slice(0,3)))+1:Number(numeric?.[1]||standard?.[2]);
 const iso=(match?.[3]||numeric?.[3]||standard[1])+'-'+String(m).padStart(2,'0')+'-'+(match?.[2]||numeric?.[2]||standard[3]).padStart(2,'0');
 const time=Date.parse(iso);
 return m&&Number.isFinite(time)&&new Date(time).toISOString().slice(0,10)===iso?iso:'';
}
function plain(text){return String(text||'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim().slice(0,1000)}
export function indexedLeads(results,city,state,from,to){
 const seen=new Set();
 return results.flatMap(row=>{
  const url=publicListing(row.url),title=plain(row.title),summary=plain(row.description);
  if(!url||!title||!seasonal.test(title+' '+summary))return [];
  const eventPath=/\/events?\/|\/eventcalendar\/|\/do\//i.test(url.pathname);
  const namedEvent=/parade|winter walk|winterfest|nutcracker|tree lighting|holiday (?:fest|market)|christmas (?:market|concert)/i.test(title);
  if(!eventPath&&!namedEvent)return [];
  const date=dateIn(summary)||dateIn(title);
  const id=url.origin+url.pathname.replace(/\/$/,'');
  if(seen.has(id)||(date&&(date<from||date>=to)))return [];
  const localText=(title+' '+summary+' '+url.hostname.replace(/[^a-z]/gi,' ')).toLowerCase();
  const locality=city.toLowerCase();
  const local=localText.includes(locality)||url.hostname.toLowerCase().includes(locality.replace(/[^a-z]/g,''));
  const official=/\.gov$|\.edu$|^visit|^www\.visit|^travel|^www\.travel/i.test(url.hostname);
  if(!date&&(!namedEvent||!local||(!official&&!localText.includes(locality+'\u2019s')&&!localText.includes(locality+' '))))return [];
  seen.add(id);
  return [{title,summary,date,url:url.href,source:url.hostname,location:city+', '+state}];
 }).sort((a,b)=>Number(!a.date)-Number(!b.date)).slice(0,8);
}
export async function discoverArea({env,city,state,from,to,fetcher=fetch}){
 // Enable only on a provider account with billing disabled or a hard prepaid cap.
 const searchKey=String(env.NEAR_SEARCH_KEY||'').trim();
 if(!searchKey||!env.NEAR_DISCOVERY_CACHE)return {status:'unsupported',leads:[],diagnostic:'Missing search configuration'};
 if(!/^[!-~]+$/.test(searchKey))return {status:'temporary_failure',leads:[],diagnostic:'Search key contains whitespace or invalid characters'};
 const area=state+':'+city.toLowerCase();
 const key='discovery:v1:'+area;
 if(pending.has(key))return pending.get(key);
 const lookup=(async()=>{
  let cached;
  try{cached=await env.NEAR_DISCOVERY_CACHE.get(key,'json')}catch{return {status:'temporary_failure',leads:[],diagnostic:'Cache read failed'}}
  const now=Date.now();
  const finish=(data,status)=>({status,checked:data.checked,leads:indexedLeads(data.results,city,state,from,to)});
  if(cached&&now-cached.checked<(cached.partial?15*60000:6*3600000))return {...finish(cached,cached.partial?'temporary_failure':'checked'),...(cached.diagnostic?{diagnostic:cached.diagnostic}:{})};
  const queries=[
   city+' '+state+' '+from.slice(0,4)+' Christmas holiday events city tourism official calendar',
   city+' '+state+' '+from.slice(0,4)+' holiday family free events library museum community calendar',
  ];
  const results=[];
  let diagnostic='';
  for(const q of queries){
   try{
    const url=new URL(SEARCH);url.search=new URLSearchParams({q,count:'8',country:'us',search_lang:'en'});
    const response=await fetcher(url,{redirect:'manual',signal:AbortSignal.timeout(4500),headers:{accept:'application/json','X-Subscription-Token':searchKey}});
    if(!response.ok){diagnostic='Provider HTTP '+response.status;break;}
    let body;
    try{body=await response.json()}catch{diagnostic='Provider returned invalid JSON';break}
    results.push(Array.isArray(body.web?.results)?body.web.results.slice(0,8):[]);
   }catch(error){diagnostic=['AbortError','TimeoutError'].includes(error?.name)?'Provider request timed out':'Provider connection failed';break}
  }
  if(!results.length)return cached&&now-cached.checked<86400000?{...finish(cached,'temporary_failure'),diagnostic}:{status:'temporary_failure',leads:[],diagnostic};
  const data={checked:now,partial:results.length!==queries.length,diagnostic,results:results.flat().map(({url,title,description})=>({url:String(url||'').slice(0,1500),title:plain(title),description:plain(description)}))};
  await env.NEAR_DISCOVERY_CACHE.put(key,JSON.stringify(data),{expirationTtl:CACHE_SECONDS}).catch(()=>{});
  return {...finish(data,results.length===queries.length?'checked':'temporary_failure'),...(diagnostic?{diagnostic}:{})};
 })();
 pending.set(key,lookup);
 try{return await lookup}finally{pending.delete(key)}
}
