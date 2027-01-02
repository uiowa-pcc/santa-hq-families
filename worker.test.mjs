import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';
import worker from './worker.js';
const root=path.dirname(fileURLToPath(import.meta.url));
let preAwards;
const sql=new DatabaseSync(':memory:');sql.exec(readFileSync(path.join(root,'0001_multifamily.sql'),'utf8'));sql.exec(readFileSync(path.join(root,'0002_account_security.sql'),'utf8'));
class D1Statement {
 constructor(text,args=[]){this.text=text;this.args=args}
 bind(...args){return new D1Statement(this.text,args)}
 async first(){return sql.prepare(this.text).get(...this.args)||null}
 async all(){return {results:sql.prepare(this.text).all(...this.args)}}
 async run(){const r=sql.prepare(this.text).run(...this.args);return {meta:{changes:r.changes}}}
}
const env={DB:{prepare:s=>new D1Statement(s),batch:async statements=>{
 sql.exec('BEGIN');try{const r=[];for(const s of statements)r.push(await s.run());sql.exec('COMMIT');return r}catch(e){sql.exec('ROLLBACK');throw e}
}},PASSWORD_PEPPER:'long-test-only-secret-string',ASSETS:{fetch:async()=>new Response('ok')}};
const BASE='https://santa.test';
async function api(route,body,token,origin=BASE,ip){
 const headers=ip?{'CF-Connecting-IP':ip}:{};if(token)headers.Cookie=`__Host-santa_session=${token}`;
 if(body!==undefined){headers.Origin=origin;headers['Content-Type']='application/json'}
 const r=await worker.fetch(new Request(BASE+route,{method:body===undefined?'GET':'POST',headers,body:body===undefined?undefined:JSON.stringify(body)}),env);
 let data;try{data=await r.json()}catch{data={}}
 const ck=r.headers.get('Set-Cookie')?.match(/__Host-santa_session=([a-f0-9]{64})/)?.[1];
 return {status:r.status,data,token:ck};
}
for(const [name,adults,children] of [
 ['solo',[],[]],['adults',[{id:'adult-avery',name:'Avery'},{id:'adult-jordan',name:'Jordan'}],[]],['family',['Avery'],[{id:'1',name:'Sam',icon:'star',budget:0}]]
]){
 const signup=await api('/api/auth/register',{email:name+'-onboarding@example.org',password:'welcome-test-password',deferSurprisesSetup:true,adults,children},null,BASE,'198.51.100.32');
 assert.equal(signup.status,201,JSON.stringify(signup.data));
 assert.deepEqual(signup.data.profile.adults.map(person=>person.name),adults.map(person=>person.name??person));
 assert.equal(new Set(signup.data.profile.adults.map(person=>person.id)).size,adults.length);
 assert.deepEqual(signup.data.profile.children,children);
 assert.equal(signup.data.profile.child1,children[0]?.name||'');
 assert.equal(signup.data.profile.budget1,0);
}
const a=await api('/api/auth/register',{email:'a@example.org',password:'very-secure-strong-password',familyName:'Family Alpha',child1:'Riley',child2:'Quinn',budget1:200,budget2:300});
assert.equal(a.status,201,JSON.stringify(a));assert(a.token);
assert.equal(a.data.profile.child1,'Riley');
const b=await api('/api/auth/register',{email:'b@example.org',password:'another-very-secure-password',familyName:'Family Beta',child1:'Will',child2:'Jane'});
assert.equal(b.status,201,JSON.stringify(b));assert(b.token);
assert.notEqual(a.data.family.id,b.data.family.id);
const rejected=await api('/api/private/state');assert.equal(rejected.status,401);
assert.equal((await api('/api/private/write',{kind:'gift',id:'both-households-same-id',data:{id:'both-households-same-id',name:'Alpha Secret',status:'Idea',price:99,notes:'Secret hiding place'},deleted:false},a.token)).status,200);
assert.equal((await api('/api/private/write',{kind:'gift',id:'both-households-same-id',data:{id:'both-households-same-id',name:'Beta Secret',price:22},deleted:false},b.token)).status,200);
let x=await api('/api/private/state',undefined,a.token);assert.equal(x.data.records.find(r=>r.kind==='gift').data.name,'Alpha Secret');
x=await api('/api/private/state',undefined,b.token);assert.equal(x.data.records.find(r=>r.kind==='gift').data.name,'Beta Secret');
assert.equal((await api('/api/private/write',{kind:'gift',id:'bad',data:{id:'bad',name:'attack'}},a.token,'https://evil.example')).status,403);
const iv=await api('/api/auth/invite',{},a.token);assert.equal(iv.status,200,JSON.stringify(iv));
const inviteToken=new URL(iv.data.inviteUrl).searchParams.get('invite');
const c=await api('/api/auth/register',{email:'caregiver@example.org',password:'third-secure-long-password',invite:inviteToken});
assert.equal(c.status,201,JSON.stringify(c));assert.equal(c.data.family.id,a.data.family.id);
assert.equal((await api('/api/auth/register',{email:'another@example.org',password:'another-strong-password',invite:inviteToken})).status,400);
assert.equal((await api('/api/auth/invite',{},c.token)).status,403);
const p=await api('/api/family/publish',{ideas:['both-households-same-id'],bag:[]},a.token);assert.equal(p.status,200,JSON.stringify(p));
const publicResult=await api('/api/public/list?share='+p.data.shareId);
assert.equal(publicResult.status,200);assert.equal(publicResult.data.list.ideas[0].name,'Alpha Secret');
assert.equal(publicResult.data.list.ideas[0].price,undefined);
const withPrice=await api('/api/family/publish',{ideas:['both-households-same-id'],includePrices:true},a.token);
assert.equal(withPrice.data.shareId,p.data.shareId);
assert.equal(withPrice.data.list.ideas[0].price,99);
assert(!JSON.stringify(withPrice.data.list).includes('Secret hiding place'));
assert(!JSON.stringify(publicResult.data).includes('Secret hiding place'));
const claim=await api('/api/public/claim',{share:p.data.shareId,giftId:'both-households-same-id',name:'Grandma'});assert.equal(claim.status,200,JSON.stringify(claim));
assert.equal((await api('/api/public/claim',{share:p.data.shareId,giftId:'both-households-same-id',name:'Aunt'})).status,409);
assert.deepEqual((await api('/api/private/state',undefined,a.token)).data.claimedGiftIds,['both-households-same-id']);
assert.deepEqual((await api('/api/private/state',undefined,b.token)).data.claimedGiftIds,[]);
assert.deepEqual((await api('/api/private/state?view=shared',undefined,a.token)).data.claimedGiftIds,[]);
const claimedGuide=await api('/api/public/list?share='+p.data.shareId);
assert.deepEqual(claimedGuide.data.claims,[{gift_id:'both-households-same-id'}]);
{
 const giftId='both-households-same-id',share=p.data.shareId;
 assert(!JSON.stringify(claimedGuide.data).includes('Grandma'));
 assert(!JSON.stringify(claimedGuide.data).includes(claim.data.token));
 assert.equal(claimedGuide.data.versions[giftId],claim.data.version);
 const undo=token=>api('/api/public/unclaim',{giftId,share,token});
 assert.equal((await undo(undefined)).status,403);
 assert.equal((await undo('0'.repeat(64))).status,409);
 assert.equal((await undo(claim.data.token)).status,200);
 const replacement=await api('/api/public/claim',{share,giftId,name:'New relative'});
 assert.equal(replacement.status,200);
 assert.equal((await undo(claim.data.token)).status,409);
 assert.equal((await api('/api/family/list',undefined,a.token)).data.claims[0].name,'New relative');
 assert.equal((await undo(replacement.data.token)).status,200);
}

assert.equal((await api('/api/family/list',undefined,b.token)).data.list,null);
const settingsWrite=await api('/api/private/write',{kind:'profile',id:'main',data:{familyName:'Family Alpha',child1:'Riley',child2:'Quinn',budget1:250,budget2:200,traditions:[{id:'t1',name:'Gingerbread house'}]},deleted:false},a.token);
assert.equal(settingsWrite.status,200);
// The editor and publish endpoint share the projection, and the public endpoint
// serves only the last published snapshot.
const guidePhoto='data:image/jpeg;base64,/9j/AA==';
const profileDraft={familyName:'Family Alpha',budget1:250,grownupPin:'7539',children:[
 {id:'1',name:'Riley',shareFavorites:true,guideSharePhotos:true,guideAge:'7',guideIntro:'Public draft bio',guidePhoto,guideInterests:[{label:'Ballet',photo:guidePhoto}],guideColors:[{label:'Rose'}],clothingSize:'7–8',privateNote:'Private profile note'},
 {id:'2',name:'Quinn',shareFavorites:false,guideIntro:'Hidden sibling bio'}]};
