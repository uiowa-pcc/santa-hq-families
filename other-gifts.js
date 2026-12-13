/* Other Gifts uses the same private gift records and purchase states as the Gift Board. */
function otherGiftRecords(){return appState.otherGiftRecords||[]}
function otherRecipients(){return otherGiftRecords().filter(row=>row.otherGiftKind==='recipient')}
function otherGiftItems(){return otherGiftRecords().filter(row=>row.otherGiftKind==='gift')}
function otherRecipient(id){return otherRecipients().find(row=>row.id===id)}
function canOpenOtherGifts(){return !window.Surprises?.enabled()||window.Surprises.unlocked()}
function otherGiftName(name){return String(name||'').trim().replace(/\s+/g,' ').toLocaleLowerCase()}
function otherGiftPrice(value){return value===''||value==null?null:cents(value)}

function otherGiftsPage(){
 if(!canOpenOtherGifts())return '';
 const recipients=otherRecipients();
 const gifts=otherGiftItems();
 return `<section class="other-gifts" aria-label="Other Gifts">
 <form id="otherRecipientQuickAdd" class="inline-quick-add"><label>Recipient<input name="name" maxlength="80" required autocomplete="off" placeholder="e.g. A teacher or neighbor"></label><button class="primary">Add recipient</button></form>
 ${recipients.length?'':'<p>Add someone now and choose their gift later.</p>'}
 ${recipients.map(recipient=>{
  const id=escapeHTML(recipient.id),name=escapeHTML(recipient.name);
  const items=gifts.filter(gift=>gift.otherRecipientId===recipient.id);
  const due=items.filter(gift=>gift.status==='To buy').length;
  const confirmed=items.filter(gift=>gift.status!=='Idea').reduce((sum,gift)=>sum+giftTotal(gift),0);
  const summary=[items.some(g=>g.status!=='Idea')?'':'Gift still to choose',due?due+' to buy':'',
   recipient.budget==null?'':money(confirmed)+' planned / '+money(recipient.budget)+' budget'].filter(Boolean).join(' · ');
  return `<section class="other-recipient" data-other-recipient="${id}">
   <header><div><h2>${name}</h2>${summary?`<small>${escapeHTML(summary)}</small>`:''}</div>
   <button type="button" class="quiet" data-other-action="recipient" data-id="${id}" aria-label="Edit recipient ${name}">Edit</button></header>
   ${items.length?`<ul>${items.map(otherGiftRow).join('')}</ul>`:''}
   <div class="other-gift-actions"><button type="button" data-other-action="add" data-id="${id}">Add gift</button><button type="button" class="quiet" data-other-action="scan" data-id="${id}">Scan or paste</button></div>
  </section>`;
 }).join('')}</section>`;
}
function otherGiftRow(gift){
 const id=escapeHTML(gift.id),name=escapeHTML(gift.name);
 const next={Idea:['To buy','Confirm gift'],'To buy':['Bought','Mark purchased'],Bought:['Wrapped','Mark wrapped'],Ordered:['Wrapped','Mark wrapped'],Arrived:['Wrapped','Mark wrapped']}[gift.status];
 const status={Idea:'Idea','To buy':'To buy',Bought:'Purchased',Wrapped:'Wrapped',Ordered:'Ordered',Arrived:'Arrived'}[gift.status]||'Idea';
 return `<li class="other-gift-row">${gift.image?itemThumbnail(gift,{className:'other-gift-thumb'}):''}
 <div><button type="button" class="quiet other-gift-title" data-other-action="edit" data-id="${id}">${name}</button><small>${status}${gift.price==null?'':' · '+giftPriceLabel(gift)}</small></div>
 ${next?`<button type="button" data-other-action="status" data-id="${id}" data-status="${next[0]}" aria-label="${next[1]}: ${name}">${next[1]}</button>`:''}</li>`;
}
function openOtherRecipient(id){
 const row=otherRecipient(id);if(!row)return;
 modalOpen('Edit recipient',`<form class="form" id="otherRecipientForm" data-id="${escapeHTML(id)}">
 <div class="field"><label>Recipient<input name="name" value="${escapeHTML(row.name)}" maxlength="80" required></label></div>
 <div class="field"><label>Budget ($, optional)<input name="budget" type="number" min="0" step=".01" value="${escapeHTML(row.budget??'')}"></label></div></form>`,
 '<button type="submit" form="otherRecipientForm" class="primary">Save recipient</button>');
 document.querySelector('#otherRecipientForm input')?.focus();
}
function openOtherGift(recipientId,giftId){
 const recipient=otherRecipient(recipientId);if(!recipient)return;
 const gift=otherGiftItems().find(item=>item.id===giftId&&item.otherRecipientId===recipientId);
 const stageOptions=[['Idea','Idea'],['To buy','Confirmed · to buy'],['Bought','Purchased'],['Wrapped','Wrapped']];
 if(gift&&['Ordered','Arrived'].includes(gift.status))stageOptions.push([gift.status,gift.status]);
 modalOpen(gift?'Edit gift':'Add gift',`<form id="otherGiftForm" data-recipient="${escapeHTML(recipientId)}" data-id="${escapeHTML(gift?.id||'')}">
 <p>For ${escapeHTML(recipient.name)}</p>
 <div class="field"><label>Gift name<input name="name" maxlength="160" required value="${escapeHTML(gift?.name||'')}"></label></div>
 <div class="field"><label for="otherGiftStatus">Status</label><select id="otherGiftStatus" name="status">${stageOptions.map(([key,label])=>`<option value="${key}" ${key===gift?.status?'selected':''}>${label}</option>`).join('')}</select></div>
 <details><summary>Price, link, photo &amp; notes</summary>
 <div class="field"><label>Price ($)<input type="number" min="0" step=".01" name="price" value="${escapeHTML(gift?.price??'')}"></label></div>
 <div class="field"><label>Product link<input type="url" name="link" value="${escapeHTML(gift?.link||'')}"></label></div>
 <div class="field"><label>Photo<input type="file" name="photo" accept="image/*"></label></div>
 ${gift?.image?'<label><input type="checkbox" name="removePhoto"> Remove current photo</label>':''}
 <div class="field"><label>Notes<textarea name="notes" maxlength="1000">${escapeHTML(gift?.notes||'')}</textarea></label></div></details></form>`,
 '<button type="submit" form="otherGiftForm" class="primary">Save gift</button>');
 document.querySelector('#otherGiftForm input')?.focus();
}
async function putOtherGift(row,scope){
 if(!canOpenOtherGifts()||scope!==window.SANTA_FAMILY_ID)throw Error('Unlock Surprises to save.');
 await putGift(row);
 if(!canOpenOtherGifts()||scope!==window.SANTA_FAMILY_ID)throw Error('Unlock Surprises to view this gift.');
 appState.otherGiftRecords=otherGiftRecords().filter(g=>g.id!==row.id).concat(row);
 await cloudPutGift(row);
}
function scanOtherGifts(id){
 const recipient=otherRecipient(id);if(!recipient||!canOpenOtherGifts())return;
 const scope=window.SANTA_FAMILY_ID;
 const valid=()=>canOpenOtherGifts()&&scope===window.SANTA_FAMILY_ID;
 SantaScan.show({kind:'gifts',valid,choices:[[id,recipient.name]],defaultChoice:id,
  existing:otherGiftItems().filter(g=>g.otherRecipientId===id).map(g=>g.name),
  async save(rows,kid,image,done){
   if(image.length>500000)throw Error('Use a smaller image or uncheck the attachment.');
   for(const row of rows){
    if(!valid()||kid!==id||!otherRecipient(id))throw Error('Check the recipient and unlock Surprises.');
    if(!otherGiftItems().some(item=>item.id===row.importId)){
     const gift=newIdeaGift({name:row.name,price:row.price?cents(row.price):null,link:row.link,notes:row.notes,placement:'undecided',image});
     await putOtherGift({...gift,id:row.importId,otherGiftKind:'gift',otherRecipientId:id,qty:Number(row.qty)||1},scope);
    }
   }
   render();
   if(!window.SantaFamilies?.confirmImportedGifts)throw Error('Ideas saved on this device. Reconnect to confirm sync.');
   const confirmed=await SantaFamilies.confirmImportedGifts(rows.map(row=>row.importId));
   if(!valid())throw Error('Unlock Surprises to check gift sync.');
   rows.forEach((row,i)=>{if(confirmed.has(row.importId))done(i)});
   if(confirmed.size!==rows.length)throw Error('Remaining ideas are on this device. Retry to confirm sync.');
   showToast('Gift ideas synced');
  }});
}
document.addEventListener('click',event=>{
 const button=event.target.closest('[data-other-action]');
 if(!button)return;
 if(!canOpenOtherGifts()){window.Surprises?.request();return}
 const {id,otherAction:action,status}=button.dataset;
 if(action==='recipient')openOtherRecipient(id);
 if(action==='add')openOtherGift(id);
 if(action==='scan')scanOtherGifts(id);
 if(action==='edit'){
  const item=otherGiftItems().find(gift=>gift.id===id);
  if(item)openOtherGift(item.otherRecipientId,id);
 }
 if(action==='status')void setGiftStatus(id,status);
});
document.addEventListener('submit',async event=>{
 const f=event.target;
 const recipientForm=['otherRecipientQuickAdd','otherRecipientForm'].includes(f.id);
 if(!recipientForm&&f.id!=='otherGiftForm')return;
 event.preventDefault();
 if(f.inert||!canOpenOtherGifts())return;
 const scope=window.SANTA_FAMILY_ID;
 const data=new FormData(f),name=String(data.get('name')||'').trim();
 if(!name){showToast('Enter a name.');return}
 f.inert=true;
 try{
  if(recipientForm){
   const existing=otherRecipient(f.dataset.id);
   if(otherRecipients().some(row=>row.id!==existing?.id&&otherGiftName(row.name)===otherGiftName(name))){
    showToast('That recipient is already on the list.');return;
   }
   const row={...existing,id:existing?.id||makeId(),otherGiftKind:'recipient',name,budget:otherGiftPrice(data.get('budget'))};
   await putOtherGift(row,scope);
  }else{
   const recipient=otherRecipient(f.dataset.recipient);
   if(!recipient||!stages.includes(data.get('status')))return;
   const existing=otherGiftItems().find(row=>row.id===f.dataset.id);
   const link=String(data.get('link')||'').trim();
   if(link&&!safeLink(link)){showToast('Enter a valid product link.');return}
   let image=data.has('removePhoto')?'':existing?.image||'';
   const photo=data.get('photo');
   if(photo?.size){
    if(photo.size>20e6||!photo.type.startsWith('image/')){showToast('Choose a photo smaller than 20 MB.');return}
    image=await compressPhoto(photo);
   }
   const price=otherGiftPrice(data.get('price'));
   const status=data.get('status');
   const row={...(existing||newIdeaGift({name,placement:'undecided'})),name,status,price,link:safeLink(link),
    image:safeImage(image),store:storeNameFromLink(link),notes:String(data.get('notes')||'').trim(),
    updatedAt:new Date().toISOString(),otherGiftKind:'gift',otherRecipientId:recipient.id};
   await putOtherGift(row,scope);
  }
  if(f.closest('#overlay'))modalClose();
  render();showToast(recipientForm?'Recipient saved':'Gift saved');
 }catch(err){showToast(err.message||'Could not save.')}
 finally{f.inert=false}
});
