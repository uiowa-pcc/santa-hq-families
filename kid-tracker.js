// The illustrated journey is local and simulated. Outside sites open only after a grown-up chooses one.
(() => {
'use strict';
const $ = id => document.getElementById(id);
const app = $('app'), modal = $('tracker-dialog');
const art = {"post": "./kid-art/post.webp", "clock": "./kid-art/clock.webp", "workshop": "./kid-art/workshop.webp", "stables": "./kid-art/stables.webp", "house": "./kid-art/house.webp", "santa": "./kid-art/santa.webp", "bell": "./kid-art/bell.webp", "book-light": "./kid-art/book-light.webp", "star": "./kid-art/star.webp", "sleigh": "./village-art/find-santa-sleigh.webp", "present": "./peppermint-art/wrapped-gifts.webp", "lantern": "./peppermint-art/christmas-lantern.webp", "bear": "./thumbnail-art/plush.webp", "pole": "./kid-art/tracker-pole.webp", "sydney": "./kid-art/tracker-sydney.webp", "tokyo": "./kid-art/tracker-tokyo.webp", "london": "./kid-art/tracker-london.webp"};
let expandedMap=false,lastArrival=null,arrivalTimeout;
let cityIndex=null,replay=null, lastState = '', peekOpen = false, modalReturn = null;
let frame=0,lastDraw=0;
const discovered=new Set();
let explorePress=null;
const PRACTICE_DURATION=75000;
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
const image = (name, cls = '', alt = '') => '<img class="' + cls + '" src="' + art[name] + '" alt="' + alt + '">';
const button = (label, action, cls = 'quiet') => '<button type="button" class="' + cls + '" data-tracker="' + action + '">' + label + '</button>';
const goButton = (label, place, cls = 'quiet') => '<button type="button" class="' + cls + '" data-go="' + place + '">' + label + '</button>';
art.flight='./kid-art/tracker-flight.webp';
const icons={pause:'Ⅱ',resume:'▶',sound:'🔊',mute:'🔇',expand:'⛶',close:'×'};
const iconButton=(id,action,label,icon)=>'<button type="button" class="tool flight-icon" id="'+id+'" data-tracker="'+action+'" aria-label="'+label+'" title="'+label+'"><span aria-hidden="true">'+icons[icon]+'</span></button>';
function iconState(id,label,icon){
 const control=$(id);
 if(control&&control.getAttribute('aria-label')!==label){control.setAttribute('aria-label',label);control.title=label;control.firstElementChild.textContent=icons[icon]}
}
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
const scenes={
 0:{art:'pole',activity:'Light the workshop door',glyph:'✦',x:52,y:63},
 3:{art:'sydney',activity:'Light the Opera House sails',glyph:'✧',x:52,y:45},
 4:{art:'tokyo',activity:'Send a star up Tokyo Tower',glyph:'★',x:50,y:39},
 12:{art:'london',activity:'Ring the Westminster bells',glyph:'♬',x:74,y:34}
};
const featuredStops=Object.keys(scenes).map(Number);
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
function liveFlightPhase(now){
 const date=new Date(now),month=date.getMonth()+1,day=date.getDate();
 if(month===12&&(day===24||day===25&&date.getHours()<12))return 'open';
 return month===12&&day<24?'locked':'closed';
}
function noradInvitation(now){
 const phase=liveFlightPhase(now);
 const offline=!navigator.onLine||kidConnectionUnavailable;
 return '<aside class="norad-invitation" id="tracker-norad" data-phase="'+phase+'" data-offline="'+offline+'"'+(phase==='closed'?' hidden':'')+'>'+
  image('clock')+'<div><strong>'+(phase==='locked'?'Santa’s Live Flight unlocks on Christmas Eve!':'Santa’s Live Flight')+'</strong>'+
  (phase==='open'?'<small>Follow Santa with NORAD. Live tracking begins when NORAD’s countdown ends.</small>'+
  (offline?'<span role="status">Connect to open NORAD. Your Santa HQ flight is still here.</span>':
   '<a class="primary norad-link" href="https://www.noradsanta.org/" target="_blank" rel="noopener noreferrer">Track Santa Live! <span aria-hidden="true">↗</span></a>'):'')+'</div></aside>';
}
function xy(stop) {return [(stop[1]+180)/360*760,(90-stop[2])/165*330]}
function map() {
 const stars=Array.from({length:76},(_,i)=>'<circle class="'+(i%11===0?'scene-twinkle':'')+'" cx="'+((i*89+19)%760)+'" cy="'+((i*57+i*i*17)%330)+'" r="'+(i%7===0?1.2:.55)+'" fill="#ffefc7" opacity="'+(i%5===0?.8:.28)+'"/>').join('');
 const pins=stops.map((s,i)=>{
  if(i===stops.length-1)return '';
  const [x,y]=xy(s);
  if(!scenes[i])return '<span class="route-stop-dot" aria-hidden="true" style="left:'+x/760*100+'%;top:'+y/330*100+'%"></span>';
  return '<button type="button" class="map-star'+([0,3,4,12].includes(i)?' featured-stop':'')+'" style="left:'+Math.max(3,Math.min(97,x/760*100))+'%;top:'+Math.max(6,Math.min(94,y/330*100))+'%" aria-label="'+s[0]+'" aria-pressed="false" data-tracker-pin="'+i+'"><span aria-hidden="true">✦</span></button>';
 }).join('');
 return '<div class="map-immersive story-map" id="mapImmersive"><div class="map-toolbar"><span>World map</span>'+iconButton('flightExpand','expand-map','Expand map','expand')+'</div>'+
 '<label class="map-city-picker">Explore a stop <select id="mapCity"><option value="">Choose a stop</option>'+featuredStops.map(i=>'<option value="'+i+'">'+stops[i][0]+'</option>').join('')+'</select></label><div class="map-window" role="group" aria-label="World map. Tap a star to explore."><div class="map-world" id="mapWorld"><svg viewBox="0 0 760 330" preserveAspectRatio="none" aria-hidden="true"><defs><radialGradient id="water"><stop stop-color="#336c70"/><stop offset="1" stop-color="#163846"/></radialGradient></defs><rect width="760" height="330" fill="url(#water)"/><image href="./kid-art/tracker-world.svg" width="760" height="330"/>'+stars+'<path d="'+trail(1)+'" class="route-base"/><path id="routeDone" class="route-done"/></svg>'+pins+
 '<span class="sleigh" id="sleigh">'+image('sleigh')+'</span><span class="sleigh practice-wrap" id="practiceWrap" aria-hidden="true" hidden>'+image('sleigh')+'</span></div></div>'+
 '<progress id="practiceProgress" aria-label="Journey progress" max="100" value="0"></progress></div>';
}
function journey(){
 return '<section class="flight-story" id="flightStory" aria-labelledby="storyMode"><div class="flight-story-top"><div><h1 id="storyMode" tabindex="-1">Practice Flight</h1><span class="story-location"><strong id="practiceCurrent"></strong><span id="nextJourney"> → <span id="practiceNext"></span></span></span></div><div class="flight-story-tools">'+
 iconButton('pauseReplay','pause','Pause','pause')+iconButton('storySound','story-sound','Turn sound on','mute')+'</div></div>'+
 '<div class="story-stage"><div id="santaFlight" class="santa-flight" data-region="pole"><div class="flight-sky" aria-hidden="true"></div><div class="flight-scenery" aria-hidden="true" id="flightScenery"></div><div class="flight-clouds" aria-hidden="true"></div>'+
 '<div class="flight-trail" aria-hidden="true">✦ · ✧ ·</div><div class="flight-crew">'+image('flight','crew-santa','Santa and two reindeer flying together')+image('flight','crew-reindeer')+'</div><div class="landing-stars" aria-hidden="true">✧ ✦ ✧</div>'+
 '<div class="story-stage-actions"><button type="button" id="exploreNearby" class="cream" data-tracker="nearby-city" hidden></button><button type="button" id="replayJourney" class="cream" data-tracker="replay" hidden>Replay Flight</button></div><p id="flightArrival" class="flight-arrival" role="status" hidden></p></div>'+
 '<div id="cityScene" class="story-city" hidden><div id="cityArt" class="city-art"></div><div class="city-caption"><h3 id="cityName" tabindex="-1"></h3>'+button('Back to Santa','back-to-santa','cream')+'</div><button type="button" class="city-landmark" data-tracker="light-city" aria-pressed="false"><span aria-hidden="true"></span></button><div class="city-activities"><button type="button" class="tool" data-tracker="city-voice">♫ Hear the story</button></div></div></div>'+
 map()+'<div class="story-extras">'+reindeerLinks()+'<button type="button" class="tool" id="practiceFromLive" data-tracker="replay" hidden>Start Practice Flight</button><button class="tool" id="leavePractice" type="button" data-tracker="leave-practice" hidden>Return to Christmas Eve</button></div></section>';
}

const mapDelta=delta=>Math.abs(delta)>380?delta-Math.sign(delta)*760:delta;
function legAt(progress) {
 let i=stops.findIndex(s=>s[3]>progress)-1;
 if(i<0)i=stops.length-2;
 const a=stops[i],b=stops[i+1],fraction=(progress-a[3])/(b[3]-a[3]);
 const [x1,y1]=xy(a),[x2,y2]=xy(b);
 const dx=mapDelta(x2-x1);
 return {i,x1,y1,x:x1+dx*fraction,y:y1+(y2-y1)*fraction};
}
function trail(progress){
 let path='';
 for(let i=0;i<stops.length-1&&stops[i][3]<progress;i++){
  const [x,y]=xy(stops[i]),[endX,endY]=xy(stops[i+1]);
  const t=Math.min(1,(progress-stops[i][3])/(stops[i+1][3]-stops[i][3]));
  const dx=mapDelta(endX-x);
  for(const shift of [-760,0,760])path+='M'+(x+shift).toFixed(1)+','+y.toFixed(1)+'L'+(x+dx*t+shift).toFixed(1)+','+(y+(endY-y)*t).toFixed(1);
 }
 return path;
}
const put=(id,value)=>{const el=$(id);if(el&&el.textContent!==String(value))el.textContent=value};
function updateFlight(c=clock()) {
 if(route!=='tracker')return;
 if(c.phase!==lastState&&!replay&&cityIndex===null){setMapExpanded(false);window.kidTracker.render();return}
 const official = $('tracker-official'); if (official) official.hidden=!showOfficial(c.now);
 const norad=$('tracker-norad');
 if(norad&&(norad.dataset.phase!==liveFlightPhase(c.now)||norad.dataset.offline!==String(!navigator.onLine||kidConnectionUnavailable)))norad.outerHTML=noradInvitation(c.now);
 if(c.phase==='prepare'){
  const minutes=Math.max(0,Math.ceil((c.start-c.now)/60000));
  [Math.floor(minutes/1440),Math.floor(minutes/60)%24,minutes%60].forEach((v,i)=>put('count'+i,v));
 }
 const story=$('flightStory');
 if(story.closest('#practice-window')?.hidden)return;
 const progress=replay?replayProgress():c.progress;
 if(replay&&progress===1)replay.pausedAt=1;
 const paused=!!replay&&replay.pausedAt!==null;
 story.classList.toggle('story-paused',paused);
 story.classList.toggle('story-home',progress===1);
 advanceLanding(progress,story);
 $('pauseReplay').hidden=!replay||progress===1;
 $('practiceFromLive').hidden=!!replay||lastState!=='flight';
 $('replayJourney').hidden=!replay||progress!==1;
 iconState('pauseReplay',paused?'Resume':'Pause',paused?'resume':'pause');
 iconState('storySound',sound?'Turn sound off':'Turn sound on',sound?'sound':'mute');
 $('storySound').setAttribute('aria-pressed',String(sound));
 $('practiceProgress').value=Math.floor(progress*100);
 let {i,x,y}=legAt(progress);
 if(reducedMotion.matches)[x,y]=xy(stops[i]);
 if(progress===1){i=stops.length-1;[x,y]=xy(stops[i])}
 positionSleigh(((x%760)+760)%760/760*100,y/330*100);
 put('practiceCurrent',stops[i][0]);
 put('practiceNext',stops[i+1]?.[0]||'');
 $('nextJourney').hidden=i===stops.length-1;
 const path=trail(progress);
 if($('routeDone').getAttribute('d')!==path)$('routeDone').setAttribute('d',path);
 updateExplore(i,progress);
 if(lastArrival!==null&&i>lastArrival)showArrival(i);
 if(i!==lastArrival||!story.dataset.scenery){
  story.dataset.scenery=String(i);
  updateScenery(i);
  app.querySelectorAll('[data-tracker-pin]').forEach(pin=>{
   const n=Number(pin.dataset.trackerPin);
   pin.classList.toggle('visited',stops[n][3]<=progress);
   pin.setAttribute('aria-pressed',String(n===cityIndex));
  });
 }
 lastArrival=i;
}

function replayProgress(){
 return replay.pausedAt??Math.min(1,(performance.now()-replay.start)/PRACTICE_DURATION);
}
function flyFrame(now){
 frame=0;
 if(route!=='tracker'||document.hidden||!replay||replay.pausedAt!==null)return;
 // Draw the moving sleigh each frame. Refresh text, the trail and stops at a quieter pace.
 const progress=replayProgress();
 if(now-lastDraw>=125||progress===1){lastDraw=now;updateFlight();}
 else if(!reducedMotion.matches){
  const {x,y}=legAt(progress);
  positionSleigh(((x%760)+760)%760/760*100,y/330*100);
  advanceLanding(progress,$('flightStory'));
 }
 if(replay.pausedAt===null)frame=requestAnimationFrame(flyFrame);
}
function advanceLanding(progress,story){
 const descent=Math.max(0,(progress-.95)/.05);
 const shift=(Math.min(1,descent)*11).toFixed(2)+'%';
 if(story.style.getPropertyValue('--descent')!==shift)story.style.setProperty('--descent',shift);
}
function resumeFrames(){
 if(!frame&&replay?.pausedAt===null&&!document.hidden&&route==='tracker')frame=requestAnimationFrame(flyFrame);
}
function hideHangarHeading(){
 const heading=app.querySelector('.tracker-head');
 if(heading){heading.hidden=true;heading.querySelector('h1').hidden=true}
 app.querySelector('.tracker').classList.add('story-active');
}
function revealPractice(focus=false){
 $('practice-window')?.removeAttribute('hidden');
 hideHangarHeading();
 put('storyMode','Practice Flight');
 $('leavePractice').hidden=lastState!=='flight';
 if(focus){
  $('flightStory').scrollIntoView({block:'start',behavior:'instant'});
  $('storyMode').focus({preventScroll:true});
 }
}
function startReplay(){
 replay={start:performance.now(),pausedAt:null};
 discovered.clear();explorePress=null;
 closeCity(false);lastArrival=null;lastDraw=0;
 $('flightArrival').hidden=true;clearTimeout(arrivalTimeout);
 revealPractice(true);announce('Practice flight. Santa is taking off from the North Pole!',true);
 updateFlight();resumeFrames();
}
function stageButton(label,action,icon,position) {
 return '<button type="button" class="scene-hotspot '+position+'" aria-label="'+label+'" title="'+label+'" data-tracker="'+action+'">'+(icon?image(icon):'')+'<span class="scene-hint" aria-hidden="true">'+label+'</span></button>';
}
function updateScenery(index){
 const region=index===stops.length-1||index===0?'pole':index<3||index>=18?'ocean':index<7?'east':index<11?'gold':index<14?'europe':'snow';
 const flight=$('santaFlight'),scenery=$('flightScenery');
 flight.dataset.region=region;
 const key=index===stops.length-1?'pole':scenes[index]?.art||'';
 if(scenery.dataset.asset!==key){scenery.dataset.asset=key;scenery.innerHTML=key?image(key):''}
}
function updateExplore(index,progress){
 const invite=$('exploreNearby');
 // Offer nearby stops a little early and allow a short grace after moving to the next leg.
 const nearby=featuredStops.filter(stop=>stop>=index-1&&stop<=index+1&&
  progress>=stops[stop][3]-.064&&progress<=stops[stop][3]+.06);
 const target=explorePress&&performance.now()-explorePress.start<950?explorePress.stop:
  nearby.sort((a,b)=>Math.abs(stops[a][3]-progress)-Math.abs(stops[b][3]-progress))[0];
 if(target===undefined){
  if(document.activeElement===invite)$('storyMode').focus({preventScroll:true});
  invite.hidden=true;
  delete invite.dataset.stop;
  return;
 }
 if(invite.dataset.stop!==String(target)){
  invite.dataset.stop=target;
  invite.textContent='Explore '+stops[target][0];
 }
 invite.hidden=false;
 if(!discovered.has(target)&&cityIndex===null&&!expandedMap){
  discovered.add(target);
  if(target!==0)chime();
 }
}
function openCity(index){
 const scene=scenes[index];
 if(!scene)return;
 cityIndex=index;
 const city=$('cityScene'),target=city.querySelector('[data-tracker="light-city"]');
 $('santaFlight').hidden=true;city.hidden=false;
 city.dataset.landmark=scene.art;
 city.classList.remove('city-lit');
 city.style.setProperty('--landmark-x',scene.x+'%');
 city.style.setProperty('--landmark-y',scene.y+'%');
 target.setAttribute('aria-label',scene.activity);
 target.title=scene.activity;
 target.firstElementChild.textContent=scene.glyph;
 target.setAttribute('aria-pressed','false');
 $('cityArt').innerHTML=image(scene.art,'','Illustrated nighttime view of '+stops[index][0]);
 put('cityName',stops[index][0]);
 for(const pin of app.querySelectorAll('[data-tracker-pin]'))pin.setAttribute('aria-pressed',String(Number(pin.dataset.trackerPin)===index));
 $('cityName').focus({preventScroll:true});
 if(sound)speak(stops[index][4]);
}
function closeCity(focus=true){
 cityIndex=null;
 $('cityScene').hidden=true;$('santaFlight').hidden=false;
 for(const pin of app.querySelectorAll('[data-tracker-pin][aria-pressed="true"]'))pin.setAttribute('aria-pressed','false');
 if(focus)$('storyMode').focus({preventScroll:true});
}
function setMapExpanded(on){
 const area=$('mapImmersive'),wasExpanded=expandedMap;
 expandedMap=on&&!!area;
 document.body.classList.toggle('map-expanded-open',expandedMap);
 if(!area)return;
 area.classList.toggle('expanded',expandedMap);
 iconState('flightExpand',expandedMap?'Close expanded map':'Expand map',expandedMap?'close':'expand');
 $('flightExpand').setAttribute('aria-expanded',String(expandedMap));
 if(wasExpanded!==expandedMap){
  for(const element of document.querySelectorAll('.world > header,.track-top,.tracker-head,.interior-theater,.phase-strip,#tracker-official,#tracker-norad,.flight-story-top,.story-stage,.story-extras'))element.inert=expandedMap;
  $('flightExpand').focus({preventScroll:true});
 }
}
function positionSleigh(x,y){
 const sleigh=$('sleigh'),wrap=$('practiceWrap');
 sleigh.style.left=x+'%';sleigh.style.top=y+'%';
 sleigh.classList.toggle('polar-marker',y<12);
 wrap.hidden=reducedMotion.matches||x>12&&x<88;
 if(!wrap.hidden){
  wrap.style.left=(x+(x<50?100:-100))+'%';wrap.style.top=y+'%';
  wrap.classList.toggle('polar-marker',y<12);
 }
}
function showArrival(index){
 const note=$('flightArrival');
 clearTimeout(arrivalTimeout);
 const home=index===stops.length-1;
 note.textContent=home?'✦ Welcome home, Santa!':'✦ Hello, '+stops[index][0]+'!';
 note.hidden=false;
 if(sound&&cityIndex===null){if(home||!scenes[index])chime();speak(note.textContent.slice(2))}
 if(!home)arrivalTimeout=setTimeout(()=>{note.hidden=true},2800);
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
function reindeerLinks(){
 if(!child.value)return '';
 const score=careCount(playState());
 const label=score===5?'Reindeer ready to fly':score+' of 5 care areas ready';
 return goButton('Visit Reindeer','stables','tool')+(score?'<span class="tracker-care-note">♡ '+label+'</span>':'');
}
function flight(c) {
 lastState=c.phase;

 let content='';
 if(c.phase==='flight'){
  content=journey();
 }else{
  const home=c.phase==='done';
  content='<div class="tracker-head"><p class="eyebrow">'+(home?'Journey complete':'Before takeoff')+' · Santa HQ simulation</p><h1 tabindex="-1">'+(home?'Home for cocoa':'Santa’s Sleigh Hangar')+'</h1><div class="practice-entrance">'+button('Start Practice Flight','replay','cream')+reindeerLinks()+'</div><p class="practice-disclaimer">A practice simulation. Christmas Eve tracking is separate.</p></div><div class="practice-window" id="practice-window" hidden>'+journey()+'</div>'+phaseArt(c.phase)+
  '<div class="phase-strip">'+(home?'<p>Thanks for cheering Santa around the world!</p>':'<div class="counts" aria-label="Time until takeoff">'+['Days','Hours','Minutes'].map((label,i)=>'<div class="count"><b id="count'+i+'">0</b>'+label+'</div>').join('')+'</div>')+
  (home?'<div>'+button('Save a keepsake','keepsake','tool')+'</div>':'')+'</div>';
 }
 const officialBar = '<div class="tracker-official" id="tracker-official"'+(showOfficial(c.now)?'':' hidden')+'>'+
  button('Google Santa Tracker','google','tool')+'</div>';
 return '<section class="track tracker"><div class="track-top">'+goButton('‹ Village','village','back')+
  '<span class="tracker-name">Santa Tracker</span></div>'+noradInvitation(c.now)+content+officialBar+'</section>';
}
function openDialog(title, body, opener) {
 if(opener)modalReturn=opener;
 modal.innerHTML='<button type="button" class="quiet dialog-close" data-tracker="close-dialog" aria-label="Close dialog">×</button><h2 id="tracker-dialog-title">'+title+'</h2>'+body;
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
 const progress=replay?replayProgress():clock().progress;
 return progress===1?stops.length-1:legAt(progress).i;
}
function trackerAction(action, control) {
 if(action==='close-dialog'){modal.close();return}
 if(action==='norad'||action==='google'){official(action,control);return}
 if(action==='open-norad'||action==='open-google'){
  if(!navigator.onLine||kidConnectionUnavailable){official(action.slice(5));return}
  const url=action==='open-norad'?'https://www.noradsanta.org/':'https://santatracker.google.com/';
  modal.close();
  // A synchronous user gesture keeps the external navigation from replacing Kids View.
  window.open(url,'_blank','noopener,noreferrer');return;
 }
 if(action==='expand-map'){setMapExpanded(!expandedMap);updateFlight();return}
 if(action==='nearby-city'){explorePress=null;openCity(Number(control.dataset.stop));return}
 if(action==='back-to-santa'){closeCity();updateFlight();return}
 if(action==='light-city'){
  const lit=$('cityScene').classList.toggle('city-lit');control.setAttribute('aria-pressed',String(lit));chime();return;
 }
 if(action==='city-voice'){if(cityIndex!==null&&speechSupported)speak(stops[cityIndex][4]);return}
 if(action==='story-sound'){
  if(child.value)$('sound').click();
  else{sound=!sound;if(!sound&&speechSupported)speechSynthesis.cancel()}
  updateFlight();if(sound&&cityIndex===null)speak(stops[currentStop()][4]);return;
 }
 if(action==='replay'){startReplay();chime();return}
 if(action==='leave-practice'){window.kidTracker.leave();window.kidTracker.resetPractice();window.kidTracker.render();app.querySelector('h1').focus();return}
 if(action==='pause'){
  if(!replay||replayProgress()>=1){startReplay();return}
  if(replay.pausedAt===null)replay.pausedAt=replayProgress();
  else{replay.start=performance.now()-replay.pausedAt*PRACTICE_DURATION;replay.pausedAt=null}
  updateFlight();resumeFrames();return;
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
app.addEventListener('pointerdown',event=>{
 const invite=event.target.closest('#exploreNearby');
 if(invite&&event.isPrimary&&event.button===0)explorePress={stop:Number(invite.dataset.stop),start:performance.now(),pointer:event.pointerId};
});
document.addEventListener('pointerup',event=>{
 const press=explorePress;
 if(press?.pointer===event.pointerId)setTimeout(()=>{if(explorePress===press)explorePress=null},0);
});
document.addEventListener('pointercancel',event=>{
 if(explorePress?.pointer===event.pointerId)explorePress=null;
});
document.addEventListener('click',event=>{
 const control=event.target.closest('[data-tracker],[data-tracker-pin]');
 if(!control||(!app.contains(control)&&!modal.contains(control)))return;
 if(control.dataset.trackerPin!==undefined){
  if(expandedMap)setMapExpanded(false);
  openCity(Number(control.dataset.trackerPin));
  $('flightStory').scrollIntoView({block:'start',behavior:'instant'});
  return;
 }
 trackerAction(control.dataset.tracker,control);
});
app.addEventListener('change',event=>{
 if(event.target.id!=='mapCity'||event.target.value==='')return;
 setMapExpanded(false);openCity(Number(event.target.value));event.target.value='';
 $('flightStory').scrollIntoView({block:'start',behavior:'instant'});
});
setInterval(()=>{if(!document.hidden&&route==='tracker'&&!replay)updateFlight()},500);
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden&&route==='tracker'){updateFlight();resumeFrames()}
});
reducedMotion.addEventListener('change',()=>{if(replay&&route==='tracker')revealPractice()});
const places=[['tracker','Santa Tracker','clock'],['post','North Pole Post','post'],['workshop','Toy Workshop','workshop'],['stables','Reindeer Stables','stables'],['house','Santa’s House','house']];
window.kidTracker={
 render(){
  app.innerHTML=flight(clock());
  if(replay)revealPractice();
  else if(lastState==='flight'){hideHangarHeading();put('storyMode','Christmas Eve · Santa HQ simulation')}
  $('flightExpand').setAttribute('aria-expanded','false');
  if(cityIndex!==null)openCity(cityIndex);
  updateFlight();resumeFrames();
 },
 resetPractice(){replay=null;cityIndex=null;lastArrival=null;explorePress=null;discovered.clear()},
 leave(){
  setMapExpanded(false);clearTimeout(arrivalTimeout);cancelAnimationFrame(frame);frame=0;
  peekOpen=false;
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
