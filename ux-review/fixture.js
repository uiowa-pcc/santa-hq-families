/* Preview-only endpoint fixture. This file is excluded from the production asset build. */
(() => {
 const {assets, scenario, room}=parent.santaReview;
 const populated=scenario==='populated';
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
  familyName:populated?'Snowdrop Family':'New Family',children,...(!populated?{child1:'',child2:'',budget1:0,budget2:0}:{}),
  traditions:populated?[{id:'cocoa',name:'Cocoa and Christmas stories',date:iso(today),visibility:'family'},{id:'ornaments',name:'Make paper ornaments',date:tomorrow,plannerPrep:true,visibility:'family'},{id:'secret',name:'Private stocking surprise',date:tomorrow,plannerPrep:true,visibility:'private'}]:[],
  holidayPlans:{todos:[],eve:[],hunts:populated?[hunt]:[],shoppingItems:populated?[{id:'icing',name:'Cookie icing',visibility:'family',done:false},{id:'ribbon',name:'Elf ribbon',visibility:'private',done:false}]:[],editorial:{items:[],nearZip:populated?'52240':''}}
 };
 let unlocked=false,pinSet=populated,rev=1,found=[],signedIn=populated,previewEmail='fictional@example.invalid';
 const session=parent.santaReview.session;
 if(session.profile){profile=session.profile;records=session.records;pinSet=session.pinSet;found=session.found;signedIn=session.signedIn;previewEmail=session.previewEmail;}
 const remember=()=>Object.assign(session,{profile,records,pinSet,found,signedIn,previewEmail});
 window.addEventListener('pagehide',remember);
 try{
  for(const method of ['replaceState','pushState'])history[method]=function(data,title){return History.prototype[method].call(history,data,title);};
 }catch{}
 const until=()=>Date.now()+15*60000;
 const access=()=>({enabled:true,unlocked,pinSet,adult:true,minutes:15,until:unlocked?until():0});
 const auth=()=>({authenticated:true,family:{id:'ux-review-'+scenario,name:profile.familyName},access:access()});
 const recordList=()=>{
  const p=structuredClone(profile);
  if(!unlocked){
   p.traditions=p.traditions.filter(row=>row.visibility==='family');
   for(const key of ['todos','eve','shoppingItems'])p.holidayPlans[key]=(p.holidayPlans[key]||[]).filter(row=>row.visibility==='family');
   p.holidayPlans.editorial.items=(p.holidayPlans.editorial.items||[]).filter(row=>row.visibility==='family');
  }
  return [{kind:'profile',id:'main',data:p},...(unlocked?records:[])];
 };
 const response=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json'}});
 window.fetch=async(input,options={})=>{
  const requested=new URL(typeof input==='string'?input:input.url,'https://santa-preview.invalid/');
  const path=requested.pathname.replace(/^\//,'');
  const data=options.body&&typeof options.body==='string'?JSON.parse(options.body):{};
  if(requested.hostname==='api.microlink.io'){
   await new Promise(resolve=>setTimeout(resolve,1800));
   return requested.searchParams.get('url')==='https://example.invalid/product'
    ?response({status:'success',data:{title:'Wooden star kit'}}):response({status:'error'},404);
  }
  if(path==='api/auth/me')return response(signedIn?auth():{authenticated:false});
  if(path==='api/auth/register'){
   if(!Array.isArray(data.children)||data.children.length||data.deferSurprisesSetup!==true)return response({error:'Unexpected registration fields'},400);
   profile.familyName=data.familyName||'Our North Pole';previewEmail=data.email.trim().toLowerCase();signedIn=true;
   remember();return response(auth(),201);
  }
  if(path==='api/auth/capabilities')return response({emailEnabled:false});
  if(path==='api/private/state')return response({records:recordList(),access:access(),revision:rev});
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
    // Preserve non-projected rows when the fixture receives locked edits.
    if(unlocked)profile=data.data;
    else{
     const next=data.data, old=profile.holidayPlans, nextPlan=next.holidayPlans;
     const keep=(previous,incoming)=>[...(previous||[]).filter(row=>row.visibility!=='family'),...(incoming||[]).filter(row=>row.visibility==='family')];
     profile={...profile,...next,traditions:keep(profile.traditions,next.traditions),holidayPlans:{...old,...nextPlan,
      todos:keep(old.todos,nextPlan.todos),eve:keep(old.eve,nextPlan.eve),shoppingItems:keep(old.shoppingItems,nextPlan.shoppingItems),
      editorial:{...old.editorial,...nextPlan.editorial,items:keep(old.editorial.items,nextPlan.editorial?.items)}}};
    }
   }else{
    if(!unlocked)return response({error:'Surprises are locked'},403);
    const slot=records.findIndex(x=>x.kind===data.kind&&x.id===data.id);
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
  if(path==='api/near/events')return response({city:'Iowa City',state:'IA',coverage:'checked',sources:[],leads:[],events:populated?[{
   id:'preview-library',name:'Sample library ornament workshop',date:tomorrow,start:'15:00',end:'16:00',zone:'America/Chicago',venue:'Fictional community library',cost:'Free',distance:3,type:'Library',status:'listed',description:'A fictional listing to demonstrate the Near You layout.'
  }]:[]});
  if(path==='api/kids/view')return response({familyExit:true,children,selected:children.find(c=>String(input).endsWith('='+c.id))?.id||children[0]?.id||'',letters:[],scope:'preview',preferences:{}});
  if(path.startsWith('api/'))return response({});
  if(assets[path])return parent.santaReview.readAsset(assets[path]);
  return new Response('',{status:404});
 };
 const asset=value=>{
  if(typeof value!=='string'||/^(?:data:|blob:|https?:|#)/.test(value))return value;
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
 const inner=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML');
 Object.defineProperty(Element.prototype,'innerHTML',{...inner,set(html){inner.set.call(this,markup(String(html)));}});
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
