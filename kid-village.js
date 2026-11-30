
const art={"post": "./kid-art/post.webp", "adventure": "./kid-art/adventure.webp", "clock": "./kid-art/clock.webp", "workshop": "./kid-art/workshop.webp", "stables": "./kid-art/stables.webp", "house": "./kid-art/house.webp", "mailbox": "./kid-art/mailbox.webp", "sealed": "./kid-art/sealed.webp", "santa": "./kid-art/santa.webp", "envelope": "./kid-art/envelope.webp", "pen": "./kid-art/pen.webp", "mic": "./kid-art/mic.webp", "camera": "./kid-art/camera.webp", "deer": "./kid-art/deer.webp", "carrot": "./kid-art/carrot.webp", "brush": "./kid-art/brush.webp", "bell": "./kid-art/bell.webp", "horse": "./kid-art/horse.webp", "bow": "./kid-art/bow.webp", "star": "./kid-art/star.webp", "book-snow": "./kid-art/book-snow.webp", "book-light": "./kid-art/book-light.webp", "book-mitten": "./kid-art/book-mitten.webp"};
const app=document.querySelector('#app'),child={value:''};
const playByChild=new Map();
let travelers=[],letters=[],toyDelivery='',letterText='',activeScope='',requestVersion=0,preferenceQueue=Promise.resolve();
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
 travelers=data.children;child.value=data.selected;letters=data.letters;toyDelivery=data.toyDelivery||'';activeScope=data.scope;
 if(switching||!playByChild.has(child.value)){playByChild.set(child.value,{color:0,bow:false,star:false,feed:false,brush:false,story:-1,...data.preferences});sound=data.preferences.sound===true;}
 document.querySelector('#sound').setAttribute('aria-pressed',String(sound));drawTravelers();
}
function savePreferences(){
 const payload={...playState(),child:child.value,sound};
 preferenceQueue=preferenceQueue.catch(()=>{}).then(()=>kidApi('preferences',payload)).catch(()=>message('Activity preferences could not save. Try again when connected.'));
}
document.querySelector('#child-switch').addEventListener('click',async event=>{
 const button=event.target.closest('[data-traveler]');if(!button||saving)return;
 if(button.dataset.traveler===child.value){document.querySelector('#child-switch').open=false;return}
 try{await preferenceQueue;await loadTraveler(button.dataset.traveler,true);clearDraft();document.querySelector('#child-switch').open=false;go('village')}
 catch(error){message(error.message)}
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
const discoveries=[
 ['carrot','Today’s discovery: reindeer look for plants beneath the snow.'],
 ['bell','Today’s discovery: bells can make different notes when they are different sizes.'],
 ['sealed','Today’s discovery: a wax seal once helped keep a folded letter closed.'],
 ['star','Today’s discovery: snow crystals often have six sides.'],
 ['horse','Today’s discovery: the curved runners help a rocking horse move back and forth.'],
 ['book-light','Today’s discovery: a lantern protects a small light from the wind.']
];
function discovery(){const now=new Date();return discoveries[((now.getMonth()===11?now.getDate():Math.floor(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000))-1)%discoveries.length]}
let route='',draft=null,recorder,stream,previewUrl='',sound=false,saving=false,recordingRequest=0;
const img=(name,alt='')=>`<img src="${art[name]}" alt="${alt}">`;
const speechSupported='speechSynthesis' in window&&'SpeechSynthesisUtterance' in window;
function speak(text){if(!speechSupported)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.rate=.9;speechSynthesis.speak(u)}
function chime(){if(!sound)return;const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;const ac=new Audio();const gain=ac.createGain();gain.gain.value=.055;gain.connect(ac.destination);[523,659,784].forEach((frequency,i)=>{const o=ac.createOscillator();o.frequency.value=frequency;o.connect(gain);o.start(ac.currentTime+i*.085);o.stop(ac.currentTime+.10+i*.085)});setTimeout(()=>ac.close().catch(()=>{}),450)}
document.querySelector('.snow').innerHTML=Array.from({length:20},(_,i)=>`<i style="--x:${i*29%100}%;--t:${7+i%9}s;--d:-${i*.71}s"></i>`).join('');
document.querySelector('#sound').onclick=e=>{if(!child.value)return;sound=!sound;e.currentTarget.setAttribute('aria-pressed',String(sound));if(!sound&&speechSupported)speechSynthesis.cancel();savePreferences();chime()};
function clearDraft(){recordingRequest++;if(recorder?.state==='recording')recorder.stop();stream?.getTracks().forEach(t=>t.stop());stream=null;recorder=null;if(previewUrl)URL.revokeObjectURL(previewUrl);previewUrl='';draft=null}
document.querySelector('#grown').onclick=()=>go('grown');
function go(next){if(saving)return;resetPlaysetInput();const initial=!route;if(speechSupported)speechSynthesis.cancel();if(!['post','write','draw','talk','media','review'].includes(next))clearDraft();route=next;document.querySelector('.world').dataset.scene=next;document.querySelector('#kidPortal').hidden=true;app.hidden=false;render();window.scrollTo(0,0);if(!initial)app.querySelector('h1')?.focus({preventScroll:true});if(sound&&next==='village')speak('Welcome to North Pole Village. Tap a building to visit it.');if(sound&&next==='post')speak('Welcome to North Pole Post. Choose how to make a message.');if(sound&&roomInstructions[next])speak(roomInstructions[next])}
const btn=(label,page,cls='quiet')=>`<button type="button" class="${cls}" data-go="${page}">${label}</button>`;
const screen=(title,body,back='village')=>`<section class="screen"><div class="subbar">${btn(back==='post'?'‹ Post Office':'‹ Village',back)}</div><h1 tabindex="-1">${title}</h1>${body}<p class="status" role="status" id="status"></p></section>`;
const days=()=>{const now=new Date(),date=new Date(now.getFullYear(),11,25),day=d=>Date.UTC(d.getFullYear(),d.getMonth(),d.getDate());if(day(date)<day(now))date.setFullYear(date.getFullYear()+1);return Math.round((day(date)-day(now))/86400000)};
function village(){
 const places=[['post','North Pole Post'],['adventure','Adventure'],['clock','Countdown'],['workshop','Toy Workshop'],['stables','Reindeer Stables'],['house','Santa’s House']];
 return `<section class="village-scene"><div class="head"><h1 tabindex="-1">North Pole Village</h1><p>Tap a building to explore.</p>${speechSupported?'<button type="button" class="quiet" data-speak="welcome">Hear how to explore</button>':''}</div><div class="village">${places.map(([id,title])=>`<button type="button" class="spot spot--${id} ${id==='post'&&letters.some(l=>l.unread)?'has-letter':''}" data-go="${id}" aria-label="${id==='clock'?'Christmas Countdown, '+days()+(days()===1?' sleep':' sleeps')+': ':''}${title}${id==='post'&&letters.some(l=>l.unread)?', letter waiting':''}">${img(id)}${id==='clock'?`<b class="tower-count" aria-hidden="true">${days()||'★'}</b>`:''}<span class="landmark-sign">${id==='clock'?(days()?days()===1?'Sleep':'Sleeps':'Christmas Day'):title}</span>${id==='post'&&letters.some(l=>l.unread)?'<span class="signal">✉</span>':''}<i class="twinkle" aria-hidden="true">✦</i></button>`).join('')}</div></section>`;
}
const prompts={welcome:'Tap a building to visit it. Try the red mailbox to send a letter.'};
const roomInstructions={workshop:'Drag a decoration onto your horse, or tap it and then tap the horse.',stables:'Drag a tool to the reindeer, or tap the tool and then tap the reindeer.',house:'Pick a book. Listen to the story or read it with someone.',clock:'Tap the bell to find today’s discovery.'};
function pictureAction(action,label,icon,pressed){
 return `<button type="button" class="picture-action" data-play="${action}" ${typeof pressed==='boolean'?`aria-pressed="${pressed}"`:''}>${img(icon)}<span>${label}</span></button>`;
}
function activity(){
 const state=playState();
 if(route==='workshop')return screen('Toy Workshop',workshop(state));
 if(route==='stables')return screen('Reindeer Stables',stables(state));
 if(route==='house'){
  const story=stories[state.story];
  return screen('Santa’s House',`<p>${roomInstructions.house}</p><div class="play-scene house-room"><img class="house-santa" src="${art.santa}" alt="Santa with cocoa"><div class="book-shelf">${stories.map((entry,i)=>pictureAction('story-'+i,entry.title,entry.art,state.story===i)).join('')}</div>${story?`<section class="story-page"><h2>${story.title}</h2><p>${story.text}</p>${speechSupported?'<button type="button" class="primary" data-play="read-story">Read story aloud</button>':''}</section>`:''}${window.launchExistingAdventure?btn('Santa’s Magic Window','magic-window'):''}</div>`);
 }
 return screen('Christmas Countdown',`<div class="play-scene clock-room">${img('clock').replace('<img','<img class="heroart"')}<p class="stamp">${days()||'★'}</p><h2>${days()?((days()===1?'sleep':'sleeps')+' until Christmas'):'Merry Christmas!'}</h2>${pictureAction('ring','Ring the bell','bell',!!state.discovery)}${state.discovery?`<div class="daily-reveal">${img(discovery()[0])}<p>${discovery()[1]}</p></div>`:''}</div>`);
}
function play(action){
 const state=playState();
 if(action==='read-story'){if(stories[state.story])speak(stories[state.story].text);return}
 let feedback='';
 if(action.startsWith('story-')){state.story=Number(action.slice(6));if(sound)speak(stories[state.story].text)}
 else if(action==='ring'){state.discovery=true;feedback=discovery()[1];if(sound)speak(feedback)}
 if(action!=='ring')savePreferences();if(!action.startsWith('story-'))chime();render();app.querySelector('.toy-model,.daily-reveal,.story-page')?.classList.add('room-reaction');
 app.querySelector(`[data-play="${action}"]`)?.focus({preventScroll:true});
 if(feedback)message(feedback);
}
function render(){
 if(route==='village'){app.innerHTML=village();return}
 if(route==='post'){
  app.innerHTML=screen('North Pole Post',`<div class="post-office-scene"><img class="post-building" src="${art.post}" alt="">
 ${letters.some(l=>l.unread)?'<span class="post-mailbox" aria-label="New letter waiting">✉</span>':''}
 </div>${toyDelivery?`<p class="care-progress">${toyDelivery==='Toy creation delivered to Santa'?'Your grown-up sent your toy to Santa.':'Your toy is waiting for a grown-up.'}</p>`:''}<div class="methods">${[['talk','Talk','mic'],['draw','Draw','pen'],['write','Write','envelope'],['media','Photo or video','camera']].map(([id,label,icon])=>`<button type="button" data-compose="${id}">${img(icon)}${label}</button>`).join('')}</div><div class="fg-kid-letters">${letters.map(l=>`<button class="${l.unread?'primary':'quiet'}" type="button" data-letter="${escapeText(l.id)}">${l.unread?'✉ New letter':'Read letter again'} · ${new Date(l.date).toLocaleDateString(undefined,{month:'short',day:'numeric'})}</button>`).join('')}</div>`);return
 }
 if(route==='letter'){
  app.innerHTML=screen('Letter from Santa',`<div class="letter-reveal"><img class="letter-envelope" src="${art.sealed}" alt=""><article class="letter letter-opening"><p class="copy">${escapeText(letterText)}</p></article><img class="letter-santa" src="${art.santa}" alt=""></div><div class="actions">${speechSupported?'<button type="button" class="primary" data-speak="letter">Read aloud</button>':''}${btn('Back to post office','post')}</div>`,'post');return
 }
 if(route==='write'){app.innerHTML=screen('Write to Santa',`<img class="studio-prop" src="${art.envelope}" alt=""><div class="desk"><label for="note">What would you like to say?</label><textarea id="note" maxlength="450" placeholder="Dear Santa…"></textarea><div class="actions"><button type="button" class="primary" data-review>Review message</button></div></div>`,'post');document.querySelector('#note').value=draft.text||'';return}
 if(route==='draw'){app.innerHTML=screen('Draw for Santa',`<img class="studio-prop" src="${art.pen}" alt=""><div class="desk"><canvas width="540" height="300" aria-label="Drawing area"></canvas><div class="actions"><button type="button" class="quiet" id="clear">Start drawing over</button><button type="button" class="primary" data-review>Review drawing</button></div></div>`,'post');bindCanvas();return}
 if(route==='talk'){app.innerHTML=screen('Talk to Santa',`<img class="studio-prop" src="${art.mic}" alt=""><div class="desk recorder-desk"><p>Tap to start, then tap Stop when you’re ready.</p><div class="actions"><button type="button" class="primary" id="record">Start recording</button></div><div id="record-review"></div></div>`,'post');document.querySelector('#record').onclick=record;recordReview();return}
 if(route==='media'){app.innerHTML=screen('Photo or video',`<img class="studio-prop" src="${art.camera}" alt=""><div class="desk"><label>Choose a photo or video with a grown-up <input id="file" type="file" accept="image/*,video/*"></label><div class="actions"><button type="button" class="primary" data-review>Review picture or video</button></div></div>`,'post');return}
 if(route==='toy-review'){renderToyReview();return}
 if(route==='review'){
  app.innerHTML=screen('Take a look',`<div class="review-stage"><img src="${art.sealed}" alt=""><div class="desk"><h2>Your message</h2><div id="draft-preview"></div><div class="actions">${btn('Make a change',draft.kind)}<button type="button" class="primary" id="send">Send to Santa</button></div></div></div>`,'post');
  if(draft.kind==='write')document.querySelector('#draft-preview').textContent=draft.text;
  else if(draft.kind==='draw')document.querySelector('#draft-preview').append(Object.assign(new Image(),{src:draft.drawing,alt:'Your drawing',className:'preview-image'}));
  else insertMedia(document.querySelector('#draft-preview'),draft.file);document.querySelector('#send').onclick=send;return
 }
 if(route==='delivery'){app.innerHTML=screen('Off to Santa!',`<div class="delivery">${img('mailbox').replace('<img','<img class="heroart"')}<img class="envelope" src="${art.sealed}" alt=""></div><h2>Your message was saved.</h2>${btn('Back to village','village','primary')}`);return}
 if(['clock','workshop','stables','house'].includes(route)){app.innerHTML=activity();return}
 if(['adventure','magic-window'].includes(route)&&window.launchExistingAdventure){app.hidden=true;window.launchExistingAdventure(route==='magic-window'?'santa':'workshop');return}
 if(route==='adventure'){app.innerHTML=screen('North Pole Adventures',`${img('adventure').replace('<img','<img class="heroart"')}<div class="desk"><p>This doorway previews the village entrance. The existing North Pole Adventures game lives in Santa HQ.</p>${btn('Return to village','village','primary')}</div>`);return}
 if(route==='grown'){app.innerHTML=screen('Grown-up sign-in','<form class="desk" id="grown-form"><label>Email <input type="email" name="email" required autocomplete="username"></label><label>Password <input type="password" name="password" required autocomplete="current-password"></label><div class="actions"><button type="submit" class="primary">Return to Santa HQ</button></div></form>');document.querySelector('#grown-form').onsubmit=grownSignIn;return}

}
function message(text){const status=document.querySelector('#status');if(status)status.textContent=text}
app.addEventListener('click',e=>{
 const letter=e.target.closest('[data-letter]');if(letter){openLetter(letter.dataset.letter);return}
 const toy=e.target.closest('[data-play]');if(toy){play(toy.dataset.play);return}
 const nav=e.target.closest('[data-go]'),mode=e.target.closest('[data-compose]'),voice=e.target.closest('[data-speak]');
 if(nav){if(nav.dataset.go==='post')clearDraft();go(nav.dataset.go);return}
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
function recordReview(){if(!draft?.file)return;const box=document.querySelector('#record-review');box.innerHTML='<div></div><button type="button" class="quiet" data-review>Review recording</button>';insertMedia(box.firstElementChild,draft.file)}
async function record(){
 const button=document.querySelector('#record');if(recorder?.state==='recording'){recorder.stop();button.disabled=true;return}
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){message('Recording is unavailable here. Try Write or Draw.');return}
 const request=++recordingRequest;button.disabled=true;
 try{
  const media=await navigator.mediaDevices.getUserMedia({audio:true});if(request!==recordingRequest||route!=='talk'){media.getTracks().forEach(t=>t.stop());return}
  stream=media;const instance=new MediaRecorder(stream),chunks=[];recorder=instance;
  instance.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
  instance.onstop=()=>{media.getTracks().forEach(t=>t.stop());if(request!==recordingRequest||route!=='talk')return;draft.file=new Blob(chunks,{type:instance.mimeType||'audio/webm'});button.disabled=false;button.textContent='Record again';recordReview()};
  instance.start();button.disabled=false;button.textContent='Stop recording';
  setTimeout(()=>{if(instance.state==='recording')instance.stop()},20000);
 }catch{button.disabled=false;message('Microphone unavailable. Ask a grown-up or try Write or Draw.')}
}
function review(){
 if(route==='write'){draft.text=document.querySelector('#note').value.trim();if(!draft.text){message('Write something first.');return}}
 if(route==='draw'){if(!draft.dirty){message('Make a mark first.');return}draft.drawing=app.querySelector('canvas').toDataURL()}
 if(route==='media'){const file=document.querySelector('#file').files[0]||draft.file;if(!file||!(/^(image|video)\//.test(file.type))||file.size>15*1024*1024){message('Choose a photo or video under 15 MB.');return}draft.file=file}
 if(route==='talk'&&!draft.file){message('Record a message first.');return}
 go('review');
}
function toDataURL(blob){
 return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(reader.error);reader.readAsDataURL(blob)});
}
async function storeMessage(entry){
 if(entry.kind==='media')return kidApi('media-message',entry.file,{'X-Santa-Child':entry.child});
 const data={child:entry.child,format:entry.kind==='write'?'text':entry.kind==='draw'?'drawing':'audio'};
 if(data.format==='text')data.text=entry.text;
 else data.media=data.format==='drawing'?entry.drawing:await toDataURL(entry.file);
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
 try{await storeMessage({...draft,child:child.value,savedAt:new Date().toISOString()});saving=false;chime();go('delivery')}
 catch{saving=false;button.disabled=false;message('Your message did not save. Try again.')}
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
 try{await loadTraveler();if(travelers.length)go('village');else go('grown')}
 catch{go('grown');message('A grown-up must sign in to open Kids View.')}
})();
setInterval(async()=>{
 if(document.hidden||!child.value||!['village','post'].includes(route)||saving||requestVersion===0)return;
 const priorDelivery=toyDelivery,old=letters.map(l=>l.id+':'+l.unread+':'+l.date).join('|'),selected=child.value;
 try{await loadTraveler(selected);if(child.value===selected&&(priorDelivery!==toyDelivery||old!==letters.map(l=>l.id+':'+l.unread+':'+l.date).join('|'))&&['village','post'].includes(route))render()}catch{}
},15000);
window.addEventListener('pagehide',()=>clearDraft());
bindPlaysets();