const guideGift={id:'photo-test',status:'Idea',name:'Visible test gift',kid:'1',image:'https://example.org/photo.webp',price:23,link:'https://example.org/shop',notes:'Hidden buyer note',store:'Private store'};
assert.equal((await api('/api/private/write',{kind:'profile',id:'main',data:{...profileDraft,traditions:[{id:'t1',name:'Gingerbread house'}]},deleted:false},a.token)).status,200);
assert.equal((await api('/api/private/write',{kind:'gift',id:guideGift.id,data:guideGift,deleted:false},a.token)).status,200);
let snapshot=(await api('/api/public/list?share='+p.data.shareId)).data.list;
assert(!snapshot.profiles.length);
assert(!snapshot.ideas.some(g=>g.id===guideGift.id));
assert.equal((await api('/api/public/claim',{share:p.data.shareId,giftId:guideGift.id,name:'Test Relative'})).status,404);
const outsideRecipient={id:'teacher-test',name:'Teacher',otherGiftKind:'recipient'};
const giftWrite=(gift,token=a.token)=>api('/api/private/write',{kind:'gift',id:gift.id,data:gift},token);
assert.equal((await giftWrite(outsideRecipient)).status,200);
assert.equal((await giftWrite(outsideRecipient,b.token)).status,200);
const outsideGift={...guideGift,id:'other-gift-test',name:'Private teacher gift',otherGiftKind:'gift',otherRecipientId:'teacher-test'};
assert.equal((await api('/api/private/write',{kind:'gift',id:outsideGift.id,data:outsideGift,deleted:false},a.token)).status,200);
{
 const body={ideas:[guideGift.id,outsideGift.id],recipients:['1']};
 const listed=await api('/api/family/publish',body,a.token);
 assert.equal(listed.data.shareId,p.data.shareId);
 assert.deepEqual(listed.data.list.children.map(c=>c.id),['1']);
 assert(!JSON.stringify(listed.data.list).includes('Quinn'));
 assert.deepEqual(listed.data.list.ideas.map(g=>g.id),[guideGift.id]);
 const omitted=await api('/api/family/publish',{...body,recipients:['2']},a.token);
 assert.deepEqual(omitted.data.list.ideas,[]);
 assert.deepEqual(omitted.data.list.profiles,[]);
 assert.equal((await api('/api/family/publish',{...body,previewHash:'stale'},a.token)).status,409);
 assert.deepEqual((await api('/api/public/list?share='+p.data.shareId)).data.list,omitted.data.list);
 console.log('PASS: selected recipients only, stale preview blocked, private claims and scoped undo.');
}
const published=await api('/api/family/publish',{ideas:[guideGift.id,outsideGift.id],includePrices:true,includeProductPhotos:true},a.token);
assert(!published.data.list.ideas.some(gift=>gift.id===outsideGift.id));
const activeGifts=async token=>(await api('/api/private/state',undefined,token)).data.records.filter(row=>row.kind==='gift'&&!row.deleted);
assert((await activeGifts(a.token)).some(row=>row.id===outsideGift.id));
assert.equal((await giftWrite(outsideGift,b.token)).status,200);
assert.equal((await api('/api/private/write',{kind:'gift',id:outsideRecipient.id,deleted:true},a.token)).status,200);
assert.equal((await giftWrite(outsideGift)).status,200); // a queued edit after removal cannot resurrect the gift
const afterRemoval=await activeGifts(a.token);
assert(!afterRemoval.some(row=>[outsideGift.id,outsideRecipient.id].includes(row.id)));
assert(afterRemoval.some(row=>row.id===guideGift.id));
assert((await activeGifts(b.token)).some(row=>row.id===outsideGift.id));

assert.equal(published.data.shareId,p.data.shareId);
snapshot=(await api('/api/public/list?share='+p.data.shareId)).data.list;
assert.deepEqual(snapshot,published.data.list);
assert.equal(snapshot.profiles[0].photo,guidePhoto);
assert.equal(snapshot.profiles[0].guideInterests[0].photo,guidePhoto);
assert.equal(snapshot.ideas[0].price,23);
assert.equal(snapshot.ideas[0].image,guideGift.image);
assert.equal(snapshot.profiles.length,1);
for(const secret of ['Hidden sibling bio','Hidden buyer note','Private profile note','Private store','7539','budget1','traditions'])assert(!JSON.stringify(snapshot).includes(secret));
profileDraft.children[0].guideSharePhotos=false;
assert.equal((await api('/api/private/write',{kind:'profile',id:'main',data:{...profileDraft,traditions:[{id:'t1',name:'Gingerbread house'}]},deleted:false},a.token)).status,200);
assert.equal((await api('/api/public/list?share='+p.data.shareId)).data.list.profiles[0].photo,guidePhoto);
await api('/api/family/publish',{ideas:[guideGift.id]},a.token);
snapshot=(await api('/api/public/list?share='+p.data.shareId)).data.list;
assert.deepEqual(snapshot.ideas,[{id:guideGift.id,name:guideGift.name,recipient:'1',placement:'undecided',link:guideGift.link}]);
assert.equal(snapshot.profiles[0].photo,'');
assert.equal(snapshot.profiles[0].guideInterests[0].photo,'');
profileDraft.children[0].shareFavorites=false;
assert.equal((await api('/api/private/write',{kind:'profile',id:'main',data:{...profileDraft,traditions:[{id:'t1',name:'Gingerbread house'}]},deleted:false},a.token)).status,200);
await api('/api/family/publish',{ideas:[]},a.token);
snapshot=(await api('/api/public/list?share='+p.data.shareId)).data.list;
assert.deepEqual(snapshot.profiles,[]);
assert.deepEqual(snapshot.ideas,[]);
assert.equal((await api('/api/family/list')).status,401);
assert.equal((await api('/api/private/media/00000000-0000-0000-0000-000000000000')).status,401);
console.log('PASS: unpublished drafts, exclusions, profile and interest photo consent, and stable sharing link.');
const settingsA=(await api('/api/private/state',undefined,a.token)).data.records.find(x=>x.kind==='profile');
const settingsB=(await api('/api/private/state',undefined,b.token)).data.records.find(x=>x.kind==='profile');
assert.equal(settingsA.data.traditions[0].name,'Gingerbread house');
assert.notDeepEqual(settingsA.data,settingsB.data);
assert.equal((await api('/api/auth/logout',{},a.token)).status,200);
assert.equal((await api('/api/private/state',undefined,a.token)).status,401);
assert.equal((await api('/api/auth/login',{email:'a@example.org',password:'very-secure-strong-password'})).status,200);
assert.equal((await api('/api/auth/login',{email:'a@example.org',password:'wrongpass'})).status,401);
assert(sql.prepare('SELECT * FROM users WHERE email=?').get('a@example.org').password_hash!=='very-secure-strong-password');
console.log('PASS: two family registrations, privacy isolation, invite, cookies, origin protection, profile and traditions isolation, published list sanitization, claims, sign-out and login.');

// Apply the new schema after exercising populated existing family records.
const snapshotTables=['users','households','memberships','records','public_lists'];
const snapshotExisting=()=>snapshotTables.map(table=>sql.prepare('SELECT * FROM '+table).all());
const beforeKidMigration=snapshotExisting();
sql.exec(readFileSync(path.join(root,'0007_kid_sessions.sql'),'utf8'));
assert.deepEqual(snapshotExisting(),beforeKidMigration);
console.log('PASS: Kids View migration retained the exact existing account, household, record and public list rows.');

// Account-security regression: existing accounts survive; credentials never leak across families.
const messages=[];
env.EMAIL={send:async(message)=>{messages.push(message);return {messageId:'local-mock-'+messages.length}}};
env.EMAIL_FROM='noreply@verified.example';
const caps=await api('/api/auth/capabilities');assert.equal(caps.data.emailEnabled,true);
const newFamily=await api('/api/auth/register',{email:'verified@example.org',password:'new-family-password-long',familyName:'Verified Family',child1:'Alex',child2:'Jordan'});
assert.equal(newFamily.status,201,JSON.stringify(newFamily));assert.equal(newFamily.data.verificationPending,true);assert.equal(newFamily.token,undefined);
assert.equal((await api('/api/auth/login',{email:'verified@example.org',password:'new-family-password-long'})).status,403);
assert.equal(messages.length,1);
const verifyToken=new URL(messages.at(-1).text.match(/https:\/\/[^\s]+\?verify=[0-9a-f]+/)[0]).searchParams.get('verify');
assert.equal((await api('/api/auth/verify',{token:verifyToken})).status,200);
assert.equal((await api('/api/auth/verify',{token:verifyToken})).status,400);
const verifiedLogin=await api('/api/auth/login',{email:'verified@example.org',password:'new-family-password-long'});
assert.equal(verifiedLogin.status,200,JSON.stringify(verifiedLogin));assert.equal(verifiedLogin.data.user.emailVerified,true);
const forgot=await api('/api/auth/forgot',{email:'verified@example.org'});assert.equal(forgot.status,200);assert.equal(messages.length,2);
const resetToken=new URL(messages.at(-1).text.match(/https:\/\/[^\s]+\?reset=[0-9a-f]+/)[0]).searchParams.get('reset');
assert.equal((await api('/api/auth/reset',{token:resetToken,password:'reset-and-strong-2026'})).status,200);
assert.equal((await api('/api/auth/reset',{token:resetToken,password:'another-strong-password'})).status,400);
assert.equal((await api('/api/private/state',undefined,verifiedLogin.token)).status,401);
assert.equal((await api('/api/auth/login',{email:'verified@example.org',password:'new-family-password-long'})).status,401);
assert.equal((await api('/api/auth/login',{email:'verified@example.org',password:'reset-and-strong-2026'})).status,200);
const rec=await api('/api/auth/recovery/new',{password:'another-very-secure-password'},b.token);
assert.equal(rec.status,200,JSON.stringify(rec));assert.match(rec.data.code,/^[0-9a-f-]{39}$/);
const recReset=await api('/api/auth/recovery/reset',{email:'b@example.org',code:rec.data.code,password:'recovered-without-email-2026'});
assert.equal(recReset.status,200,JSON.stringify(recReset));
assert.equal((await api('/api/auth/recovery/reset',{email:'b@example.org',code:rec.data.code,password:'again-a-strong-password'})).status,400);
assert.equal((await api('/api/private/state',undefined,b.token)).status,401);
assert.equal((await api('/api/auth/login',{email:'b@example.org',password:'recovered-without-email-2026'})).status,200);
assert.equal((await api('/api/auth/forgot',{email:'nonexistent@example.org'})).status,200);
console.log('PASS: additive migration, verified signup, verification expiry/one-time use, email password reset, session revocation, recovery code reset, invalid/reused code rejection, original account login.');

