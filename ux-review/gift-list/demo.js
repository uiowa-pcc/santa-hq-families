window.escapeHTML=guideEscape;
const appState={gifts,page:'family'};
const escapeHTML=guideEscape,safeLink=webLink,configuredChildren=()=>settings.children,householdGiftRecipients=configuredChildren,sharedLabel=()=>'Shared gifts',validRecipient=()=>true,cents=n=>Number(n),ico=()=>'';
const ELF_ICONS=Object.fromEntries(['purple-girl','pink-girl','red-girl','lilac-girl','green-boy','blue-boy','teal-boy','navy-boy','gold','mint','coral','classic'].map(x=>['elf-'+x,x]));
const saveSettingsLocal=()=>{},syncLegacyChildren=()=>{},putGift=async()=>{},cloudPutGift=async()=>{},bindGiftLinkLookup=()=>{},renderNav=()=>{};
const giftLinkField=(id,value)=>`<label>Product link<input id="${id}" type="url" name="link" value="${guideEscape(value)}"></label>`;
const modal=document.querySelector('#demoEdit');
function modalOpen(title,content,actions){modal.innerHTML='<h2>'+title+'</h2>'+content+actions;modal.showModal()}
function modalClose(){modal.close()}
function showToast(text){const el=document.querySelector('#demoToast');el.textContent=text;setTimeout(()=>el.textContent='',3000)}
function render(){}
function project(data){return projectGuide(settings,new Map(appState.gifts.map(g=>[g.id,g])),data)}
let shared=project(sample),reserved=new Map([['g1',{name:'Robin',token:'other-device',version:'first'}]]);
function report(){return {list:shared,shareId:'sample',claims:Array.from(reserved,([gift_id,row])=>({gift_id,name:row.name}))}}
window.SantaFamilies={queueCount:()=>0,refresh:async()=>{},isConnected:()=>true,api:async(route,data)=>{
 if(route.endsWith('/publish')){
  shared=project(data);
  for(const key of reserved.keys())if(!shared.ideas.some(g=>g.id===key))reserved.delete(key);
  setTimeout(()=>switchView(true),100);
 }
 if(route.endsWith('/release'))reserved.delete(data.giftId);
 return report();
}};
const demoMemory=new Map(),demoStore={setItem:(k,v)=>demoMemory.set(k,v),getItem:k=>demoMemory.get(k),removeItem:k=>demoMemory.delete(k)};
window.fetch=async(route,init={})=>{
 const body=JSON.parse(init.body||'{}'),gift=body.giftId;
 const send=(data,status=200)=>new Response(JSON.stringify(data),{status});
 if(route.startsWith('/api/public/list'))return send({list:shared,claims:[...reserved.keys()].map(gift_id=>({gift_id})),versions:Object.fromEntries([...reserved].map(([id,x])=>[id,x.version]))});
 if(route.endsWith('/claim')&&!reserved.has(gift)&&body.name.trim()){
  const token=crypto.randomUUID(),version=crypto.randomUUID();
  reserved.set(gift,{name:body.name,token,version});return send({token,version});
 }
 if(route.endsWith('/unclaim')&&body.token&&reserved.get(gift)?.token===body.token){reserved.delete(gift);return send({ok:true})}
 return send({error:'This gift is unavailable.'},409)
};
function switchView(guest){
 document.querySelector('#content').hidden=guest;
 document.querySelector('#guest').hidden=!guest;
 document.querySelector('#make').setAttribute('aria-pressed',!guest);
 document.querySelector('#see').setAttribute('aria-pressed',guest);
 if(guest)window.openSample();else window.syncDemo();
 window.scrollTo(0,0);
}
document.querySelector('#make').onclick=()=>switchView(false);
document.querySelector('#see').onclick=()=>switchView(true);
document.addEventListener('click',e=>{
 if(e.target.closest('[data-action=close]'))modal.close();
 const link=e.target.closest('a');
 if(link){e.preventDefault();if(link.closest('.mf-link-row'))switchView(true);else showToast('Sample gift · A live link opens the store.')}
},true);
