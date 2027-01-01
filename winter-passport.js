// Winter adventure passport: local-only, non-identifying records, separate by season year.
export const adventures=Object.freeze([
 {id:'cocoa-cafe',title:'Snow-day café',kind:'At home',time:'20–30 min',description:'Create a little cocoa café together. Set out mugs and toppings, make a menu, and let the kids take turns being the café host.',supplies:'Mugs, cocoa, toppings, paper for a menu'},
 {id:'color-hunt',title:'Winter color hunt',kind:'Outdoors',time:'15–30 min',description:'Bundle up and search for something white, green, red, brown and sparkly. Choose a favorite find or take a photo just for your family.',supplies:'Warm layers; optional camera'},
 {id:'reading-nook',title:'Blanket reading nook',kind:'At home',time:'20 min',description:'Build a cozy nook with blankets and pillows, pick a stack of books, and read together by a flashlight or lamp.',supplies:'Blankets, pillows, favorite books'},
 {id:'library-surprise',title:'Library surprise',kind:'Going out',time:'30–60 min',description:'Visit the library and let everyone choose a mystery book, then share a favorite page at home.',supplies:'Library card, if needed'},
 {id:'winter-postcard',title:'A winter postcard',kind:'At home',time:'15–25 min',description:'Draw a favorite winter memory on a postcard, add a little message, and give or mail it to someone who would love a surprise.',supplies:'Paper, crayons or markers; optional envelope'},
 {id:'snowball-toss',title:'Indoor snowball toss',kind:'At home',time:'10–20 min',description:'Make soft pretend snowballs from rolled socks or paper and take turns tossing them into a basket. Move closer or farther apart for a family challenge.',supplies:'Rolled socks or paper, basket'},
 {id:'winter-ride',title:'Snowy adventure',kind:'Outdoors',time:'20–45 min',description:'Go for a winter walk or enjoy a safe, supervised sledding outing when conditions allow. Look for animal tracks and listen for winter sounds. No snow? Make it a nature walk.',supplies:'Warm layers; sled only if conditions are safe'},
 {id:'game-night',title:'Cozy game night',kind:'At home',time:'20–40 min',description:'Let the kids pick a favorite family game, put on cozy socks, and make time for one round together.',supplies:'A favorite game, cards, or a simple homemade game'},
 {id:'new-year-countdown',topic:'new-year',art:'daybook-activity',title:'Noon Year’s Eve',kind:'At home',time:'15–30 min',description:'Make your own countdown clock, pick a favorite song, count down to noon (or another time before bedtime), and celebrate with a dance party and a family toast.',supplies:'Paper, crayons, a clock or timer, favorite drinks'},
 {id:'new-year-memory',topic:'new-year',art:'daybook-notebook',title:'Our year in memories',kind:'At home',time:'20–30 min',description:'Look back through family photos, ask everyone for a favorite moment from the year, then draw or write them in a little family yearbook.',supplies:'Paper or notebook, crayons, optional photos'},
 {id:'new-year-wish',topic:'new-year',art:'daybook-envelope',title:'A letter to next year',kind:'At home',time:'15–20 min',description:'Write or draw hopes for the coming year, seal the letters in envelopes, and choose a day to open them together next December.',supplies:'Paper, crayons, envelopes'},
 {id:'new-year-bucket',topic:'new-year',art:'daybook-postcards',title:'Family adventure wishlist',kind:'At home',time:'15–25 min',description:'Let everyone choose one place to visit or activity to try in the new year. Draw your ideas on little cards, then choose a first adventure and add it to your calendar.',supplies:'Paper, markers or crayons'},
 {id:'new-year-first-walk',topic:'new-year',art:'winter-stamp-winter-ride',title:'First-day adventure',kind:'Outdoors',time:'20–40 min',description:'Begin the year with a family walk. Find something new, take one family picture if you like, and decide on a small adventure to look forward to.',supplies:'Warm layers; optional camera'}
].map(a=>Object.freeze({...a,topic:a.topic||'winter'})));
const ids=new Set(adventures.map(a=>a.id));
export const passportKey=year=>'wonder-hq-winter-passport-v1:'+year;
export function localDate(date=new Date()){return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-')}
export function defaultWinterYear(date=new Date()){return date.getFullYear()+(date.getMonth()>=3?1:0)}
export function winterBounds(year){return {min:(year-1)+'-12-01',max:year+'-03-31'}}
export function isDate(value){
 if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;
 const [y,m,d]=value.split('-').map(Number);const dt=new Date(Date.UTC(y,m-1,d));
 return dt.getUTCFullYear()===y&&dt.getUTCMonth()===m-1&&dt.getUTCDate()===d;
}
export function validPlanDate(year,date){const {min,max}=winterBounds(year);return isDate(date)&&date>=min&&date<=max}
export function normalizePassport(input,year){
 const state={};if(!input||typeof input!=='object')return state;
 for(const id of ids){
  const raw=input[id];if(!raw||typeof raw!=='object')continue;
  const entry={};
  if(validPlanDate(year,raw.planDate))entry.planDate=raw.planDate;
  if(isDate(raw.collectedOn))entry.collectedOn=raw.collectedOn;
  if(entry.planDate||entry.collectedOn)state[id]=entry;
 }
 return state;
}
export function readPassport(storage,year){try{return normalizePassport(JSON.parse(storage.getItem(passportKey(year))||'{}'),year)}catch{return {}}}
export function writePassport(storage,year,state){try{storage.setItem(passportKey(year),JSON.stringify(normalizePassport(state,year)));return true}catch{return false}}
export function updatePassport(state,year,id,action,value){
 if(!ids.has(id))return normalizePassport(state,year);
 const result=normalizePassport(state,year);const entry={...(result[id]||{})};
 if(action==='plan'&&validPlanDate(year,value))entry.planDate=value;
 if(action==='unplan')delete entry.planDate;
 if(action==='collect'&&isDate(value))entry.collectedOn=value;
 if(action==='undo')delete entry.collectedOn;
 if(entry.planDate||entry.collectedOn)result[id]=entry;else delete result[id];
 return result;
}
export function progress(state){return adventures.reduce((n,a)=>n+(state[a.id]?.collectedOn?1:0),0)}
export function plannedAdventures(state){return adventures.filter(a=>state[a.id]?.planDate&&!state[a.id]?.collectedOn).sort((a,b)=>state[a.id].planDate.localeCompare(state[b.id].planDate)||a.title.localeCompare(b.title))}
export function filteredAdventures(state,status='all',kind='all',topic='all'){
 return adventures.filter(a=>(topic==='all'||a.topic===topic)&&(kind==='all'||a.kind===kind)&&(status==='all'||(status==='collected'?!!state[a.id]?.collectedOn:!state[a.id]?.collectedOn)));
}