const childParent=await api('/api/auth/login',{email:'b@example.org',password:'recovered-without-email-2026'});
const kidsRequest=(route,cookie,body)=>worker.fetch(new Request(BASE+route,{
 method:body===undefined?'GET':'POST',
 headers:{Cookie:cookie,Origin:BASE,'Content-Type':'application/json'},
 body:body===undefined?undefined:JSON.stringify(body)
}),env);
const originalCookie='__Host-santa_session='+childParent.token;
const elfSecret='Elf surprise private test marker';
const kidProfile=(await api('/api/private/state',undefined,childParent.token)).data.records.find(r=>r.kind==='profile').data;
assert.equal((await api('/api/private/write',{kind:'profile',id:'main',data:{...kidProfile,holidayPlans:{editorial:{items:[{key:'elf-0',date:'2026-12-11',note:elfSecret}]},shoppingItems:[{id:'supply',name:elfSecret}]}}},childParent.token)).status,200);
assert(JSON.stringify((await api('/api/private/state',undefined,childParent.token)).data).includes(elfSecret));
assert(!JSON.stringify((await api('/api/family/publish',{ideas:[]},childParent.token)).data).includes(elfSecret));
const kindnessEntry={id:'tested-kind-act',date:'2026-12-06',title:'Share a cozy book',status:'done'};
const kindnessRow={key:'tested-kindness',kind:'kindness',start:'2026-12-06',visibility:'family',reveal:true,entries:[kindnessEntry,{...kindnessEntry,id:'private-kind-act',private:true}]};
const reportProfile=(await api('/api/private/state',undefined,childParent.token)).data.records.find(r=>r.kind==='profile').data;
reportProfile.holidayPlans.editorial.series=[kindnessRow];
assert.equal((await api('/api/private/write',{kind:'profile',id:'main',data:reportProfile},childParent.token)).status,200);
const entered=await kidsRequest('/api/kids/enter',originalCookie,{});
assert.equal(entered.status,200);
const childCookie=entered.headers.getSetCookie().find(value=>value.startsWith('__Host-santa_kid=')).split(';')[0];
assert.equal((await kidsRequest('/api/private/state',originalCookie)).status,401);
assert.equal((await kidsRequest('/api/private/state',childCookie)).status,401);
assert.equal((await kidsRequest('/api/private/media/00000000-0000-0000-0000-000000000000',childCookie)).status,401);
const childView=await kidsRequest('/api/kids/view',childCookie);
assert.equal(childView.status,200);
assert(!(await childView.text()).includes(elfSecret));
assert.equal((await kidsRequest('/api/kids/view?child=99',childCookie)).status,400);
const keepsakeStar={key:'star',x:45,y:54};
const oldToy={color:1,pieces:[keepsakeStar]};
sql.prepare('INSERT INTO kid_preferences(household_id,child_id,data) SELECT household_id,?,? FROM kid_sessions LIMIT 1').run('1',JSON.stringify({toys:[oldToy]}));
const legacyPrefs=await (await kidsRequest('/api/kids/view?child=1',childCookie)).json();
assert.deepEqual(legacyPrefs.preferences.toys,[oldToy]);
assert.equal((await kidsRequest('/api/kids/preferences',childCookie,{
 child:'1',type:'train',pieces:[keepsakeStar],sleigh:true,toys:[oldToy,{type:'bear',color:2,pieces:[keepsakeStar]}]
})).status,200);
const updatedPrefs=await (await kidsRequest('/api/kids/view?child=1',childCookie)).json();
assert.equal(updatedPrefs.preferences.type,'train');
assert.equal(updatedPrefs.preferences.sleigh,true);
assert.deepEqual(updatedPrefs.preferences.toys,[{...oldToy,type:'horse'},{type:'bear',color:2,pieces:[keepsakeStar]}]);
const careWrite=(fields,scope=updatedPrefs.scope)=>kidsRequest('/api/kids/preferences',childCookie,{child:'1',scope,careOnly:true,...fields});
assert.equal((await careWrite({feed:true},'another-household')).status,403);
assert.equal((await careWrite({pet:true,brush:true})).status,200);
assert.equal((await careWrite({feed:true,water:true,happy:true})).status,200);
const readyPrefs=(await (await kidsRequest('/api/kids/view?child=1',childCookie)).json()).preferences;
assert.deepEqual(readyPrefs.toys,updatedPrefs.preferences.toys);
assert.equal(readyPrefs.type,'train');
for(const flag of ['pet','feed','water','brush','happy'])assert.equal(readyPrefs[flag],true);
assert.equal((await kidsRequest('/api/kids/preferences',childCookie,{
 child:'1',type:'train',sound:true,toys:readyPrefs.toys,sleigh:true,pieces:[keepsakeStar]
})).status,200);
const olderSave=(await (await kidsRequest('/api/kids/view?child=1',childCookie)).json()).preferences;
for(const flag of ['pet','feed','water','brush','happy'])assert.equal(olderSave[flag],true);
assert.equal(olderSave.sound,true);
const siblingPrefs=await (await kidsRequest('/api/kids/view?child=2',childCookie)).json();
assert.deepEqual(siblingPrefs.preferences,{});
// A retried photo uses the same delivery even after a response is lost.
const postPhotoFiles=new Map();
const postPhotoEnv={...env,MEDIA:{
 put:async(key,value,options)=>postPhotoFiles.set(key,{value,options}),
 delete:async key=>postPhotoFiles.delete(key),
 get:async key=>{const object=postPhotoFiles.get(key);return object&&{body:object.value,size:object.value.byteLength,httpMetadata:object.options.httpMetadata}}
}};
const photoSubmission=crypto.randomUUID(),photoNote='Dear Santa, look! 🎄';
const postPhoto=(cookie=childCookie,submission=photoSubmission,note=photoNote)=>worker.fetch(new Request(BASE+'/api/kids/media-message',{
 method:'POST',
 headers:{Cookie:cookie,Origin:BASE,'Content-Type':'image/png','X-Santa-Child':'1',
  ...(submission?{'X-Santa-Photo-Id':submission,'X-Santa-Photo-Message':encodeURIComponent(note)}:{})},
 body:new Uint8Array([137,80,78,71,13,10,26,10])
}),postPhotoEnv);
const [photoFirst,photoSecond]=await Promise.all([postPhoto(),postPhoto()]);
assert.deepEqual([photoFirst.status,photoSecond.status].sort(),[200,201]);
const postedPhoto=await photoFirst.json();
assert.equal((await photoSecond.json()).id,postedPhoto.id);
assert.equal((await (await postPhoto()).json()).id,postedPhoto.id);
assert.equal(postPhotoFiles.size,1);
const photoRecord=JSON.parse(sql.prepare("SELECT data FROM records WHERE kind='mail' AND id=?").get(postedPhoto.id).data);
assert.equal(photoRecord.text,photoNote);
assert.equal(photoRecord.format,'photo');
assert.equal((await postPhoto(originalCookie)).status,401);
assert.equal((await worker.fetch(new Request(BASE+'/api/private/media/'+photoRecord.mediaId,{headers:{Cookie:childCookie}}),postPhotoEnv)).status,401);
const photoOutsider=await api('/api/auth/login',{email:'a@example.org',password:'very-secure-strong-password'});
assert.equal(photoOutsider.status,200);
assert.equal((await worker.fetch(new Request(BASE+'/api/private/media/'+photoRecord.mediaId,{headers:{Cookie:'__Host-santa_session='+photoOutsider.token}}),postPhotoEnv)).status,404);
const legacyPhoto=await postPhoto(childCookie,null);
assert.equal(legacyPhoto.status,201);
assert.equal(JSON.parse(sql.prepare("SELECT data FROM records WHERE kind='mail' AND id=?").get((await legacyPhoto.json()).id).data).text,'');
console.log('PASS: private photo delivery preserves the caption and deduplicates concurrent sends and retries while accepting legacy uploads.');
const reportURL='/api/kids/kindness-post?series=tested-kindness&entry=tested-kind-act';
assert.deepEqual(await (await kidsRequest(reportURL,childCookie)).json(),{title:'Share a cozy book',reported:false});
assert.equal((await kidsRequest(reportURL.replace('entry=tested-kind-act','entry=private-kind-act'),childCookie)).status,404);
const reportPayload={child:'1',format:'text',text:'Dear Santa, we shared a book!',kindnessReport:'tested-kindness|tested-kind-act'};
const [kindnessFirst,kindnessRetry]=await Promise.all([1,2].map(n=>kidsRequest('/api/kids/message',childCookie,{...reportPayload,child:String(n)})));
assert.deepEqual([kindnessFirst.status,kindnessRetry.status].sort(),[200,201]);
assert.equal((await kindnessFirst.json()).id,(await kindnessRetry.json()).id);
assert.deepEqual(await (await kidsRequest(reportURL,childCookie)).json(),{title:'Share a cozy book',reported:true});
const sent=await kidsRequest('/api/kids/message',childCookie,{child:'1',format:'text',text:'Hello, Santa!',reply:'This is not parent-approved.'});
assert.equal(sent.status,201);
const childMessage=await sent.json();
assert.equal((await kidsRequest('/api/kids/open-letter',childCookie,{child:'1',id:childMessage.id})).status,404);
assert.equal((await kidsRequest('/api/auth/login',childCookie,{email:'b@example.org',password:'wrong-password'})).status,401);
assert.equal((await kidsRequest('/api/kids/view',childCookie)).status,200);
assert.equal((await kidsRequest('/api/auth/login',childCookie,{email:'b@example.org',password:'recovered-without-email-2026'})).status,200);
assert.equal((await kidsRequest('/api/kids/view',childCookie)).status,401);
console.log('PASS: child session exchange, parent denial, child scoping, reply spoof rejection, and credential-checked exit.');

