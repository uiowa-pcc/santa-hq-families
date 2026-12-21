import { projectGuide, interestsFor, colorsFor, palette, artKeys, splitEntries } from './family-guide-data.js';
import { guideMarkup, guideAvatar, guideArt } from './family-guide-view.js';
/* Santa HQ sharing: publish explicitly selected gifts and shopping links for available ideas. */
(function(){
'use strict';
if(typeof render!=='function'||!window.SantaFamilies)return;
const E=v=>escapeHTML(String(v??''));
const current={ideas:[],bag:[],shareId:'',claims:[],loaded:false,loading:false,dirty:false,error:'',includeProductPhotos:false,includePrices:false};
function eligible(type){return appState.gifts.filter(g=>!g.otherGiftKind&&(type==='ideas'?['Idea','To buy'].includes(g.status):['Bought','Ordered','Arrived','Wrapped'].includes(g.status)))}
function giftButton(g,type){const selected=current[type].includes(g.id);return `<div class="mf-item"><label class="mf-item-choice"><input type="checkbox" data-mf-type="${type}" data-mf-id="${E(g.id)}" ${selected?'checked':''} aria-label="Share ${E(g.name)}"><span><strong>${E(g.name)}</strong><small>${current.claims.some(c=>String(c.gift_id)===String(g.id))?'Claimed by a relative':type==='ideas'&&safeLink(g.link)?'Shop link included':''}</small></span></label><button type="button" class="mf-edit" data-mf="edit" data-id="${E(g.id)}" aria-label="Edit ${E(g.name)}">${ico('edit')}<span>Edit</span></button></div>`}
function editFamilyGift(id){
 const g=appState.gifts.find(x=>x.id===id);if(!g)return;

 const recipients=[...householdGiftRecipients().map(c=>[c.id,c.name]),['both',sharedLabel()],['unassigned','Still deciding']];
 const stages=['Idea','To buy','Bought','Ordered','Arrived','Wrapped'];
 const select=(items,value)=>items.map(([v,label])=>`<option value="${E(v)}" ${String(value)===String(v)?'selected':''}>${E(label)}</option>`).join('');
 modalOpen('Edit gift details',`<form id="mfGiftEdit" class="mf-edit-form"><p class="mf-edit-help">Changes also update Gift Planner.</p>
 <label>Gift name<input name="name" required maxlength="160" value="${E(g.name)}"></label>
 <div class="mf-edit-grid"><label>For<select name="kid">${select(recipients,g.kid)}</select></label><label>Gift status<select name="status">${select(stages.map(x=>[x,x]),g.status)}</select></label></div>
 ${giftLinkField('mfGiftLink',g.link,true)}<small>Product links are shared only with published gift ideas.</small>
 <div class="mf-edit-grid"><label>Price (optional)<input name="price" type="number" min="0" step="0.01" value="${E(g.price??'')}"></label><label>Store (private)<input name="store" value="${E(g.store)}" maxlength="160"></label></div>
 ${thumbnailChoiceField(g)}
 <label>Notes (private)<textarea name="notes" rows="3">${E(g.notes)}</textarea></label></form>`,`<button type="button" class="secondary" data-action="close">Cancel</button><button class="primary" type="submit" form="mfGiftEdit">Save changes</button>`);
 const form=document.getElementById('mfGiftEdit');let familyImage=g.image||'';
 bindGiftLinkLookup(form,{link:'#mfGiftLink',name:'[name="name"]',price:'[name="price"]',store:'[name="store"]',getImage:()=>familyImage,setImage:v=>{familyImage=v;},autoInitial:!!g.link&&!familyImage});
 form.querySelector('[name="name"]').focus();
 form.addEventListener('submit',async e=>{e.preventDefault();const fields=new FormData(form),value=k=>String(fields.get(k)||'').trim(),old=appState.gifts.find(x=>x.id===id);if(!old)return;
 const name=value('name'),kid=value('kid'),status=value('status'),link=safeLink(value('link'));if(!name||!validRecipient(kid)||!stages.includes(status)||(value('link')&&!link)){showToast('Check the gift details.');return;}
 const next={...old,name,kid,status,link,image:familyImage,illustration:validThumbnailChoice(value('illustration')),price:value('price')===''?null:cents(value('price')),store:value('store'),notes:value('notes'),updatedAt:new Date().toISOString()};
 if(next.price!==old.price)next.priceCheckedAt=next.updatedAt;
 if(next.link!==old.link){next.dealLatestPrice=null;next.dealPriceCheckedAt='';next.dealPriceSource='';}
 const quote=form.amazonQuote;if(quote?.link===link&&Number.isFinite(quote.price)){next.dealLatestPrice=quote.price;next.dealPriceCheckedAt=quote.checkedAt;next.dealPriceSource=quote.source;}
 if(status!==old.status)next.lockedIn=status==='Idea'?false:(giftPlacement(old)!=='undecided'&&(old.lockedIn!==false||status==='To buy'));
 const submit=document.querySelector('[form="mfGiftEdit"][type="submit"]');if(submit)submit.disabled=true;
 try{await putGift(next);appState.gifts=appState.gifts.map(x=>x.id===id?next:x);current.dirty=true;modalClose();render();showToast('Gift updated. Publish to update the shared list.');await cloudPutGift(next)}catch(err){showToast('Could not save gift details.');if(submit)submit.disabled=false;console.error(err)}
 });
}
let childId='',guideChild='',mobilePreview=false,previewAvailable=false;
const profileField=(c,key,label,max=160)=>`<label>${label}<input data-profile-key="${key}" value="${E(c[key])}" maxlength="${max}"></label>`;
const options=()=>({ideas:current.ideas,bag:current.bag,includePrices:current.includePrices,includeProductPhotos:current.includeProductPhotos});
function refreshGuide(){
 const el=document.querySelector('#mf-live-guide');if(!el)return;
 const list=projection();
 el.innerHTML=guideMarkup(list,new Set(current.claims.map(c=>c.gift_id)),guideChild,true,previewAvailable);
}
function favoritesCards(){
 const kids=configuredChildren(),c=kids.find(c=>c.id===childId)||kids[0];childId=c.id;
 const entries=interestsFor(c),colors=colorsFor(c);
 return `<nav class="fg-tabs" aria-label="Edit a child">${kids.map(k=>`<button data-mf="child" data-id="${k.id}" aria-pressed="${k.id===childId}">${E(k.name)}</button>`).join('')}</nav>

 <div class="fg-editor ${mobilePreview?'preview-open':''}"><section class="fg-edit" data-guide-editor>
 <h2>Edit profile</h2><div class="fg-edit-avatar">${guideAvatar(c,c.guidePhoto)}<div><details class="fg-avatar-picker"><summary>Choose an avatar</summary><div class="fg-avatar-options">${Object.entries(ELF_ICONS).map(([id,label])=>`<button type="button" data-mf="avatar" data-id="${E(id)}" aria-pressed="${id===c.icon}" title="${E(label)}" aria-label="${E(label)}">${guideAvatar({icon:id})}</button>`).join('')}</div></details><label>Profile photo <input type="file" accept="image/*" data-guide-photo="avatar"></label>${c.guidePhoto?'<button class="secondary" data-mf="remove-avatar">Remove photo</button>':''}</div></div>
 <div class="fg-fields">${profileField(c,'name','Name',50)}${profileField(c,'guideAge','Age (optional)',2)}</div>
 ${profileField(c,'guideIntro','Short introduction (optional)')}
 <h3>Interests</h3><label>Paste interests separated by commas or new lines<textarea id="fg-interest-input" rows="2" maxlength="3300" placeholder="Ballet, foxes, painting"></textarea></label><button class="secondary" data-mf="add-interests">Add interests</button>
 <div class="fg-tags">${entries.map((entry,i)=>`<div><button data-mf="interest" data-index="${i}" title="Edit interest and artwork">${E(entry.label)}</button><button data-mf="remove-interest" data-index="${i}" aria-label="Remove ${E(entry.label)}">×</button></div>`).join('')}</div>
 <h3>Favorite colors</h3><div class="fg-color-editor">${[...Object.keys(palette).slice(0,6).map(label=>({label,color:palette[label]})),...colors.filter(x=>!Object.keys(palette).slice(0,6).includes(x.label))].map(({label,color})=>`<button type="button" data-mf="color" data-color="${E(label)}" aria-pressed="${colors.some(x=>x.label===label)}">${color?`<i style="background:${E(color)}" aria-hidden="true"></i>`:''}${E(label)}</button>`).join('')}</div>
 <details><summary>Add a custom color</summary><div class="fg-fields"><label>Color name<input id="fg-color-label" maxlength="32" placeholder="e.g. Sea glass"></label><label>Pick a color<input id="fg-color-value" type="color" value="#66c6a7"></label></div><button class="secondary" data-mf="add-color">Add custom color</button></details>
 <div class="fg-fields">${profileField(c,'clothingSize','Clothing size (optional)')}${profileField(c,'shoeSize','Shoe size (optional)')}</div>
 <details><summary>Helpful shopping notes</summary>${[['giftSizes','Other sizing'],['favoriteStores','Favorite stores'],['alreadyOwns','Already owns'],['giftAvoid','Gifts to avoid']].map(([key,label])=>profileField(c,key,label)).join('')}</details>
 <label class="fg-check"><input type="checkbox" data-profile-key="shareFavorites" ${c.shareFavorites?'checked':''}> Share this profile’s details</label>
 <label class="fg-check"><input type="checkbox" data-profile-key="guideSharePhotos" ${c.guideSharePhotos?'checked':''}> Include this profile’s uploaded photos when shared</label></section>
 </div>`;
}
function writeChild(patch){
 const children=configuredChildren().map(c=>c.id===childId?{...c,...patch}:c);
 if(JSON.stringify({...settings,children}).length>700000){showToast('The profile is full. Remove a photo before adding another.');return}
 settings.children=children;
 syncLegacyChildren();saveSettingsLocal();current.dirty=true;
}
let chosen=new Set(),editingProfile=false,session=0,publishing=false,publishedMode=false;
function people(){
 const rows=householdGiftRecipients().map(c=>[String(c.id),c.name]);
 for(const [id,name] of [['both','Shared gifts'],['unassigned','Other gifts']]){
  if(appState.gifts.some(g=>!g.otherGiftKind&&g.kid===id))rows.push([id,name]);
 }
 return rows;
}
function draft(){
 const recipients=people().map(([id])=>id).filter(id=>chosen.has(id));
 const ids=type=>eligible(type).filter(g=>recipients.includes(String(g.kid))&&current[type].includes(g.id)).map(g=>g.id);
 return {...options(),recipients,ideas:ids('ideas'),bag:ids('bag')};
}
function projection(data=draft()){
 return projectGuide({...settings,children:configuredChildren()},new Map(appState.gifts.map(g=>[g.id,g])),data);
}
function sharingPage(){
 const link=current.shareId?`${location.origin}/family.html#list=${encodeURIComponent(current.shareId)}`:'';
 const warning=current.error?`<p class="mf-error" role="alert">${E(current.error)}</p>`:'';
 if(!current.loaded)return `<div class="mf-wrap">${warning||'<p>Opening your list…</p>'}${current.error?'<button class="secondary" data-mf="retry">Try again</button>':''}</div>`;
 const data=draft(),total=data.ideas.length+data.bag.length;
 const overdue=['ideas','bag'].some(type=>current[type].some(id=>!eligible(type).some(g=>g.id===id)));
 const groups=type=>people().map(([id,name])=>{
  const gifts=eligible(type).filter(g=>String(g.kid)===id);
  if(!chosen.has(id)||!gifts.length)return '';
  return `<section class="mf-recipient-group"><div class="wish-group-head"><h3>${E(name)}</h3>${type==='ideas'?`<button type="button" class="secondary" data-mf="select-group" data-id="${E(id)}">${gifts.every(g=>current.ideas.includes(g.id))?'Clear all':'Select all'}</button>`:''}</div><div class="mf-items">${gifts.map(g=>giftButton(g,type)).join('')}</div></section>`;
 }).join('');
 const unique=people(),ideas=groups('ideas'),bag=groups('bag');
 const controls=link?`<div class="mf-link-row" role="group" aria-label="Published list"><button type="button" class="primary" data-mf="share">Share List</button><button type="button" class="secondary" data-mf="copy">Copy Link</button><a class="secondary" href="${E(link)}" target="_blank" rel="noopener noreferrer">View Shared List</a></div>`:'';
 const claims= current.claims.length?`<details class="wish-extra mf-claims"><summary>Claimed gifts · ${current.claims.length}</summary>${current.claims.map(c=>`<div class="mf-claim"><span>${E(appState.gifts.find(g=>g.id===c.gift_id)?.name||'Gift idea')} · ${E(c.name)}</span><button class="secondary" data-mf="release" data-id="${E(c.gift_id)}">Release</button></div>`).join('')}</details>`:'';
 if(link&&publishedMode&&!mobilePreview)return `<div class="mf-wrap wish-builder"><div class="wish-bar"><h1>Share a wish list</h1><button class="secondary" data-action="nav" data-page="gifts">Gifts</button></div>${warning}<section class="wish-ready"><img src="./peppermint-art/wrapped-gifts.webp" alt=""><h2>Your wish list is ready!</h2><p>Send the link to family and friends. They can claim gifts without a Santa HQ account.</p>${controls}<button class="secondary wish-edit-link" data-mf="edit-list">Edit wish list</button></section>${claims}</div>`;
 if(mobilePreview)return `<div class="mf-wrap wish-builder">${warning}<div class="wish-bar"><button class="secondary" data-mf="preview">Edit list</button><button class="primary" data-mf="publish">${link?'Update &amp; share':'Publish &amp; share'}</button></div>
 <p class="mf-copy">This is what relatives will see after you publish. Anyone with the link can see the published list. ${link?'Updating keeps the same link.':''}</p>
 ${current.claims.some(c=>!data.ideas.includes(c.gift_id))?'<p class="mf-notice">Updating will release claims on gifts you removed.</p>':''}
 <div id="mf-live-guide"></div></div>`;
 return `<div class="mf-wrap wish-builder">
 <div class="wish-bar"><h1>Share a wish list</h1><button class="secondary" data-action="nav" data-page="gifts">Gifts</button></div>
 ${warning}${link?'<button class="secondary" data-mf="cancel-edit">Back to sharing</button>':''}
 ${overdue?'<p class="mf-notice">Gifts that changed stage or recipient are left out. Review before updating.</p>':''}
 <h2>Choose who the list is for</h2>
 <div class="fg-tabs" role="group" aria-label="Recipients">${unique.map(([id,name])=>`<button data-mf="recipient" data-id="${E(id)}" aria-pressed="${chosen.has(id)}">${chosen.has(id)?'✓ ':''}${E(name)}</button>`).join('')}</div>
 <h2>Choose gifts to share</h2><p class="mf-copy">Check only the gifts you want relatives to see.</p>
 ${ideas||`<p>${chosen.size?'No gift ideas for this selection.':'Choose a recipient above.'}</p>`}
 ${bag?`<details class="wish-extra" ${data.bag.length?'open':''}><summary>Already bought · ${data.bag.length} shared</summary><p>Only check gifts you’re happy to reveal by name.</p>${bag}</details>`:''}
 <details class="wish-extra" ${current.includePrices||current.includeProductPhotos?'open':''}><summary>Prices &amp; product photos</summary>
 <label class="fg-check"><input id="mf-share-prices" type="checkbox" ${current.includePrices?'checked':''}> Show saved prices</label>
 <label class="fg-check"><input type="checkbox" id="mf-share-product-photos" ${current.includeProductPhotos?'checked':''}> Show web product photos</label><small>Retailers may receive image requests. Uploaded gift photos stay private.</small></details>
 ${configuredChildren().length?`<details class="wish-extra" id="profileOptions" ${editingProfile?'open':''}><summary>Personalize profiles</summary>${favoritesCards()}</details>`:''}
 <div class="mf-publish-bar"><div><b aria-live="polite">${total} selected</b><small>${link?'Updates use the same link':'Only checked gifts are shared'}</small></div><button class="primary" data-mf="preview" ${!total&&!link&&!projection().profiles.length?'disabled':''}>Preview list</button></div>
  ${claims}
 </div>`;
}
async function load(){if(current.loading)return;
 if(!window.SantaFamilies.isConnected()){current.error='Reconnect to open your shared list.';render();return}
 current.loading=true;const scope=session;
 try{const r=await window.SantaFamilies.api('/api/family/list');if(scope!==session)return;
 const valid=people().map(([id])=>id);
 const saved=[...(r.list?.children||[]).map(c=>String(c.id)),...[...(r.list?.ideas||[]),...(r.list?.bag||[])].map(x=>x.recipient)];
 const first=valid.find(id=>eligible('ideas').some(g=>g.kid===id))||valid[0];
 chosen=new Set(r.list?saved.filter(id=>valid.includes(id)):first?[first]:[]);
 current.shareId=r.shareId||'';publishedMode=!!current.shareId;current.includeProductPhotos=r.list?.includeProductPhotos===true;current.includePrices=r.list?.includePrices===true;current.claims=r.claims||[];appState.claimedGiftIds=new Set(current.claims.map(c=>c.gift_id));current.ideas=(r.list?.ideas||[]).map(x=>x.id);current.bag=(r.list?.bag||[]).map(x=>x.id);current.loaded=true;current.error='';current.dirty=false;if(appState.page==='family')render()}
 catch(err){if(scope!==session)return;current.error=err.message;current.loaded=false;if(appState.page==='family')render()}
 finally{if(scope===session)current.loading=false}
}
const resetSharing=()=>{session++;chosen.clear();editingProfile=false;publishing=false;document.querySelectorAll('[data-mf-touched]').forEach(el=>delete el.dataset.mfTouched);current.ideas=[];current.bag=[];publishedMode=false;current.shareId='';current.includeProductPhotos=false;current.includePrices=false;childId='';guideChild='';mobilePreview=false;previewAvailable=false;current.claims=[];current.loaded=false;current.loading=false;current.dirty=false;current.error=''};
window.addEventListener('santa-family-changed',resetSharing);
window.addEventListener('santa-surprises-locked',resetSharing);
const base=render;
render=function(){
 if(appState.page!=='family'||window.Surprises?.enabled()&&!window.Surprises.unlocked())return base();
 if(privateFocus&&document.querySelector('[data-guide-editor]')&&document.activeElement?.matches('[data-profile-key],#fg-interest-input,#fg-color-label,#fg-color-value')){refreshGuide();return}
 renderNav();const content=document.getElementById('content');content.dataset.page='family';content.innerHTML=sharingPage();refreshGuide();
 document.title='Santa HQ • Share a wish list';if(!current.loaded&&!current.loading&&!current.error)setTimeout(load,0);
};
const css=document.createElement('style');css.textContent=`
.wish-ready{max-width:540px;margin:18px auto;padding:22px 16px;text-align:center;background:linear-gradient(150deg,#fff9f4,#fbecef);border:1px solid #e8cbd4;border-radius:22px}.wish-ready>img{width:92px;height:92px;object-fit:contain}.wish-ready h2{margin:7px 0}.wish-ready p{margin:6px auto 16px;max-width:350px}.app .wish-builder .wish-ready .mf-link-row{justify-content:center;border:0;background:transparent;padding:0;display:grid;grid-template-columns:1fr 1fr}.app .wish-builder .wish-ready .mf-link-row .primary{grid-column:1/-1;min-height:48px}.app .wish-builder .wish-ready .mf-link-row .secondary{min-height:44px;text-align:center;display:grid;place-items:center}.app .wish-builder .wish-ready .mf-link-row a{grid-column:auto}.wish-edit-link{margin-top:15px}.wish-group-head{display:flex;align-items:center;justify-content:space-between;gap:8px}.wish-group-head .secondary{font-size:12px;min-height:40px;padding:6px 12px}.mf-item small:empty{display:none}

.mf-wrap{max-width:920px;margin:auto}.mf-safety{display:flex;align-items:flex-start;gap:12px;border:1px solid #e8e4f5;background:#f4f0ff;border-radius:17px;padding:14px 17px;margin:6px 0 19px;color:#68618f}.mf-safety svg{height:21px;width:21px;flex:none}.mf-safety p{margin:0;font-size:12px;line-height:1.6}.mf-choice-card{margin:12px 0}.mf-choice-title{display:flex;align-items:center;justify-content:space-between;gap:8px}.mf-choice-title h3{margin:0}.mf-choice-title span{font-size:11px;color:#8784a6;font-weight:800}.mf-choice-card>p{margin:5px 0 14px}.mf-recipient-group{border-top:1px solid #eeeef5;padding:11px 0}.mf-recipient-group h4{margin:3px 0 8px;font-size:12px;color:#655bac}.mf-items{display:grid;grid-template-columns:1fr 1fr;gap:8px}.mf-item{display:flex;align-items:center;gap:10px;background:#fdfcff;border:1px solid #eceaf8;border-radius:12px;padding:11px;cursor:pointer;min-width:0}.mf-item input{width:18px;height:18px;accent-color:#6256cb;flex:none}.mf-item span{display:grid;gap:2px;min-width:0}.mf-item strong{font-size:12px;overflow-wrap:anywhere}.mf-item small{font-size:11px;color:#83849c}.mf-publish-bar{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:17px 0;margin:9px 0;border-top:1px solid #e8e8f2}.mf-publish-bar>div{display:grid;gap:3px}.mf-publish-bar small,.mf-link-row small{display:block;color:#898ca0;font-size:11px}.mf-link-row{display:flex;flex-wrap:wrap;align-items:center;gap:9px;border:1px solid #e8e7f4;border-radius:16px;background:#fff;padding:14px}.mf-link-row>div{flex:1;min-width:170px}.mf-link-row .secondary{padding:10px 12px;text-decoration:none}.mf-error,.mf-notice{padding:11px 14px;border-radius:12px;background:#fff5e6;color:#87623c;font-size:12px}.mf-claim{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 0;border-bottom:1px solid #ececf3}.mf-claims{margin-top:16px}.mf-claim .secondary{padding:8px 10px}.mf-empty{color:#9895a3}@media(max-width:660px){.mf-items{grid-template-columns:1fr}.mf-choice-card{padding:16px}.mf-publish-bar{align-items:flex-start;flex-wrap:wrap}}

.mf-profile-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:13px;margin:16px 0}.mf-profile{border:1px solid #ebe7f5;border-radius:17px;padding:15px;background:#fdfcff;min-width:0}.mf-profile h4{display:flex;align-items:center;gap:8px;margin:0 0 12px;font:800 17px 'Outfit',sans-serif}.mf-profile .kid-symbol{font-size:23px}.mf-profile-field{display:grid;gap:5px;margin-bottom:10px;color:#645b79;font-size:12px;font-weight:800}.mf-profile-field textarea{width:100%;border:1px solid #dedbea;border-radius:10px;padding:10px;font:500 13px 'DM Sans',sans-serif;background:#fff;resize:vertical;min-height:68px;color:#2a304b}.mf-profile-field input[type="text"]{box-sizing:border-box;width:100%;min-width:0;min-height:44px;border:1px solid #dedbea;border-radius:10px;padding:10px;font:500 14px 'DM Sans',sans-serif;background:#fff;color:#2a304b}.mf-profile-field input:focus,.mf-profile-field textarea:focus{outline:2px solid #8b75c9;outline-offset:1px}.mf-legacy-notes{margin:0 0 12px;color:#645b79;font-size:12px}.mf-legacy-notes summary{cursor:pointer;margin-bottom:9px}.mf-profile-optin{display:flex;align-items:flex-start;gap:8px;color:#50437d;font-size:12px;font-weight:800;cursor:pointer}.mf-profile-optin input{width:18px;height:18px;accent-color:#6656c5;flex:none}.mf-private-hint{color:#8d7993;font-size:11px;line-height:1.5;margin:0 0 8px}@media(max-width:670px){.mf-profile-grid{grid-template-columns:1fr}}

.mf-item{padding:0;gap:0;background:#fff;cursor:default;border-color:#ede4ef;overflow:hidden}.mf-item-choice{display:flex;align-items:center;gap:10px;padding:10px;cursor:pointer;min-width:0;flex:1;min-height:58px}.mf-item:has(input:checked){background:#faf5ff;border-color:#d9c5e7}.mf-item-choice span{flex:1}.mf-edit{display:inline-flex;align-items:center;justify-content:center;gap:4px;flex:none;min-height:44px;padding:7px 10px;margin:4px;border:0;border-radius:10px;background:#f5edf9;color:#795480;font:800 12px 'DM Sans',sans-serif;cursor:pointer}.mf-edit svg{width:15px;height:15px}.mf-edit:hover{background:#f0e3f6}.mf-edit:focus-visible{outline:3px solid #b48ec8;outline-offset:1px}.mf-edit-form{display:grid;gap:14px}.mf-edit-help{font-size:12px;color:#77637c;margin:0}.mf-edit-form label{display:grid;gap:5px;color:#674c6e;font-weight:750;font-size:12px}.mf-edit-form :is(input,textarea,select){width:100%;min-width:0;min-height:44px;padding:10px 12px;border:1px solid #e5d9e9;border-radius:12px;background:#fdfaff;color:#48243d;font:500 14px 'DM Sans',sans-serif}.mf-edit-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.mf-edit-form textarea{resize:vertical}@media(max-width:360px){.mf-edit-grid{grid-template-columns:1fr}}

.mf-prompt-divider{font-size:13px;font-weight:800;color:#75516b;border-top:1px solid #eadce6;padding-top:13px;margin:14px 0 10px}.mf-photo-optin{display:flex;align-items:flex-start;gap:12px;background:#fff7f0;border:1px solid #efdfd3;padding:15px;border-radius:16px;margin:14px 0;cursor:pointer}.mf-photo-optin input{width:20px;height:20px;flex:none;accent-color:#902c50}.mf-photo-optin b{display:block;font-size:15px;color:#65364d}.mf-photo-optin small{display:block;margin-top:4px;color:#765b68;line-height:1.5;font-size:12px}.mf-profile-field{font-size:14px!important}.mf-profile-field input[type="text"]{font-size:16px!important}
`;document.head.append(css);
async function guideImage(file){
 if(!file||!file.type.startsWith('image/')||file.size>12000000)throw Error('Choose an image under 12 MB.');
 const bitmap=await createImageBitmap(file);const ratio=Math.min(1,220/Math.max(bitmap.width,bitmap.height));
 const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(bitmap.width*ratio));canvas.height=Math.max(1,Math.round(bitmap.height*ratio));
 canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();return canvas.toDataURL('image/jpeg',.68);
}
document.addEventListener('toggle',e=>{if(e.target.id==='profileOptions'&&e.target.isConnected)editingProfile=e.target.open},true);
let privateFocus=false;
document.addEventListener('focusin',e=>{if(e.target.closest('[data-guide-editor]'))privateFocus=true});
document.addEventListener('focusout',e=>{if(!e.relatedTarget?.closest('[data-guide-editor]'))privateFocus=false});
document.addEventListener('input',e=>{
 const key=e.target.dataset.profileKey;if(!key)return;
 const value=e.target.type==='checkbox'?e.target.checked:e.target.value;
 if(key==='name'&&!value.trim())return;
 if(key==='icon'){writeChild({icon:value});render();return;}
 writeChild({[key]:value});refreshGuide();
 if(key==='shareFavorites'){const action=document.querySelector('.mf-publish-bar button'),data=draft();if(action)action.disabled=!current.shareId&&!data.ideas.length&&!data.bag.length&&!projection().profiles.length}
});
document.addEventListener('change',async e=>{
 const target=e.target;
 if(target.matches('#mf-live-guide [data-guide-available]')){previewAvailable=target.checked;refreshGuide();document.querySelector('#mf-live-guide [data-guide-available]')?.focus();return}
 if(target.dataset.guidePhoto==='avatar'){
  const child=childId;try{const photo=await guideImage(target.files[0]);if(child===childId&&target.isConnected){writeChild({guidePhoto:photo});render()}}catch(error){showToast(error.message)}return;
 }
 if(target.id==='mf-share-product-photos')current.includeProductPhotos=target.checked;
 else if(target.id==='mf-share-prices')current.includePrices=target.checked;
 else{
  const box=target.closest('[data-mf-type]');if(!box)return;const type=box.dataset.mfType,id=box.dataset.mfId;if(!['ideas','bag'].includes(type))return;
  current[type]=box.checked?[...new Set([...current[type],id])]:current[type].filter(x=>x!==id);
 }
 current.dirty=true;refreshGuide();const count=document.querySelector('.mf-publish-bar b');if(count){const d=draft(),total=d.ideas.length+d.bag.length;count.textContent=total+' selected';document.querySelector('.mf-publish-bar button').disabled=!total&&!current.shareId&&!projection().profiles.length}
 if(target.dataset.mfType==='ideas'){const group=target.closest('.mf-recipient-group'),button=group?.querySelector('[data-mf=select-group]');if(button)button.textContent=[...group.querySelectorAll('[data-mf-type=ideas]')].every(box=>box.checked)?'Clear all':'Select all'}
 if(target.dataset.mfType==='bag')target.closest('details').querySelector('summary').textContent='Already bought · '+draft().bag.length+' shared';
});
document.addEventListener('click',async e=>{const previewTab=e.target.closest('#mf-live-guide [data-guide-child]');if(previewTab){guideChild=previewTab.dataset.guideChild;refreshGuide();document.querySelector('#mf-live-guide [aria-pressed=true]')?.focus();return}const btn=e.target.closest('[data-mf]');if(!btn)return;const act=btn.dataset.mf;
 if(act==='retry'){await load();return}
 if(act==='edit-list'){publishedMode=false;mobilePreview=false;render();return}
 if(act==='cancel-edit'){
  if(current.dirty&&!confirm('Discard unpublished list selections? Profile and gift detail edits are saved separately.'))return;
  mobilePreview=false;await load();render();return
 }
 if(act==='select-group'){
  const ids=eligible('ideas').filter(g=>String(g.kid)===btn.dataset.id).map(g=>g.id);
  const all=ids.every(id=>current.ideas.includes(id));
  current.ideas=all?current.ideas.filter(id=>!ids.includes(id)):[...new Set([...current.ideas,...ids])];
  current.dirty=true;render();return
 }
 if(act==='recipient'){
  const id=btn.dataset.id;
  if(chosen.has(id))chosen.delete(id);else chosen.add(id);
  current.dirty=true;render();[...document.querySelectorAll('[data-mf=recipient]')].find(el=>el.dataset.id===id)?.focus({preventScroll:true});return;
 }
 if(act==='avatar'&&Object.hasOwn(ELF_ICONS,btn.dataset.id)){
  writeChild({icon:btn.dataset.id});render();document.querySelector('.fg-avatar-picker summary')?.focus();return
 }
 if(act==='child'){childId=btn.dataset.id;guideChild=childId;render();document.querySelector('.mf-wrap .fg-tabs [aria-pressed=true]')?.focus();return}
 if(act==='preview'){
  if(!mobilePreview&&current.shareId){
   const scope=session;
   btn.disabled=true;
   try{
    const latest=await window.SantaFamilies.api('/api/family/list');
    if(scope!==session||appState.page!=='family'||!btn.isConnected)return;
    current.claims=latest.claims||[];appState.claimedGiftIds=new Set(current.claims.map(c=>c.gift_id));
   }catch{if(scope===session)showToast('Could not check claims. Try again.');return}
   finally{btn.disabled=false}
  }
  mobilePreview=!mobilePreview;guideChild='';previewAvailable=false;render();window.scrollTo(0,0);document.querySelector('[data-mf=preview]')?.focus({preventScroll:true});return}
 const child=configuredChildren().find(c=>c.id===childId);
 const idx=Number(btn.dataset.index);
 if(child&&act==='remove-avatar'){writeChild({guidePhoto:''});render();return}
 if(child&&['add-interests','remove-interest','interest'].includes(act)){
  const entries=interestsFor(child);
  if(act==='add-interests'){const labels=splitEntries(document.querySelector('#fg-interest-input').value);writeChild({guideInterests:interestsFor({guideInterests:[...entries,...labels.map(label=>({label}))]})});render();document.querySelector('#fg-interest-input')?.focus();return}
  if(act==='remove-interest'){entries.splice(idx,1);writeChild({guideInterests:entries});render();return}
  const entry=entries[idx];if(!entry)return;const editChild=childId;
  modalOpen('Edit interest',`<form id="fg-interest-form"><label>Interest<input name="label" required maxlength="80" value="${E(entry.label)}"></label><label>Illustration<select name="art"><option value="">Automatic (${E(guideArt({...entry,art:''}))})</option>${artKeys.map(key=>`<option ${key===entry.art?'selected':''}>${key}</option>`).join('')}</select></label><label>Custom image<input type="file" name="photo" accept="image/*"></label>${entry.photo?'<label><input type="checkbox" name="remove"> Remove custom image</label>':''}</form>`,'<button class="primary" type="submit" form="fg-interest-form">Save interest</button>');
  document.querySelector('#fg-interest-form').onsubmit=async event=>{
   event.preventDefault();const form=event.currentTarget,data=new FormData(form),file=data.get('photo');
   try{const photo=file?.size?await guideImage(file):data.get('remove')?'':entry.photo;if(!form.isConnected||editChild!==childId)return;
    entries[idx]={label:data.get('label'),art:data.get('art'),photo};writeChild({guideInterests:interestsFor({guideInterests:entries})});modalClose();render();
   }catch(error){showToast(error.message)}
  };return;
 }
 if(child&&['color','add-color','remove-color'].includes(act)){
  const colors=colorsFor(child);
  if(act==='remove-color')colors.splice(idx,1);
  else{
   const label=act==='color'?btn.dataset.color:document.querySelector('#fg-color-label').value.trim();
   if(!label)return;
   const found=colors.findIndex(x=>x.label.toLowerCase()===label.toLowerCase());
   if(found>=0)colors.splice(found,1);
   else if(colors.length<16)colors.push({label,color:act==='color'?palette[label]:document.querySelector('#fg-color-value').value});
  }
  writeChild({guideColors:colors});render();
  [...document.querySelectorAll('[data-color]')].find(el=>el.dataset.color===btn.dataset.color)?.focus();return;
 }
 if(act==='edit'){editFamilyGift(btn.dataset.id);return}
 if(act==='share'||act==='copy'){
  if(!current.shareId)return;
  const link=new URL('/family.html#list='+encodeURIComponent(current.shareId),location.origin).href;
  if(act==='share'&&navigator.share){
   try{await navigator.share({title:'Christmas wish list',url:link});return}
   catch(error){if(error.name==='AbortError')return}
  }
  try{await navigator.clipboard.writeText(link);showToast('Link copied. Paste it into a message.')}
  catch{prompt('Copy your wish list link',link)}
  return;
 }
 if(act==='publish'){if(publishing)return;if(!window.SantaFamilies.isConnected()){showToast('Sign in before sharing your list.');return;}btn.disabled=true;
  publishing=true;const scope=session,selection=draft(),expected=JSON.stringify(projection(selection));
  try{
   await window.SantaFamilies.refresh();
   if(scope!==session||appState.page!=='family'||!mobilePreview)return;
   if(window.SantaFamilies.queueCount()>0)throw Error('Your gifts are still syncing. Try again in a moment.');
   const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(expected));
   const previewHash=Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,'0')).join('');
   if(scope!==session||appState.page!=='family'||!mobilePreview||JSON.stringify(projection())!==expected)throw Error('The list changed. Review it again.');
   const data=await window.SantaFamilies.api('/api/family/publish',{...selection,previewHash});
   if(scope!==session)return;
   current.shareId=data.shareId;publishedMode=true;mobilePreview=false;current.dirty=false;current.error='';
   await load();if(scope===session){render();document.querySelector('[data-mf=share]')?.focus({preventScroll:true});window.scrollTo(0,0)}
  }catch(err){if(scope===session){current.error=err.message;render();showToast(err.message)}}finally{if(scope===session)publishing=false;btn.disabled=false}
 }
 if(act==='release'){const scope=session;try{await window.SantaFamilies.api('/api/family/release',{giftId:btn.dataset.id});if(scope!==session)return;current.claims=current.claims.filter(c=>c.gift_id!==btn.dataset.id);appState.claimedGiftIds?.delete(btn.dataset.id);appState.thankYouClaims=(appState.thankYouClaims||[]).filter(c=>c.gift_id!==btn.dataset.id);render();showToast('Gift claim released')}catch(err){showToast(err.message)}}
});
})();
