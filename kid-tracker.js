// The illustrated journey, music, and destination facts are local. NORAD opens separately.
(() => {
'use strict';
const $ = id => document.getElementById(id);
const app = $('app'), modal = $('tracker-dialog');
const art = {"post": "./kid-art/post.webp", "clock": "./kid-art/clock.webp", "workshop": "./kid-art/workshop.webp", "stables": "./kid-art/stables.webp", "house": "./kid-art/house.webp", "santa": "./kid-art/santa.webp", "bell": "./kid-art/bell.webp", "book-light": "./kid-art/book-light.webp", "star": "./kid-art/star.webp", "sleigh": "./village-art/find-santa-sleigh.webp", "present": "./peppermint-art/wrapped-gifts.webp", "lantern": "./peppermint-art/christmas-lantern.webp", "bear": "./thumbnail-art/plush.webp"};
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
const announce = text => {
  put('sceneStatus', text);
  put('tracker-announcement', text);
};
// Positions along the same 75-second practice flight. Non-featured waypoints remain on the route.
const stops = [
 ['North Pole',0,87,0,'pole'],
 ['Kiribati',-157,2,.035],
 ['Auckland',174.76,-36.85,.10,'auckland'],
 ['Sydney',151.21,-33.87,.16,'sydney'],
 ['Tokyo',139.69,35.68,.22,'tokyo'],
 ['Manila',120.98,14.60,.27,'manila'],
 ['Singapore',103.82,1.35,.32,'singapore'],
 ['Mumbai',72.88,19.08,.365],
 ['Agra',78.01,27.18,.40,'agra'],
 ['Dubai',55.27,25.20,.445,'dubai'],
 ['Giza',31.13,29.98,.49,'giza'],
 ['Nairobi',36.82,-1.29,.53],
 ['Cape Town',18.42,-33.92,.57,'capetown'],
 ['Rome',12.50,41.90,.615,'rome'],
 ['Paris',2.35,48.86,.645,'paris'],
 ['London',-.13,51.51,.675,'london'],
 ['Reykjavík',-22,64,.702],
 ['Rio de Janeiro',-43.17,-22.91,.75,'rio'],
 ['New York City',-74.01,40.71,.805,'newyork'],
 ['Chicago',-87.63,41.88,.855,'chicago'],
 ['Vancouver',-123,49,.90],
 ['Honolulu',-158,21,.95],
 ['North Pole',0,87,1]
];
const scenes=Object.fromEntries(stops.flatMap((stop,index)=>stop[4]?[[index,trackerDestinations[stop[4]]]]:[]));
const featuredStops=Object.keys(scenes).map(Number);
const compactStops=new Set(['sydney','tokyo','london']);
const factPositions=new Map();
let factTimer=0,factsPaused=null;
const factsShouldPause=()=>factsPaused??reducedMotion.matches;
function stopFactTimer(){clearTimeout(factTimer);factTimer=0}
function syncFactTimer(){
 stopFactTimer();
 if(route!=='tracker'||cityIndex===null||factsShouldPause()||document.hidden||expandedMap)return;
 factTimer=setTimeout(()=>advanceFact(),10000);
}
function displayFact(){
 if(cityIndex===null)return;
 const facts=scenes[cityIndex].facts,position=factPositions.get(cityIndex)||0;
 put('cityFact',facts[position]);
 put('factCount',(position+1)+' / '+facts.length);
 const toggle=$('factPause');
 toggle.textContent=factsShouldPause()?'Resume rotation':'Pause rotation';
}
function advanceFact(manual=false){
 if(cityIndex===null)return;
 factPositions.set(cityIndex,((factPositions.get(cityIndex)||0)+1)%scenes[cityIndex].facts.length);
 displayFact();
 if(manual)put('factAnnouncement',$('cityFact').textContent);
 syncFactTimer();
}

// Public-domain melodies. MIDI pitches, in a new instrumental arrangement for Santa HQ.
// Jingle Bells: Pierpont, 1857 (Library of Congress item 2023812429).
// Deck the Halls: Welsh tune Nos Galan, published in the 18th century; O Tannenbaum: German folk tune.
const carols=[
 {tempo:.46,beats:4,bars:[
  [[76,1],[76,1],[76,2]], [[76,1],[76,1],[76,2]],
  [[76,1],[79,1],[72,1.5],[74,.5]], [[76,4]],
  [[77,1],[77,1],[77,1.5],[77,.5]], [[77,1],[76,1],[76,1],[76,.5],[76,.5]],
  [[76,1],[74,1],[74,1],[76,1]], [[74,2],[79,2]],
  [[76,1],[76,1],[76,2]], [[76,1],[76,1],[76,2]],
  [[76,1],[79,1],[72,1.5],[74,.5]], [[76,4]],
  [[77,1],[77,1],[77,1.5],[77,.5]], [[77,1],[76,1],[76,1],[76,.5],[76,.5]],
  [[79,1],[79,1],[77,1],[74,1]], [[72,4]]
 ],chords:[0,0,0,0,2,0,1,1,0,0,0,0,2,0,1,0]},
 {tempo:.48,beats:4,bars:[
  [[79,1.5],[77,.5],[76,1],[74,1]], [[72,1],[74,1],[76,1],[72,1]],
  [[74,.5],[76,.5],[77,.5],[74,.5],[76,1.5],[74,.5]], [[72,1],[71,1],[72,2]],
  [[79,1.5],[77,.5],[76,1],[74,1]], [[72,1],[74,1],[76,1],[72,1]],
  [[74,.5],[76,.5],[77,.5],[74,.5],[76,1.5],[74,.5]], [[72,1],[71,1],[72,2]]
 ],chords:[0,0,1,0,0,2,1,0]},
 {tempo:.56,beats:3,pickup:67,bars:[
  [[72,1.5],[72,.5],[72,1]], [[74,1],[76,1.5],[76,.5]],
  [[76,1],[76,1],[74,.5],[76,.5]], [[77,1],[71,1],[74,1]], [[72,2],[67,1]],
  [[72,1.5],[72,.5],[72,1]], [[74,1],[76,1.5],[76,.5]],
  [[76,1],[76,1],[74,.5],[76,.5]], [[77,1],[71,1],[74,1]], [[72,3]]
 ],chords:[0,0,2,1,0,0,0,2,1,0]}
];
const harmonies=[[48,55,60,64],[43,55,59,62],[41,53,57,60]];
const cues={
 takeoff:[[91,0,.14],[98,.13,.13],[95,.27,.16],[84,.44,.32]],
 discovery:[[81,0,.20],[88,.14,.32]],
 landmark:[[76,0,.19],[84,.12,.26]],
 pole:[[72,0,.20],[79,.14,.26],[84,.30,.23]],
 auckland:[[76,0,.18],[81,.10,.18],[84,.22,.28]],
 sydney:[[84,0,.19],[79,.14,.23],[88,.30,.24]],
 tokyo:[[81,0,.18],[86,.08,.17],[93,.18,.29]],
 manila:[[84,0,.20],[88,.1,.20],[91,.2,.32]],
 singapore:[[76,0,.18],[84,.08,.19],[91,.16,.26],[96,.24,.29]],
 agra:[[81,0,.22],[79,.13,.21],[76,.26,.31]],
 dubai:[[74,0,.19],[81,.10,.20],[86,.22,.33]],
 giza:[[79,0,.19],[86,.17,.27],[91,.35,.18]],
 capetown:[[72,0,.22],[79,.13,.18],[81,.27,.25]],
 rome:[[79,0,.22],[83,.18,.25],[88,.30,.34]],
 paris:[[81,0,.16],[84,.08,.18],[89,.17,.27]],
 london:[[76,0,.33],[72,.24,.33],[74,.45,.42],[67,.64,.48]],
 rio:[[79,0,.14],[84,.09,.15],[83,.23,.16],[86,.32,.28]],
 newyork:[[79,0,.18],[84,.10,.20],[88,.22,.28],[91,.38,.29]],
 chicago:[[72,0,.22],[76,.15,.23],[79,.32,.27],[84,.48,.3]],
 landing:[[79,0,.25],[76,.16,.25],[74,.32,.28],[72,.50,.65],[60,.50,.61],[67,.50,.56]]
};
let audioContext,musicBuffer,musicNode,musicGain,cueNode,activation,preparingMusic=false;
let musicOffset=0,musicStartedAt=0,openingCarol=0;
let medleyStarts;
const cueBuffers=new Map();
const soundRate=22050;
function makeVoice(note,voice,seconds){
 const samples=new Float32Array(Math.ceil(seconds*soundRate));
 const step=2*Math.PI*440*2**((note-69)/12)/soundRate;
 for(let i=0;i<samples.length;i++){
  const t=i/soundRate;
  const angle=step*i,fundamental=Math.sin(angle);
  if(voice==='strings'){
   const shimmer=.63*fundamental+.23*Math.sin(angle*1.003)+.14*Math.sin(angle*2);
   samples[i]=shimmer*Math.min(t/.14,1);
  }else if(voice==='sleigh'){
   samples[i]=(.21*fundamental+.39*Math.sin(angle*1.47)+.40*Math.sin(angle*2.67))*Math.exp(-t*35);
  }else{
   const overtone=.22*Math.sin(angle*2)+.20*Math.sin(angle*2.76)*Math.exp(-t*16);
   samples[i]=(fundamental+overtone)*Math.exp(-t*3.5)*Math.min(t/.012,1);
  }
 }
 return samples;
}
function mixVoice(samples,source,at,duration,volume,release=.09){
 const start=Math.round(at*soundRate);
 const count=Math.min(source.length,Math.round(duration*soundRate),samples.length-start);
 const sustain=count-release*soundRate;
 for(let i=0;i<count;i++){
  samples[start+i]+=volume*source[i]*(i<sustain?1:(count-i)/(release*soundRate));
 }
}
function renderMedley(){
 const length=carols.reduce((total,carol)=>total+carol.tempo*(carol.beats*carol.bars.length+(carol.pickup?1:0))+.34,0);
 const samples=new Float32Array(Math.ceil(length*soundRate)),voices=new Map(),starts=[];
 const part=(note,voice,at,duration,volume,release)=>{
  const key=voice+note;
  if(!voices.has(key))voices.set(key,makeVoice(note,voice,voice==='strings'?2.25:1.4));
  mixVoice(samples,voices.get(key),at,duration,volume,release);
 };
 let position=0;
 for(const carol of carols){
  const {tempo,beats,bars,chords,pickup}=carol;
  starts.push(position);
  if(pickup){part(pickup,'celesta',position,tempo,.044);position+=tempo}
  bars.forEach((bar,index)=>{
   const chord=harmonies[chords[index]];
   chord.forEach((note,i)=>part(note,'strings',position+i*.018,beats*tempo,.011,.22));
   let at=position;
   for(const [note,beatsHeld] of bar){
    part(note,'celesta',at,Math.min(beatsHeld*tempo+.10,1.25),.044);
    at+=beatsHeld*tempo;
   }
   part(96,'sleigh',position+tempo*.55,.17,.011);
   part(101,'sleigh',position+tempo*1.55,.15,.009);
   position+=beats*tempo;
  });
  position+=.34;
 }
 return {samples,starts};
}
function prepareMusic(){
 if(preparingMusic)return;
 preparingMusic=true;
 const complete=({samples,starts})=>{
  musicBuffer=audioContext.createBuffer(1,samples.length,soundRate);
  musicBuffer.getChannelData(0).set(samples);
  medleyStarts=starts;
  preparingMusic=false;
  startMusic();
 };
 // The soundtrack is prepared off the UI thread so the first tap can launch the flight.
 const script='const soundRate='+soundRate+',carols='+JSON.stringify(carols)+',harmonies='+JSON.stringify(harmonies)+';'+
  makeVoice.toString()+mixVoice.toString()+renderMedley.toString()+
  ';const medley=renderMedley();postMessage(medley,[medley.samples.buffer]);';
 const url=URL.createObjectURL(new Blob([script],{type:'text/javascript'}));
 let worker;
 const fallback=()=>{worker?.terminate();URL.revokeObjectURL(url);complete(renderMedley());};
 try{worker=new Worker(url)}catch{fallback();return;}
 worker.onmessage=event=>{worker.terminate();URL.revokeObjectURL(url);complete(event.data);};
 worker.onerror=fallback;
}
const canPlayTrackerAudio=()=>route==='tracker'&&sound&&!document.hidden;
function startMusic(){
 if(!canPlayTrackerAudio()||musicNode||audioContext?.state!=='running')return;
 if(!musicBuffer){prepareMusic();return;}
 if(musicOffset===null)musicOffset=medleyStarts[openingCarol];
 const now=audioContext.currentTime;
 musicGain=audioContext.createGain();musicGain.gain.value=0;musicGain.connect(audioContext.destination);
 musicGain.gain.setTargetAtTime(cueNode ? .52 : 1,now,.12);
 musicNode=audioContext.createBufferSource();musicNode.buffer=musicBuffer;musicNode.loop=true;
 musicNode.connect(musicGain);musicNode.start(now,musicOffset);musicStartedAt=now;
}
function stopCue(){
 if(!cueNode)return;
 cueNode.onended=null;cueNode.stop();cueNode.disconnect();cueNode=null;
}
function stopTrackerAudio(){
 stopCue();
 if(musicNode){
  musicOffset=(musicOffset+audioContext.currentTime-musicStartedAt)%musicBuffer.duration;
  musicNode.stop();musicNode.disconnect();musicNode=null;
 }
 if(musicGain){musicGain.disconnect();musicGain=null;}
}
function trackerSound(gesture=false,effect=''){
 if(!canPlayTrackerAudio()){stopTrackerAudio();return;}
 const Audio=window.AudioContext||window.webkitAudioContext;
 if(!Audio)return;
 if(!audioContext){
  if(!gesture)return;
  try{audioContext=new Audio()}catch{return}
 }
 if(audioContext.state==='running'){
  startMusic();if(effect)playCue(effect);
 }else if(gesture||musicNode){
  // iOS accepts the resume from the visit, play, or sound button's user gesture.
  const request=audioContext.resume();
  activation=request;
  request.then(()=>{if(activation===request&&canPlayTrackerAudio()){startMusic();if(effect)playCue(effect);}}).catch(()=>{});
 }
}
function playCue(name){
 if(!canPlayTrackerAudio()||audioContext?.state!=='running')return;
 if(cueNode&&name==='discovery')return;
 stopCue();
 const notes=cues[name];
 if(!cueBuffers.has(name)){
  const length=Math.max(...notes.map(([,at,duration])=>at+duration));
  const buffer=audioContext.createBuffer(1,Math.ceil(length*soundRate),soundRate);
  const samples=buffer.getChannelData(0);
  notes.forEach(([note,at,duration])=>{
   const voice=name==='takeoff'&&note>90?'sleigh':'celesta';
   mixVoice(samples,makeVoice(note,voice,duration),at,duration,.084);
  });
  cueBuffers.set(name,buffer);
 }
 const node=audioContext.createBufferSource();
 node.buffer=cueBuffers.get(name);node.connect(audioContext.destination);
 const now=audioContext.currentTime,gain=musicGain?.gain;
 gain?.cancelScheduledValues(now);gain?.setTargetAtTime(.52,now,.035);
 node.onended=()=>{
  node.disconnect();
  if(cueNode===node){cueNode=null;musicGain?.gain.setTargetAtTime(1,audioContext.currentTime,.11);}
 };
 cueNode=node;node.start();
}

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
  const origin='left:'+x/760*100+'%;top:'+y/330*100+'%';
  const dot='<span class="route-stop-dot" aria-hidden="true" style="'+origin+'"></span>';
  if(!scenes[i])return dot;
  const position='left:'+Math.max(3,Math.min(97,x/760*100))+'%;top:'+Math.max(6,Math.min(94,y/330*100))+'%';
  const star='<button type="button" class="map-star'+(compactStops.has(s[4])?' featured-stop':'')+'" style="'+position+
   '" aria-label="'+s[0]+'" aria-pressed="false" data-tracker-pin="'+i+'" data-city="'+s[4]+'"><span aria-hidden="true">✦</span></button>';
  return dot+star;
 }).join('');
 return '<div class="map-immersive story-map" id="mapImmersive"><div class="map-toolbar"><span>World map</span>'+iconButton('flightExpand','expand-map','Expand map','expand')+'</div>'+
 '<label class="map-city-picker">Visit a stop <select id="mapCity"><option value="">Choose a stop</option>'+featuredStops.map(i=>'<option value="'+i+'">'+stops[i][0]+'</option>').join('')+'</select></label><div class="map-window" role="group" aria-label="World map. Tap a star to visit."><div class="map-world" id="mapWorld"><svg viewBox="0 0 760 330" preserveAspectRatio="none" aria-hidden="true"><defs><radialGradient id="water"><stop stop-color="#336c70"/><stop offset="1" stop-color="#163846"/></radialGradient></defs><rect width="760" height="330" fill="url(#water)"/><image href="./kid-art/tracker-world.svg" width="760" height="330"/>'+stars+'<path d="'+trail(1)+'" class="route-base"/><path id="routeDone" class="route-done"/></svg>'+pins+
 '<span class="sleigh" id="sleigh">'+image('sleigh')+'</span><span class="sleigh practice-wrap" id="practiceWrap" aria-hidden="true" hidden>'+image('sleigh')+'</span></div></div>'+
 '<progress id="practiceProgress" aria-label="Journey progress" max="100" value="0"></progress></div>';
}
function journey(){
 return '<section class="flight-story" id="flightStory" aria-labelledby="storyMode"><div class="flight-story-top"><div><h1 id="storyMode" tabindex="-1">Practice Flight</h1><span class="story-location"><strong id="practiceCurrent"></strong><span id="nextJourney"> → <span id="practiceNext"></span></span></span></div><div class="flight-story-tools">'+
 iconButton('pauseReplay','pause','Pause','pause')+iconButton('storySound','story-sound','Turn sound on','mute')+'</div></div>'+
 '<div class="story-stage"><div id="santaFlight" class="santa-flight" data-region="pole"><div class="flight-sky" aria-hidden="true"></div><div class="flight-scenery" aria-hidden="true" id="flightScenery"></div><div class="flight-clouds" aria-hidden="true"></div>'+
 '<div class="flight-trail" aria-hidden="true">✦ · ✧ ·</div><div class="flight-crew">'+image('flight','crew-santa','Santa and two reindeer flying together')+image('flight','crew-reindeer')+'</div><div class="landing-stars" aria-hidden="true">✧ ✦ ✧</div>'+
 '<div class="story-stage-actions"><button type="button" id="exploreNearby" class="cream" data-tracker="nearby-city" hidden></button><button type="button" id="replayJourney" class="cream" data-tracker="replay" hidden>Replay Flight</button></div><p id="flightArrival" class="flight-arrival" role="status" hidden></p></div>'+
 '<div id="cityScene" class="story-city" hidden><div id="cityArt" class="city-art"></div><div class="city-caption"><div><h3 id="cityName" tabindex="-1"></h3><p id="cityCountry"></p></div>'+button('Back to Santa','back-to-santa','cream')+'</div><button type="button" class="city-landmark" data-tracker="light-city" aria-pressed="false"><span aria-hidden="true"></span></button></div></div>'+
 '<section id="cityFacts" class="city-facts" aria-labelledby="factHeading" hidden><h4 id="factHeading"><span aria-hidden="true">✦</span> Holiday discoveries <span id="factCount" style="font-size:.72em;font-weight:500;margin-left:.45em"></span></h4><p id="cityFact"></p>'+
 '<div class="fact-controls">'+button('Another fun fact','another-fact','tool')+'<button type="button" id="factPause" class="tool" data-tracker="fact-pause">Pause rotation</button></div>'+
 '<span id="factAnnouncement" class="tracker-sr-only" role="status"></span></section>'+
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
 revealPractice(true);announce('Practice flight. Santa is taking off from the North Pole!');
 trackerSound(true,'takeoff');
 updateFlight();resumeFrames();
}
function stageButton(label,action,icon,position) {
 return '<button type="button" class="scene-hotspot '+position+'" aria-label="'+label+'" title="'+label+'" data-tracker="'+action+'">'+(icon?image(icon):'')+'<span class="scene-hint" aria-hidden="true">'+label+'</span></button>';
}
function updateScenery(index){
 const region=index===stops.length-1||index===0?'pole':index<3||index>=20?'ocean':index<7?'east':index<13?'gold':index<17?'europe':index===17?'east':'snow';
 const flight=$('santaFlight'),scenery=$('flightScenery');
 flight.dataset.region=region;
 const key=index===stops.length-1?'pole':scenes[index]?.art||'';
 if(scenery.dataset.asset!==key){scenery.dataset.asset=key;scenery.innerHTML=key?cityPicture(key):''}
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
  invite.textContent='Visit '+stops[target][0];
 }
 invite.hidden=false;
 if(!discovered.has(target)&&cityIndex===null&&!expandedMap){
  discovered.add(target);
  if(target!==0)trackerSound(false,'discovery');
 }
}
function cityPicture(key,alt=''){
 return '<img data-tracker-picture src="'+trackerDestinations[key].image+'" alt="'+alt+'" decoding="async">';
}
// A freshly installed worker may have cached the art before it controls this page.
app.addEventListener('error',async event=>{
 const picture=event.target;
 if(!picture.matches?.('img[data-tracker-picture]')||picture.src.startsWith('data:')||!window.caches)return;
 try{
  const response=await caches.match(picture.src);
  if(!response?.ok||!picture.isConnected)return;
  const bytes=new Uint8Array(await response.arrayBuffer());
  if(!picture.isConnected)return;
  let binary='';
  for(let offset=0;offset<bytes.length;offset+=8192)binary+=String.fromCharCode(...bytes.subarray(offset,offset+8192));
  picture.src='data:image/webp;base64,'+btoa(binary);
 }catch{}
},true);
function selectCityFact(index){
 if(cityIndex!==index&&factPositions.has(index))factPositions.set(index,(factPositions.get(index)+1)%scenes[index].facts.length);
 else if(!factPositions.has(index))factPositions.set(index,0);
}
function openCity(index){
 const scene=scenes[index];
 if(!scene)return;
 selectCityFact(index);
 cityIndex=index;
 trackerSound(true);
 const city=$('cityScene'),target=city.querySelector('[data-tracker="light-city"]');
 $('santaFlight').hidden=true;city.hidden=false;
 city.dataset.landmark=scene.art;
 city.style.setProperty('--landmark-glow',scene.color);
 city.classList.remove('city-lit');
 city.style.setProperty('--landmark-x',scene.x+'%');
 city.style.setProperty('--landmark-y',scene.y+'%');
 target.setAttribute('aria-label',scene.activity);
 target.title=scene.activity;
 target.firstElementChild.textContent=scene.glyph;
 target.setAttribute('aria-pressed','false');
 $('cityArt').innerHTML=cityPicture(scene.art,'Illustrated view of '+stops[index][0]);
 put('cityName',stops[index][0]);
 put('cityCountry',scene.country);
 for(const pin of app.querySelectorAll('[data-tracker-pin]'))pin.setAttribute('aria-pressed',String(Number(pin.dataset.trackerPin)===index));
 $('cityName').focus({preventScroll:true});
 $('cityFacts').hidden=false;put('factAnnouncement','');displayFact();syncFactTimer();
}
function closeCity(focus=true){
 cityIndex=null;stopFactTimer();$('cityFacts').hidden=true;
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
  syncFactTimer();
  for(const element of document.querySelectorAll('.world > header,.track-top,.tracker-head,.interior-theater,.phase-strip,#tracker-official,#tracker-norad,.flight-story-top,.story-stage,.story-extras,#cityFacts'))element.inert=expandedMap;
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
 if(home)trackerSound(false,'landing');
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
  const lit=$('cityScene').classList.toggle('city-lit');control.setAttribute('aria-pressed',String(lit));trackerSound(true,scenes[cityIndex].art);return;
 }
 if(action==='another-fact'){advanceFact(true);return}
 if(action==='fact-pause'){factsPaused=!factsShouldPause();displayFact();syncFactTimer();return}
 if(action==='story-sound'){
  if(child.value)$('sound').click();
  else{sound=!sound;window.kidTracker.soundChanged()}
  return;
 }
 if(action==='replay'){startReplay();return}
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
 announce(lines[action]);
 if(route==='tracker')trackerSound(true,action==='sleigh'?'takeoff':'landmark');
 else if(sound){speak(lines[action]);chime();}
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
 if(route!=='tracker')return;
 trackerSound(!document.hidden);syncFactTimer();
 if(!document.hidden){updateFlight();resumeFrames()}
});
window.addEventListener('pagehide',()=>{activation=null;stopTrackerAudio();stopFactTimer()});
window.addEventListener('pageshow',()=>{trackerSound();syncFactTimer()});
reducedMotion.addEventListener('change',()=>{
 if(replay&&route==='tracker')revealPractice();
 if(route==='tracker'&&cityIndex!==null){displayFact();syncFactTimer();}
});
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
 soundChanged(){trackerSound(true);updateFlight();},
 resetPractice(){stopFactTimer();replay=null;cityIndex=null;lastArrival=null;explorePress=null;discovered.clear()},
 leave(){
  setMapExpanded(false);activation=null;stopTrackerAudio();musicOffset=null;openingCarol=(openingCarol+1)%carols.length;
  stopFactTimer();clearTimeout(arrivalTimeout);cancelAnimationFrame(frame);frame=0;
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
