import {cleanWonderState,parseWonderPatches,applyWonderPatches,sameWonder} from './wonder-sync-core.js';
import {sharedCalendarRows} from './calendar-api.js';
const MAX_BYTES=600000;
export async function wonderApi({path,method,request,db,family,scope,householdName,access,profile,json,error,bodyJSON}){
 if(path!=='/api/wonder/state')return error('Not found.',404);
 const read=async()=>db.prepare('SELECT revision,data FROM wonder_family_state WHERE household_id=?').bind(family).first();
 const state=row=>cleanWonderState(JSON.parse(row?.data||'{}'));
 if(method==='GET'){
  let row;
  try{row=await read()}catch(e){if(/no such table/i.test(String(e)))return error('Wonder family sync is not ready yet.',503);throw e}
  const yr=Number(profile.holidayPlans?.year),year=Number.isInteger(yr)&&yr>=2000&&yr<=2200?yr:new Date().getUTCFullYear();
  const christmas=sharedCalendarRows(profile,'UTC',year).map(r=>({id:r.id,title:r.title,date:r.date,time:r.time,group:r.group})).slice(0,1000);
  return json({scope,householdName,access:access?{pinSet:!!access.pinSet,unlocked:!!access.unlocked}:null,records:state(row),christmas});
 }
 const body=await bodyJSON(request);
 if(body.scope!==scope)return error('Your family account changed. Sign in again.',403);
 const patches=parseWonderPatches(body.patches);if(!patches)return error('Invalid Wonder update.',400);
 for(let i=0;i<5;i++){
  const row=await read(),current=state(row);
  const {conflicts,records}=applyWonderPatches(current,patches);
  if(conflicts.length)return json({error:'Another device changed these plans.',scope,records:current,conflicts},409);
  if(sameWonder(current,records))return json({ok:true,scope,records:current});
  if(Object.keys(records).length>2000||Object.keys(records).filter(k=>k.startsWith('plan:')).length>500||new TextEncoder().encode(JSON.stringify(records)).length>MAX_BYTES)return error('Wonder HQ storage is full. Remove an old plan before saving.',413);
  const data=JSON.stringify(records),now=Date.now();
  const result=row?await db.prepare('UPDATE wonder_family_state SET revision=revision+1,data=?,updated_at=? WHERE household_id=? AND revision=?').bind(data,now,family,row.revision).run():
   await db.prepare('INSERT INTO wonder_family_state(household_id,revision,data,updated_at) VALUES(?,1,?,?) ON CONFLICT(household_id) DO NOTHING').bind(family,data,now).run();
  if(result.meta.changes)return json({ok:true,scope,records});
 }
 return error('Your family is saving another change. Retry in a moment.',409);
}
