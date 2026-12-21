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
// Public wish lists are a single browseable page. Jump controls do not change the
// share URL's fragment (which contains the list ID).
export function jumpToGuideRecipient(root,id){
 const target=[...root.querySelectorAll('[data-guide-recipient]')].find(el=>el.dataset.guideRecipient===String(id));
 if(target){
  const nav=root.querySelector('.fg-jump-sticky');
  if(nav&&document.body.classList.contains('fg-public'))target.style.scrollMarginTop=(nav.getBoundingClientRect().height+12)+'px';
  target.scrollIntoView({block:'start'});target.focus({preventScroll:true});
 }
}
export function guideMarkup(list,claims,selected,preview=false,availableOnly=false,mine=new Set()){
 const kids=Array.isArray(list.children)?list.children:[{id:'1',name:list.child1||'Child 1'},{id:'2',name:list.child2||'Child 2'}];
 const unique=(rows,seen=new Set())=>rows.filter(g=>{if(seen.has(g.id))return false;seen.add(g.id);return true});
 // An explicitly published wish must not inherit a stale bag entry.
 const ideas=unique(list.ideas||[]),bag=unique(list.bag||[],new Set(ideas.map(g=>g.id)));
 const groups=[...kids];
 const recipient=g=>g.recipient==='both'?'both':kids.some(c=>String(c.id)===String(g.recipient))?String(g.recipient):'unassigned';
 for(const [id,name] of [['both','Shared gifts'],['unassigned','Other gifts']]){
  if([...ideas,...bag].some(g=>recipient(g)===id))groups.push({id,name});
 }
 if(!groups.length)return '<p>No wishes are shared right now.</p>';
 const byRecipient=child=>ideas.filter(g=>recipient(g)===String(child.id));
 const available=child=>byRecipient(child).filter(g=>!claims.has(g.id));
 const bagIcon=`<img class="fg-bag-icon" src="${artwork('bag')}" alt="">`;
 const gift=g=>{
  const claimed=claims.has(g.id),owned=claimed&&mine.has(g.id),link=webLink(g.link),fallback=artwork(thumbnailKey(g));
  return `<article class="fg-gift ${claimed?'fg-claimed':''}" data-guide-gift-id="${e(g.id)}"><img class="fg-product ${g.image?'':'fg-art'}" src="${e(g.image||fallback)}" ${g.image?`data-illustration-fallback="${e(fallback)}"`:''} alt="" loading="lazy" referrerpolicy="no-referrer"><div class="fg-gift-info">${claimed?`<div class="fg-covered"><span aria-hidden="true">✓</span> ${owned?'You claimed this':'Claimed by someone else'}</div>`:''}<h3>${e(g.name)}</h3>${!claimed&&['tree','stocking'].includes(g.placement)?`<small>${g.placement==='tree'?'Under the tree':'Stocking'}</small>`:''}<div class="fg-gift-meta">${Number.isFinite(g.price)?`<strong>${new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(g.price)}</strong>`:''}</div></div><div class="fg-actions">${link&&(!claimed||owned)?`<a class="fg-store" href="${e(link)}" target="_blank" rel="noopener noreferrer">View at store <span class="fg-sr">${e(g.name)} (new tab)</span></a>`:''}${claimed&&!owned?'':`<button type="button" class="${owned?'fg-undo':'fg-claim'}" ${owned?'data-guide-undo':'data-guide-claim'}="${e(g.id)}" ${preview?'disabled':''}>${owned?'Undo claim':'Claim gift'}<span class="fg-sr"> ${e(g.name)}</span></button>`}</div></article>`;
 };
 const gallery=rows=>`<div class="fg-gallery">${rows.map(gift).join('')}</div>`;
 const section=child=>{
  const key=String(child.id),name=e(child.name),all=byRecipient(child),open=available(child),owned=all.filter(g=>claims.has(g.id)&&mine.has(g.id)),covered=all.filter(g=>claims.has(g.id)&&!mine.has(g.id)),taken=bag.filter(g=>recipient(g)===key);
  const profile=(list.profiles||[]).find(p=>String(p.id)===key||!p.id&&p.name===child.name)||{};
  const colors=colorsFor(profile),interests=interestsFor(profile);
  const mood=x=>{
   const picture=x.photo||(artKeys.includes(x.art)?artwork(x.art):'');
   return `<li>${picture?`<img src="${e(picture)}" alt="" loading="lazy">`:''}<span>${e(x.label)}</span></li>`;
  };
  const [tint='#f2a2bc',second='#9adac2']=colors.filter(x=>/^#[0-9a-f]{6}$/i.test(x.color)).map(x=>x.color);
  const about=interests.length||colors.length||noteFields.some(([k])=>profile[k]);
  return `<section class="fg-recipient" data-guide-recipient="${e(key)}" tabindex="-1" style="--fg-tint:${tint};--fg-second:${second}">
   <header class="fg-intro">${guideAvatar(child,profile.photo)}<div><h2>${name}${['both','unassigned'].includes(key)?'':'’s wish list'}</h2>${profile.age?`<p>Age ${e(profile.age)}</p>`:''}${profile.intro?`<p>${e(profile.intro)}</p>`:''}<p class="fg-recipient-count">${open.length} available ${open.length===1?'gift':'gifts'}</p></div></header>
   ${about?`<details class="fg-about" data-guide-disclosure="${e(key)}:about" ${all.length?'':'open'}><summary>Favorites &amp; sizes</summary><div class="fg-profile"><div>${interests.length?`<h3>Things I love</h3><ul class="fg-interests">${interests.map(mood).join('')}</ul>`:''}</div><aside>${colors.length?`<h3>Favorite colors</h3><ul class="fg-colors">${colors.map(({label,color})=>`<li>${color?`<i style="background:${e(color)}" aria-hidden="true"></i>`:''}${e(label)}</li>`).join('')}</ul>`:''}<dl class="fg-sizes">${noteFields.slice(0,2).filter(([k])=>profile[k]).map(([k,label])=>`<div><dt>${label}</dt><dd>${e(profile[k])}</dd></div>`).join('')}</dl><dl>${noteFields.slice(2).filter(([k])=>profile[k]).map(([k,label])=>`<div><dt>${label}</dt><dd>${e(profile[k])}</dd></div>`).join('')}</dl></aside></div></details>`:''}
   <section class="fg-wishes"><h3>Available gifts</h3>${open.length?gallery(open):'<p class="fg-empty">No available gifts right now.</p>'}</section>
   ${owned.length?`<section class="fg-my-claims"><h3>Your claimed gifts (${owned.length})</h3>${gallery(owned)}</section>`:''}
   ${covered.length||taken.length?`<details class="fg-bag fg-already-covered" data-guide-disclosure="${e(key)}:covered"><summary>${bagIcon}<span>${taken.length&&!covered.length?'In Santa’s Bag · Already covered':'Already covered'} (${covered.length+taken.length})</span></summary><p>These gifts do not need another buyer.</p>${covered.length?`<section class="fg-covered-list"><h3>Claimed by someone else</h3><ul>${covered.map(g=>`<li data-guide-gift-id="${e(g.id)}"><span class="fg-covered" aria-label="Claimed">✓</span> ${e(g.name)}</li>`).join('')}</ul></section>`:''}${taken.length?`<section class="fg-covered-list"><h3>In Santa’s Bag · Already purchased</h3><ul>${taken.map(g=>`<li data-guide-gift-id="${e(g.id)}"><span class="fg-covered" aria-label="Already purchased">✓</span> ${e(g.name)}</li>`).join('')}</ul></section>`:''}</details>`:''}
  </section>`;
 };
 return `<div class="fg-guide fg-recipient-guide" style="--fg-tint:#f2a2bc;--fg-second:#9adac2">
  <header class="fg-list-heading"><h1>${groups.length===1?'Christmas wish list':'Christmas wish lists'}</h1><p>See gift ideas and claim what you plan to buy, so family members don’t buy the same gift. No account needed.</p></header>
  ${groups.length>1?`<nav class="fg-tabs fg-jump-nav ${groups.length<=4?'fg-jump-sticky':''}" aria-label="Jump to a wish list"><span class="fg-jump-label">Jump to:</span>${groups.map(c=>`<button type="button" data-guide-child="${e(c.id)}" aria-label="Jump to ${e(c.name)}, ${available(c).length} available gifts">${e(c.name)} <small>(${available(c).length})</small></button>`).join('')}</nav>`:''}
  ${groups.map(section).join('')}
 </div>`;
}
