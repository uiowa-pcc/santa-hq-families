(() => {
 const path='/api/private/memory-entry';
 let capability;
 async function request(body,headers={},url=path){
  const response=await fetch(url,{credentials:'same-origin',cache:'no-store',...(body?{method:'POST',headers,body}:{} )});
  const result=await response.json().catch(()=>({}));
  if(!response.ok)throw Object.assign(Error(result.error||'Could not open Christmas Memories.'),{status:response.status});
  return result;
 }
 async function permission(){
  if(!navigator.onLine&&capability)return capability;
  capability=(await request(null,{},path+'?scope=1')).scope;
  return capability;
 }
 async function jpeg(file){
  if(file.type==='image/jpeg'&&file.size<=1000*1024)return file;
  const source=URL.createObjectURL(file);
  try{
   const image=new Image();image.src=source;await image.decode();
   const ratio=Math.min(1,1400/Math.max(image.naturalWidth,image.naturalHeight)),canvas=document.createElement('canvas');
   canvas.width=Math.max(1,Math.round(image.naturalWidth*ratio));canvas.height=Math.max(1,Math.round(image.naturalHeight*ratio));
   const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
   ctx.drawImage(image,0,0,canvas.width,canvas.height);
   const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.78));
   if(!blob||blob.size>1024*1024)throw Error('Choose a smaller photo.');
   return blob;
  }catch{
   if(/heic|heif/i.test(file.type)||/\.hei[cf]$/i.test(file.name||''))throw Error('This device couldn’t open the HEIC photo. Choose a JPEG copy or take a new photo.');
   throw Error('This photo couldn’t open. Try a different picture or take a new photo.');
  }
  finally{URL.revokeObjectURL(source)}
 }
 const draftKey=({scope,key})=>'memory:'+scope+':'+key;
 async function upload(entry){
  const result=await request(entry.blob,{'Content-Type':'image/jpeg','X-Memory-Key':entry.key,'X-Memory-Scope':entry.scope,
   'X-Memory-Metadata':encodeURIComponent(JSON.stringify(entry.meta).toWellFormed())});
  if(window.SantaMediaDrafts)await SantaMediaDrafts.remove(draftKey(entry)).catch(()=>{});
  return result;
 }
 async function save(file,meta,scope,key=crypto.randomUUID()){
  const entry={scope,key,meta,blob:await jpeg(file)};
  let backedUp=false;
  if(window.SantaMediaDrafts)try{await SantaMediaDrafts.put(draftKey(entry),entry);backedUp=true;}catch{}
  try{return await upload(entry)}
  catch(error){if(backedUp&&(!error.status||[401,403,409,429,500,503].includes(error.status)))return {pending:true,key};throw error}
 }
 let flushing=false;
 async function retry(){
  if(flushing||!navigator.onLine||!window.SantaMediaDrafts)return;
  flushing=true;
  try{
   const scope=await permission();
   const keys=await SantaMediaDrafts.keys();
   for(const key of keys.filter(key=>String(key).startsWith('memory:'+scope+':'))){
    const entry=await SantaMediaDrafts.get(key);
    if(entry?.scope===scope)await upload(entry);
   }
  }catch{}finally{flushing=false}
 }
 window.addEventListener('online',retry);
 window.addEventListener('santa-surprises-locked',()=>{capability=null});
 const edit=(scope,key,action,note)=>request(JSON.stringify({scope,key,action,note}),{'Content-Type':'application/json'});
 window.SantaMemoryCapture={permission,save,retry,edit,list:()=>request(),today:()=>{
  const parts=new Intl.DateTimeFormat('en-US',{timeZone:'America/Chicago',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts();
  return ['year','month','day'].map(type=>parts.find(p=>p.type===type).value).join('-');
 }};
})();
