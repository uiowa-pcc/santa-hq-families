// Shared local planning boundary; source-owned seasonal progress is never copied.
import {adventures,passportKey,readPassport,writePassport,updatePassport,validPlanDate,localDate} from './winter-passport.js?v=2';
import {loveMissions,loveKey,readLove,saveLove,updateLove,validLovePlan} from './love-club.js?v=1';
import {easterDate} from './spring-data.js?v=1';
export const homePlanKey='wonder-hq-family-plans-v1';
export const homePlanTypes=Object.freeze(['Family activity','Celebration','Birthday','Tradition','To-do','School & activities','Other']);
export const homeIdeas=Object.freeze([
 {id:'walk',title:'A family walk',type:'Family activity',detail:'Pick a familiar route and look for something new.',kind:'Outdoors'},
 {id:'movie',title:'Family movie night',type:'Family activity',detail:'Let someone choose a movie and everyone pick a favorite snack.',kind:'At home'},
 {id:'library',title:'Library adventure',type:'Family activity',detail:'Choose a surprise book to read together.',kind:'Going out'},
 {id:'bake',title:'Bake something together',type:'Family activity',detail:'Pick a simple recipe and take turns helping.',kind:'At home'},
 {id:'park',title:'A playground visit',type:'Family activity',detail:'Try a new park or revisit a favorite.',kind:'Going out'},
 {id:'game',title:'Family game night',type:'Family activity',detail:'Choose a game everyone can play.',kind:'At home'},
 {id:'craft',title:'Make a little masterpiece',type:'Family activity',detail:'Gather whatever art supplies you have and create something together.',kind:'At home'},
 {id:'picnic',title:'A little picnic',type:'Family activity',detail:'Pack a simple snack or make an indoor picnic if the weather is tricky.',kind:'Outdoors'},
 ...[
 {id:'noon-year',title:'Noon Year’s Eve',type:'Celebration',detail:'Count down together at noon or a family-friendly time.',kind:'At home',season:'winter'},
 {id:'year-memories',title:'Our year in memories',type:'Tradition',detail:'Share favorite moments and record them in a family yearbook.',kind:'At home',season:'winter'},
 {id:'first-day',title:'New Year family adventure',type:'Family activity',detail:'Choose a first adventure for the new year.',kind:'Outdoors',season:'winter'}
 ]
].map(Object.freeze));
const homeClean=(v,max)=>typeof v==='string'?v.trim().slice(0,max):'';
const homeValidId=v=>typeof v==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(v);
export const homeValidTime=v=>typeof v==='string'&&/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(v);
export function homeValidDate(v){if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v))return false;const y=Number(v.slice(0,4));if(y<1900||y>2200)return false;const d=new Date(v+'T12:00:00Z');return !isNaN(d.getTime())&&d.toISOString().slice(0,10)===v}
export function homeDate(d=new Date()){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
export function homeShift(date,days){const d=new Date(date+'T12:00:00');d.setDate(d.getDate()+days);return homeDate(d)}
export function homeYearOccurrence(date,year){const [y,m,d]=date.split('-').map(Number);if(year<y)return null;const day=Math.min(d,new Date(year,m,0).getDate());return homeDate(new Date(year,m-1,day,12))}
export function homeIsOccurrence(plan,date){return homeValidDate(date)&&(plan.repeat==='yearly'?homeYearOccurrence(plan.date,Number(date.slice(0,4)))===date:plan.date===date)}
export function normalizeHomePlans(raw){
 if(!Array.isArray(raw))return [];
 const seen=new Set(),out=[];
 for(const rawPlan of raw.slice(0,500)){
  if(!rawPlan||!homeValidId(rawPlan.id)||seen.has(rawPlan.id)||!homeClean(rawPlan.title,100)||!homeValidDate(rawPlan.date))continue;
  seen.add(rawPlan.id);const p={id:rawPlan.id,title:homeClean(rawPlan.title,100),date:rawPlan.date,time:homeValidTime(rawPlan.time)?rawPlan.time:'',type:homePlanTypes.includes(rawPlan.type)?rawPlan.type:'Other',note:homeClean(rawPlan.note,500),repeat:rawPlan.repeat==='yearly'?'yearly':'none',done:[]};
  if(Array.isArray(rawPlan.done))p.done=[...new Set(rawPlan.done.filter(d=>homeIsOccurrence(p,d)))].slice(-301);
  out.push(p)
 }
 return out
}
export function readHomePlans(storage){try{return normalizeHomePlans(JSON.parse(storage.getItem(homePlanKey)||'[]'))}catch{return []}}
export function writeHomePlans(storage,plans){try{storage.setItem(homePlanKey,JSON.stringify(normalizeHomePlans(plans)));return true}catch{return false}}
export function changeHomePlan(plans,action,id,value){
 const out=normalizeHomePlans(plans),idx=out.findIndex(p=>p.id===id);
 if(action==='add'&&idx<0&&out.length<500){const next=normalizeHomePlans([{...value,id,done:[]}]);if(next.length)out.push(next[0])}
 if(action==='edit'&&idx>=0){const p=out[idx],next=normalizeHomePlans([{...p,...value,id,done:p.done}]);if(next.length)out[idx]=next[0]}
 if(action==='delete'&&idx>=0)out.splice(idx,1);
 if(action==='toggle'&&idx>=0&&homeIsOccurrence(out[idx],value)){const p=out[idx];p.done=p.done.includes(value)?p.done.filter(d=>d!==value):[...p.done,value]}
 return out
}
export function homeOccurrences(plans,start,end){
 if(!homeValidDate(start)||!homeValidDate(end)||end<start)return [];
 const items=[];
 for(const p of normalizeHomePlans(plans)){
  const dates=p.repeat==='yearly'?Array.from({length:Number(end.slice(0,4))-Number(start.slice(0,4))+1},(_,i)=>homeYearOccurrence(p.date,Number(start.slice(0,4))+i)):[p.date];
  for(const date of dates)if(date&&date>=start&&date<=end)items.push({key:'home:'+p.id+':'+date,source:'home',id:p.id,title:p.title,date,time:p.time,type:p.type,note:p.note,repeat:p.repeat,done:p.done.includes(date),record:p})
 }
 return items
}
export function seasonalOccurrences(storage,start,end){
 if(!homeValidDate(start)||!homeValidDate(end)||end<start)return [];
 const result=[],startYear=Number(start.slice(0,4)),endYear=Number(end.slice(0,4));
 for(let year=startYear;year<=endYear+1;year++){
  const winter=readPassport(storage,year);
  for(const a of adventures){const p=winter[a.id];if(p?.planDate&&p.planDate>=start&&p.planDate<=end)result.push({key:'winter:'+year+':'+a.id,source:'winter',year,id:a.id,date:p.planDate,title:a.title,type:'Family activity',note:a.description,done:!!p.collectedOn,world:'Winter Wonders',href:'./winter.html'})}
  if(year>endYear)continue;
  const love=readLove(storage,year);
  for(const a of loveMissions){const p=love[a.id];if(p?.planDate&&p.planDate>=start&&p.planDate<=end)result.push({key:'love:'+year+':'+a.id,source:'love',year,id:a.id,date:p.planDate,title:a.title,type:'Family activity',note:a.description,done:!!p.completedOn,world:'Love & Kindness',href:'./love.html'})}
 }
 return result
}
export function changeSeasonalPlan(storage,event,action,value){
 if(!['winter','love'].includes(event?.source)||!Number.isInteger(event.year))return {ok:false,reason:'That activity is no longer available.'};
 const winter=event.source==='winter',state=winter?readPassport(storage,event.year):readLove(storage,event.year),entry=state[event.id];
 if(!entry?.planDate||entry.planDate!==event.date)return {ok:false,reason:'This activity changed. Refresh your calendar and try again.'};
 const valid=winter?validPlanDate:validLovePlan;
 if(action==='move'&&!valid(event.year,value))return {ok:false,reason:winter?'Choose a date from December through March for this winter.':'Choose a date in February for this year.'};
 const actual=action==='toggle'?(winter?(entry.collectedOn?'undo':'collect'):(entry.completedOn?'undo':'complete')):action==='move'?'plan':action==='remove'?'unplan':null;
 if(!actual)return {ok:false,reason:'That action is not available.'};
 const updated=winter?updatePassport(state,event.year,event.id,actual,action==='toggle'?localDate():value):updateLove(state,event.year,event.id,actual,action==='toggle'?localDate():value);
 const ok=winter?writePassport(storage,event.year,updated):saveLove(storage,event.year,updated);
 return ok?{ok:true,key:winter?passportKey(event.year):loveKey(event.year)}:{ok:false,reason:'Device storage is unavailable. The seasonal plan was not changed.'}
}
export function homeObservances(start,end){
 if(!homeValidDate(start)||!homeValidDate(end)||end<start)return [];
 const result=[];
 for(let y=Number(start.slice(0,4));y<=Number(end.slice(0,4));y++){
  const nov1=new Date(y,10,1,12),thanksgiving=1+(4-nov1.getDay()+7)%7+21;
  for(const [date,title] of [[y+'-01-01','New Year’s Day'],[y+'-02-14','Valentine’s Day'],[easterDate(y),'Easter'],[y+'-07-04','Fourth of July'],[y+'-10-31','Halloween'],[y+'-11-'+thanksgiving,'Thanksgiving'],[y+'-12-24','Christmas Eve'],[y+'-12-25','Christmas Day'],[y+'-12-31','New Year’s Eve']])if(date>=start&&date<=end)result.push({key:'holiday:'+date,title,date,source:'holiday',type:'Holiday',done:false})
 }
 return result
}
export function homeCalendarEntries(plans,storage,start,end,includeHolidays=true){
 return [...homeOccurrences(plans,start,end),...seasonalOccurrences(storage,start,end),...(includeHolidays?homeObservances(start,end):[])].sort((a,b)=>a.date.localeCompare(b.date)||Number(a.source==='holiday')-Number(b.source==='holiday')||(a.time||'99:99').localeCompare(b.time||'99:99')||Number(a.done)-Number(b.done)||a.title.localeCompare(b.title))
}
export function homeMonthGrid(date){const d=new Date(date+'T12:00:00'),month=d.getMonth(),first=new Date(d.getFullYear(),month,1,12),start=homeShift(homeDate(first),-first.getDay());return Array.from({length:42},(_,i)=>{const day=homeShift(start,i);return {date:day,inMonth:Number(day.slice(5,7))===month+1}})}
export function homeMoveMonth(date,delta){const d=new Date(date+'T12:00:00'),month=new Date(d.getFullYear(),d.getMonth()+delta,1,12);month.setDate(Math.min(d.getDate(),new Date(month.getFullYear(),month.getMonth()+1,0).getDate()));return homeDate(month)}
