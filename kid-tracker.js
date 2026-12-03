// The illustrated journey is local and simulated. Outside sites open only after a grown-up chooses one.
(() => {
'use strict';
const $ = id => document.getElementById(id);
const app = $('app'), modal = $('tracker-dialog');
const art = {"post": "./kid-art/post.webp", "clock": "./kid-art/clock.webp", "workshop": "./kid-art/workshop.webp", "stables": "./kid-art/stables.webp", "house": "./kid-art/house.webp", "santa": "./kid-art/santa.webp", "bell": "./kid-art/bell.webp", "book-light": "./kid-art/book-light.webp", "star": "./kid-art/star.webp", "sleigh": "./village-art/find-santa-sleigh.webp", "present": "./peppermint-art/wrapped-gifts.webp", "lantern": "./peppermint-art/christmas-lantern.webp", "bear": "./thumbnail-art/plush.webp", "pole": "./kid-art/tracker-pole.webp", "sydney": "./kid-art/tracker-sydney.webp", "tokyo": "./kid-art/tracker-tokyo.webp", "london": "./kid-art/tracker-london.webp"};
let following = false, expandedMap = false, lastArrival = null, arrivalTimeout;
let marked = null, replay = null, lastState = '', peekOpen = false, modalReturn = null;
const image = (name, cls = '') => '<img class="' + cls + '" src="' + art[name] + '" alt="">';
const button = (label, action, cls = 'quiet') => '<button type="button" class="' + cls + '" data-tracker="' + action + '">' + label + '</button>';
const goButton = (label, place, cls = 'quiet') => '<button type="button" class="' + cls + '" data-go="' + place + '">' + label + '</button>';
const number = new Intl.NumberFormat('en-US');
const announce = (text, read = false) => {
  put('sceneStatus', text);
  put('tracker-announcement', text);
  if (read && sound) speak(text);
};
const stops = [
 ['North Pole',0,87,0,'The elves light the runway and wave as Santa lifts off.'],
 ['Kiribati',-157,2,.035,'Tiny islands sparkle in the Pacific.'],
 ['Auckland',175,-37,.10,'Santa swoops past the harbor in New Zealand.'],
 ['Sydney',151,-34,.17,'The sleigh bells ring over Sydney Harbour.'],
 ['Tokyo',140,36,.23,'From above, Tokyo looks like a blanket of stars.'],
 ['Manila',121,15,.28,'Glowing Christmas lanterns light the way.'],
 ['Singapore',104,1,.34,'Santa follows the lights along the waterfront.'],
 ['Mumbai',73,19,.40,'The reindeer spot the coast of the Arabian Sea.'],
 ['Dubai',55,25,.46,'A trail of stardust crosses the desert.'],
 ['Nairobi',37,-1,.51,'Santa waves as the sleigh crosses the equator.'],
 ['Cape Town',18,-34,.55,'The sleigh circles the mountain above the sea.'],
 ['Rome',12,42,.61,'Warm lights glow in the streets below.'],
 ['London',0,52,.66,'Santa skims over the River Thames.'],
 ['Reykjavík',-22,64,.69,'The reindeer look for the northern lights.'],
 ['Rio de Janeiro',-43,-23,.74,'From the coast, the city lights look like little jewels.'],
 ['New York',-74,41,.80,'Santa spots the bright skyline.'],
 ['Chicago',-88,42,.85,'The sleigh bells ring over Lake Michigan.'],
 ['Vancouver',-123,49,.90,'Snowy mountains shine near the coast.'],
 ['Honolulu',-158,21,.95,'One more island stop before the reindeer head home.'],
 ['North Pole',0,87,1,'The sleigh lands. The reindeer tuck in, and Santa says thank you.']
];
function flightWindow(now) {
 const date=new Date(now);
 const year=date.getUTCFullYear()-Number(date.getUTCMonth()===0&&date.getUTCDate()<=5);
 return [Date.UTC(year,11,24,9),Date.UTC(year,11,25,11)];
}
function clock(now = Date.now()) {
 const [start, end] = flightWindow(now);
 const phase = now < start ? 'prepare' : now < end ? 'flight' : 'done';
 return {start, end, now, phase, progress: Math.max(0, Math.min(1, (now - start) / (end - start)))};
}
function showOfficial(now = Date.now()) {
 const local = new Date(now);
 return (local.getMonth() === 11 && (local.getDate() === 24 || (local.getDate() === 25 && local.getHours() < 12))) || clock(now).phase === 'flight';
}
function xy(stop) {return [(stop[1]+180)/360*760,(90-stop[2])/165*330]}
function map() {
 const stars=Array.from({length:76},(_,i)=>'<circle class="'+(i%11===0?'scene-twinkle':'')+'" cx="'+((i*89+19)%760)+'" cy="'+((i*57+i*i*17)%330)+'" r="'+(i%7===0?1.2:.55)+'" fill="#ffefc7" opacity="'+(i%5===0?.8:.28)+'"/>').join('');
 const pins=stops.map((s,i)=>{
  if(i===stops.length-1)return '';
  const [x,y]=xy(s);
  return '<button type="button" class="map-star'+([0,3,4,12].includes(i)?' featured-stop':'')+'" style="left:'+Math.max(3,Math.min(97,x/760*100))+'%;top:'+Math.max(6,Math.min(94,y/330*100))+'%" aria-label="'+s[0]+'" aria-pressed="false" data-tracker-pin="'+i+'"><span aria-hidden="true">✦</span></button>';
 }).join('');
 return '<div class="map-immersive" id="mapImmersive"><div class="map-toolbar">'+button('Follow Santa','follow-sleigh','tool')+button('Expand map','expand-map','tool')+'</div><div class="map-frame"><div class="map-window" role="group" aria-label="Illustrated world map. Tap a star to explore a stop."><div class="map-world" id="mapWorld"><svg viewBox="0 0 760 330" preserveAspectRatio="none" aria-hidden="true"><defs><radialGradient id="water"><stop stop-color="#2d6260"/><stop offset="1" stop-color="#153c49"/></radialGradient></defs><rect width="760" height="330" fill="url(#water)"/><path d="M0 90H760 M0 180H760 M0 270H760 M190 0V330 M380 0V330 M570 0V330" stroke="#dcf3dcc2" opacity=".12" stroke-dasharray="2 5"/><image href="./kid-art/tracker-world.svg" width="760" height="330"/>'+stars+'<path d="'+trail(1)+'" class="route-base"/><path id="routeDone" class="route-done"/><path id="routeSparkle" class="route-sparkle"/></svg>'+pins+'<span class="sleigh jump" id="sleigh"><img src="'+art.sleigh+'" alt="Santa’s sleigh"></span><span id="arrivalBurst" aria-hidden="true"></span></div><div class="arrival-note" id="arrivalNote" role="status" hidden></div></div><div class="caption"><strong id="pinName">North Pole</strong><span id="pinStatus">Tap a star to explore</span></div></div><aside class="arrival-card" id="arrivalCard" hidden></aside><div class="route-controls"><button class="tool map-step" data-tracker="previous-stop" aria-label="Previous map stop">‹</button><button class="tool map-step" data-tracker="next-stop" aria-label="Next map stop">›</button><span id="stopNote" aria-live="polite"></span></div><div class="route-controls" id="replayControls" hidden><label for="scrub">Journey</label><input id="scrub" type="range" min="0" max="1000" value="0" aria-label="Explore the journey"><button class="tool" id="pauseReplay" data-tracker="pause">Pause</button></div></div>';
}
function legAt(progress) {
 let i=stops.findIndex(s=>s[3]>progress)-1;
 if(i<0)i=stops.length-2;
 const a=stops[i],b=stops[i+1],fraction=(progress-a[3])/(b[3]-a[3]);
 const [x1,y1]=xy(a),[x2,y2]=xy(b);
 let dx=x2-x1;
 if(Math.abs(dx)>380)dx-=Math.sign(dx)*760;
 return {i,x1,y1,x:x1+dx*fraction,y:y1+(y2-y1)*fraction};
}
function trail(progress){
 let path='';
 for(let i=0;i<stops.length-1&&stops[i][3]<progress;i++){
  const [x,y]=xy(stops[i]),[endX,endY]=xy(stops[i+1]);
  const t=Math.min(1,(progress-stops[i][3])/(stops[i+1][3]-stops[i][3]));
  let dx=endX-x;
  if(Math.abs(dx)>380)dx-=Math.sign(dx)*760;
  for(const shift of [-760,0,760])path+='M'+(x+shift).toFixed(1)+','+y.toFixed(1)+'L'+(x+dx*t+shift).toFixed(1)+','+(y+(endY-y)*t).toFixed(1);
 }
 return path;
}
const put=(id,value)=>{const el=$(id);if(el&&el.textContent!==String(value))el.textContent=value};
function updateFlight(c=clock()) {
 if(route!=='tracker')return;
 if(c.phase!==lastState){replay=null;marked=null;lastArrival=null;setMapExpanded(false);render();return}
 const official = $('tracker-official'); if (official) official.hidden=!showOfficial(c.now);
 if(c.phase==='prepare'){
  const minutes=Math.max(0,Math.ceil((c.start-c.now)/60000));
  [Math.floor(minutes/1440),Math.floor(minutes/60)%24,minutes%60].forEach((v,i)=>put('count'+i,v));
 }
 let progress=c.progress;
 if(replay){
  if(!replay.paused)replay.progress=Math.min(1,(performance.now()-replay.start)/replay.duration);
  progress=replay.progress;
  if(progress===1){replay.paused=true;put('pauseReplay','Play again')}
  else put('pauseReplay',replay.paused?'Resume':'Pause');
  if(document.activeElement!==$('scrub'))$('scrub').value=Math.round(progress*1000);
 }
 let {i,x,y}=legAt(progress);
 if(progress===1){i=stops.length-1;[x,y]=xy(stops[i])}
 positionSleigh(((x%760)+760)%760/760*100,y/330*100);
 const path=trail(progress);
 $('routeDone').setAttribute('d',path);
 $('routeSparkle').setAttribute('d',path);
 if(lastArrival!==null&&i>lastArrival&&(!replay||!replay.paused||progress===1))showArrival(i);
 lastArrival=i;
 const selected=marked??(i===stops.length-1?0:i);
 put('pinName',stops[selected][0]);
 const regionArtwork=$('visit-landmark');
 if(regionArtwork&&regionArtwork.dataset.stop!==String(selected)){
  regionArtwork.dataset.stop=selected;
  regionArtwork.innerHTML=landmark(selected);
 }
 put('nextLabel',i<stops.length-1?stops[i+1][0]:'Safely home');
 put('currentLabel',stops[i][0]);
 put('pinStatus',marked!==null?'Map stop':replay?(c.phase==='prepare'?'Test flight':'Journey replay'):c.phase==='prepare'?'Ready for takeoff':c.phase==='done'?'Safely home':'Follow the trail');
 put('stopNote',marked===null?(c.phase==='flight'&&!replay?stops[i][4]:'Tap a star or step through the stops.'):stops[marked][4]);

 app.querySelectorAll('[data-tracker-pin]').forEach(pin=>{
  const n=Number(pin.dataset.trackerPin);
  pin.classList.toggle('visited',progress>0&&stops[n][3]<=progress);
  pin.setAttribute('aria-pressed',String(n===selected));
 });
 put('deliveries',number.format(Math.floor(progress*8675309/1000)*1000));

}
function startReplay() {
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 replay={start:performance.now(),progress:0,duration:42000,paused:reduced};marked=null;lastArrival=null;$('replayControls').hidden=false;
 if(reduced)announce('Move the journey slider to explore each stop.');
 updateFlight();
}
function stageButton(label,action,icon,position) {
 return '<button type="button" class="scene-hotspot '+position+'" aria-label="'+label+'" title="'+label+'" data-tracker="'+action+'">'+(icon?image(icon):'')+'<span class="scene-hint" aria-hidden="true">'+label+'</span></button>';
}
const sceneStops={0:'pole',3:'sydney',4:'tokyo',12:'london',19:'pole'};
function landmark(index,descriptive=false){
 const key=sceneStops[index];
 return key&&art[key]?'<img src="'+art[key]+'" alt="'+(descriptive?'Illustrated nighttime view of '+stops[index][0]:'')+'">':image('star');
}

function setMapExpanded(on){
 const area=$('mapImmersive');
 const wasExpanded=expandedMap;
 expandedMap=on&&!!area;
 document.body.classList.toggle('map-expanded-open',expandedMap);
 if(!area)return;
 area.classList.toggle('expanded',expandedMap);
 const control=area.querySelector('[data-tracker="expand-map"]');
 control.textContent=expandedMap?'Close expanded map':'Expand map';
 control.setAttribute('aria-expanded',String(expandedMap));
 if(wasExpanded!==expandedMap){
  for(const element of [...document.querySelectorAll('.world > header,.track-top,.tracker-head,.flight-ribbon,.scout-strip,.interior-theater,.phase-strip,#tracker-official')])element.inert=expandedMap;
  control.focus({preventScroll:true});
 }
}
function setFollow(on){
 following=on;
 const control=app.querySelector('[data-tracker="follow-sleigh"]');
 if(control)control.setAttribute('aria-pressed',String(on));
 if(on)marked=null;
}
function positionSleigh(x,y){
 const world=$('mapWorld'),sleigh=$('sleigh');
 app.querySelector('[data-tracker="follow-sleigh"]')?.setAttribute('aria-pressed',String(following));
 const keepInside=(value,before,after,size)=>{
  if(!size)return value;
  const low=before/size*100,high=100-after/size*100;
  return low>high?50:Math.max(low,Math.min(high,value));
 };
 // Pad the animated sprite so the runners and the front of the sleigh stay in the frame.
 const width=sleigh.offsetWidth,height=sleigh.offsetHeight;
 const posX=keepInside(x,width*.60,width*.60,world.clientWidth);
 const posY=keepInside(y,height*.71,height*.49,world.clientHeight);
 sleigh.classList.toggle('jump',!sleigh.style.left||Math.abs(parseFloat(sleigh.style.left)-posX)>45);
 sleigh.style.left=posX+'%';
 sleigh.style.top=posY+'%';
 const scale=1.48,room=(scale-1)*50;
 const offset=pos=>Math.max(-room,Math.min(room,(50-pos)*scale));
 world.classList.toggle('following',following);
 world.style.setProperty('--offset-x',offset(posX)+'%');
 world.style.setProperty('--offset-y',offset(posY)+'%');
}
function showArrival(index){
 const burst=$('arrivalBurst'),note=$('arrivalNote');
 clearTimeout(arrivalTimeout);
 burst.style.left=$('sleigh').style.left;
 burst.style.top=$('sleigh').style.top;
 burst.innerHTML=Array.from({length:9},(_,i)=>'<i style="--angle:'+(40*i)+'deg">✦</i>').join('');
 burst.classList.remove('bursting');void burst.offsetWidth;burst.classList.add('bursting');
 note.textContent='✦  Santa reached '+stops[index][0]+'!';
 note.hidden=false;
 const card=$('arrivalCard');
 if(sceneStops[index]&&!card.contains(document.activeElement)){
  card.dataset.stop=index;
  card.innerHTML='<div class="arrival-preview">'+landmark(index)+'</div><div><strong>We reached '+stops[index][0]+'!</strong><div class="arrival-actions">'+button('See the scene','arrival-expand','tool')+button('Dismiss','arrival-dismiss','tool')+'</div></div>';
  card.hidden=false;
 }
 if(sound){chime();speak('Santa reached '+stops[index][0]+'!')}
 arrivalTimeout=setTimeout(()=>{note.hidden=true;burst.classList.remove('bursting')},3800);
}
document.addEventListener('keydown',event=>{
 if(event.key==='Escape'&&expandedMap&&!modal.open){event.preventDefault();setMapExpanded(false);updateFlight();}
});
function santaScene(){
 return '<div class="santa-figure">'+image('santa','hero-object')+
  stageButton('Tap Santa’s cocoa mug','home-cocoa',null,'mug-prop')+'<span class="cocoa-steam" aria-hidden="true">☁</span></div>';
}
function festiveObject(control,mode){
 const stage=control.closest('.interior-theater');
 stage.dataset.effect=mode;
 control.classList.remove('object-react');void control.offsetWidth;control.classList.add('object-react');
}
function phaseArt(phase) {
 const home=phase==='done';
 return '<div class="interior-theater '+(home?'homecoming':'hangar')+'">'+
 '<div class="theater-glow"></div>'+(home?santaScene():image('sleigh','hero-object'))+
 (home?stageButton('Welcome home','home-bells','bell','right-prop'):
 stageButton('Light the runway','lantern','lantern','left-prop')+stageButton('Check sleigh','sleigh','bell','right-prop')+stageButton('Check the gifts','cargo','present','center-prop'))+
 '<div class="theater-status" id="sceneStatus" role="status">'+(home?'Santa and the reindeer are home.':playState().feed?'The reindeer enjoyed their snack. Check the sleigh when you like.':playState().brush?'The reindeer are freshly brushed. Check the sleigh when you like.':'Tap something to help the elves.')+'</div></div>';
}
function flight(c) {
 lastState=c.phase;

 let content='';
 if(c.phase==='flight'){
  content='<div class="tracker-head"><p class="eyebrow">Christmas Eve · Santa HQ simulation</p><h1 tabindex="-1">Santa is flying!</h1></div><div class="night-stage">'+map()+
  '<div class="flight-ribbon"><div><small>Santa is near</small><strong id="currentLabel">North Pole</strong></div><div><small>Gifts in our story</small><strong id="deliveries">0</strong></div><div><small>Next stop</small><strong id="nextLabel">Kiribati</strong></div></div></div>'+
  '<div class="scout-strip"><button class="landmark-entry" data-tracker="landmark"><span id="visit-landmark"></span><span><strong>Explore this stop</strong><small>Peek at a night scene</small></span></button><div class="scout-tools">'+button('Hear flight update','flight-voice','tool')+button('Replay','replay','tool')+'</div></div>';
 }else{
  const home=c.phase==='done';
  content='<div class="tracker-head"><p class="eyebrow">'+(home?'Journey complete':'Before takeoff')+' · Santa HQ simulation</p><h1 tabindex="-1">'+(home?'Home for cocoa':'Santa’s Sleigh Hangar')+'</h1></div>'+phaseArt(c.phase)+
  '<div class="phase-strip">'+(home?'<p>Thanks for cheering Santa around the world!</p>':'<div class="counts" aria-label="Time until takeoff">'+['Days','Hours','Minutes'].map((label,i)=>'<div class="count"><b id="count'+i+'">0</b>'+label+'</div>').join('')+'</div>')+
  '<div>'+button(home?'Replay the journey':'Practice flight','replay','cream')+' '+(home?button('Save a keepsake','keepsake','tool'):goButton('Visit reindeer','stable','tool'))+'</div></div><div class="practice-window" id="practice-window" hidden>'+map()+'</div>';
 }
 const officialBar = '<div class="tracker-official" id="tracker-official"'+(showOfficial(c.now)?'':' hidden')+'>'+
  '<span class="tracker-official-label">Official trackers</span>'+
  button('Track Santa with NORAD','norad','cream')+button('Google Santa Tracker','google','tool')+'</div>';
 return '<section class="track tracker"><div class="track-top">'+goButton('‹ Village','village','back')+
  '<span class="tracker-name">Santa Tracker</span></div>'+officialBar+content+'</section>';
}
function openDialog(title, body, opener) {
 if(opener)modalReturn=opener;
 modal.innerHTML='<form method="dialog" class="dialog-close"><button type="submit" class="quiet" aria-label="Close dialog">×</button></form><h2 id="tracker-dialog-title">'+title+'</h2>'+body;
 if(!modal.open)modal.showModal();
}
modal.addEventListener('close',()=>{
 if(modalReturn?.isConnected)modalReturn.focus({preventScroll:true});
 modalReturn=null;
});
function official(provider, opener) {
 const name=provider==='norad'?'NORAD Tracks Santa':'Google Santa Tracker';
 openDialog('Ask a grown-up',
  '<p>'+name+' opens outside Santa HQ. You can return to your illustrated journey anytime.</p>'+
  (navigator.onLine&&!kidConnectionUnavailable?button('Grown-up: open '+name,'open-'+provider,'primary'):'<p>You’re offline. Santa HQ’s simulated journey still works here.</p>'),opener);
}
function destination(index, opener) {
 const stop=stops[index];
 if(!stop)return;
 openDialog(stop[0],(sceneStops[index]?'<div class="destination-vignette">'+landmark(index,true)+'</div>':'')+'<p>'+stop[4]+'</p>'+
  (speechSupported?button('Listen to this stop','listen','quiet'):''),opener);
 modal.dataset.message=stop[4];
}
function saveKeepsake(){
 const canvas=document.createElement('canvas');
 canvas.width=1200;canvas.height=760;
 const ctx=canvas.getContext('2d');
 const fill=ctx.createLinearGradient(0,0,1200,760);
 fill.addColorStop(0,'#174539');fill.addColorStop(1,'#245c54');
 ctx.fillStyle=fill;ctx.fillRect(0,0,1200,760);
 ctx.strokeStyle='#f4d395';ctx.lineWidth=8;ctx.strokeRect(31,31,1138,698);
 ctx.textAlign='center';ctx.fillStyle='#ffedc7';ctx.font='700 44px Georgia';
 ctx.fillText('SANTA HQ  •  NORTH POLE VILLAGE',600,153);
 ctx.fillStyle='#fff9ee';ctx.font='bold 76px Georgia';ctx.fillText('Home for cocoa',600,345);
 ctx.font='34px Georgia';ctx.fillText('Thank you for cheering us around the world!',600,450);
 ctx.font='23px Georgia';ctx.fillText('A keepsake from the Santa HQ flight simulation',600,570);
 const download=document.createElement('a');
 download.href=canvas.toDataURL('image/png');download.download='Santa-HQ-Flight-Keepsake.png';download.click();
}
function currentStop() {
 const progress=replay?.progress??clock().progress;
 return progress===1?stops.length-1:legAt(progress).i;
}
function trackerAction(action, control) {
 if(action==='norad'||action==='google'){official(action,control);return}
 if(action==='open-norad'||action==='open-google'){
  if(!navigator.onLine||kidConnectionUnavailable){official(action.slice(5));return}
  const url=action==='open-norad'?'https://www.noradsanta.org/':'https://santatracker.google.com/';
  modal.close();
  // A synchronous user gesture keeps the external navigation from replacing Kids View.
  window.open(url,'_blank','noopener,noreferrer');return;
 }
 if(action==='listen'){speak(modal.dataset.message||'');return}
 if(action==='expand-map'){setMapExpanded(!expandedMap);updateFlight();return}
 if(action==='follow-sleigh'){setFollow(!following);updateFlight();return}
 if(action==='previous-stop'||action==='next-stop'){
  setFollow(false);
  const count=stops.length-1, index=marked??currentStop();
  marked=(index+(action==='next-stop'?1:-1)+count)%count;
  updateFlight();if(sound)speak(stops[marked][0]);return;
 }
 if(action==='landmark'){destination(marked??currentStop(),control);return}
 if(action==='arrival-expand'){destination(Number($('arrivalCard').dataset.stop),control);return}
 if(action==='arrival-dismiss'){
  $('arrivalCard').hidden=true;
  app.querySelector('[data-tracker="follow-sleigh"]')?.focus({preventScroll:true});return;
 }
 if(action==='flight-voice'){const index=currentStop();speak(stops[index][4]);return}
 if(action==='replay'){$('practice-window')?.removeAttribute('hidden');startReplay();chime();return}
 if(action==='pause'){
  if(!replay||replay.progress>=1){startReplay();return}
  replay.paused=!replay.paused;replay.start=performance.now()-replay.progress*replay.duration;updateFlight();return;
 }
 if(action==='keepsake'){saveKeepsake();return}
 const stage=control.closest('.interior-theater');
 if(!stage)return;
 const lines={
  sleigh:'Jingle, jingle! The harness bells are ready.',
  lantern:'Little lights lead all the way out of the hangar.',
  cargo:'The gift sack is tucked securely behind the seat.',
  'home-bells':'“Come in,” Santa says. “Tell me what you saw tonight!”',
  'home-cocoa':'“Warm cocoa tastes wonderful after a snowy flight,” Santa says.',
  'cozy-gift':peekOpen?'The bear has tucked itself back inside.':'A tiny stuffed bear peeks out.'
 };
 const effects={sleigh:'bells',lantern:'lantern',cargo:'gift','home-bells':'bells','home-cocoa':'steam','cozy-gift':peekOpen?'hide':'peek'};
 if(action==='cozy-story'){
  if(route==='house')document.querySelector('.house-stories')?.toggleAttribute('open');
  return;
 }
 if(!lines[action])return;
 if(action==='cozy-gift')peekOpen=!peekOpen;
 if(action==='lantern')stage.querySelector('.theater-glow')?.classList.toggle('lit');
 if(action==='sleigh'&&child.value){playState().sleigh=true;savePreferences()}
 festiveObject(control,effects[action]);
 announce(lines[action],true);chime();
}
document.addEventListener('click',event=>{
 const control=event.target.closest('[data-tracker],[data-tracker-pin]');
 if(!control||(!app.contains(control)&&!modal.contains(control)))return;
 if(control.dataset.trackerPin!==undefined){
  setFollow(false);marked=Number(control.dataset.trackerPin);
  updateFlight();if(sound)speak(stops[marked][4]);return;
 }
 trackerAction(control.dataset.tracker,control);
});
app.addEventListener('input',event=>{
 if(event.target.id!=='scrub'||!replay)return;
 marked=null;lastArrival=null;replay.paused=true;replay.progress=Number(event.target.value)/1000;updateFlight();
});
setInterval(()=>{if(!document.hidden&&route==='tracker')updateFlight()},500);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&route==='tracker')updateFlight()});
const places=[['tracker','Santa Tracker','clock'],['post','North Pole Post','post'],['workshop','Toy Workshop','workshop'],['stables','Reindeer Stables','stables'],['house','Santa’s House','house']];
window.kidTracker={
 render(){app.innerHTML=flight(clock());updateFlight()},
 leave(){
  setMapExpanded(false);setFollow(false);clearTimeout(arrivalTimeout);
  marked=null;lastArrival=null;replay=null;peekOpen=false;
  if(modal.open)modal.close();
 },
 village(){
  const status={prepare:'The runway is getting ready',flight:'Santa is in the sky',done:'Santa made it home'}[clock().phase];
  return '<section class="new-village"><header class="village-head"><p class="eyebrow">Santa HQ · Kids View</p><h1 tabindex="-1">North Pole Village</h1><p>Follow the snowy paths. Where will you go?</p></header><div class="village-map">'+places.map(([id,label,icon])=>
   '<button type="button" class="dest" data-go="'+id+'"><span'+(id==='tracker'?' class="station"':'')+'>'+image(icon)+(id==='tracker'?'<span class="station-mark">'+image('sleigh')+'</span>':'')+
   '</span><span class="sign">'+label+(id==='post'&&letters.some(letter=>letter.unread)?' <span aria-label="New letter">✉</span>':'')+'</span></button>').join('')+'</div><div class="village-today">✦ &nbsp;'+status+'</div></section>';
 },
 house(){
  return '<div class="interior-theater cozy"><div class="theater-glow"></div>'+santaScene()+
   stageButton('Jingle bell','home-bells','bell','right-prop')+stageButton('Open storybooks','cozy-story','book-light','left-prop')+stageButton('Peek in the gift','cozy-gift','present','top-prop')+image('bear','gift-surprise')+
   '<div class="theater-status" id="sceneStatus" role="status">Santa is glad you came.</div></div>';
 }
};
})();
