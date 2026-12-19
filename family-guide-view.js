import { colorsFor, interestsFor, noteFields, webLink, artKeys } from './family-guide-data.js';
export const guideEscape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const e=guideEscape;
export const guideArt=entry=>{
 if(artKeys.includes(entry.art))return entry.art;
 const name=entry.label.toLowerCase();
 return [
 ['skates',/\b(ice skating|ice skates?)\b/],['dance',/\b(ballet|danc\w*|tap shoes)\b/],['animals',/\b(fox\w*|animals?|pets?|dogs?|cats?|horses?|birds?|wildlife|puppies|kittens)\b/],
 ['science',/\b(science|experiments?|chemistry|stem)\b/],['space',/\b(space|planets?|astronaut\w*|astronomy|rockets?)\b/],
 ['dinosaurs',/\b(dino\w*|t rex|jurassic)\b/],['unicorns',/\bunicorn\w*\b/],['fairies',/\b(fairy|fairies)\b/],
 ['princesses',/\b(princess\w*|tiara|royal)\b/],['characters',/\b(disney|bluey|pokemon|pokémon|elsa|mickey|superheroes?|characters?|hello kitty|frozen|spider.?man|kpop|k-pop)\b/],
 ['music',/\b(music\w*|piano|singing|guitar|drums?)\b/],['nature',/\b(nature|garden\w*|hiking|outdoors|forest|plants?)\b/],
 ['pretend',/\b(imagin\w*|pretend|dress.?up|forts?|tents?)\b/]
 ].find(([,pattern])=>pattern.test(name))?.[0]||thumbnailKey({name});
};
const artwork=key=>'./thumbnail-art/'+key+'.webp';
export const guideAvatar=(child,photo='')=>photo?`<img class="fg-avatar" src="${e(photo)}" alt="">`:/^elf-[a-z-]+$/.test(child.icon)?`<span class="fg-avatar elf-avatar" data-elf="${e(child.icon)}" aria-hidden="true"></span>`:`<span class="fg-avatar fg-initial" aria-hidden="true">${e(child.name?.charAt(0)||'✦')}</span>`;
export function guideMarkup(list,claims,selected,preview=false,availableOnly=false,mine=new Set()){
 const kids=Array.isArray(list.children)?list.children:[{id:'1',name:list.child1||'Child 1'},{id:'2',name:list.child2||'Child 2'}];
 const unique=(rows,seen=new Set())=>rows.filter(g=>{if(seen.has(g.id))return false;seen.add(g.id);return true});
 // An explicitly published wish must not inherit a stale bag entry.
 const ideas=unique(list.ideas||[]),bag=unique(list.bag||[],new Set(ideas.map(g=>g.id)));
 const groups=[...kids];
 for(const [id,name] of [['both','Shared gifts'],['unassigned','Other gifts']]){
  if([...ideas,...bag].some(g=>id==='both'?g.recipient===id:!kids.some(c=>String(c.id)===String(g.recipient))&&g.recipient!=='both'))groups.push({id,name});
 }
 if(!groups.length)return '<p>No wishes are shared right now.</p>';
 const child=groups.find(c=>String(c.id)===String(selected))||groups.find(c=>ideas.some(g=>String(g.recipient)===String(c.id)))||groups[0];
 const belonging=g=>child.id==='unassigned'?!kids.some(c=>String(c.id)===String(g.recipient))&&g.recipient!=='both':String(g.recipient)===String(child.id);
 const profile=(list.profiles||[]).find(p=>String(p.id)===String(child.id)||!p.id&&p.name===child.name)||{};
 const colors=colorsFor(profile),interests=interestsFor(profile);
 const mood=x=>{
  const picture=x.photo||(artKeys.includes(x.art)?artwork(x.art):'');
  return `<li>${picture?`<img src="${e(picture)}" alt="" loading="lazy">`:''}<span>${e(x.label)}</span></li>`;
 };
 const bagIcon=`<img class="fg-bag-icon" src="${artwork('bag')}" alt="">`;
 const gift=g=>{
  const claimed=claims.has(g.id),owned=claimed&&mine.has(g.id),link=webLink(g.link),fallback=artwork(thumbnailKey(g));
  return `<article class="fg-gift ${claimed?'fg-claimed':''}"><img class="fg-product ${g.image?'':'fg-art'}" src="${e(g.image||fallback)}" ${g.image?`data-illustration-fallback="${e(fallback)}"`:''} alt="" loading="lazy" referrerpolicy="no-referrer">${claimed?`<div class="fg-covered"><span aria-hidden="true">✓</span> ${owned?'You claimed this':'Claimed'}</div>`:''}<h3>${e(g.name)}</h3>${!claimed&&['tree','stocking'].includes(g.placement)?`<small>${g.placement==='tree'?'Under the tree':'Stocking'}</small>`:''}<div class="fg-gift-meta">${Number.isFinite(g.price)?`<strong>${new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(g.price)}</strong>`:''}${claimed?'':'<span>Available</span>'}</div><div class="fg-actions">${link?`<a class="fg-shop" href="${e(link)}" target="_blank" rel="noopener noreferrer">View gift <span class="fg-sr">${e(g.name)} (new tab)</span></a>`:''}${claimed&&!owned?'':`<button type="button" ${owned?'data-guide-undo':'data-guide-claim'}="${e(g.id)}" ${preview?'disabled':''}>${owned?'Undo claim':'Claim gift'}<span class="fg-sr"> ${e(g.name)}</span></button>`}</div></article>`;
 };
 const all=ideas.filter(belonging),shown=availableOnly?all.filter(g=>!claims.has(g.id)):all,taken=bag.filter(belonging);
 const placed=(rows,render)=>[['undecided','Undecided'],['stocking','Stocking'],['tree','Under the Tree']].map(([place,label])=>{
  const items=rows.filter(g=>(g.placement==='stocking'||g.placement==='tree'?g.placement:'undecided')===place);
  return items.length?`<section class="fg-placement" data-placement="${place}">${place==='undecided'?'':`<h3>${label}</h3>`}${render(items)}</section>`:'';
 }).join('');
 const [tint='#f2a2bc',second='#9adac2']=colors.filter(x=>/^#[0-9a-f]{6}$/i.test(x.color)).map(x=>x.color);
 return `<div class="fg-guide" style="--fg-tint:${tint};--fg-second:${second}">
 ${groups.length>1?`<nav class="fg-tabs" aria-label="Choose a wish list">${groups.map(c=>`<button type="button" data-guide-child="${e(c.id)}" aria-pressed="${c.id===child.id}">${e(c.name)}</button>`).join('')}</nav>`: ''}
 <header class="fg-intro">${guideAvatar(child,profile.photo)}<div><h1>${e(child.name)}${['both','unassigned'].includes(child.id)?'':'’s wish list'}</h1>${profile.age?`<p>Age ${e(profile.age)}</p>`:''}${profile.intro?`<p>${e(profile.intro)}</p>`:''}</div></header>
 ${interests.length||colors.length||noteFields.some(([key])=>profile[key])?`<details class="fg-about" ${all.length?'':'open'}><summary>${e(child.name)}’s favorites &amp; sizes</summary><div class="fg-profile"><div>${interests.length?`<h2>Things I love</h2><ul class="fg-interests">${interests.slice(0,4).map(mood).join('')}</ul>${interests.length>4?`<details><summary>See ${interests.length-4} more interests</summary><ul class="fg-interests">${interests.slice(4).map(mood).join('')}</ul></details>`:''}`:''}</div>
 <aside>${colors.length?`<h2>Favorite colors</h2><ul class="fg-colors">${colors.map(({label,color})=>`<li>${color?`<i style="background:${e(color)}" aria-hidden="true"></i>`:''}${e(label)}</li>`).join('')}</ul>`:''}<dl class="fg-sizes">${noteFields.slice(0,2).filter(([key])=>profile[key]).map(([key,label])=>`<div><dt>${label}</dt><dd>${e(profile[key])}</dd></div>`).join('')}</dl><dl>${noteFields.slice(2).filter(([key])=>profile[key]).map(([key,label])=>`<div><dt>${label}</dt><dd>${e(profile[key])}</dd></div>`).join('')}</dl></aside></div></details>`:''}
 <section class="fg-wishes" tabindex="-1"><div class="fg-wish-head"><h2>${all.length?all.length+(all.length===1?' wish':' wishes'):'Gift ideas'}</h2>${all.some(g=>claims.has(g.id))?`<label><input type="checkbox" data-guide-available ${availableOnly?'checked':''}> Available only</label>`:''}</div>${shown.length?`<div class="fg-gallery">${shown.map(gift).join('')}</div>`:availableOnly?'<p>No unclaimed ideas right now.</p>':'<p>No gift ideas shared yet.</p>'}</section>
 ${taken.length?`<details class="fg-bag" open><summary>${bagIcon} In Santa’s Bag (${taken.length})</summary><p>These gifts are already covered.</p> ${placed(taken,items=>`<ul>${items.map(g=>`<li data-guide-gift-id="${e(g.id)}">${e(g.name)}</li>`).join('')}</ul>`)}</details>`:''}</div>`;
}

