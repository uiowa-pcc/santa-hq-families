// Appearance is device-local; seasonal art retains its original palette.
export const styleOptions = Object.freeze([
  {id:'cozy',name:'Wonder Original',description:'Cobalt, coral, cream & ink',primary:'#173397',accent:'#ff594d',soft:'#e2e7fa',pop:'#13131e'},
  {id:'garden',name:'Garden Party',description:'Sage, petal & buttercream',primary:'#486247',accent:'#e9ce76',soft:'#f1d8dd',pop:'#984d68'},
  {id:'retro',name:'Retro Happy',description:'Cherry, bubblegum & sunshine',primary:'#9b303b',accent:'#f2c455',soft:'#f4c5d7',pop:'#8e365f'},
  {id:'daydream',name:'Daydream',description:'Plum, lavender & peach',primary:'#56437b',accent:'#e9b99c',soft:'#e6d6f3',pop:'#915277'},
  {id:'classic',name:'Classic Charm',description:'Ink blue, powder & blush',primary:'#285673',accent:'#e9b9b0',soft:'#d7e7ed',pop:'#954e5f'},
  {id:'studio',name:'Wonder Studio',description:'Forest, lilac, marigold & coral',primary:'#104b39',accent:'#f2b52c',soft:'#e4cdeb',pop:'#b33c35'},
  {id:'seasonal',name:'Seasonal Magic',description:'Colors shift through the year',primary:'#8e3b46',accent:'#dbae72',soft:'#d9e7e6',pop:'#785139'}
].map(Object.freeze));
export const validStyle=id=>styleOptions.some(s=>s.id===id)?id:'cozy';
export const styleStorageKey='wonder-hq-appearance-v1';
export function getStyle(storage){try{return validStyle(storage.getItem(styleStorageKey))}catch{return 'cozy'}}
export function saveStyle(storage,id){try{storage.setItem(styleStorageKey,validStyle(id));return true}catch{return false}}