{
for(const file of ['0003_shared_hunts.sql','0004_hunt_photos.sql','0005_hunt_hq.sql','0006_hunt_collections.sql']){
 sql.exec(readFileSync(path.join(root,file),'utf8'));
}
const owner=await api('/api/auth/login',{email:'verified@example.org',password:'reset-and-strong-2026'});
env.MEDIA={};
const competition=await api('/api/hunts',{mode:'mega',title:'Team profile regression',photoMode:true},owner.token);
preAwards={competition,owner};
assert.equal(competition.status,200,JSON.stringify(competition));
const huntRoute='/api/hunts/'+competition.data.hunt.id;
async function competitor(route,body,token){
 const headers={Origin:BASE,'Content-Type':'application/json'};
 if(token)headers.Authorization='Bearer '+token;
 const response=await worker.fetch(new Request(BASE+huntRoute+route,{method:body===undefined?'GET':'POST',headers,body:body===undefined?undefined:JSON.stringify(body)}),env);
 return {status:response.status,data:await response.json()};
}
const entered=await competitor('/join',{nickname:'Original Nickname',pin:'4821'});
assert.equal(entered.status,200,JSON.stringify(entered));
const token=entered.data.playerToken;
assert.equal((await competitor('/progress',{playerToken:token,add:[0,1],remove:[]})).status,200);
const beforePlayer=sql.prepare('SELECT * FROM hunt_players WHERE id=?').get(entered.data.playerId);
assert.deepEqual((await competitor('',undefined,token)).data.myProgress.found,[0,1]);
const team={name:'Peppermint Crew',members:['Noel','Holly'],avatar:'lights:bluey',shareMembers:true};
assert.equal((await competitor('/team-profile',team)).status,401);
assert.equal((await competitor('/team-profile',team,token)).status,200);
assert.deepEqual(sql.prepare('SELECT * FROM hunt_players WHERE id=?').get(entered.data.playerId),beforePlayer);
const resumed=await competitor('/resume',{nickname:'Original Nickname',pin:'4821'});
assert.equal(resumed.data.playerId,entered.data.playerId);
const fresh=await competitor('',undefined,resumed.data.playerToken);
assert.deepEqual(fresh.data.teamProfile,team);
assert.deepEqual(fresh.data.myProgress.found,[0,1]);
const publicStandings=(await competitor('')).data;
assert.equal(publicStandings.leaders.length,1);
assert.equal(publicStandings.leaders[0].nickname,team.name);
assert.equal(publicStandings.leaders[0].avatar,team.avatar);
assert.equal(publicStandings.teamProfile,null);
assert.equal(publicStandings.leaders[0].finds,undefined);
assert.deepEqual(fresh.data.leaders[0].finds,[0,1]);
assert.deepEqual(publicStandings.leaders[0].members,[]);
const otherTeam=await competitor('/join',{nickname:'Other Team',pin:'3185'});
assert.equal(otherTeam.status,200);
const otherToken=otherTeam.data.playerToken;
const rosterFor=(result)=>result.data.leaders.find(row=>row.id===entered.data.playerId).members;
assert.deepEqual(rosterFor(await competitor('',undefined,otherToken)),team.members);
assert.equal((await competitor('/team-profile',{...team,shareMembers:false},token)).status,200);
assert.deepEqual(rosterFor(await competitor('',undefined,otherToken)),[]);

assert.equal((await competitor('/team-profile',{name:'',members:[''],avatar:'invalid'},token)).status,200);
assert.equal((await competitor('')).data.leaders[0].nickname,'Original Nickname');
console.log('PASS: Team Profile preserves identity and finds, resumes via PIN, and keeps member names private.');
}

