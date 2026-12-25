/* A private planning notebook and Santa's editable Christmas Eve stationery. */
(()=>{
 const E=value=>String(value??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
 const allowed=()=>!appState.kidActive&&(!window.Surprises?.enabled()||window.Surprises.unlocked());
 const text=(value,max)=>String(value??'').slice(0,max);
 const cleanDate=(date,fallback)=>/^\d{4}-\d{2}-\d{2}$/.test(date||'')&&!Number.isNaN(Date.parse(date+'T12:00:00'))?date:fallback;
 const defaultLetter=(names=[],year=new Date().getFullYear())=>{
  const people=names.filter(Boolean);
  const recipient=people.length?new Intl.ListFormat('en-US',{style:'long',type:'conjunction'}).format(people):'my wonderful friend';
  return {recipient:text(recipient,160),date:year+'-12-24',message:'Ho, ho, ho! What a joy it was to visit your home tonight. I hope your Christmas morning is filled with smiles, laughter, and a little North Pole magic.\n\nAlways remember that the very best gifts aren’t found under a tree. They are the love you share, the kindness you show, and the special memories you make together. Keep being wonderful, curious, and kind!\n\nGive your family a big hug for me. Merry Christmas!',signature:'Santa Claus'};
 };
 const currentLetter=()=>{
  const fallback=defaultLetter(configuredChildren().map(c=>c.name)),stored=holidayPlan().santaLetter;
  if(!stored||typeof stored!=='object')return fallback;
  return {recipient:text(stored.recipient??fallback.recipient,160),date:cleanDate(stored.date,fallback.date),message:text(stored.message??fallback.message,1600),signature:text(stored.signature??fallback.signature,60)};
 };
 const notesSection=()=>{
  const visible=allowed(),notes=visible?text(holidayPlan().nextYearNotes,8000):'';
  return '<section class="pp-checklist seasonal-notes" id="notesForNextYear"><div class="pp-section-title"><h2>Notes for next year</h2><button type="button" class="pp-text" data-action="holiday-next-year-notes">'+(visible?(notes?'Edit notes':'+ Add notes'):'Unlock')+'</button></div>'+
    (visible?(notes?'<div class="seasonal-note-copy">'+E(notes)+'</div>':'<p>Remember favorite traditions, what worked well, and what you’d change next Christmas.</p>'):'<p>Unlock grown-up access to view your private planning notes.</p>')+'</section>';
 };
 const letterCard=()=>'<section class="seasonal-letter-card"><div class="seasonal-letter-icon" aria-hidden="true">✉</div><div><h3>Letter from Santa</h3><p>'+(!allowed()?'Unlock grown-up access to personalize a North Pole letter.':'Personalized North Pole stationery, ready to edit and print.')+'</p></div><button type="button" class="pp-text" data-action="holiday-santa-letter">'+(!allowed()?'Unlock':holidayPlan().santaLetter?'Edit &amp; print':'Write &amp; print')+' <span aria-hidden="true">›</span></button></section>';
 function notesEditor(){
  if(!allowed()){window.Surprises?.request();return;}
  modalOpen('Notes for next year','<form id="seasonalNotesForm" class="cp-modal-form"><label for="seasonalNotesText">What do you want to remember for next Christmas?</label><textarea id="seasonalNotesText" name="notes" rows="9" maxlength="8000" placeholder="Favorite traditions, gift ideas, what to do earlier, things to skip…">'+E(holidayPlan().nextYearNotes||'')+'</textarea><p class="helper">Your notes stay saved in grown-up access, even after Christmas.</p></form>','<button type="button" class="secondary" data-action="close">Cancel</button><button type="submit" class="primary" form="seasonalNotesForm">Save notes</button>');
  document.getElementById('seasonalNotesForm').onsubmit=e=>{
   e.preventDefault();if(!allowed())return;
   const plan=holidayPlan();plan.nextYearNotes=text(e.currentTarget.elements.notes.value,8000);
   modalClose();holidayWrite(plan);showToast('Notes for next year saved');
  };
  document.getElementById('seasonalNotesText').focus();
 }
 function letterHeader(){return '<header class="north-pole-letterhead"><div class="north-pole-heading"><div class="north-pole-stars" aria-hidden="true">✦ &nbsp; ✦ &nbsp; ✦</div><div class="north-pole-office">OFFICE OF</div><h2>Santa Claus</h2><div class="north-pole-address">NORTH POLE · CHRISTMAS POST</div></div><div class="north-pole-seal" aria-label="Official North Pole correspondence"><span>OFFICIAL</span><b aria-hidden="true">✦</b><span>NORTH POLE</span></div></header>';}
 function dateLabel(date){try{return new Date(date+'T12:00:00').toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'})}catch{return date}}
 function letterPaper(letter,editing=false){
  return '<article class="north-pole-paper" aria-label="Letter from Santa">'+letterHeader()+(editing?'<label class="north-pole-date-edit"><span>Date</span><input type="date" name="date" required value="'+E(letter.date)+'"></label><label class="north-pole-writing north-pole-recipient"><span>Dear</span><input name="recipient" required maxlength="160" value="'+E(letter.recipient)+'" aria-label="Recipient"><span>,</span></label><label class="north-pole-writing north-pole-message"><span class="north-pole-field-label">Letter</span><textarea name="message" rows="8" maxlength="1600" required aria-label="Letter from Santa message">'+E(letter.message)+'</textarea></label><div class="north-pole-writing north-pole-closing">With love,</div><label class="north-pole-signature-edit"><span class="north-pole-field-label">Signature</span><input name="signature" class="north-pole-signature" required maxlength="60" value="'+E(letter.signature)+'" aria-label="Signature"></label>':
  '<time class="north-pole-date" datetime="'+E(letter.date)+'">'+E(dateLabel(letter.date))+'</time><div class="north-pole-writing north-pole-letter-body"><p>Dear '+E(letter.recipient)+',</p><div class="north-pole-letter-message">'+E(letter.message)+'</div><p class="north-pole-closing">With love,</p><p class="north-pole-signature">'+E(letter.signature)+'</p></div>')+'<footer class="north-pole-footer"><span aria-hidden="true">✦</span> Sent with Christmas magic from the North Pole <span aria-hidden="true">✦</span></footer></article>';
 }
 function clearPrint(){
  document.getElementById('santa-letter-print-root')?.remove();
  document.body.classList.remove('santa-letter-printing');
 }
 window.addEventListener('afterprint',clearPrint);
 window.addEventListener('santa-surprises-locked',clearPrint);
 async function printLetter(letter){
  if(!allowed())return;
  clearPrint();const root=document.createElement('div');root.id='santa-letter-print-root';root.innerHTML=letterPaper(letter);document.body.append(root);
  document.body.classList.add('santa-letter-printing');
  try{if(document.fonts?.load)await document.fonts.load('400 24px "Santa Caveat"')}catch{}
  if(!allowed()||!root.isConnected){clearPrint();return;}
  // All personalized content remains in this document; no data in a URL or public file.
  try{window.print()}catch{clearPrint();showToast('Could not open printing. Try again.')}
 }
 function letterEditor(){
  if(!allowed()){window.Surprises?.request();return;}
  modalOpen('Letter from Santa','<form id="seasonalLetterForm"><p class="seasonal-letter-instruction">Edit the names, message, date and signature right on Santa’s stationery. Print it or save it as a PDF from your print menu.</p>'+letterPaper(currentLetter(),true)+'</form>',
   '<button type="button" class="secondary" data-action="close">Cancel</button><button type="submit" class="secondary" form="seasonalLetterForm" value="save">Save draft</button><button type="submit" class="primary" form="seasonalLetterForm" value="print">Save &amp; print</button>');
  const form=document.getElementById('seasonalLetterForm');
  form.onsubmit=e=>{
   e.preventDefault();if(!allowed())return;
   const values=Object.fromEntries(new FormData(form)),letter={recipient:text(values.recipient,160).trim(),date:cleanDate(values.date,defaultLetter().date),message:text(values.message,1600).trim(),signature:text(values.signature,60).trim()};
   if(!letter.recipient||!letter.message||!letter.signature){showToast('Fill in the recipient, message and signature.');return;}
   const plan=holidayPlan();plan.santaLetter=letter;
   if(e.submitter?.value==='print'){holidayWrite(plan);void printLetter(letter);}
   else{modalClose();holidayWrite(plan);showToast('Santa’s letter saved');}
  };
 }
 window.SantaSeasonalTools={notesSection,letterCard,notesEditor,letterEditor,defaultLetter,letterPaper};
})();
