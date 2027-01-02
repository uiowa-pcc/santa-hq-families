import './calendar-core.js';
import names from './calendar-names.js';
import './tradition-tools.js';
import './tradition-catalog.js';
import './tradition-planners.js';
import {projectFamilyProfile} from './family-access.js';
const activityNames={...names,...Object.fromEntries(globalThis.SantaTraditions.standalone
 .filter(a=>a.category!=='Memory-Making').map(a=>[a.key,a.name]))};
const {rows,ics,hash,categories,category}=globalThis.HQCalendar;
export const sharedCalendarRows=(profile,zone,year)=>rows(projectFamilyProfile(profile,false),activityNames,zone,year);
export async function calendarApi({request,db,path,family,verified}){
 const headers={'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow'};
 const reply=(body,status=200)=>Response.json(body,{status,headers});
 const match=path.match(/^\/api\/calendar\/([0-9a-f]{64})\.ics$/);
 if(!match&&!verified)return reply({error:'Verify your grown-up account in Surprises first.'},403);
 if(match&&request.method!=='GET')return reply({},405);
 const link=match?await db.prepare('SELECT * FROM family_calendar_links WHERE token_hash=?').bind(await hash(match[1])).first():
  await db.prepare('SELECT * FROM family_calendar_links WHERE household_id=?').bind(family).first();
 if(match&&!link)return reply({},404);
 const body=request.method==='POST'?await request.json().catch(()=>null):{};
 if(!body)return reply({},400);
 if(body.action==='disconnect'){
  const result=await db.prepare('DELETE FROM family_calendar_links WHERE household_id=? AND revision=?').bind(family,body.revision||0).run();
  return result.meta.changes?reply({ok:true}):reply({error:'Reopen the calendar to check the current link.'},409);
 }
 const record=await db.prepare("SELECT data,updated_at FROM records WHERE household_id=? AND kind='profile' AND id='main' AND deleted=0").bind(match?link.household_id:family).first();
 const zone=match?link.zone:link?.zone||body.zone||'UTC',year=match?link.season:body.year||link?.season||new Date().getUTCFullYear();
 if(!Number.isInteger(year)||year<2000||year>2200)return reply({},400);
 try{new Intl.DateTimeFormat('en',{timeZone:zone})}catch{return reply({},400)}
 const all=rows(projectFamilyProfile(JSON.parse(record?.data||'{}'),false),activityNames,zone,year);
 const saved=JSON.parse(link?.selection||'[]');
 const {ids,follow,exclude=[]}=Array.isArray(saved)?{ids:saved,follow:[]} : saved;
 if(match){
  const selected=all.filter(r=>!exclude.includes(r.id)&&(ids.includes(r.id)||follow.includes(category(r))));
  return new Response(await ics(selected,link.household_id,Math.max(record?.updated_at||0,link.revision)),{headers:{...headers,'Content-Type':'text/calendar; charset=utf-8'}});
 }
 if(body.action==='preview')return reply({all,ids,follow,exclude,zone,revision:link?.revision||0});
 if(!['connect','update'].includes(body.action)||!Array.isArray(body.selection))return reply({},400);
 const requested=body.follow??[];
 if(!Array.isArray(requested)||requested.some(key=>!Object.hasOwn(categories,key)))return reply({},400);
 const nextFollow=Object.keys(categories).filter(key=>requested.includes(key));
 const exclusions=body.exclude??[];
 if(!Array.isArray(exclusions)||exclusions.length>2000||exclusions.some(id=>typeof id!=='string'||id.length>240))return reply({},400);
 const nextExclude=[...new Set(exclusions.filter(id=>exclude.includes(id)||all.some(row=>row.id===id&&nextFollow.includes(category(row)))))];
 const selected=all.filter(r=>body.selection.some(s=>s?.id===r.id));
 if((!selected.length&&!nextFollow.length)||JSON.stringify(selected)!==JSON.stringify(body.selection))return reply({error:'Plans changed. Reopen the calendar to review.'},409);
 await ics(all.filter(r=>!nextExclude.includes(r.id)&&(selected.includes(r)||nextFollow.includes(category(r)))),family);
 const revision=Math.max(Date.now(),Number(link?.revision||0)+1),selection=JSON.stringify({ids:selected.map(r=>r.id),follow:nextFollow,exclude:nextExclude});
 const token=Array.from(crypto.getRandomValues(new Uint8Array(32)),b=>b.toString(16).padStart(2,'0')).join('');
 const tokenHash=body.action==='update'?link?.token_hash:await hash(token);
 if(!tokenHash||body.revision!==(link?.revision||0))return reply({error:'Reopen the calendar to refresh the link.'},409);
 const result=await db.prepare(`INSERT INTO family_calendar_links(household_id,token_hash,selection,zone,season,revision)
  SELECT ?,?,?,?,?,? WHERE ?=0 OR EXISTS(SELECT 1 FROM family_calendar_links WHERE household_id=? AND revision=?)
  ON CONFLICT(household_id) DO UPDATE SET token_hash=excluded.token_hash,selection=excluded.selection,zone=excluded.zone,season=excluded.season,revision=excluded.revision
  WHERE family_calendar_links.revision=?`).bind(family,tokenHash,selection,zone,year,revision,body.revision,family,body.revision,body.revision).run();
 if(!result.meta.changes)return reply({error:'Calendar changed. Reopen to review.'},409);
 return reply({revision,url:body.action==='connect'?new URL(request.url).origin+'/api/calendar/'+token+'.ics':''});
}