{
 const owner=await api('/api/auth/login',{email:'verified@example.org',password:'reset-and-strong-2026'});
 const objects=new Map();
 env.MEDIA={put:async(key,body)=>objects.set(key,body),get:async key=>objects.has(key)?{body:objects.get(key)}:null,delete:async key=>objects.delete(key)};
 const result=await api('/api/hunts',{mode:'mega',title:'Team photo regression',photoMode:true},owner.token);
 const route='/api/hunts/'+result.data.hunt.id;

 const jsonHeaders={Origin:BASE,'Content-Type':'application/json'};
 const join=async(nickname)=>await (await worker.fetch(new Request(BASE+route+'/join',{method:'POST',headers:jsonHeaders,body:JSON.stringify({nickname,pin:'7582'})}),env)).json();
 const team=await join('Photo Team'),other=await join('Other Photo Team');
 const form=new FormData();
 form.append('teamPhoto','1');
 form.append('photo',new Blob([new Uint8Array([255,216,255,217])],{type:'image/jpeg'}),'team.jpg');
 const upload=await worker.fetch(new Request(BASE+route+'/photos/upload',{method:'POST',headers:{Origin:BASE,Authorization:'Bearer '+team.playerToken},body:form}),env);
 assert.equal(upload.status,200,await upload.clone().text());
 const {photoId}=await upload.json();
 const existingTables=['users','households','records','hunts','hunt_players','hunt_access','hunt_access_tokens','hunt_team_photos'];
 const snapshot=()=>existingTables.map(table=>sql.prepare('SELECT * FROM '+table+' ORDER BY rowid').all());
 const existing=snapshot(),existingObjects=[...objects.keys()];
 for(let i=0;i<2;i++)sql.exec(readFileSync(path.join(root,'0008_christmas_moments.sql'),'utf8'));
 assert.deepEqual(snapshot(),existing);
 assert.deepEqual([...objects.keys()],existingObjects);

 const read=async(path)=>worker.fetch(new Request(BASE+route+path,{headers:{Authorization:'Bearer '+team.playerToken}}),env);
 assert.equal((await (await read('/photos')).json()).photos[0].teamPhoto,true);
 assert.equal((await read('/photos/file/'+photoId)).status,200);
 assert.equal((await (await read('')).json()).leaders.find(row=>row.id===team.playerId).score,0);
 const remove=async player=>worker.fetch(new Request(BASE+route+'/photos/delete/'+photoId,{method:'POST',headers:{...jsonHeaders,Authorization:'Bearer '+player.playerToken},body:'{}'}),env);
 assert.equal((await remove(other)).status,403);
 assert.equal((await remove(team)).status,200);
 assert.equal((await read('/photos/file/'+photoId)).status,404);
 const send=async(path,token,body=null)=>worker.fetch(new Request(BASE+route+path,{method:body?'POST':'GET',headers:{Origin:BASE,...(token?{Authorization:'Bearer '+token}:{}),...(body&&!(body instanceof FormData)?{'Content-Type':'application/json'}:{})},body:body?(body instanceof FormData?body:JSON.stringify(body)):undefined}),env);
 assert.equal((await send('/photos',null)).status,401);
 assert.equal((await send('/moments',null)).status,401);
 const moment=new FormData();
 moment.append('caption','Cookie decorating');
 for(let i=0;i<2;i++)moment.append('photos',new Blob([new Uint8Array([255,216,255,217])],{type:'image/jpeg'}),'cookies.jpg');
 const created=await send('/moments/create',team.playerToken,moment);
 assert.equal(created.status,201,await created.clone().text());
 const post=(await created.json()).id;
 assert.equal((await send('/moments/edit',other.playerToken,{post,caption:'Wrong team'})).status,404);
 assert.equal((await send('/moments/react',other.playerToken,{post,reaction:'heart',active:true})).status,200);
 assert.equal((await send('/moments/react',other.playerToken,{post,reaction:'heart',active:true})).status,200);
 assert.equal((await send('/moments/comment',other.playerToken,{post,text:'Looks fun!'})).status,200);
 const progress=(add,remove)=>send('/progress',team.playerToken,{playerToken:team.playerToken,add,remove});
 assert.equal((await progress([0,1],[])).status,200);
 assert.equal((await progress([0],[])).status,200);
 const initialFeed=await (await send('/moments',other.playerToken)).json();
 assert.equal(initialFeed.finds.length,2);
 const recap=initialFeed.finds[0].post_key;
 assert.equal((await progress([],[0])).status,200);
 assert.equal((await progress([2],[])).status,200);
 const resumed=await send('/resume',null,{nickname:'Photo Team',pin:'7582'});
 const resumedToken=(await resumed.json()).playerToken;
 const refreshed=await (await send('/moments',resumedToken)).json();
 assert.deepEqual(refreshed.finds.map(item=>item.clue).sort(),[1,2]);
 assert(refreshed.finds.every(item=>item.post_key===recap));
 assert.equal(refreshed.moments[0].caption,'Cookie decorating');
 assert.equal(refreshed.media.length,2);
 assert.equal(refreshed.reactions.length,1);
 assert.equal(refreshed.comments[0].text,'Looks fun!');
 const file='/moments/media/'+refreshed.media[0].id;
 assert.equal((await send(file,null)).status,401);
 assert.equal((await send(file,other.playerToken)).status,200);
 const otherRoom=await api('/api/hunts',{mode:'mega',title:'Other competition'},owner.token);
 const wrong=await worker.fetch(new Request(BASE+'/api/hunts/'+otherRoom.data.hunt.id+'/moments',{headers:{Authorization:'Bearer '+team.playerToken}}),env);
 assert.equal(wrong.status,401);
 assert.equal((await send('/moments/delete-comment',team.playerToken,{id:refreshed.comments[0].id})).status,404);
 const moderator=await worker.fetch(new Request(BASE+route+'/moments/delete-comment',{method:'POST',headers:{...jsonHeaders,Cookie:'__Host-santa_session='+owner.token,Authorization:'Bearer '+team.playerToken},body:JSON.stringify({id:refreshed.comments[0].id})}),env);
 assert.equal(moderator.status,200,await moderator.text());

 assert.equal((await send('/moments/delete',team.playerToken,{post})).status,200);
 assert.equal((await send(file,other.playerToken)).status,404);
 const challenge=await api(route+'/nights',{theme:'neighborhood'},owner.token);
 assert.equal(challenge.status,200,JSON.stringify(challenge));
 const night=challenge.data.night;
 const index=night.clues.findIndex(clue=>Number.isInteger(clue.megaIndex)&&![1,2].includes(clue.megaIndex));
 assert(index>=0);
 const megaIndex=night.clues[index].megaIndex;
 const themed=(add,remove)=>send('/nights/'+night.id+'/progress',team.playerToken,{playerToken:team.playerToken,add,remove});
 assert.equal((await themed([index],[])).status,200);
 assert.equal((await progress([megaIndex],[])).status,200);
 const countTracked=async()=> (await (await send('/moments',resumedToken)).json()).finds.length;
 assert.equal(await countTracked(),3);
 assert.equal((await progress([],[megaIndex])).status,200);
 assert.equal(await countTracked(),3);
 assert.equal((await themed([],[index])).status,200);
 assert.equal(await countTracked(),2);

 // Removing a roster entry revokes its access and affects only its own records and media.
 const manage=route+'/manage';
 assert.equal((await api(manage,{action:'players'})).status,401);
 const outside=await api('/api/auth/login',{email:'b@example.org',password:'recovered-without-email-2026'});
 assert.equal(outside.status,200);
 assert.equal((await api(manage,{action:'remove-player',playerId:team.playerId},outside.token)).status,404);
 assert.deepEqual((await api(manage,{action:'players'},owner.token)).data.players.map(p=>p.id).sort(),[team.playerId,other.playerId].sort());
 assert.equal((await api('/api/hunts/'+otherRoom.data.hunt.id+'/manage',{action:'remove-player',playerId:team.playerId},owner.token)).status,404);
 for(const participant of [team,other]){
  assert.equal((await send('/photos/upload',participant.playerToken,form)).status,200);
 }
 const beforeCaptureMigration=snapshot();
 const beforeCaptureObjects=[...objects.keys()];
 for(let i=0;i<2;i++)sql.exec(readFileSync(path.join(root,'0009_hunt_captures.sql'),'utf8'));
 assert.deepEqual(snapshot(),beforeCaptureMigration);
 assert.deepEqual([...objects.keys()],beforeCaptureObjects);

 const capture=new FormData();
 capture.append('uploadId','9'.repeat(32));
 capture.append('associations',JSON.stringify([{index:1,nightId:''},{index:3,nightId:''}]));
 capture.append('photo',new Blob([new Uint8Array([255,216,255,217])],{type:'image/jpeg'}),'lights.jpg');
 const saved=await send('/photos/upload',team.playerToken,capture);
 assert.equal(saved.status,200,await saved.clone().text());
 const receipt=await saved.json();
 assert.deepEqual(await (await send('/photos/upload',team.playerToken,capture)).json(),receipt);
 assert.equal(objects.size,beforeCaptureObjects.length+1);
 assert.equal(sql.prepare('SELECT COUNT(*) AS total FROM hunt_captures').get().total,1);
 assert.deepEqual(sql.prepare('SELECT clue_index FROM hunt_capture_clues ORDER BY clue_index').all().map(row=>row.clue_index),[1,3]);
 assert.deepEqual(JSON.parse(sql.prepare('SELECT found_json FROM hunt_players WHERE id=?').get(team.playerId).found_json).sort(),[1,2,3]);
 const captureFile='/photos/file/'+receipt.photoId;
 assert.equal((await send(captureFile,team.playerToken)).status,200);
 assert.equal((await send(captureFile,other.playerToken)).status,404);
 const captureRows=sql.prepare('SELECT * FROM hunt_captures ORDER BY rowid').all();
 for(const migration of ['0011_hunt_capture_captions.sql','0012_hunt_legacy_photo_social.sql']){
  for(let i=0;i<2;i++)sql.exec(readFileSync(path.join(root,migration),'utf8'));
 }
 assert.deepEqual(sql.prepare('SELECT * FROM hunt_captures ORDER BY rowid').all(),captureRows);
 assert.deepEqual(await (await send('/photos/upload',team.playerToken,capture)).json(),receipt);
 const legacyCapture=new FormData();
 legacyCapture.append('uploadId','8'.repeat(32));
 legacyCapture.append('teamPhoto','1');
 legacyCapture.append('photo',new Blob([new Uint8Array([255,216,255,217])],{type:'image/jpeg'}),'team.jpg');
 const sharedCapture=await (await send('/photos/upload',team.playerToken,legacyCapture)).json();
 const legacyPost='legacy:'+sharedCapture.photoId;
 assert.equal((await send('/moments/comment',other.playerToken,{post:legacyPost,text:'Legacy photo cheer'})).status,200);
 assert.equal((await send('/moments/react',other.playerToken,{post:legacyPost,reaction:'heart',active:true})).status,200);
 const feedBeforeHide=await (await send('/moments',other.playerToken)).json();
 assert(feedBeforeHide.comments.some(row=>row.post_key===legacyPost));
 assert(feedBeforeHide.reactions.some(row=>row.post_key===legacyPost));
 assert.equal((await send('/photos/visibility/'+sharedCapture.photoId,team.playerToken,{shared:false})).status,200);
 const feedAfterHide=await (await send('/moments',other.playerToken)).json();
 assert(!feedAfterHide.comments.some(row=>row.post_key===legacyPost));
 assert(!feedAfterHide.reactions.some(row=>row.post_key===legacyPost));
 assert.equal(sql.prepare('SELECT count(*) AS total FROM hunt_moment_comments WHERE post_key=?').get(legacyPost).total,0);
 assert.equal(sql.prepare('SELECT count(*) AS total FROM hunt_moment_reactions WHERE post_key=?').get(legacyPost).total,0);
 assert.equal(sql.prepare('SELECT count(*) AS total FROM hunt_legacy_photo_comments WHERE post_key=?').get(legacyPost).total,1);
 console.log('PASS: shared legacy activity, unshare protection, and rollback-safe social storage.');
 console.log('PASS: non-destructive capture migration, retry receipts, shared media across clue links, and private photo access.');

 const selectedObject=sql.prepare('SELECT object_key FROM hunt_team_photos WHERE player_id=?').get(team.playerId).object_key;
 const retainedObject=sql.prepare('SELECT object_key FROM hunt_team_photos WHERE player_id=?').get(other.playerId).object_key;
 const deleteOne=env.MEDIA.delete;env.MEDIA.delete=async keys=>Promise.all([keys].flat().map(deleteOne));
 const removed=await api(manage,{action:'remove-player',playerId:team.playerId},owner.token);
 assert.deepEqual(removed.data,{ok:true,cleanupPending:false});
 assert.equal(objects.has(selectedObject),false);
 assert.equal(objects.has(retainedObject),true);
 assert.equal((await read('/photos')).status,401);
 assert.equal((await send('/moments',resumedToken)).status,401);
 assert.equal((await send('/resume',null,{nickname:'Photo Team',pin:'7582'})).status,401);
 assert.deepEqual((await api(manage,{action:'players'},owner.token)).data.players.map(p=>p.id),[other.playerId]);
 assert.equal((await send('/moments',other.playerToken)).status,200);
 console.log('PASS: roster removal stays within the hosting family and hunt, revokes PIN and sessions, and preserves other entries and media.');

 console.log('PASS: private Moments, multi-photo posts, reactions, comments, cross-device PIN resume and undo-safe recap totals.');
{
 const {presets}=await import('./mega-rules.js');
 const migration=readFileSync(path.join(root,'0014_mega_finales.sql'),'utf8');
 sql.exec(migration);sql.exec(migration);
 {
 const {projectFamilyProfile}=await import('./family-access.js');

 const {competition,owner}=preAwards;
 const existing=competition.data.hunt.id,route='/api/hunts/'+existing;
 const list=async()=> (await api('/api/hunts/mine',undefined,owner.token)).data.hunts.find(h=>h.id===existing);
 const meta=await list();
 assert.equal(meta.clueCount,125);
 assert.equal(meta.configured,false);
 const shared=projectFamilyProfile({holidayPlans:{hunts:[{...meta,seed:'private',playerToken:'private'}]}},false).holidayPlans.hunts[0];
 assert.equal(shared.clueCount,125);assert.equal(shared.goal,100);
 assert.ok(!('seed' in shared)&&!('playerToken' in shared));
 const state=async()=> (await api(route+'/finale',undefined,owner.token)).data;
 const initial=await state();
 assert.equal(initial.revision,0,JSON.stringify(initial));
 const snapshot=()=>['hunts','hunt_players','hunt_nights','hunt_night_progress','hunt_photos','hunt_captures','hunt_moment_finds','hunt_access','hunt_access_tokens'].map(t=>sql.prepare('SELECT * FROM '+t).all());
 const before=snapshot();
 assert.equal((await api(route,undefined,owner.token)).data.hunt.awardHost,true);
 assert.equal((await api(route)).data.hunt.awardHost,false);
 assert.ok(!("household_id" in (await api(route)).data.hunt));
 const changed=await api(route+'/finale',{action:'settings',revision:0,config:{mode:'surprise',zone:'America/Chicago',items:presets.map(a=>({...a,on:a.on||a.id==='unique'}))}},owner.token);
 assert.equal(changed.status,200,JSON.stringify(changed.data));
 assert.deepEqual(snapshot(),before);
 assert.equal((await list()).configured,true);
 const nowConfigured=await state();
 assert.equal(nowConfigured.s.mode,'surprise');assert.ok(nowConfigured.s.items.find(a=>a.id==='unique').on);
 const original=sql.prepare('SELECT * FROM hunts WHERE id=?').get(existing);
 sql.prepare('UPDATE hunts SET expires_at=? WHERE id=?').run(Date.now()-1,existing);
 const shelf=await state();
 assert.equal(shelf.s.results.champion.score,2,JSON.stringify(shelf.s.results));
 sql.prepare('UPDATE hunts SET expires_at=? WHERE id=?').run(original.expires_at,existing);
 console.log('PASS: pre-awards competition, owner-only Scores controls, unchanged history, previous finds included.');
 }
 const items=presets.map(a=>({...a,on:true}));
 const create=await api('/api/hunts',{mode:'mega',awards:items,photoMode:true},owner.token);
 assert.equal(create.status,200,JSON.stringify(create.data));
 const hid=create.data.hunt.id,h='/api/hunts/'+hid;
 const host=b=>api(h+'/finale',b,owner.token);
 const guest=async(token,b,route='/finale')=>{
   const headers={Origin:BASE,Authorization:'Bearer '+token};
   if(!(b instanceof FormData))headers['Content-Type']='application/json';
   const r=await worker.fetch(new Request(BASE+h+route,{method:b?'POST':'GET',headers,body:b instanceof FormData?b:JSON.stringify(b)}),env);
   return {status:r.status,data:await r.json()};
 };
 const players=[];
 for(const nickname of ['Ruby','Spruce','Pepper']){
   const j=await guest('',{nickname,pin:'4821'},'/join');assert.equal(j.status,200,JSON.stringify(j.data));
   players.push(j.data);
 }
 const [a,b,c]=players;
 const post=async(team)=>{
  const f=new FormData();f.append('photos',new Blob([new Uint8Array([255,216,255,217])],{type:'image/jpeg'}),'lights.jpg');
  f.append('uploadId',crypto.randomUUID().replaceAll('-',''));f.append('caption','Gingerbread lane');
  const r=await guest(team.playerToken,f,'/moments/create');
  assert.equal(r.status,201,JSON.stringify(r.data));return r.data.mediaId;
 };
 const nominate=(team,photo)=>guest(team.playerToken,{action:'nominate',photo});
 const hidden=new FormData();
 hidden.append('privateMoment','1');hidden.append('uploadId','c'.repeat(32));
 hidden.append('photo',new Blob([new Uint8Array([255,216,255,217])],{type:'image/jpeg'}),'private.jpg');
 const privatePhoto=await guest(a.playerToken,hidden,'/photos/upload');
 assert.equal(privatePhoto.status,200);
 assert.equal((await nominate(a,privatePhoto.data.photoId)).status,409);
 assert.equal(JSON.stringify((await guest(b.playerToken)).data).includes(privatePhoto.data.photoId),false);
 assert.equal((await guest(b.playerToken,undefined,'/photos/file/'+privatePhoto.data.photoId)).status,404);
 const first=await post(a);
 assert.equal((await nominate(b,first)).status,409);
 assert.equal((await nominate(a,first)).status,200);
 for(const team of players)assert.equal((await nominate(team,await post(team))).status,200);
 assert.equal((await guest(a.playerToken,{action:'settings',items})).status,403);
 assert.equal((await host({action:'open',limit:1})).status,409);
 assert.equal((await guest(a.playerToken,undefined,'')).data.myProgress.found.length,0);
 const before=(await host()).data;
 assert.equal((await host({action:'settings',items,revision:before.revision})).status,200);
 assert.equal((await host({action:'settings',items,revision:before.revision})).status,409);
 const vote=(v,t)=>guest(v.playerToken,{action:'vote',team:t.playerId,award:'unique'});
 for(const t of [a,b])sql.prepare("UPDATE hunt_players SET found_json='[0,1,2]' WHERE id=?").run(t.playerId);
 assert.equal((await api(h+'/manage',{action:'end'},owner.token)).status,200);
 const scores=(await guest(b.playerToken,undefined,'')).data;
 assert.equal(scores.awards.find(r=>r.id==='champion').winners.length,2);
 assert.equal(scores.hunt.goal,100);assert.equal(scores.hunt.clueCount,125);
 const opened=await host({action:'open',limit:1});assert.equal(opened.status,200,JSON.stringify(opened.data));
 assert.equal(opened.data.s.results.champion.winners.length,2);
 assert.equal((await nominate(a,first)).status,409);
 assert.equal((await vote(a,a)).status,409);
 assert.equal((await vote(a,b)).status,200);
 assert.equal((await vote(a,c)).status,409);
 assert.equal((await vote(b,a)).status,200);
 assert.equal((await guest(c.playerToken)).data.s.votes,undefined);
 const closed=await host({action:'close'});
 assert.equal(closed.data.s.results.unique.winners.length,2);
 assert.equal((await vote(c,a)).status,409);
 assert.equal((await host({action:'open',limit:1})).status,409);
 const choose={action:'select',award:'spirit',teams:[a.playerId,b.playerId]};
 assert.equal((await host(choose)).status,200);
 assert.equal((await host(choose)).status,409);
 assert.equal((await guest(a.playerToken,undefined,'')).data.awards.find(x=>x.id==='spirit').winners.length,2);
 console.log('PASS: Mega settings, ownership, nominations, zero bonus points, vote limits, ties, frozen host and voted results.');
}
 console.log('PASS: team photo feed posting and owner-only removal leave scores unchanged.');
}

