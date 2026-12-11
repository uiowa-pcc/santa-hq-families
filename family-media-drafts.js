/* Drafts stay local until the family chooses to send or save them. */
(() => {
 let opening;
 function database(){
  return opening??=new Promise((resolve,reject)=>{
   const request=indexedDB.open('santa-family-media',1);
   request.onupgradeneeded=()=>request.result.createObjectStore('drafts');
   request.onsuccess=()=>resolve(request.result);
   request.onerror=()=>{opening=null;reject(request.error)};
  });
 }
 async function transaction(mode,action){
  const db=await database();
  return new Promise((resolve,reject)=>{
   const tx=db.transaction('drafts',mode),result=action(tx.objectStore('drafts'));
   tx.oncomplete=()=>resolve(result.result);
   tx.onabort=tx.onerror=()=>reject(tx.error);
  });
 }
 window.SantaMediaDrafts={
  get:key=>transaction('readonly',store=>store.get(key)),
  put:(key,value)=>transaction('readwrite',store=>store.put(value,key)),
  remove:key=>transaction('readwrite',store=>store.delete(key)),
  keys:()=>transaction('readonly',store=>store.getAllKeys())
 };
})();
