
const art={"post": "./kid-art/post.webp", "adventure": "./kid-art/adventure.webp", "clock": "./kid-art/clock.webp", "workshop": "./kid-art/workshop.webp", "stables": "./kid-art/stables.webp", "house": "./kid-art/house.webp", "mailbox": "./kid-art/mailbox.webp", "sealed": "./kid-art/sealed.webp", "santa": "./kid-art/santa.webp", "envelope": "./kid-art/envelope.webp", "pen": "./kid-art/pen.webp", "mic": "./kid-art/mic.webp", "camera": "./kid-art/camera.webp", "deer": "./kid-art/deer.webp", "carrot": "./kid-art/carrot.webp", "brush": "./kid-art/brush.webp", "bell": "./kid-art/bell.webp", "horse": "./kid-art/horse.webp", "bow": "./kid-art/bow.webp", "star": "./kid-art/star.webp", "book-snow": "./kid-art/book-snow.webp", "book-light": "./kid-art/book-light.webp", "book-mitten": "./kid-art/book-mitten.webp"};
Object.assign(art,{train:'./kid-art/toy-train.webp',bear:'./thumbnail-art/plush.webp'});
const app=document.querySelector('#app'),child={value:''};
const playByChild=new Map();
let travelers=[],letters=[],todayTraditions=[],toyDelivery='',letterText='',activeScope='',requestVersion=0,preferenceQueue=Promise.resolve(),switchingTraveler=false;
const escapeText=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const currentChild=()=>travelers.find(x=>x.id===child.value);
async function kidApi(path,body,headers={}){
 const binary=body instanceof Blob;
 const response=await fetch('/api/kids/'+path,{cache:'no-store',credentials:'same-origin',method:body?'POST':'GET',
  ...(body?{headers:{'Content-Type':binary?body.type:'application/json',...headers},body:binary?body:JSON.stringify(body)}:{})});
 const data=await response.json();
 if(!response.ok)throw Error(data.error||'Something went wrong at the North Pole.');
 return data;
}
function drawTravelers(){
 const host=document.querySelector('#child-switch'),current=currentChild();
 if(!current)return;
 const avatar=c=>`<span class="kid-avatar elf-avatar" aria-hidden="true" data-elf="${escapeText(c.icon)}"></span>`;
 host.innerHTML=`<summary aria-label="Switch traveler, ${escapeText(current.name)}">${avatar(current)}${escapeText(current.name)}</summary><div class="switch-options">${travelers.map(c=>`<button type="button" data-traveler="${escapeText(c.id)}" aria-pressed="${c.id===child.value}">${avatar(c)}${escapeText(c.name)}</button>`).join('')}</div>`;
}
async function loadTraveler(id='',switching=false){
 const version=++requestVersion;
 const data=await kidApi('view'+(id?'?child='+encodeURIComponent(id):''));
 if(version!==requestVersion)return;
 const grown=document.querySelector('#grown');
 grown.textContent=data.familyExit?'Family Home':'Grown-ups';
 grown.dataset.familyExit=String(data.familyExit===true);
 travelers=data.children;child.value=data.selected;letters=data.letters;todayTraditions=Array.isArray(data.traditions)?data.traditions.slice(0,3):[];toyDelivery=data.toyDelivery||'';activeScope=data.scope;
 if(switching||!playByChild.has(child.value)){playByChild.set(child.value,{color:0,bow:false,star:false,feed:false,brush:false,story:-1,...data.preferences});sound=data.preferences.sound===true;}
 const pending=pendingCare(careStorage()),state=playState();
 for(const [key] of careAreas){
  const earned=Math.max(careLevel(state,key),careLevel(pending,key),careLevel(data.preferences,key));
  (state.careLevels??={})[key]=earned;
  state[key]=earned===3;
 }
 flushReindeerCare(child.value);
 document.querySelector('#sound').setAttribute('aria-pressed',String(sound));drawTravelers();
}
const reindeerQueue=new Map();
const careStorage=(id=child.value)=>'santa-kid-care:'+activeScope+':'+id;
function pendingCare(key){
 try{return {...JSON.parse(localStorage.getItem(key)||'{}'),...reindeerQueue.get(key)}}catch{return reindeerQueue.get(key)||{}}
}
function saveReindeerCare(){
 if(!child.value||!activeScope)return;
 const key=careStorage(),state=playState();
 const care={careLevels:Object.fromEntries(careAreas.map(([area])=>[area,careLevel(state,area)]))};
 reindeerQueue.set(key,care);
 try{localStorage.setItem(key,JSON.stringify(care))}catch{}
 flushReindeerCare(child.value);
}
function flushReindeerCare(id){
 if(!id||!activeScope||!navigator.onLine)return;
 const scope=activeScope,key=careStorage(id),care=pendingCare(key);
 if(!Object.keys(care).length)return;
 preferenceQueue=preferenceQueue.catch(()=>{}).then(async()=>{
  await kidApi('preferences',{child:id,scope,careOnly:true,...care});
  if(JSON.stringify(pendingCare(key))===JSON.stringify(care)){
   reindeerQueue.delete(key);try{localStorage.removeItem(key)}catch{}
  }
 }).catch(()=>{});
}
function saveStableBow(){
 const payload={child:child.value,scope:activeScope,stableBowOnly:true,stableBow:playState().stableBow};
 if(!payload.child||!payload.scope)return;
 preferenceQueue=preferenceQueue.catch(()=>{}).then(()=>kidApi('preferences',payload)).catch(()=>message('The bow could not save. Reposition it to try again.'));
}
function savePreferences(){
 const payload=structuredClone({...playState(),child:child.value,sound});
 preferenceQueue=preferenceQueue.catch(()=>{}).then(()=>kidApi('preferences',payload)).catch(()=>message('Activity preferences could not save. Try again when connected.'));
}
document.querySelector('#child-switch').addEventListener('click',async event=>{
 const button=event.target.closest('[data-traveler]');
 if(!button||saving||switchingTraveler)return;
 const picker=document.querySelector('#child-switch');
 if(button.dataset.traveler===child.value){picker.open=false;return}
 switchingTraveler=true;
 picker.setAttribute('aria-busy','true');
 try{
  await preferenceQueue;
  await loadTraveler(button.dataset.traveler,true);
  window.kidTracker.resetPractice();
  clearDraft();
  picker.open=false;
  switchingTraveler=false;
  go('village');
 }catch(error){message(error.message)}
 finally{
  switchingTraveler=false;
  picker.removeAttribute('aria-busy');
 }
});
async function openLetter(id){
 const selected=child.value;
 try{const result=await kidApi('open-letter',{child:selected,id});
  if(child.value!==selected)return;
  letters=letters.map(l=>l.id===id?{...l,unread:false,text:result.text}:l);
  letterText=result.text;go('letter');
 }catch(error){message(error.message)}
}
function playState(){
 if(!playByChild.has(child.value))playByChild.set(child.value,{color:0,bow:false,star:false,feed:false,brush:false,story:-1});
 return playByChild.get(child.value);
}
const stories=[
 {title:'The Snowman’s Scarf',art:'book-snow',text:'A little snowman found a scarf on the path. He hung it on a low branch where its owner could see it. A chilly rabbit hopped over and snuggled into the folds. When the owner came back, she smiled and tucked a spare mitten beside the scarf. Now there were two warm spots on the snowy path.'},
 {title:'A Lantern in the Snow',art:'book-light',text:'An elf carried a tiny lantern home. The wind blew and the snow fell, but the warm little light made a bright circle on the path. Along came a friend with another lantern. Together they lit the way for everyone walking home.'},
 {title:'The Missing Mitten',art:'book-mitten',text:'One red mitten lay all alone on the workshop bench. A mouse peeped inside and found a snug place for a nap. When an elf came looking for the mitten, she found the mouse and made it a little bed from a scrap of ribbon. Then they both went home warm.'}
];
let kidConnectionUnavailable=false;
let route='',draft=null,recorder,stream,previewUrl='',sound=false,saving=false,recordingRequest=0;
const img=(name,alt='')=>`<img src="${art[name]}" alt="${alt}">`;
const speechSupported='speechSynthesis' in window&&'SpeechSynthesisUtterance' in window;
function speak(text){if(!speechSupported)return;
 const voice=speechSynthesis.getVoices().find(candidate=>candidate.localService&&candidate.lang.toLowerCase().startsWith('en'));
 if(!voice){message('Read-aloud is unavailable on this device.');return}
 speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.voice=voice;u.rate=.9;speechSynthesis.speak(u)}