{
 const preserved=['users','households','memberships','records','public_lists','public_claims','hunts','hunt_players','kid_preferences','hunt_capture_clues','hunt_moments'];
 const before=new Map(preserved.map(table=>[table,sql.prepare('SELECT * FROM '+table+' ORDER BY rowid').all()]));
 sql.exec(readFileSync(path.join(root,'0010_family_access.sql'),'utf8'));
 for(const [table,rows] of before)assert.deepEqual(sql.prepare('SELECT * FROM '+table+' ORDER BY rowid').all(),rows,table);
 const familyID=a.data.family.id;
 const original=sql.prepare("SELECT data FROM records WHERE household_id=? AND kind='profile' AND id='main'").get(familyID);
 const profile=JSON.parse(original.data);
 const fixture={
  ...profile,grownupPin:'991233',budget1:98765,
  traditions:[{id:'kept-private',name:'SENSITIVE tradition'},{id:'shared-tradition',name:'Cocoa night',visibility:'family'}],
  holidayPlans:{secret:'SENSITIVE plan',todos:[{id:'ordinary',name:'Buy cocoa',visibility:'family'},{id:'surprise',name:'SENSITIVE task'}],
   shoppingItems:[{id:'cocoa',name:'Cocoa',visibility:'family'},
    {id:'kindness-paper',name:'Paper',visibility:'family',source:'tradition',taskKind:'series',taskId:'kindness'},
    {id:'storybook-buy',name:'SENSITIVE book purchase',visibility:'family',source:'storybook',taskKind:'series',taskId:'storybook'},{id:'linked',name:'SENSITIVE related',visibility:'family',taskId:'surprise',taskKind:'todos'},{id:'elf',name:'SENSITIVE elf',source:'elf',visibility:'family'}],
   editorial:{items:[{key:'elf-1',visibility:'family',note:'SENSITIVE elf plan'},{key:'legacy-kept-private',visibility:'family',note:'SENSITIVE tradition plan'},{key:'public-cocoa',visibility:'family'}],nearZip:'52240',
    series:[{key:'kindness',kind:'kindness',visibility:'family',entries:[{id:'first',title:'Paper hug',date:'2026-12-05',note:'SENSITIVE internal note'}]},
     {key:'storybook',kind:'storybook',surprise:true,visibility:'family',entries:[{id:'second',title:'SENSITIVE title'}]}],
    seriesBooks:[{key:'library-book',title:'SENSITIVE library book',visibility:'family'}]}}
 };
 sql.prepare("UPDATE records SET data=? WHERE household_id=? AND kind='profile' AND id='main'").run(JSON.stringify(fixture),familyID);
 const storedMedia='9ab12d99-5000-4000-a000-12a50385c583';
 const enabled={...env,FAMILY_ACCESS_ENABLED:'1',SURPRISES_PEPPER:'isolated-test-surprises-pepper-at-least-32',MEDIA:{
  get:async key=>key===familyID+'/mail/'+storedMedia?{body:'sample media bytes',size:18,range:{offset:0,length:6},httpMetadata:{contentType:'image/png'}}:null
 }};
 function jar(initial={}){return new Map(Object.entries(initial))}
 async function accessApi(j,url,body,opts={}){
  const headers=new Headers(opts.headers);
  headers.set('Cookie',[...j].map(([key,value])=>key+'='+value).join('; '));
  headers.set('CF-Connecting-IP',opts.ip||'203.0.113.77');
  if(body!==undefined){headers.set('Origin',opts.origin||BASE);headers.set('Content-Type','application/json')}
  const res=await worker.fetch(new Request(BASE+url,{method:body===undefined?'GET':'POST',headers,body:body===undefined?undefined:JSON.stringify(body)}),enabled);
  for(const cookie of res.headers.getSetCookie()){
   const pair=cookie.split(';')[0], split=pair.indexOf('='), key=pair.slice(0,split), value=pair.slice(split+1);
   if(value)j.set(key,value);else j.delete(key)
  }
  const data=await res.json().catch(()=>null);
  return {status:res.status,data,headers:res.headers};
 }
 const legacyLogin=await api('/api/auth/login',{email:'a@example.org',password:'very-secure-strong-password'});
 assert.equal(legacyLogin.status,200);
 const device=jar({'__Host-santa_session':legacyLogin.token});
 const hit=(url,body,options)=>accessApi(device,url,body,options);
 assert.equal((await hit('/api/private/state')).status,401);
 assert.equal((await hit('/api/auth/me')).data.authorize,true);
 assert.equal((await hit('/api/access/authorize',{}, {origin:'https://elsewhere.test'})).status,403);
 assert.equal((await hit('/api/access/authorize',{})).status,200);
 assert(!device.has('__Host-santa_session'));
 sql.prepare('INSERT INTO public_claims VALUES(?,?,?,?)').run(familyID,'SENSITIVE-claimed','Private relative',1234);

 // Wonder accounts share only approved calendar fields and isolated records.
 const oldTables=['users','households','memberships','records','public_lists','public_claims','hunts','hunt_players'];
 const beforeWonder=oldTables.map(t=>sql.prepare('SELECT * FROM '+t+' ORDER BY rowid').all());
 sql.exec(readFileSync(path.join(root,'0015_wonder_family_sync.sql'),'utf8'));
 sql.exec(readFileSync(path.join(root,'0015_wonder_family_sync.sql'),'utf8'));
 assert.deepEqual(oldTables.map(t=>sql.prepare('SELECT * FROM '+t+' ORDER BY rowid').all()),beforeWonder);
 const shared=await hit('/api/wonder/state');
 assert.equal(shared.status,200,JSON.stringify(shared.data));
 assert.match(shared.data.scope,/^[a-f0-9]{64}$/);
 assert.deepEqual(shared.data.records,{});
 assert(shared.data.christmas.some(r=>r.title==='Paper hug'));
 assert(!JSON.stringify(shared.data).includes('SENSITIVE'));
 assert.equal(shared.headers.get('Cache-Control'),'no-store');
 const wonderScope=shared.data.scope;
 const plan=(id,title)=>({id,title,date:'2027-01-03',time:'12:00',type:'Celebration',note:'',repeat:'none',done:[]});
 const patch=(key,base,value)=>({key,base,value});
 const send=(j,patches,scope=wonderScope,opts)=>accessApi(j,'/api/wonder/state',{scope,patches},opts);
 const get=j=>accessApi(j,'/api/wonder/state');
 const p1=plan('a','Winter picnic'),p2=plan('b','Library trip');
 assert.equal((await get(jar())).status,401);
 assert.equal((await send(device,[patch('plan:a',null,p1)],wonderScope,{origin:'https://evil.test'})).status,403);
 assert.equal((await send(device,[patch('spring:2027:baskets',null,{private:'unsafe'})])).status,400);
 assert.equal((await send(device,[patch('plan:a',null,p1)],'0'.repeat(64))).status,403);
 assert.equal((await send(device,[patch('plan:a',null,p1)])).status,200);
 assert.equal((await send(device,[patch('plan:a',null,p1)])).status,200);
 const wonderOther=jar();
 assert.equal((await accessApi(wonderOther,'/api/auth/login',{email:'a@example.org',password:'very-secure-strong-password'})).status,200);
 assert.deepEqual((await get(wonderOther)).data.records['plan:a'],p1);
 const [saveA,saveB]=await Promise.all([send(device,[patch('winter:2027:cocoa-cafe',null,{planDate:'2027-01-04',collectedOn:'2027-01-03'})]),send(wonderOther,[patch('plan:b',null,p2)])]);
 assert.equal(saveA.status,200);assert.equal(saveB.status,200);
 const edited={...p1,title:'Updated picnic'};
 assert.equal((await send(wonderOther,[patch('plan:a',p1,edited)])).status,200);
 const conflict=await send(device,[patch('plan:a',p1,{...p1,title:'Stale edit'})]);
 assert.equal(conflict.status,409);assert.deepEqual(conflict.data.conflicts,['plan:a']);
 assert.deepEqual(conflict.data.records['plan:a'],edited);
 assert.equal((await send(device,[patch('spring:2027:eggs',null,2)])).status,200);
 const sameFamily=(await get(wonderOther)).data.records;
 assert.equal(sameFamily['spring:2027:eggs'],2);assert(sameFamily['winter:2027:cocoa-cafe']);assert.deepEqual(sameFamily['plan:b'],p2);
 assert.equal((await send(wonderOther,[patch('plan:b',p2,null)])).status,200);
 assert.equal((await get(device)).data.records['plan:b'],undefined);
 const routine={title:'Home day',blocks:[{id:'one',title:'Independent play',part:'Morning',kind:'Play',who:'Kids',time:'',done:false}]};
 assert.equal((await send(device,[patch('routine:2027-01-03',null,routine)])).status,200);
 assert.deepEqual((await get(wonderOther)).data.records['routine:2027-01-03'],routine);
 const checked={...routine,blocks:[{...routine.blocks[0],done:true}]};
 assert.equal((await send(wonderOther,[patch('routine:2027-01-03',routine,checked)])).status,200);
 assert.deepEqual((await get(device)).data.records['routine:2027-01-03'],checked);
 assert.equal((await send(device,[patch('routine:2027-02-31',null,routine)])).status,400);
 const wonderBeta=jar();
 assert.equal((await accessApi(wonderBeta,'/api/auth/login',{email:'b@example.org',password:'recovered-without-email-2026'})).status,200);
 assert.notEqual((await get(wonderBeta)).data.scope,wonderScope);
 assert.deepEqual((await get(wonderBeta)).data.records,{});
 assert.equal((await send(wonderBeta,[patch('plan:a',null,p1)])).status,403);
 assert.equal((await accessApi(wonderOther,'/api/kids/enter',{})).status,200);
 assert.equal((await get(wonderOther)).status,401);
 assert.equal((await send(wonderOther,[patch('plan:a',edited,null)])).status,401);
 assert.deepEqual(oldTables.map(t=>sql.prepare('SELECT * FROM '+t+' ORDER BY rowid').all()),beforeWonder);
 console.log('PASS: Wonder migration preserves existing data, two devices share changes, distinct concurrent edits coexist, stale edits conflict, retries are idempotent, households and kids stay isolated, shared Christmas calendar excludes private fields.');
 const state=await hit('/api/private/state');
 assert.deepEqual(state.data.claimedGiftIds,[]);
 assert.equal(state.headers.get('Cache-Control'),'no-store');
 const locked=JSON.stringify(state.data);
 for(const secret of ['SENSITIVE','98765','991233','Alpha Secret','grownupPin','budget1'])assert(!locked.includes(secret),secret);
 assert.deepEqual(state.data.records[0].data.holidayPlans.shoppingItems.map(x=>x.id),['cocoa','kindness-paper']);
 assert.deepEqual(state.data.records[0].data.holidayPlans.editorial.series.map(x=>x.key),['kindness']);
 assert.equal(state.data.records[0].data.holidayPlans.editorial.series[0].entries[0].title,'Paper hug');
 assert.equal((await hit('/api/private/media/9ab12d99-5000-4000-a000-12a50385c583',undefined,{headers:{Range:'bytes=0-5'}})).status,403);
 assert.equal((await hit('/api/family/list')).status,403);
 const originalGuide=await api('/api/public/list?share='+p.data.shareId);
 assert.deepEqual((await accessApi(jar(),'/api/public/list?share='+p.data.shareId)).data,originalGuide.data);
 const activeHunt=sql.prepare('SELECT id FROM hunts WHERE expires_at>? ORDER BY created_at DESC LIMIT 1').get(Date.now());
 if(activeHunt)assert.equal((await accessApi(jar(),'/api/hunts/'+activeHunt.id)).status,200);
 assert.equal((await hit('/api/auth/invite',{})).status,403);
 assert.equal((await hit('/api/access/pin',{pin:'0842'})).status,403);
 assert.equal((await hit('/api/access/settings',{minutes:30})).status,403);
 assert.equal((await hit('/api/private/write',{kind:'gift',id:'a',data:{name:'No'}})).status,403);
 const edit=structuredClone(state.data.records[0].data);
 edit.holidayPlans.shoppingItems[0].done=true;
 edit.holidayPlans.todos.push({id:'new-task',name:'Pick a movie',visibility:'family'});
 edit.holidayPlans.shoppingItems.push({id:'new-supply',name:'Popcorn',visibility:'family',taskId:'new-task',taskKind:'todos'});
 edit.holidayPlans.editorial.series[0].entries[0].status='done';
 edit.holidayPlans.editorial.series.push({key:'storybook',kind:'kindness',visibility:'family',entries:[{id:'second',title:'Overwrite attempt'}]});
 edit.holidayPlans.editorial.seriesBooks=[{key:'library-book',title:'Overwrite attempt',visibility:'family'}];
 const editResult=await hit('/api/private/write',{kind:'profile',id:'main',data:edit,revision:state.data.revision});
 assert.equal(editResult.status,200,JSON.stringify(editResult.data));
 assert.equal((await hit('/api/private/write',{kind:'profile',id:'main',data:edit,revision:state.data.revision})).status,409);
 const dataAfter=JSON.parse(sql.prepare("SELECT data FROM records WHERE household_id=? AND kind='profile' AND id='main'").get(familyID).data);
 assert.equal(dataAfter.budget1,98765);
 assert.equal(dataAfter.holidayPlans.shoppingItems.find(x=>x.id==='linked').name,'SENSITIVE related');
 assert.equal(dataAfter.holidayPlans.editorial.series.find(x=>x.key==='kindness').entries[0].status,'done');
 assert.equal(dataAfter.holidayPlans.editorial.series.find(x=>x.key==='storybook').entries[0].title,'SENSITIVE title');
 assert.equal(dataAfter.holidayPlans.editorial.seriesBooks[0].title,'SENSITIVE library book');
 assert.equal(dataAfter.holidayPlans.shoppingItems.find(x=>x.id==='cocoa').done,true);
 assert.equal((await hit('/api/access/verify',{password:'bogus'})).status,403);
 assert.equal((await hit('/api/access/verify',{password:'very-secure-strong-password'})).status,200);
 assert.equal((await hit('/api/access/pin',{pin:'0842'})).status,200);
 const dbPin=sql.prepare('SELECT * FROM surprise_pins WHERE household_id=?').get(familyID);
 assert.match(dbPin.verifier,/^[a-f0-9]{64}$/);assert.notEqual(dbPin.verifier,'0842');
 assert.equal((await hit('/api/access/settings',{minutes:30})).status,200);
 assert.equal((await hit('/api/access/status')).data.idleMinutes,30);
 const recoveryGift={kind:'gift',id:'pending-offline-gift',data:{name:'Recovered on this device'},recoveryUpdatedAt:null};
 assert.equal((await hit('/api/private/write',recoveryGift)).status,200);
 assert.equal((await hit('/api/private/write',{...recoveryGift,data:{name:'Stale retry'}})).status,409);
 const savedRecovery=sql.prepare("SELECT data,updated_at FROM records WHERE household_id=? AND kind='gift' AND id=?").get(familyID,recoveryGift.id);
 assert.equal(JSON.parse(savedRecovery.data).name,'Recovered on this device');
 assert.equal((await hit('/api/private/write',{...recoveryGift,recoveryUpdatedAt:savedRecovery.updated_at-1})).status,409);
 assert.equal((await hit('/api/private/write',{...recoveryGift,recoveryUpdatedAt:savedRecovery.updated_at,data:{name:'Reviewed offline edit'}})).status,200);
 const open=await hit('/api/private/state');
 assert(open.data.claimedGiftIds.includes('SENSITIVE-claimed'));
 assert(!JSON.stringify(open.data).includes('Private relative'));
 assert.deepEqual((await hit('/api/private/state?view=shared')).data.claimedGiftIds,[]);
 sql.prepare('DELETE FROM public_claims WHERE household_id=? AND gift_id=?').run(familyID,'SENSITIVE-claimed');
 assert.equal((await hit('/api/private/media/'+storedMedia,undefined,{headers:{Range:'bytes=0-5'}})).status,206);
 assert.equal((await hit('/api/family/list')).data.shareId,p.data.shareId);
 assert(JSON.stringify(open.data).includes('SENSITIVE'));
 assert(!JSON.stringify(open.data).includes('991233'));
 const publishState=structuredClone(open.data.records.find(x=>x.kind==='profile').data);
 publishState.traditions.find(x=>x.id==='kept-private').visibility='family';
 assert.equal((await hit('/api/private/write',{kind:'profile',id:'main',data:publishState,revision:open.data.revision})).status,200);
 const oldGrant=new Map(device);
 assert.equal((await hit('/api/kids/enter',{})).status,200);
 assert.equal((await hit('/api/private/state')).status,401);
 const kidsView=await hit('/api/kids/view');
 assert.equal(kidsView.data.familyExit,true);
 assert(!JSON.stringify(kidsView.data).includes('SENSITIVE'));
 assert.equal((await hit('/api/kids/exit',{})).status,200);
 const afterExit=await hit('/api/private/state');
 assert.equal(afterExit.data.access.unlocked,false);
 assert(!JSON.stringify(afterExit.data).includes('SENSITIVE related'));
 assert.equal((await accessApi(oldGrant,'/api/access/status')).data.unlocked,false);
 const second=jar();
 assert.equal((await accessApi(second,'/api/auth/login',{email:'a@example.org',password:'very-secure-strong-password'})).status,200);
 assert.equal((await accessApi(second,'/api/access/unlock',{pin:'0842'})).status,200);
 assert.equal((await accessApi(second,'/api/auth/invite',{})).status,403);
 assert.equal((await accessApi(second,'/api/private/write',{kind:'gift',id:'both-households-same-id',deleted:true})).status,403);
 assert.equal((await accessApi(second,'/api/hunts/mine')).status,200);
 const lookupGift={id:'metadata-race',name:'Gift idea from example.org',link:'https://example.org/product',image:'',status:'Idea',updatedAt:'2026-12-05T00:00:00.000Z'};
 const lookupRequest={id:lookupGift.id,expected:lookupGift,title:'Store title',image:'https://example.org/photo.webp'};
 assert.equal((await accessApi(second,'/api/private/write',{kind:'gift',id:lookupGift.id,data:lookupGift})).status,200);
 assert.equal((await hit('/api/private/gift-metadata',lookupRequest)).status,403);
 const otherDevice=jar();
 assert.equal((await accessApi(otherDevice,'/api/auth/login',{email:'a@example.org',password:'very-secure-strong-password'})).status,200);
 assert.equal((await accessApi(otherDevice,'/api/access/unlock',{pin:'0842'})).status,200);
 const manual={...lookupGift,name:'Name chosen on the other phone',notes:'A manual edit',status:'To buy'};
 assert.equal((await accessApi(otherDevice,'/api/private/write',{kind:'gift',id:lookupGift.id,data:manual})).status,200);
 assert.equal((await accessApi(second,'/api/private/gift-metadata',lookupRequest)).status,409);
 const persisted=(await accessApi(second,'/api/private/state')).data.records.find(row=>row.id===lookupGift.id).data;
 assert.deepEqual(persisted,manual);
 const freshLookup={...lookupGift,id:'metadata-success'};
 assert.equal((await accessApi(second,'/api/private/write',{kind:'gift',id:freshLookup.id,data:freshLookup})).status,200);
 const enriched=await accessApi(second,'/api/private/gift-metadata',{...lookupRequest,id:freshLookup.id,expected:freshLookup});
 assert.equal(enriched.status,200,JSON.stringify(enriched.data));
 assert.equal(enriched.data.gift.name,'Store title');
 assert.equal(enriched.data.gift.image,lookupRequest.image);
 assert.equal(enriched.data.gift.link,freshLookup.link);
 assert.equal(enriched.data.gift.status,'Idea');
 console.log('PASS: delayed metadata cannot overwrite another device’s gift edits; unchanged placeholders can be enriched.');

 assert.equal((await hit('/api/access/unlock',{pin:'0842'})).status,200);
 assert.equal((await hit('/api/access/lock',{})).status,200);
 assert.equal((await accessApi(second,'/api/access/status')).data.unlocked,true);
 assert.equal((await hit('/api/access/verify',{password:'very-secure-strong-password'})).status,200);
 assert.equal((await hit('/api/access/pin',{pin:'3399'})).status,200);
 assert.equal((await accessApi(second,'/api/access/status')).data.unlocked,false);
 const guesses=await Promise.all(Array.from({length:8},()=>accessApi(second,'/api/access/unlock',{pin:'0000'})));
 assert(guesses.filter(g=>g.status===429).length>=3);
 sql.prepare("UPDATE surprise_unlocks SET expires_at=?").run(Date.now()-1);
 assert.equal((await hit('/api/access/activity',{})).status,403);
 const fresh=jar();
 const signup=await accessApi(fresh,'/api/auth/register',{
  email:'progressive@example.org',password:'another-strong-password',
  children:[],deferSurprisesSetup:true
 });
 assert.equal(signup.status,201,JSON.stringify(signup.data));
 assert.equal(signup.data.verificationPending,true);
 assert.equal((await accessApi(fresh,'/api/private/state')).status,401);
 const progressiveToken=new URL(messages.at(-1).text.match(/https:\/\/[^\s]+\?verify=[0-9a-f]+/)[0]).searchParams.get('verify');
 assert.equal((await accessApi(fresh,'/api/auth/verify',{token:progressiveToken})).status,200);
 const progressiveLogin=await accessApi(fresh,'/api/auth/login',{email:'progressive@example.org',password:'another-strong-password'});
 assert.equal(progressiveLogin.status,200);
 assert.equal(progressiveLogin.data.access.pinSet,false);
 const emptyState=await accessApi(fresh,'/api/private/state');
 assert.equal(emptyState.data.access.unlocked,false);
 const emptyProfile=emptyState.data.records.find(row=>row.kind==='profile').data;
 assert.deepEqual(emptyProfile.children,[]);
 assert.equal(emptyProfile.child1,'');
 assert.equal(emptyProfile.child2,'');
 assert.equal((await accessApi(fresh,'/api/private/write',{kind:'gift',id:'locked',data:{name:'Locked attempt'}})).status,403);
 assert.equal((await accessApi(fresh,'/api/kids/enter',{})).status,200);
 const emptyKids=await accessApi(fresh,'/api/kids/view');
 assert.deepEqual(emptyKids.data.children,[]);
 assert.equal((await accessApi(fresh,'/api/kids/view?child=1')).status,400);
 assert.equal((await accessApi(fresh,'/api/kids/exit',{})).status,200);
 console.log('PASS: progressive registration stores an empty family, enforces scoped access, and creates no phantom Kids View traveler.');
 console.log('PASS: additive family migration, server scopes, nested plan and supply projections, origin, media, PIN enrollment and concurrent throttle, two devices, relock, child exit, adult verification and stale writes.');
}
