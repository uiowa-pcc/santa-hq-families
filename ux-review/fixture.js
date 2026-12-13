/* Preview-only endpoint fixture. This file is excluded from the production asset build. */
(() => {
 const {assets, scenario, room}=parent.santaReview;
 const firstUse=scenario==='onboarding';
 const populated=scenario!=='empty'&&!firstUse;
 if(['late','calendar-first','onboarding'].includes(scenario)){
  const Clock=window.Date,preview=new Clock(2026,11,scenario==='late'?22:13,12).getTime(),since=Clock.now();
  window.Date=class extends Clock{
   constructor(...args){super(...(args.length?args:[preview+Clock.now()-since]));}
   static now(){return preview+Clock.now()-since;}
  };
 }
 const today=new Date(), iso=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
 const tomorrow=iso(new Date(today.getFullYear(),today.getMonth(),today.getDate()+1));
 const children=populated?[{id:'1',name:'Poppy',icon:'star',budget:125},{id:'2',name:'Jamie',icon:'heart',budget:125}]:[];
 const hunt={id:room,title:'Snowdrop Lights',mode:'mega',seed:'mega-v4-preview',clueCount:125,photoMode:true};
 const gift=(id,name,kid,status,placement,price,image)=>({kind:'gift',id,data:{id,name,kid,status,giftPlacement:placement,price,qty:1,lockedIn:status!=='Idea',image:assets[image]||'',createdAt:'2026-12-02'}});
 let records=populated?[
  gift('woodland','Woodland puzzle','1','Idea','undecided',18,'kid-art/toy-train.webp'),
  gift('storybook','Winter storybook','2','To buy','tree',21,'kid-art/book-snow.webp'),
  gift('shared','Family game','both','Bought','tree',24,'thumbnail-art/games.webp')
 ]:[];
 let profile={
  familyName:populated?'Snowdrop Family':'Our Christmas',children,...(!populated?{child1:'',child2:'',budget1:0,budget2:0}:{}),
  traditions:populated?[{id:'cocoa',name:'Cocoa and Christmas stories',date:iso(today),visibility:'family'},{id:'ornaments',name:'Make paper ornaments',date:tomorrow,plannerPrep:true,visibility:'family'},{id:'secret',name:'Private stocking surprise',date:tomorrow,plannerPrep:true,visibility:'private'}]:[],
  holidayPlans:{todos:[],eve:[],hunts:populated?[hunt]:[],shoppingItems:populated?[{id:'icing',name:'Cookie icing',visibility:'family',done:false},{id:'ribbon',name:'Elf ribbon',visibility:'private',done:false}]:[],editorial:{items:[],nearZip:populated?'52240':''}}
 };
 if(['collection','enhancements','calendar-first'].includes(scenario)){
  const editorial=profile.holidayPlans.editorial,day=iso(today),year=today.getFullYear();
  const entry=(id,title,date=day,extra={})=>({id,title,date,status:'',...extra});
  const collection=(kind,entries,extra={})=>({key:'demo-'+kind,kind,start:year+'-12-01',visibility:'family',favorites:[],custom:[],entries,...extra});
  editorial.seriesBooks=[
   {key:'demo-book-snow',title:'The Snowy Day',author:'Ezra Jack Keats',acquisition:'owned',visibility:'private'},
   {key:'demo-book-mitten',title:'The Mitten',author:'Jan Brett',acquisition:'borrowed',visibility:'private'},
   {key:'demo-book-dasher',title:'Dasher',author:'Matt Tavares',acquisition:'borrow',visibility:'private'}
  ];
  editorial.seriesCatalog=[{key:'demo-movie-library',kind:'movie',catalog:'film-2003-elf',title:'Elf',year:2003,minutes:97,rating:'PG',favorite:true,must:true,visibility:'family'}];
  editorial.series=[
   collection('kindness',[entry('demo-kind-one','Make a paper thank-you',day,{steps:'Draw a picture or write a short note for someone who helped your family.',supplies:['Paper','Markers'],type:'kindness'}),entry('demo-kind-two','Set the table together',tomorrow)],{reveal:true}),
   collection('storybook',[entry('demo-story-one','The Snowy Day',day,{item:'demo-book-snow',type:'storybook',wrapped:true,ready:true}),entry('demo-story-two','The Mitten',tomorrow,{item:'demo-book-mitten',type:'storybook'}),entry('demo-story-open','',year+'-12-24')],{visibility:'private',surprise:true,shareGeneric:true,wrap:true,number:true}),
   collection('movie',[entry('demo-movie-one','Elf',day,{item:'demo-movie-library',type:'movie',supplies:['Popcorn']}),entry('demo-movie-open','',tomorrow)]),
   collection('baking',[entry('demo-bake-one','Decorated sugar cookies',tomorrow,{item:'recipe-sugar-cookies',type:'baking',batches:2}),entry('demo-bake-two','Gingerbread stars',tomorrow,{item:'recipe-gingerbread',type:'baking',batches:1})]),
   collection('memory',[entry('demo-memory-one','A cozy moment together',day,{type:'memory'}),entry('demo-memory-saved','Something magical we noticed',year+'-12-01',{type:'memory',status:'done'})],{visibility:'private'}),
   collection('advent',[entry('demo-advent-one','A secret skating surprise',day,{private:true,revealGeneric:true,prepText:'Find the blue skating bag.'}),entry('demo-advent-two','Make a paper snowflake',tomorrow,{type:'kindness'}),entry('demo-advent-link','Linked family activity',tomorrow,{ref:{seriesKey:'demo-baking',entryId:'demo-bake-one'}})])
  ];
  editorial.seriesMemories=[{key:'demo-memory-note',seriesKey:'demo-memory',entryId:'demo-memory-saved',date:year+'-12-01',prompt:'Something magical we noticed',note:'We took the long way home to see our first neighborhood lights.',visibility:'private'}];
 }
 const demoMemories=[
  [2,'Christmas Reading','A story under the blankets','We each picked a page to read.','kid-art/book-snow.webp'],
  [2,'Christmas Reading','A story under the blankets','The smallest reader picked the biggest book.','christmas-plans-art/activity-54.webp'],
  [5,'Christmas Baking','Gingerbread together','A little extra frosting never hurt.','planner-art/gingerbread.webp'],
  [5,'Christmas Baking','Gingerbread together','Our gingerbread house leaned a little. We propped it up with a mug, called it the North Pole bakery, and ate the extra roof pieces while it set.','christmas-plans-art/activity-37.webp'],
  [5,'Christmas Baking','Gingerbread together','A star for each of us.','christmas-plans-art/activity-39.webp'],
  [5,'Christmas Baking','Gingerbread together','The first batch for our neighbors.','christmas-plans-art/activity-38.webp'],
  [8,'Lights & Hunts','Our neighborhood lights walk','We brought cocoa and sang our favorite carol.','planner-art/lights.webp'],
  [8,'Lights & Hunts','Our neighborhood lights walk','We counted six reindeer and one pink tree.','peppermint-art/snowy-north-pole-landscape.webp'],
  [8,'Lights & Hunts','Our neighborhood lights walk','The lantern was our favorite new find.','peppermint-art/christmas-lantern.webp'],
  [10,'Acts of Kindness','Thank-you notes for our neighbors','We left a note for the neighbor who clears snow from the sidewalk.','christmas-plans-art/activity-60.webp'],
  [10,'Advent','Make a paper snowflake','No two snowflakes looked alike.','christmas-plans-art/activity-45.webp'],
  [12,'Family outings','First skate of the season','We made one whole lap together.','planner-art/skates.webp'],
  [24,'Christmas Eve','Cookies by the fireplace','We put out a plate after dinner. Then we took turns reading a story under the lights, made up names for the reindeer, and wrote Santa a note about the friend who helped us learn to skate. We left the note beside his cookies so he would see it as soon as he came in. We also left a tiny carrot for each reindeer and kept the porch light on for their landing.','planner-art/eve.webp'],
  [25,'Christmas Morning','A slow Christmas morning','Everyone stayed in pajamas for breakfast.','planner-art/morning.webp']
 ];
 const demoPhotoId=i=>'12345678-1234-4234-8234-'+String(i+1).padStart(12,'0');
 if(scenario==='enhancements'){
  const editorial=profile.holidayPlans.editorial,year=today.getFullYear();
  editorial.series.find(row=>row.kind==='kindness').entries[0].status='done';
  editorial.seriesMemories.push(...[...demoMemories,demoMemories.at(-1)].map(([day,source,prompt,note],i)=>({
   key:'sample-memory-'+i,photoId:demoPhotoId(i),date:(i===demoMemories.length?year-1:year)+'-12-'+String(day).padStart(2,'0'),source,prompt,note,visibility:'private'
  })));
  // The sample preview uses a short instrumental tone instead of activating the device microphone.
  Object.defineProperty(navigator,'mediaDevices',{value:{async getUserMedia(){
   const audio=new AudioContext(),stream=audio.createMediaStreamDestination(),tone=audio.createOscillator(),gain=audio.createGain();
   tone.frequency.value=440;gain.gain.value=.04;tone.connect(gain);gain.connect(stream);tone.start();
   setTimeout(()=>audio.close().catch(()=>{}),23000);
   return stream.stream;
  }}});
 }
 let unlocked=false,pinSet=populated,rev=1,found=[],signedIn=populated,previewEmail='fictional@example.invalid';
 const session=parent.santaReview.session;
 if(session.profile){profile=session.profile;records=session.records;pinSet=session.pinSet;found=session.found;signedIn=session.signedIn;previewEmail=session.previewEmail;}
 const memoryAssets=session.memoryAssets??={};
 if(scenario==='enhancements'){
  [...demoMemories,demoMemories.at(-1)].forEach((entry,i)=>{memoryAssets[demoPhotoId(i)]=assets['sample-memories/'+i]||assets[entry[4]];});
 }
 const asDataURL=blob=>new Promise((resolve,reject)=>{
  const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(blob);
 });
 const remember=()=>Object.assign(session,{profile,records,pinSet,found,signedIn,previewEmail});
 window.addEventListener('pagehide',remember);
 try{
  for(const method of ['replaceState','pushState'])history[method]=function(data,title){return History.prototype[method].call(history,data,title);};
 }catch{}
 const until=()=>Date.now()+15*60000;
 const access=()=>({enabled:true,unlocked,pinSet,adult:true,minutes:15,until:unlocked?until():0});
 const auth=()=>({authenticated:true,family:{id:'ux-review-'+scenario,name:profile.familyName},draftScope:'audit-'+scenario,access:access()});
 let subscription={revision:0,ids:[]};
 const recordList=()=>[{kind:'profile',id:'main',data:window.santaReviewAccess.projectFamilyProfile(structuredClone(profile),unlocked)},...(unlocked?records:[])];
 const response=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json'}});
 window.fetch=async(input,options={})=>{
  const requested=new URL(typeof input==='string'?input:input.url,'https://santa-preview.invalid/');
  const path=requested.pathname.replace(/^\//,'');
  const data=options.body&&typeof options.body==='string'?JSON.parse(options.body):{};
  if(path==='api/calendar'){
   if(data.action==='preview')return response({...subscription,all:window.HQCalendar.rows(window.santaReviewAccess.projectFamilyProfile(structuredClone(profile),false),{},data.zone||'America/Chicago',data.year||today.getFullYear())});
   subscription=data.action==='disconnect'?{revision:0,ids:[]}:{revision:Date.now(),zone:data.zone||'America/Chicago',ids:data.selection.map(r=>r.id),follow:data.follow||[],exclude:data.exclude||[]};
   return response({...subscription,url:data.action==='connect'?'Preview only · no live link':''});
  }
  if(requested.hostname==='api.microlink.io'){
   await new Promise(resolve=>setTimeout(resolve,1800));
   return requested.searchParams.get('url')==='https://example.invalid/product'
    ?response({status:'success',data:{title:'Wooden star kit'}}):response({status:'error'},404);
  }
  if(path==='api/auth/me')return response(signedIn?auth():{authenticated:false});
  if(path==='api/auth/register'){
   if(!Array.isArray(data.children)||!Array.isArray(data.adults)||data.deferSurprisesSetup!==true)return response({error:'Unexpected registration fields'},400);
   profile.familyName='Our Christmas';profile.adults=data.adults;profile.children=data.children;
   profile.child1=data.children[0]?.name||'';profile.child2=data.children[1]?.name||'';
   previewEmail=data.email.trim().toLowerCase();signedIn=true;
   remember();return response(auth(),201);
  }
  if(path==='api/auth/capabilities')return response({emailEnabled:false});
  if(path==='api/private/state')return response({records:recordList(),access:access(),revision:rev});
  if(path==='api/private/memory-entry'){
   if(!unlocked)return response({error:'Use demo PIN 1234 to unlock Christmas Memories.'},403);
   const scope='fictional-memory-album',editorial=profile.holidayPlans.editorial;
   editorial.seriesMemories??=[];
   if(!options.body)return response(requested.searchParams.has('scope')?{scope}:{scope,memories:editorial.seriesMemories.filter(row=>!row.removed)});
   if(options.body instanceof Blob){
    const key=options.headers['X-Memory-Key'],meta=JSON.parse(decodeURIComponent(options.headers['X-Memory-Metadata']));
    memoryAssets[key]=await asDataURL(options.body);
    if(!editorial.seriesMemories.some(row=>row.key===key))editorial.seriesMemories.push({...meta,key,photoId:key,visibility:'private'});
   }else{
    const row=editorial.seriesMemories.find(row=>row.key===data.key);
    if(!row)return response({error:'Memory not found.'},404);
    if(data.action==='remove')row.removed=true;else row.note=data.note;
   }
   remember();return response({ok:true});
  }
  if(path.startsWith('api/private/memory-photo/')){
   const image=memoryAssets[path.split('/').at(-1)];
   return image&&unlocked?parent.santaReview.readAsset(image):response({error:'Private photo unavailable'},404);
  }
  if(path==='api/kids/voice-message'){
   if(!(options.body instanceof Blob)||!options.body.size)return response({error:'Record a message first.'},400);
   const key=options.headers['X-Santa-Voice-Id'];
   if(!records.some(row=>row.id===key))records.push({id:key,kind:'mail',data:{id:key,format:'audio',media:await asDataURL(options.body),text:'',kid:children[0]?.id,createdAt:new Date().toISOString()}});
   remember();return response({ok:true,id:key},201);
  }

  if(path==='api/private/gift-metadata'){
   if(!unlocked)return response({error:'Surprises are locked'},403);
   const row=records.find(item=>item.kind==='gift'&&item.id===data.id&&!item.deleted);
   if(!row||JSON.stringify(row.data)!==JSON.stringify(data.expected))return response({error:'Gift changed'},409);
   row.data={...row.data,...(data.title?{name:data.title}:{}),...(data.image?{image:data.image}:{})};
   remember();return response({ok:true,gift:row.data});
  }
  if(path==='api/private/write'){
   if(parent.santaReview.offline){
    parent.santaReview.failedWrites=(parent.santaReview.failedWrites||0)+1;
    throw new TypeError('Preview is offline');
   }
   if(data.kind==='profile'){
    try{profile=window.santaReviewAccess.mergeFamilyProfile(profile,data.data,{unlocked,adult:unlocked,preserveMissing:true});}
    catch(error){return response({error:error.message},403);}

   }else{
    if(!unlocked)return response({error:'Surprises are locked'},403);
    const slot=records.findIndex(x=>x.kind===data.kind&&x.id===data.id);
    if(data.kind==='gift'&&data.deleted&&records[slot]?.data?.otherGiftKind==='recipient'){
     for(const gift of records.filter(row=>row.kind==='gift'&&row.data?.otherRecipientId===data.id)){
      gift.deleted=true;gift.data=null;
     }
    }
    if(slot>=0)records[slot]=data;else records.push(data);
   }
   remember();return response({ok:true,revision:++rev});
  }
  if(path==='api/access/status')return response(access());
  if(/^api\/access\/(?:pin|unlock)$/.test(path)){if(data.pin!=='1234')return response({error:'Use demo PIN 1234.'},403);unlocked=true;pinSet=true;return response(access());}
  if(path==='api/access/lock'||path==='api/kids/enter'){unlocked=false;return response({ok:true});}
  if(path.startsWith('api/access/'))return response(access());
  if(path==='api/hunts/mine')return response({hunts:populated?[hunt]:[]});
  if(path==='api/hunts/'+room)return response({hunt,leaders:[{id:'neighbor-team',nickname:'The Snowflakes',score:12}],nights:[],myProgress:{found}});
  if(path==='api/hunts/'+room+'/moments')return response({moments:[{id:'preview-post',player_id:'neighbor-team',created_at:Date.now(),caption:'Our first lights walk of the season!'}],media:[{id:'preview-photo',moment_id:'preview-post'}],finds:[],comments:[],reactions:[]});
  if(path.endsWith('/preview-photo'))return parent.santaReview.readAsset(assets['planner-art/lights.webp']);
  if(path.endsWith('/join')||path.endsWith('/resume'))return response({playerId:'review-team',playerToken:'fictional',nickname:data.nickname||'Snowdrops'});
  if(path.endsWith('/progress')){found=data.found||found;return response({ok:true});}
  if(path==='api/near/events')return response({city:'Iowa City',state:'IA',coverage:'checked',sources:[],leads:[],events:populated||firstUse?[{
   id:'preview-library',name:'Sample library ornament workshop',date:tomorrow,start:'15:00',end:'16:00',zone:'America/Chicago',venue:'Fictional community library',cost:'Free',distance:3,type:'Library',status:'listed',description:'A fictional listing to demonstrate the Near You layout.'
  },...(scenario==='calendar-first'?[{
   id:'preview-lights',name:'Sample lantern walk',date:iso(new Date(today.getFullYear(),today.getMonth(),today.getDate()+2)),start:'17:00',end:'19:00',zone:'America/Chicago',venue:'Fictional town square',cost:'Free',distance:5,type:'Lights',status:'listed'
  }]:[])]:[]});
  if(path==='api/kids/view')return response({familyExit:true,children:profile.children,traditions:window.santaReviewAccess.projectKidsTraditions(profile),selected:profile.children.find(c=>String(input).endsWith('='+c.id))?.id||profile.children[0]?.id||'',letters:[],scope:'preview',preferences:{}});
  if(path.startsWith('api/'))return response({});
  if(assets[path])return parent.santaReview.readAsset(assets[path]);
  return new Response('',{status:404});
 };
 const asset=value=>{
  if(typeof value!=='string'||/^(?:data:|blob:|https?:|#)/.test(value))return value;
  if(value.startsWith('/api/private/memory-photo/'))return memoryAssets[value.split('/').at(-1)]||value;
  return assets[value.replace(/^\.?\//,'').split(/[?#]/)[0]]||value;
 };
 const attr=Element.prototype.setAttribute;
 Element.prototype.setAttribute=function(name,value){
  return attr.call(this,name,/^(src|poster)$/.test(name)?asset(value):value);
 };
 for(const type of [HTMLImageElement,HTMLMediaElement,HTMLLinkElement]){
  const prop=type===HTMLLinkElement?'href':'src',desc=Object.getOwnPropertyDescriptor(type.prototype,prop);
  if(desc?.set&&desc.configurable)Object.defineProperty(type.prototype,prop,{...desc,set(value){desc.set.call(this,asset(value));}});
 }
 const css=text=>text.replace(/url\((["']?)([^)"']+)\1\)/g,(match,quote,path)=>'url("'+asset(path)+'")');
 function map(node){
  if(node.nodeType!==1)return;
  for(const name of ['src','poster'])if(node.hasAttribute(name)){const prior=node.getAttribute(name),next=asset(prior);if(next!==prior)attr.call(node,name,next);}
  if(node.matches('link[rel=stylesheet]')){const prior=node.getAttribute('href'),next=asset(prior);if(next!==prior)attr.call(node,'href',next);}
  if(node.hasAttribute('style')){const prior=node.getAttribute('style'),next=css(prior);if(next!==prior)attr.call(node,'style',next);}
 }
 function markup(html){return html.replace(/\b(src|poster|href)=(["'])([^"']+)\2/g,(m,k,q,path)=>k+'='+q+asset(path)+q);}
 for(const prototype of [Element.prototype,ShadowRoot.prototype]){
  const inner=Object.getOwnPropertyDescriptor(prototype,'innerHTML');
  Object.defineProperty(prototype,'innerHTML',{...inner,set(html){inner.set.call(this,markup(String(html)));}});
 }
 new MutationObserver(changes=>changes.forEach(change=>change.addedNodes.forEach(n=>{map(n);n.querySelectorAll?.('[src],[poster],[style],link').forEach(map);}))).observe(document,{childList:true,subtree:true});
 document.addEventListener('click',e=>{
  const link=e.target.closest('a[href]');if(!link)return;
  const href=link.getAttribute('href');
  if(/(?:^|\/)hunt(?:\.html)?#/.test(href)){e.preventDefault();window.santaPreviewNavigate('hunt');}
  else if(/(?:^|\/)index\.html$/.test(href)){e.preventDefault();window.santaPreviewNavigate('index');}
 },true);
 window.santaPreviewNavigate=name=>{remember();parent.santaReview.open(name);};
 try{Object.defineProperty(navigator,'serviceWorker',{value:{register:()=>Promise.reject(new Error('Offline preview'))}});}catch{}
})();
