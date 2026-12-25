// Appearance is device-local and independent of seasonal world artwork.
export const styleOptions = Object.freeze([
  {id:'cozy',name:'Simply Cozy',description:'Linen, moss and honey',primary:'#3e5747',accent:'#d8bd83',soft:'#e7e8d9'},
  {id:'garden',name:'Garden Party',description:'Sage, lilac and buttercream',primary:'#52634b',accent:'#e6cc76',soft:'#dbcfe7'},
  {id:'retro',name:'Retro Happy',description:'Cherry, blush and sunshine',primary:'#953f44',accent:'#f2c76e',soft:'#f3cbd4'},
  {id:'daydream',name:'Daydream',description:'Periwinkle, lavender and rose',primary:'#595881',accent:'#c5afd9',soft:'#e8dcf6'},
  {id:'classic',name:'Classic Charm',description:'Ink blue, powder and petal',primary:'#355870',accent:'#e6b5bb',soft:'#dbeaf2'},
  {id:'seasonal',name:'Seasonal Magic',description:'A palette that follows the year',primary:'#9a484d',accent:'#d4ae72',soft:'#d5e4e4'}
].map(Object.freeze));
export const validStyle=id=>styleOptions.some(s=>s.id===id)?id:'cozy';
export const styleStorageKey='wonder-hq-appearance-v1';
export function getStyle(storage){try{return validStyle(storage.getItem(styleStorageKey))}catch{return 'cozy'}}
export function saveStyle(storage,id){try{storage.setItem(styleStorageKey,validStyle(id));return true}catch{return false}}
