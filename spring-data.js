// Independent, device-local spring records. Parent tools are not an authorization boundary.
export const springNature=Object.freeze([
 {id:'blossoms',title:'A blooming tree',hint:'Look for new flower buds or open blossoms. Observe and leave them growing.'},
 {id:'robin',title:'A spring bird',hint:'Watch a bird from a distance. Listen to its song and never disturb a nest.'},
 {id:'puddle',title:'A rainy-day discovery',hint:'Find a puddle or raindrops on leaves with a grown-up. What do you notice?'},
 {id:'seedlings',title:'A tiny new plant',hint:'Find a seedling or fresh green leaf. Draw what is growing.'}
].map(Object.freeze));
export const springEggs=Object.freeze([
 {id:'blossoms',clue:'My egg is hiding where pink flowers open on a tree.',color:'rose'},
 {id:'puddle',clue:'Look where raindrops land and little yellow boots splash.',color:'yellow'},
 {id:'robin',clue:'A little feathered friend sings nearby. Where could my egg be?',color:'blue'},
 {id:'seedlings',clue:'My last egg is near the tiny plants just starting to grow.',color:'lilac'}
].map(Object.freeze));
export const springClues=Object.freeze([
 {id:'books',spot:'Bookshelf',clue:'Where stories wait and pages turn, your next little surprise you’ll earn.'},
 {id:'pillow',spot:'Pillow',clue:'Where you rest your sleepy head, look beside your cozy bed.'},
 {id:'shoes',spot:'Shoe area',clue:'Before we go outside to play, this is where our shoes all stay.'},
 {id:'table',spot:'Dining table',clue:'Where we sit to eat and chat, look close by — imagine that!'},
 {id:'coat',spot:'Coat hooks',clue:'When chilly breezes come our way, this is where our jackets stay.'},
 {id:'basket',spot:'Empty laundry basket',clue:'A basket waits for socks and tees, look nearby if you please.'},
 {id:'door',spot:'Front door (inside)',clue:'Hello, goodbye, we come and go. Look by the door, but stay right home.'},
 {id:'garden',spot:'Garden planter (with adult)',clue:'Where little plants reach for the sun, a spring surprise makes finding fun.'}
].map(Object.freeze));
export const springLetters=Object.freeze([
 {id:'classic',label:'A classic Bunny letter',text:'Happy Easter! What a wonderful little spring adventure we have planned. My bunny helpers and I have been busy getting everything ready. I hope you enjoy finding little surprises, sharing smiles, and making happy memories with your family. Keep being your wonderfully kind self!'},
 {id:'hunt',label:'An egg hunt invitation',text:'Hop, hop, hooray! I have left a little adventure just for you. Follow the clues, look carefully, and remember to take turns and help each other. The best treasure is the fun you have together. Happy Easter!'},
 {id:'blank',label:'Write my own',text:''}
].map(Object.freeze));
const natureIds=new Set(springNature.map(a=>a.id));
const validId=v=>typeof v==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(v);
const cleaned=(v,max)=>typeof v==='string'?v.trim().slice(0,max):'';
export const springKey=y=>'wonder-hq-spring-v1:'+y;
export function springYear(d=new Date()){return d.getFullYear()+(d.getMonth()>=4?1:0)}
export function easterDate(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),month=Math.floor((h+l-7*m+114)/31),day=(h+l-7*m+114)%31+1;return y+'-'+String(month).padStart(2,'0')+'-'+String(day).padStart(2,'0')}
export function springDefault(){return {eggs:0,nature:[],baskets:[],trail:springClues.slice(0,5).map(a=>({...a}))}}
export function normalizeSpring(raw){
 if(!raw||typeof raw!=='object')return springDefault();
 const out=springDefault();
 out.eggs=Number.isInteger(raw.eggs)?Math.max(0,Math.min(springEggs.length,raw.eggs)):0;
 if(Array.isArray(raw.nature))out.nature=[...new Set(raw.nature.filter(id=>natureIds.has(id)))];
 if(Array.isArray(raw.baskets)){const seen=new Set();out.baskets=[];for(const b of raw.baskets.slice(0,20)){if(!b||!validId(b.id)||seen.has(b.id)||!cleaned(b.name,40))continue;seen.add(b.id);const itemIds=new Set();const items=[];for(const item of (Array.isArray(b.items)?b.items:[]).slice(0,50)){if(!item||!validId(item.id)||itemIds.has(item.id)||!cleaned(item.name,100))continue;itemIds.add(item.id);items.push({id:item.id,name:cleaned(item.name,100),done:item.done===true})}out.baskets.push({id:b.id,name:cleaned(b.name,40),items})}}
 if(Array.isArray(raw.trail)){const seen=new Set();out.trail=[];for(const c of raw.trail.slice(0,20)){if(!c||!validId(c.id)||seen.has(c.id)||!cleaned(c.clue,240))continue;seen.add(c.id);out.trail.push({id:c.id,spot:cleaned(c.spot,80),clue:cleaned(c.clue,240)})}}
 return out;
}
export function readSpring(s,y){try{return normalizeSpring(JSON.parse(s.getItem(springKey(y))||'null'))}catch{return springDefault()}}
export function saveSpring(s,y,state){try{s.setItem(springKey(y),JSON.stringify(normalizeSpring(state)));return true}catch{return false}}
export function findSpringEgg(state,id){const p=normalizeSpring(state);if(springEggs[p.eggs]?.id===id)p.eggs++;return p}
export function toggleSpringNature(state,id){const p=normalizeSpring(state);if(!natureIds.has(id))return p;p.nature=p.nature.includes(id)?p.nature.filter(x=>x!==id):[...p.nature,id];return p}
export function changeBasket(state,action,basketId,itemId,value){const p=normalizeSpring(state);const b=p.baskets.find(b=>b.id===basketId);
 if(action==='add-basket'&&!b&&validId(basketId)&&cleaned(value,40)&&p.baskets.length<20)p.baskets.push({id:basketId,name:cleaned(value,40),items:[]});
 if(action==='remove-basket'&&b)p.baskets=p.baskets.filter(x=>x.id!==basketId);
 if(action==='add-item'&&b&&validId(itemId)&&!b.items.some(i=>i.id===itemId)&&cleaned(value,100)&&b.items.length<50)b.items.push({id:itemId,name:cleaned(value,100),done:false});
 if(action==='toggle-item'&&b){const i=b.items.find(i=>i.id===itemId);if(i)i.done=!i.done}
 if(action==='remove-item'&&b)b.items=b.items.filter(i=>i.id!==itemId);
 return p
}
export function changeTrail(state,action,id,value){const p=normalizeSpring(state),idx=p.trail.findIndex(c=>c.id===id);
 if(action==='reset')p.trail=springDefault().trail;
 if(action==='add'&&idx<0&&validId(id)&&value&&cleaned(value.clue,240)&&p.trail.length<20)p.trail.push({id,spot:cleaned(value.spot,80),clue:cleaned(value.clue,240)});
 if(action==='edit'&&idx>=0&&value&&cleaned(value.clue,240))p.trail[idx]={id,spot:cleaned(value.spot,80),clue:cleaned(value.clue,240)};
 if(action==='remove'&&idx>=0)p.trail.splice(idx,1);
 if((action==='up'||action==='down')&&idx>=0){const end=idx+(action==='up'?-1:1);if(end>=0&&end<p.trail.length)[p.trail[idx],p.trail[end]]=[p.trail[end],p.trail[idx]]}
 return p
}
