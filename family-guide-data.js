const text=(value,max=160)=>String(value??'').trim().slice(0,max);
export const interestFields=['interests','favorites','favoriteCharacters','favoriteActivities','favoriteThings','favoriteBooks','giftInspiration','giftExperiences'];
export const noteFields=[['clothingSize','Clothing'],['shoeSize','Shoes'],['giftSizes','Other sizing'],['favoriteStores','Favorite stores'],['alreadyOwns','Already owns'],['giftAvoid','Gifts to avoid']];
export const palette={Rose:'#ef8fac',Mint:'#91dcbd',Sky:'#a4dff5',Lilac:'#c4a6eb',Cherry:'#bd153a',Yellow:'#f4d66a',Pink:'#ef91b9',Purple:'#9471cf',Blue:'#5d91ca',Green:'#69a36b',Red:'#cf414c',Orange:'#e98c48',Teal:'#48a5a2',Navy:'#26365f',White:'#ffffff',Black:'#2f3035',Brown:'#966b49',Gold:'#c6a24c',Silver:'#b9bec7',Cream:'#f8ebd2',Lavender:'#c5ade8','Hot pink':'#dc4388','Light blue':'#a8d6f1',Rainbow:'conic-gradient(#ec7779,#f2c254,#87bc83,#78b5e9,#ba8ed9,#ec7779)'};
export const artKeys='baking food cocoa wrapping decorations toys dolls plush building books crafts clothing games electronics sports beauty experiences supplies gift bag animals dance science space dinosaurs unicorns fairies princesses characters music nature pretend skates'.split(' ');
export const splitEntries=value=>String(value||'').split(/[,;\n]+/).map(x=>x.trim()).filter(Boolean);
export function photoData(value){
 return typeof value==='string'&&value.length<=180000&&/^data:image\/jpeg;base64,[a-z0-9+/]+={0,2}$/i.test(value)?value:'';
}
export function interestsFor(c){
 const raw=Array.isArray(c.guideInterests)?c.guideInterests:interestFields.flatMap(k=>splitEntries(c[k]).map(label=>({label})));
 const seen=new Set();
 return raw.flatMap(entry=>{
  const label=text(entry?.label,80),key=label.toLowerCase();
  if(!label||seen.has(key))return [];
  seen.add(key);
  return [{label,art:artKeys.includes(entry.art)?entry.art:'',photo:photoData(entry.photo)}];
 }).slice(0,40);
}
export function colorsFor(c){
 const raw=Array.isArray(c.guideColors)?c.guideColors:splitEntries(c.favoriteColors).map(label=>({label}));
 return raw.slice(0,16).flatMap(entry=>{
  const label=text(entry?.label,32),known=Object.keys(palette).find(k=>k.toLowerCase()===label.toLowerCase());
  const color=/^#[0-9a-f]{6}$/i.test(entry?.color||'')?entry.color:known?palette[known]:'';
  return label?[{label,color}]:[];
 });
}
export function webLink(value){
 try{const u=new URL(value);return typeof value==='string'&&value.length<=2048&&['http:','https:'].includes(u.protocol)&&!u.username&&!u.password?u.href:''}catch{return ''}
}
export function projectGuide(profile,gifts,options){
 const kids=Array.isArray(profile.children)?profile.children:[{id:'1',name:profile.child1||'Child 1',icon:'star'},{id:'2',name:profile.child2||'Child 2',icon:'heart'}];
 const scope=Array.isArray(options.recipients)?new Set(options.recipients):null;
 const adults=scope&&Array.isArray(profile.adults)?profile.adults.map((a,i)=>typeof a==='string'?{id:'adult-legacy-'+(i+1),name:a}:a).filter(a=>a&&/^adult-[a-z0-9-]{1,64}$/.test(a.id)).map(a=>({id:a.id,name:a.name})):[];
 const selected=kids.filter(c=>c&&/^[1-6]$/.test(String(c.id))).slice(0,6).concat(adults).filter(c=>!scope||scope.has(String(c.id)));
 const children=selected.map(c=>({id:String(c.id),name:text(c.name||'Child',50),icon:/^(?:star|heart|flower|moon|sparkle|snow|elf-[a-z-]+)$/.test(c.icon)?c.icon:'star'}));
 const profiles=selected.filter(c=>c.shareFavorites===true).map(c=>({
  id:String(c.id),age:/^(?:0|[1-9]\d?)$/.test(String(c.guideAge??''))?String(c.guideAge):'',
  intro:text(c.guideIntro),photo:c.guideSharePhotos===true?photoData(c.guidePhoto):'',
  guideInterests:interestsFor(c).map(x=>({...x,photo:c.guideSharePhotos===true?x.photo:''})),guideColors:colorsFor(c),
  ...Object.fromEntries(noteFields.map(([k])=>[k,text(c[k])]))
 }));
 const make=(ids,stages,idea)=>[...new Set(ids)].flatMap(id=>{
  const g=gifts.get(id);
  if(!g||!stages.includes(g.status))return [];
  const recipient=children.some(c=>c.id===String(g.kid))?String(g.kid):g.kid==='both'?'both':'unassigned';
  if(scope&&(!scope.has(recipient)||recipient==='unassigned'&&g.kid!=='unassigned'))return [];
  const image=options.includeProductPhotos===true?webLink(g.image):'';
  const cost=g.price===null||g.price===''?NaN:Number(g.price);
  const lane=String(g.planLane||'');
  const placement=['undecided','stocking','tree'].includes(g.giftPlacement)?g.giftPlacement:
   lane==='ideas'?'undecided':lane.endsWith('-stocking')?'stocking':lane.endsWith('-gifts')||lane==='shared'?'tree':g.category==='Stocking'?'stocking':'undecided';
  return [{id:String(id).slice(0,160),name:text(g.name||'Gift'),recipient,placement,
   ...(artKeys.includes(g.illustration)?{illustration:g.illustration}:{}),
   ...(idea?{link:webLink(g.link),...(image.startsWith('https://')?{image}:{}),...(options.includePrices===true&&Number.isFinite(cost)&&cost>=0?{price:cost}:{})}:{})}];
 });
 return {familyName:text(profile.familyName||'A Santa HQ family',70),children,profiles,includePrices:options.includePrices===true,includeProductPhotos:options.includeProductPhotos===true,ideas:make(options.ideas,['Idea','To buy'],true),bag:make(options.bag,['Bought','Ordered','Arrived','Wrapped'],false)};
}