function chime(notes=[523,659,784]){if(!sound)return;const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;const ac=new Audio();const gain=ac.createGain();gain.gain.value=.055;gain.connect(ac.destination);notes.forEach((frequency,i)=>{const o=ac.createOscillator();o.frequency.value=frequency;o.connect(gain);o.start(ac.currentTime+i*.085);o.stop(ac.currentTime+.10+i*.085)});setTimeout(()=>ac.close().catch(()=>{}),450)}
document.querySelector('.snow').innerHTML=Array.from({length:20},(_,i)=>`<i style="--x:${i*29%100}%;--t:${7+i%9}s;--d:-${i*.71}s"></i>`).join('');
document.querySelector('#sound').onclick=e=>{if(!child.value)return;sound=!sound;e.currentTarget.setAttribute('aria-pressed',String(sound));if(!sound&&speechSupported)speechSynthesis.cancel();savePreferences();if(route==='tracker')window.kidTracker.soundChanged();else chime()};
function clearDraft(){recordingRequest++;clearInterval(voiceClock);clearTimeout(voiceTimer);if(recorder?.state==='recording')recorder.stop();stream?.getTracks().forEach(t=>t.stop());stream=null;recorder=null;if(previewUrl)URL.revokeObjectURL(previewUrl);previewUrl='';draft=null}
document.querySelector('#grown').onclick=async event=>{
 const button=event.currentTarget;
 if(button.dataset.familyExit!=='true'){go('grown');return}
 if(saving||switchingTraveler)return;
 button.disabled=true;
 try{await preferenceQueue;await kidApi('exit',{});if(route==='tracker')window.kidTracker.leave();location.replace('./');}
 catch(e){button.disabled=false;message(e.message||'Reconnect to return to family Home.');}
};
function go(next){if(saving||switchingTraveler)return;if(!child.value&&next==='village')next=kidConnectionUnavailable||!navigator.onLine?'offline':'grown';if(route==='tracker')window.kidTracker.leave();resetPlaysetInput();const initial=!route;if(speechSupported)speechSynthesis.cancel();if(!['post','write','draw','talk','media','review','kindness-post'].includes(next))clearDraft();route=next;document.querySelector('.world').dataset.scene=next;document.querySelector('#kidPortal').hidden=true;app.hidden=false;render();if(next==='tracker')window.kidTracker.soundChanged();window.scrollTo(0,0);if(!initial)app.querySelector('h1:not([hidden])')?.focus({preventScroll:true});if(sound&&next==='village')speak('Welcome to North Pole Village. Tap a building to visit it.');if(sound&&next==='post')speak('Welcome to North Pole Post. Choose how to make a message.');if(sound&&roomInstructions[next])speak(roomInstructions[next])}
const btn=(label,page,cls='quiet')=>`<button type="button" class="${cls}" data-go="${page}">${label}</button>`;
const screen=(title,body,back='village')=>`<section class="screen"><div class="subbar">${btn(back==='post'?'‹ Post Office':'‹ Village',back)}</div><h1 tabindex="-1">${title}</h1>${body}<p class="status" role="status" id="status"></p></section>`;
const prompts={welcome:'Tap a building to visit it. Look for the red mailbox to send a letter.'};
const roomInstructions={workshop:'Pick a color. Drag a decoration, or tap it and then tap your toy.',stables:'Pet me or bring me a treat!'};
function pictureAction(action,label,icon,pressed){
 return `<button type="button" class="picture-action" data-play="${action}" ${typeof pressed==='boolean'?`aria-pressed="${pressed}"`:''}>${img(icon)}<span>${label}</span></button>`;
}
function activity(){
 const state=playState();
 if(route==='workshop')return screen('Toy Workshop',workshop(state)+`<div class="actions">${btn('Elf star mission','adventure')}</div>`);
 if(route==='stables')return screen('Reindeer Stables',stables(state)+`<div class="actions">${btn('Visit Santa Tracker','tracker','quiet')}</div>`);
 const story=stories[state.story];
 return screen('Santa’s House',window.kidTracker.house()+`<details class="house-stories"${story?' open':''}><summary>Santa’s storybooks</summary><div class="book-shelf">${stories.map((entry,i)=>pictureAction('story-'+i,entry.title,entry.art,state.story===i)).join('')}</div>${story?`<section class="story-page"><h2>${story.title}</h2><p>${story.text}</p>${speechSupported?'<button type="button" class="quiet" data-play="read-story">Listen to the story</button>':''}</section>`:''}</details><div class="actions">${btn('Santa’s Magic Window','magic-window')}</div>`);
}
function play(action){
 const state=playState();
 if(action==='read-story'){if(stories[state.story])speak(stories[state.story].text);return}
 if(action.startsWith('story-')){state.story=Number(action.slice(6));if(sound)speak(stories[state.story].text)}
 savePreferences();render();
 app.querySelector(`[data-play="${action}"]`)?.focus({preventScroll:true});
}
function render(){
 if(route==='village'){
  app.innerHTML=window.kidTracker.village()+(todayTraditions.length?'<section class="kid-today-traditions"><h2>Today’s Christmas Magic</h2><ul>'+todayTraditions.map(title=>'<li>'+escapeText(title)+'</li>').join('')+'</ul></section>':'');
  return;
 }
 if(route==='tracker'){window.kidTracker.render();return}
 if(route==='offline'){app.innerHTML=screen('North Pole Village','<p>You’re offline. You can still follow the illustrated Santa HQ journey.</p>'+btn('Open Santa Tracker','tracker','primary'));return}
 if(route==='post'){
  app.innerHTML=screen('North Pole Post',`<div class="post-office-scene"><img class="post-building" src="${art.post}" alt="">
 ${letters.some(l=>l.unread)?'<span class="post-mailbox" aria-label="New letter waiting">✉</span>':''}
 </div>${toyDelivery?`<p class="care-progress">${toyDelivery==='Toy creation delivered to Santa'?'Your grown-up sent your toy to Santa.':'Your toy is waiting for a grown-up.'}</p>`:''}<div class="methods">${[['talk','Talk','mic'],['draw','Draw','pen'],['write','Write','envelope'],['media','Send a Photo','camera']].map(([id,label,icon])=>`<button type="button" data-compose="${id}">${img(icon)}${label}</button>`).join('')}</div><div class="fg-kid-letters">${letters.map(l=>`<button class="${l.unread?'primary':'quiet'}" type="button" data-letter="${escapeText(l.id)}">${l.unread?'✉ New letter':'Read letter again'} · ${new Date(l.date).toLocaleDateString(undefined,{month:'short',day:'numeric'})}</button>`).join('')}</div>`);return
 }
 if(route==='letter'){
  app.innerHTML=screen('Letter from Santa',`<div class="letter-reveal"><img class="letter-envelope" src="${art.sealed}" alt=""><article class="letter letter-opening"><p class="copy">${escapeText(letterText)}</p></article><img class="letter-santa" src="${art.santa}" alt=""></div><div class="actions">${speechSupported?'<button type="button" class="primary" data-speak="letter">Read aloud</button>':''}${btn('Back to post office','post')}</div>`,'post');return
 }
 if(route==='write'){app.innerHTML=screen('Write to Santa',`<img class="studio-prop" src="${art.envelope}" alt=""><div class="desk"><label for="note">What would you like to say?</label><textarea id="note" maxlength="450" placeholder="Dear Santa…"></textarea><div class="actions"><button type="button" class="primary" data-review>Review message</button></div></div>`,'post');document.querySelector('#note').value=draft.text||'';return}
 if(route==='draw'){app.innerHTML=screen('Draw for Santa',`<img class="studio-prop" src="${art.pen}" alt=""><div class="desk"><canvas width="540" height="300" aria-label="Drawing area"></canvas><div class="actions"><button type="button" class="quiet" id="clear">Start drawing over</button><button type="button" class="primary" data-review>Review drawing</button></div></div>`,'post');bindCanvas();return}
 if(route==='talk'){app.innerHTML=screen('Talk to Santa',`<img class="studio-prop" src="${art.mic}" alt=""><div class="desk recorder-desk"><p id="voice-instructions">Tap Start recording and say hello to Santa.</p><div class="voice-recording" hidden><span aria-hidden="true"></span>Recording <time aria-live="off">0:00</time></div><div class="actions"><button type="button" class="primary" id="record">Start recording</button></div><div id="record-review"></div></div>`,'post');document.querySelector('#record').onclick=record;recordReview();void restoreVoice();return}
 if(route==='kindness-post'){
  app.innerHTML=screen('Tell Santa!',`<div class="desk photo-post">${img('envelope')}<label for="kindness-note">Your message</label><textarea id="kindness-note" maxlength="450" rows="3" placeholder="Dear Santa…"></textarea><button type="button" id="send" class="primary">Send to Santa</button><button type="button" id="attach-kindness" class="quiet">Add a photo</button></div>`,'post');
  const note=app.querySelector('#kindness-note');
  note.value=draft.text;
  note.oninput=()=>{draft.text=note.value};
  app.querySelector('#send').onclick=()=>{if(draft.text.trim())send();else message('Write a short message first.')};
  app.querySelector('#attach-kindness').onclick=()=>{draft.kind='media';go('media')};
  return;
 }
 if(route==='media'){
  const preview=!!draft.file&&!draft.choosing;
  app.innerHTML=screen(preview?'Send to Santa':'Send a Photo',preview?
   '<div class="desk photo-post"><div id="photo-post-preview"></div><label for="photo-note">Message (optional)</label><textarea id="photo-note" maxlength="450" rows="2" placeholder="Dear Santa…"></textarea><label class="post-memory-choice"><input type="checkbox" id="post-memory-choice"> Save to Christmas Memories</label><button type="button" class="primary" id="send">Send to Santa</button><button type="button" class="quiet" id="change-photo">Change photo</button></div>':
   '<div class="methods photo-sources"><button type="button" data-photo-source="photo-camera"><span aria-hidden="true">📷</span>Take a Photo</button><button type="button" data-photo-source="photo-library"><span aria-hidden="true">🖼️</span>Choose a Photo</button></div><input type="file" id="photo-camera" accept="image/*" capture="environment" hidden><input type="file" id="photo-library" accept="image/*" hidden>','post');
  if(!preview&&(draft.file||draft.kindnessReport)){
   const back=app.querySelector('.subbar button');
   back.removeAttribute('data-go');
   back.textContent=draft.file?'‹ Back to photo':'‹ Back to message';
   back.onclick=()=>{draft.choosing=false;if(!draft.file){draft.kind='write';go('kindness-post');return}go('media')};
  }
  if(preview){
   insertMedia(app.querySelector('#photo-post-preview'),draft.file);
   const note=app.querySelector('#photo-note');
   note.value=draft.text||'';
   note.oninput=()=>{draft.text=note.value};
   const memory=app.querySelector('#post-memory-choice');memory.checked=!!draft.saveMemory;memory.onchange=()=>{draft.saveMemory=memory.checked;};
   app.querySelector('#send').onclick=send;
   app.querySelector('#change-photo').onclick=()=>{draft.choosing=true;go('media')};
  }else{
   for(const button of app.querySelectorAll('[data-photo-source]')){
    const input=app.querySelector('#'+button.dataset.photoSource);
    button.onclick=()=>{input.value='';input.click()};
    input.onchange=()=>{
     const file=input.files[0];
     if(!file)return;
     if(!file.type.startsWith('image/')||!file.size||file.size>15*1024*1024){
      message('Choose a photo under 15 MB.');return;
     }
     draft.file=file;draft.choosing=false;draft.sendId=crypto.randomUUID();go('media');
    };
   }
  }
  return;
 }
 if(route==='photo-sent'){
  app.innerHTML=screen('Sent to the North Pole!',`<div class="delivery">${img('mailbox').replace('<img','<img class="heroart"')}<img class="envelope" src="${art.sealed}" alt=""></div>`,'post');return;
 }
 if(route==='toy-review'){renderToyReview();return}
 if(route==='review'){
  app.innerHTML=screen('Take a look',`<div class="review-stage"><img src="${art.sealed}" alt=""><div class="desk"><h2>Your message</h2><div id="draft-preview"></div><div class="actions">${btn('Make a change',draft.kind)}<button type="button" class="primary" id="send">Send to Santa</button></div></div></div>`,'post');
  if(draft.kind==='write')document.querySelector('#draft-preview').textContent=draft.text;
  else if(draft.kind==='draw')document.querySelector('#draft-preview').append(Object.assign(new Image(),{src:draft.drawing,alt:'Your drawing',className:'preview-image'}));
  else insertMedia(document.querySelector('#draft-preview'),draft.file);document.querySelector('#send').onclick=send;return
 }
 if(route==='delivery'){app.innerHTML=screen('Off to Santa!',`<div class="delivery">${img('mailbox').replace('<img','<img class="heroart"')}<img class="envelope" src="${art.sealed}" alt=""></div><h2>Your message was saved.</h2>${btn('Back to village','village','primary')}`);return}
 if(['workshop','stables','house'].includes(route)){app.innerHTML=activity();if(route==='workshop')paintToyModels();return}
 if(['adventure','magic-window'].includes(route)&&window.launchExistingAdventure){app.hidden=true;window.launchExistingAdventure(route==='magic-window'?'santa':'workshop');return}
 if(route==='adventure'){app.innerHTML=screen('North Pole Adventures',`${img('adventure').replace('<img','<img class="heroart"')}<div class="desk"><p>This doorway previews the village entrance. The existing North Pole Adventures game lives in Santa HQ.</p>${btn('Return to village','village','primary')}</div>`);return}
 if(route==='grown'){app.innerHTML=screen('Grown-up sign-in','<form class="desk" id="grown-form"><label>Email <input type="email" name="email" required autocomplete="username"></label><label>Password <input type="password" name="password" required autocomplete="current-password"></label><div class="actions"><button type="submit" class="primary">Return to Santa HQ</button></div></form>');document.querySelector('#grown-form').onsubmit=grownSignIn;return}

}
function message(text){const status=document.querySelector('#status,#sceneStatus,#tracker-announcement');if(status)status.textContent=text}
app.addEventListener('click',e=>{
 const letter=e.target.closest('[data-letter]');if(letter){openLetter(letter.dataset.letter);return}
 const toy=e.target.closest('[data-play]');if(toy){play(toy.dataset.play);return}
 const nav=e.target.closest('[data-go]'),mode=e.target.closest('[data-compose]'),voice=e.target.closest('[data-speak]');
 if(nav){if(saving)return;if(nav.dataset.go==='post')clearDraft();go(nav.dataset.go);return}
 if(mode){clearDraft();draft={kind:mode.dataset.compose};go(draft.kind);return}
 if(voice){const key=voice.dataset.speak;speak(key==='letter'?letterText:prompts[key]);return}
 if(e.target.closest('[data-review]'))review();
});
function insertMedia(target,file){if(previewUrl)URL.revokeObjectURL(previewUrl);previewUrl=URL.createObjectURL(file);const m=document.createElement(file.type.startsWith('audio/')?'audio':file.type.startsWith('video/')?'video':'img');m.src=previewUrl;m.controls=true;m.playsInline=true;m.alt='Your selected picture';m.className='preview-image';target.replaceChildren(m)}
function bindCanvas(){
 const canvas=app.querySelector('canvas'),ctx=canvas.getContext('2d');ctx.strokeStyle='#ac1640';ctx.lineWidth=6;ctx.lineCap='round';let drawing=false;
 if(draft.drawing){const image=new Image();image.onload=()=>ctx.drawImage(image,0,0);image.src=draft.drawing}
 const position=e=>{const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*canvas.width/r.width,(e.clientY-r.top)*canvas.height/r.height]};
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drawing=true;draft.dirty=true;const [x,y]=position(e);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+.1,y);ctx.stroke()};
 canvas.onpointermove=e=>{if(drawing){ctx.lineTo(...position(e));ctx.stroke()}};canvas.onpointerup=canvas.onpointercancel=()=>{drawing=false};
 document.querySelector('#clear').onclick=()=>{ctx.clearRect(0,0,canvas.width,canvas.height);draft.dirty=false;draft.drawing=''};
}
const voiceDraftKey=()=>activeScope&&child.value?'voice:'+activeScope+':'+child.value:'';
let voiceTimer,voiceClock,voicePersist=Promise.resolve();
async function restoreVoice(){
 const current=draft,key=voiceDraftKey();
 if(current?.file||!key||!window.SantaMediaDrafts)return;
 try{
  const saved=await SantaMediaDrafts.get(key);
  if(saved?.file?.size&&draft===current&&route==='talk'&&!draft.file&&!recorder){
   Object.assign(draft,saved);recordReview();message('Your voice message is ready to send.');
  }
 }catch{}
}
function recordReview(){
 const box=document.querySelector('#record-review');
 if(!box||!draft?.file)return;
 box.innerHTML='<div></div><button type="button" class="primary" id="send">Send to Santa</button>';
 insertMedia(box.firstElementChild,draft.file);
 box.querySelector('audio').setAttribute('aria-label','Listen to your recording');
 box.querySelector('#send').onclick=send;
 document.querySelector('#record').textContent='Record again';
 app.querySelector('#voice-instructions').textContent='Listen to your message, record again, or send it to Santa.';
}
async function record(){
 const button=document.querySelector('#record');
 if(recorder?.state==='recording'){button.disabled=true;recorder.stop();return}
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){message('Open Santa HQ in Safari to use the microphone, or choose Write or Draw.');return}
 const request=++recordingRequest,current=draft,key=voiceDraftKey();button.disabled=true;
 const previous=app.querySelector('#send');if(previous)previous.disabled=true;
 app.querySelector('audio')?.pause();
 try{
  const media=await navigator.mediaDevices.getUserMedia({audio:true});
  if(request!==recordingRequest||route!=='talk'){media.getTracks().forEach(t=>t.stop());return}
  stream=media;
  const types=['audio/mp4;codecs=mp4a.40.2','audio/mp4','audio/webm;codecs=opus','audio/webm','audio/ogg;codecs=opus'];
  const type=types.find(value=>MediaRecorder.isTypeSupported?.(value));
  const instance=type?new MediaRecorder(media,{mimeType:type,audioBitsPerSecond:48000}):new MediaRecorder(media);
  recorder=instance;
  const chunks=[];
  let failed=false;
  instance.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
  instance.onerror=()=>{failed=true};
  instance.onstop=()=>{
   media.getTracks().forEach(track=>track.stop());
   if(request!==recordingRequest||route!=='talk'||draft!==current)return;
   clearTimeout(voiceTimer);clearInterval(voiceClock);
   recorder=null;stream=null;button.disabled=false;app.querySelector('.voice-recording').hidden=true;
   const mime=(chunks[0]?.type||instance.mimeType||type||'').split(';')[0].trim().toLowerCase();
   const file=new Blob(chunks,{type:mime});
   if(failed||!file.size||!types.some(value=>value.split(';')[0]===mime)&&mime!=='audio/x-m4a'){
    button.textContent=current.file?'Record again':'Start recording';if(previous)previous.disabled=false;
    app.querySelector('#voice-instructions').textContent=current.file?'Your earlier recording is ready to listen to or send.':'Tap Start recording and say hello to Santa.';
    message('We couldn’t hear that recording. Tap Record and try again.');return;
   }
   const entry={file,sendId:crypto.randomUUID()};
   Object.assign(current,entry);recordReview();message('Listen to your message or send it to Santa.');
   if(key&&window.SantaMediaDrafts)voicePersist=voicePersist.then(()=>SantaMediaDrafts.put(key,entry)).catch(()=>{});
  };
  instance.start();
  const indicator=app.querySelector('.voice-recording'),elapsed=indicator.querySelector('time'),start=performance.now();
  elapsed.textContent='0:00';indicator.hidden=false;
  app.querySelector('#voice-instructions').textContent='Say your message for Santa, then tap Stop recording.';
  voiceClock=setInterval(()=>{elapsed.textContent='0:'+String(Math.min(20,Math.floor((performance.now()-start)/1000))).padStart(2,'0');},250);
  button.disabled=false;button.textContent='Stop recording';message('Recording started.');
  voiceTimer=setTimeout(()=>{if(instance.state==='recording')instance.stop()},20000);
 }catch(error){
  stream?.getTracks().forEach(track=>track.stop());stream=null;recorder=null;
  if(request!==recordingRequest||route!=='talk')return;
  button.disabled=false;if(previous)previous.disabled=false;
  message(error.name==='NotAllowedError'?'Microphone access is off. Ask a grown-up to open Safari’s website settings, allow Microphone, and try again.':'The microphone couldn’t start. Close other apps using it and try again, or choose Write.');
 }
}
function review(){
 if(route==='write'){draft.text=document.querySelector('#note').value.trim();if(!draft.text){message('Write something first.');return}}
 if(route==='draw'){if(!draft.dirty){message('Make a mark first.');return}draft.drawing=app.querySelector('canvas').toDataURL()}
 if(route==='talk'&&!draft.file){message('Record a message first.');return}
 go('review');
}
function toDataURL(blob){
 return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(reader.error);reader.readAsDataURL(blob)});
}
async function storeMessage(entry){
 if(entry.kind==='talk')return kidApi('voice-message',entry.file,{'X-Santa-Child':entry.child,'X-Santa-Voice-Id':entry.sendId});
 if(entry.kind==='media'){
  let photo=entry.file;
  if(!['image/jpeg','image/png','image/webp'].includes(photo.type)){
   // Safari can display some library formats that the mail API cannot store.
   const image=app.querySelector('#photo-post-preview img');
   try{
    await image.decode();
    const ratio=Math.min(1,2048/Math.max(image.naturalWidth,image.naturalHeight));
    const canvas=document.createElement('canvas');
    canvas.width=Math.max(1,Math.round(image.naturalWidth*ratio));
    canvas.height=Math.max(1,Math.round(image.naturalHeight*ratio));
    const context=canvas.getContext('2d');
    context.fillStyle='white';context.fillRect(0,0,canvas.width,canvas.height);
    context.drawImage(image,0,0,canvas.width,canvas.height);
    photo=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.9));
    if(!photo)throw Error();
   }catch{throw Error('This photo could not open. Try choosing a different photo.')}
  }
  return kidApi('media-message',photo,{'X-Santa-Child':entry.child,'X-Santa-Photo-Id':entry.sendId,...(entry.saveMemory?{'X-Santa-Save-Memory':'1'}:{}),'X-Santa-Photo-Message':encodeURIComponent((entry.text||'').toWellFormed()),...(entry.kindnessReport?{'X-Santa-Kindness-Report':entry.kindnessReport}:{})});
 }
 const data={child:entry.child,format:entry.kind==='write'?'text':entry.kind==='draw'?'drawing':'audio'};
 if(data.format==='text')data.text=entry.text;
 if(entry.kindnessReport)data.kindnessReport=entry.kindnessReport;
 if(data.format!=='text')data.media=data.format==='drawing'?entry.drawing:await toDataURL(entry.file);
 return kidApi('message',data);
}
async function grownSignIn(event){
 event.preventDefault();const form=event.currentTarget,button=form.querySelector('button');button.disabled=true;
 try{
  const response=await fetch('/api/auth/login',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(form)))});
  const data=await response.json();if(!response.ok)throw Error(data.error||'Could not sign in.');
  location.replace('./?view=santa-mail');
 }catch(error){message(error.message);button.disabled=false}
}
async function send(){
 if(saving)return;const button=document.querySelector('#send');button.disabled=true;saving=true;message('Saving your message…');
 const photo=draft.kind==='media',voice=draft.kind==='talk',kindness=draft.kindnessReport;
 const voiceKey=voice?voiceDraftKey():'';
 const controls=photo||kindness?[...app.querySelectorAll('.photo-post button,.photo-post textarea,.photo-post input')]:voice?[button,app.querySelector('#record')]:[button];
 controls.forEach(control=>{control.disabled=true});
 try{await storeMessage({...draft,child:child.value,savedAt:new Date().toISOString()});if(voiceKey&&window.SantaMediaDrafts){await voicePersist;await SantaMediaDrafts.remove(voiceKey).catch(()=>{});}saving=false;if(kindness)try{sessionStorage.setItem('santa-kindness-sent:'+kindness,'1')}catch{}chime();go(photo||kindness?'photo-sent':'delivery')}
 catch(error){saving=false;controls.forEach(control=>{control.disabled=false});message(voice?'Your recording is still here. Check your connection and tap Send to Santa again.':photo&&/^(This photo could not open|The letter is saved)/.test(error.message)?error.message:'Your message did not save. Try again.')}
}
const appState={kidActive:true,get kidSelected(){return child.value},set kidSelected(value){void loadTraveler(value,true).catch(error=>message(error.message))},get kidScope(){return activeScope}};
function configuredChildren(){return travelers}
function renderKidPortal(){go('post')}
function enterKid(){go('village')}
function exitKid(){go('grown')}
function showKidSent(){}
function resetKidDraft(){clearDraft()}
window.kidVillageAdventure={back:switching=>{go('village');if(switching)document.querySelector('#child-switch').open=true},sound:()=>sound};
(async()=>{
 try{
  await loadTraveler();
  if(!travelers.length){go('grown');return}
  go('village');
  const request=sessionStorage.getItem('santa-kindness-post');
  if(!request)return;
  sessionStorage.removeItem('santa-kindness-post');
  try{
   const {seriesKey,entryId}=JSON.parse(request);
   const report=await kidApi('kindness-post?'+new URLSearchParams({series:seriesKey,entry:entryId}));
   const kindnessReport=seriesKey+'|'+entryId;
   if(report.reported){sessionStorage.setItem('santa-kindness-sent:'+kindnessReport,'1');go('photo-sent');return}
   draft={kind:'write',kindnessReport,text:'Dear Santa, I wanted to share a kind thing we did: '+report.title+'.'};
   go('kindness-post');
  }catch{go('post');message('This kind act could not open.')}
 }
 catch(error){if(!navigator.onLine||error instanceof TypeError){kidConnectionUnavailable=true;go('offline');return}go('grown');message('A grown-up must sign in to open Kids View.')}
})();
setInterval(async()=>{
 if(document.hidden||!child.value||!['village','post'].includes(route)||saving||switchingTraveler||requestVersion===0)return;
 const priorDelivery=toyDelivery,old=letters.map(l=>l.id+':'+l.unread+':'+l.date).join('|'),selected=child.value;
 try{await loadTraveler(selected);if(child.value===selected&&(priorDelivery!==toyDelivery||old!==letters.map(l=>l.id+':'+l.unread+':'+l.date).join('|'))&&['village','post'].includes(route))render()}catch{}
},15000);
window.addEventListener('online',async()=>{
 travelers.forEach(traveler=>flushReindeerCare(traveler.id));
 if(!kidConnectionUnavailable)return;
 try{
  await loadTraveler();
  kidConnectionUnavailable=false;
  if(route==='offline')go('village');
 }catch(error){
  if(error instanceof TypeError)return;
  kidConnectionUnavailable=false;
  if(route==='offline')go('grown');
 }
});
window.addEventListener('pagehide',event=>{if(!event.persisted&&route!=='media')clearDraft()});
bindPlaysets();
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
