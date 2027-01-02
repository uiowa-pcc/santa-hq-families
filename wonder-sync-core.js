// Public protocol shared by the browser and the Worker. No credentials or persistence.
import {homeDayPrefix,validHomeDaySlot,normalizeHomeDay} from './home-day-core.js';
import {homePlanKey,normalizeHomePlans} from './wonder-planner.js';
import {passportKey,normalizePassport} from './winter-passport.js';
import {loveKey,normalizeLove} from './love-club.js';
import {springKey,normalizeSpring,springDefault} from './spring-data.js';
export const sameWonder=(a,b)=>JSON.stringify(a??null)===JSON.stringify(b??null);
const yearOK=y=>Number.isInteger(y)&&y>=1900&&y<=2200;
const obj=v=>v&&typeof v==='object'&&!Array.isArray(v);
const safeId=/^[a-zA-Z0-9_-]{1,100}$/;
export function wonderGroup(key){
 if(key===homePlanKey)return {kind:'plan'};
 if(typeof key==='string'&&key.startsWith(homeDayPrefix)){const slot=key.slice(homeDayPrefix.length);return validHomeDaySlot(slot)?{kind:'routine',slot}:null;}
 const match=/^wonder-hq-(winter-passport|love-club|spring)-v1:(\d{4})$/.exec(key);
 if(!match||!yearOK(Number(match[2])))return null;
 return {kind:{'winter-passport':'winter','love-club':'love',spring:'spring'}[match[1]],year:Number(match[2])};
}
// null is deletion; undefined is an invalid key/value. Explicit allowlist excludes all private Easter content.
export function cleanWonderRecord(key,value){
 if(typeof key!=='string'||key.length>116)return undefined;
 const [kind,y,id,...extra]=key.split(':');if(extra.length)return undefined;
 if(kind==='plan'&&id===undefined&&safeId.test(y||'')){
  if(value===null)return null;
  if(!obj(value)||value.id!==y)return undefined;
  return normalizeHomePlans([value])[0];
 }
 if(kind==='routine'&&id===undefined&&validHomeDaySlot(y)){if(value===null)return null;return normalizeHomeDay(value,y)||undefined;}
 const year=Number(y);if(!yearOK(year)||String(year)!==y||!safeId.test(id||''))return undefined;
 if(kind==='winter'||kind==='love'){
  const normal=kind==='winter'?normalizePassport:normalizeLove;
  const known=normal({[id]:kind==='winter'?{collectedOn:'2027-01-01'}:{completedOn:'2027-01-01'}},year)[id];
  if(!known)return undefined;
  if(value===null)return null;
  if(!obj(value))return undefined;
  return normal({[id]:value},year)[id];
 }
 if(kind==='spring'&&id==='eggs'){
  if(value===null)return null;
  return Number.isInteger(value)&&value>=0&&value<=4?value:undefined;
 }
 if(kind==='spring'&&id.startsWith('nature-')){
  const nature=id.slice(7);if(!normalizeSpring({nature:[nature]}).nature.includes(nature))return undefined;
  return value===null||value===true?value:undefined;
 }
 return undefined;
}
export function cleanWonderState(raw){
 const out={};if(!obj(raw))return out;
 for(const [k,v] of Object.entries(raw)){const clean=cleanWonderRecord(k,v);if(clean!==undefined&&clean!==null)out[k]=clean}
 return out;
}
export function flattenWonderGroup(key,raw){
 const group=wonderGroup(key);if(!group)return {};
 const {kind,year}=group,out={};
 if(kind==='routine'){const day=normalizeHomeDay(raw,group.slot);if(day)out['routine:'+group.slot]=day;return out}
 if(kind==='plan'){for(const p of normalizeHomePlans(raw))out['plan:'+p.id]=p;return out}
 if(kind==='winter'||kind==='love'){
  const entries=(kind==='winter'?normalizePassport:normalizeLove)(raw,year);
  for(const [id,value] of Object.entries(entries))out[kind+':'+year+':'+id]=value;
 }else{
  const s=normalizeSpring(raw);
  if(s.eggs)out['spring:'+year+':eggs']=s.eggs;
  for(const id of s.nature)out['spring:'+year+':nature-'+id]=true;
 }
 return out;
}
export function inflateWonderGroup(key,records){
 const g=wonderGroup(key);if(!g)return null;
 if(g.kind==='routine')return normalizeHomeDay(records['routine:'+g.slot],g.slot);
 if(g.kind==='plan')return normalizeHomePlans(Object.entries(records).filter(([k])=>k.startsWith('plan:')).map(([,v])=>v));
 const prefix=g.kind+':'+g.year+':',out={};
 if(g.kind==='spring'){
  const s=springDefault();s.eggs=records[prefix+'eggs']??0;
  s.nature=Object.keys(records).filter(k=>k.startsWith(prefix+'nature-')&&records[k]===true).map(k=>k.slice(prefix.length+7));
  return normalizeSpring(s);
 }
 for(const [id,v] of Object.entries(records))if(id.startsWith(prefix))out[id.slice(prefix.length)]=v;
 return out;
}
export function diffWonderGroup(key,before,after){
 const a=flattenWonderGroup(key,before),b=flattenWonderGroup(key,after);
 return [...new Set([...Object.keys(a),...Object.keys(b)])].filter(k=>!sameWonder(a[k],b[k])).map(k=>({key:k,base:a[k]??null,value:b[k]??null}));
}
export function parseWonderPatches(input){
 if(!Array.isArray(input)||!input.length||input.length>100)return null;
 const seen=new Set(),out=[];
 for(const p of input){
  if(!obj(p)||!Object.hasOwn(p,'base')||!Object.hasOwn(p,'value')||seen.has(p.key))return null;
  const base=cleanWonderRecord(p.key,p.base),value=cleanWonderRecord(p.key,p.value);
  if(base===undefined||value===undefined)return null;
  seen.add(p.key);out.push({key:p.key,base,value});
 }
 return out;
}
export function applyWonderPatches(current,patches){
 const conflicts=patches.filter(p=>!sameWonder(current[p.key],p.base)&&!sameWonder(current[p.key],p.value)).map(p=>p.key);
 if(conflicts.length)return {conflicts,records:current};
 const records={...current};for(const p of patches){if(p.value===null)delete records[p.key];else records[p.key]=p.value}
 return {records,conflicts:[]};
}
