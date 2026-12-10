const playsetColors=[['Mint','#80ceb1'],['Cherry','#e34770'],['Icy blue','#6dc0eb']];
const ornaments={bow:'Bow',star:'Star',heart:'Heart',flake:'Snowflake',peppermint:'Peppermint',bell:'Bell'};
const stableTools={brush:'Brush',carrot:'Carrot',water:'Water bucket',bow:'Bow',bell:'Bell'};
const extraArt={
 heart:'<path d="M32 54S6 38 6 21C6 7 24 4 32 17 40 4 58 7 58 21 58 38 32 54 32 54Z" fill="#ef6b94" stroke="#aa2856" stroke-width="3"/><path d="M14 22q0-8 9-8" stroke="#ffdce6" stroke-width="4" stroke-linecap="round" fill="none"/>',
 flake:'<path d="M32 5v54M9 19l46 26M9 45l46-26M24 9l8 8 8-8m-16 46 8-8 8 8M9 28l11-3-3-11m30 36-3-11 11-3M9 36l11 3-3 11m30-36-3 11 11 3" stroke="#3e90ba" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
 water:'<path d="M13 27Q14 3 32 4q18-1 19 23" fill="none" stroke="#477f77" stroke-width="4"/><path d="M9 25h46l-6 30q-17 7-34 0Z" fill="#99dfcb" stroke="#477f77" stroke-width="3"/><ellipse cx="32" cy="25" rx="23" ry="8" fill="#ace4ff" stroke="#477f77" stroke-width="3"/><path d="M17 25q9 4 20 0m-18 9 3 15" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"/>'
};
const playIcon=key=>extraArt[key]?'<img alt="" src="data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">'+extraArt[key]+'</svg>')+'">':key==='peppermint'?'<img alt="" src="./peppermint-art/peppermint-pinwheel.webp">':img(key);
const toolShelf=(items)=>Object.entries(items).map(([key,label])=>`<button type="button" class="play-prop" data-tool="${key}" aria-pressed="false">${playIcon(key)}<span>${label}</span></button>`).join('');
const toyUndo=new Map();
let selectedTool='',selectedPiece=-1,pointerPlay=null,toyRequest=null,savedToySelection=-1;
function resetPlaysetInput(){cancelPlayDrag();clearTimeout(careTimer);petCount=0;selectedTool='';selectedPiece=-1;toyRequest=null;savedToySelection=-1;stableGame='';gameStep=0}
function pieces(state){return state.pieces??=[...(state.bow?[{key:'bow',x:62,y:31}]:[]),...(state.star?[{key:'star',x:44,y:52}]:[])];}
const toyTypes={horse:'Rocking horse',train:'Toy train',bear:'Teddy bear'};
const paintedToys=new Map();
function paintedToy(type,color){
 const key=type+':'+color;
 if(!paintedToys.has(key)){
  const paint=(async()=>{
   const model=new Image();model.src=art[type];await model.decode();
   const canvas=document.createElement('canvas');
   canvas.width=model.naturalWidth;canvas.height=model.naturalHeight;
   const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(model,0,0);
   const pixels=ctx.getImageData(0,0,canvas.width,canvas.height);
   const rgb=playsetColors[color][1].slice(1).match(/../g).map(channel=>parseInt(channel,16));
   const warm=type==='bear',train=type==='train';
   const limit=value=>Math.max(0,Math.min(1,value));
   for(let offset=0;offset<pixels.data.length;offset+=4){
    const [r,g,b,a]=pixels.data.subarray(offset,offset+4);
    if(!a)continue;
    // Paint the horse's mint coat, the train's red panels, and Teddy's tan fur.
    // Leave the original trim, stockings, hardware, ribbon and facial features in place.
    const coverage=warm?limit((r-g-8)/13)*limit((g-b-9)/22)*limit((g-85)/50):
     train?limit((r-g-33)/44)*limit((r-b-35)/44)*limit((108-g)/35):
     limit((g-r-8)/18)*limit((g-b-4)/11);
    if(!coverage)continue;
    const base=warm?173:train?133:165;
    const shade=(Math.max(r,g,b)*.72+Math.min(r,g,b)*.28-base)*.72;
    rgb.forEach((channel,i)=>{
     const painted=Math.max(0,Math.min(255,channel+shade));
     pixels.data[offset+i]=pixels.data[offset+i]*(1-coverage)+painted*coverage;
    });
   }
   ctx.putImageData(pixels,0,0);
   return canvas.toDataURL('image/png');
  })().catch(()=>art[type]);
  paintedToys.set(key,paint);
 }
 return paintedToys.get(key);
}
function paintToyModels(){
 for(const model of app.querySelectorAll('[data-painted-toy]')){
  const color=Number(model.dataset.color),type=model.dataset.paintedToy;
  void paintedToy(type,color).then(src=>{
   if(model.isConnected&&Number(model.dataset.color)===color)model.firstElementChild.src=src;
  });
 }
}
function toyArt(toy,interactive=false){
 const spots=pieces(toy).map(({key,x,y},i)=>{
  const style=`style="--x:${x}%;--y:${y}%"`;
  return interactive?`<button type="button" class="placed-deco" data-piece="${i}" aria-label="Move or select ${ornaments[key]}" aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown" aria-pressed="false" ${style}>${playIcon(key)}</button>`:`<span class="placed-deco" ${style}>${playIcon(key)}</span>`;
 }).join('');
 return `<div class="toy-model play-target" data-painted-toy="${toy.type||'horse'}" data-color="${playsetColors[toy.color]?toy.color:0}">${img(toy.type||'horse',toyTypes[toy.type||'horse'])}${interactive?'<button type="button" class="surface-hit" data-surface aria-label="Decorate this toy"></button>':''}${spots}</div>`;
}
function workshop(state){
 const shelf=state.toys||[];
 return `<div class="toy-types" role="group" aria-label="Toy to build">${Object.entries(toyTypes).map(([id,label])=>`<button class="play-prop" data-toy="type-${id}" aria-pressed="${(state.type||'horse')===id}">${img(id)}<span>${label}</span></button>`).join('')}</div><p class="play-hint">${roomInstructions.workshop}</p><div class="play-scene workshop-room hands-on">
 <div class="paint-row" aria-label="Toy colors">${playsetColors.map(([name,color],i)=>`<button type="button" class="paint-pot" style="--paint:${color}" data-toy="color-${i}" aria-label="${name}" aria-pressed="${state.color===i}"><span aria-hidden="true">✓</span></button>`).join('')}</div>
 ${toyArt(state,true)}<button class="primary toy-play-near" type="button" data-play-toy>${{train:"Run the train",horse:"Rock the horse",bear:"Play with teddy"}[state.type||"horse"]}</button><span class="toy-play-cue" aria-hidden="true"></span><div class="prop-shelf" aria-label="Toy decorations">${toolShelf(ornaments)}</div></div>
 <div class="play-actions">${[['undo','↶ Undo'],['remove','Remove selected'],['reset','Start over'],['save','Save toy']].map(([action,label])=>`<button class="${action==='save'?'primary':'quiet'}" type="button" data-toy="${action}" ${action==='undo'&&!toyUndo.get(child.value)?.length||action==='remove'?'disabled':''}>${label}</button>`).join('')}</div>
 ${savedToyShelf(shelf,state.collectionOpen)}`;
}
function savedToyShelf(shelf,open){
 const tiles=shelf.map((toy,index)=>`<button type="button" class="toy-tile" data-toy="select-${index}" aria-label="Select toy ${index+1}: ${toyTypes[toy.type||'horse']}" aria-pressed="${index===savedToySelection}">${toyArt(toy)}</button>`).join('');
 const actions=shelf[savedToySelection]?`<div class="saved-toy-actions" role="group" aria-label="Actions for toy ${savedToySelection+1}">
  <button type="button" class="quiet" data-toy="open-${savedToySelection}">Play with toy ${savedToySelection+1}</button>
  <button type="button" class="quiet" data-toy="gift-${savedToySelection}">Ask to send</button>
  <button type="button" class="quiet" data-toy="delete-${savedToySelection}" aria-label="Remove saved toy ${savedToySelection+1}">Remove</button>
 </div>`:'';
 return `<details class="toy-collection" ${open?'open':''}><summary>My toy collection · ${shelf.length}</summary>
 <div class="toy-shelf">${tiles||'<p>Save a toy to put it on your shelf.</p>'}</div>${actions}</details>`;
}
function stableFriend(){
 const day=Math.floor(Date.now()/86400000);
 return day%2?{name:'Juniper',hint:'Juniper loves a gentle brush.',pet:'Juniper closes their eyes and leans into your hand.'}
 :{name:'Pip',hint:'Pip is curious about every little sound.',pet:'Pip pricks up their ears and bobs their head.'};
}
const careAreas=[
 ['pet','Love','heart'],['feed','Food','carrot'],['water','Water','water'],
 ['brush','Brushing','brush'],['happy','Play','bell']
];
function careCount(state){return careAreas.filter(([key])=>state[key]).length}
function readinessMarkup(state){
 const count=careCount(state);
 return `<div class="reindeer-care"><div class="reindeer-care-title"><strong>${count===5?'Ready to Fly!':'Christmas Readiness'}</strong><span>${count} / 5</span></div>
 <progress value="${count}" max="5" aria-label="Christmas Readiness"></progress>
 <ul aria-label="Reindeer care">${careAreas.map(([key,label,icon])=>`<li class="${state[key]?'care-done':''}" aria-label="${label}, ${state[key]?'complete':'to do'}">${playIcon(icon)}<span>${label}</span><span class="care-check" aria-hidden="true">${state[key]?'✓':'○'}</span></li>`).join('')}</ul></div>`;
}
function stables(state){
 return `<p class="play-hint stable-prompt"><strong>${stableFriend().name}</strong> · ${roomInstructions.stables}</p>
 <div class="play-scene stables-room hands-on">
  <div class="deer-stage play-target">
   <div class="deer-actor">${img('deer','Reindeer')}
    <span class="deer-ear" aria-hidden="true"></span><span class="deer-tail" aria-hidden="true"></span><span class="deer-cheek" aria-hidden="true"></span><span class="deer-eye" aria-hidden="true"></span>
    <span class="deer-accessory" aria-hidden="true">${state.accessory?playIcon(state.accessory):''}</span>
   </div>
   <button type="button" class="surface-hit" data-surface aria-label="Pet or care for ${stableFriend().name}"></button>
   <span class="deer-reaction" aria-hidden="true"></span>
  </div>
  <div class="prop-shelf stable-shelf" aria-label="Reindeer supplies">${toolShelf(stableTools)}</div>
  <div class="stable-game-area" hidden></div>
 </div>
 <div class="stable-caption"><p class="stable-feedback" role="status"></p><div class="care-progress">${readinessMarkup(state)}</div></div>
 <div class="stable-games"><div class="stable-game-menu" aria-label="Play with your reindeer">${Object.entries(stableGames).map(([key,game])=>`<button type="button" class="quiet" data-stable-game="${key}">${playIcon(game.icon)}<span>${game.title}</span></button>`).join('')}</div></div>`;
}
function snapshotToy(state){return {type:state.type||'horse',color:state.color,pieces:pieces(state).map(piece=>({...piece}))}}
function checkpoint(state){
 const history=toyUndo.get(child.value)||[];
 history.push(snapshotToy(state));if(history.length>40)history.shift();
 toyUndo.set(child.value,history);
}
function syncPlaySelection(){
 app.querySelectorAll('[data-tool]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.tool===selectedTool)));
 app.querySelectorAll('[data-piece]').forEach(el=>el.setAttribute('aria-pressed',String(Number(el.dataset.piece)===selectedPiece)));
 const remove=app.querySelector('[data-toy=remove]');if(remove)remove.disabled=selectedPiece<0;
}
function finishToy(text,focus=''){
 savePreferences();render();syncPlaySelection();if(focus)app.querySelector(focus)?.focus({preventScroll:true});
 if(text){message(text);chime()}
}
let careTimer,petCount=0,stableGame='',gameStep=0;
const stableGames={
 flakes:{title:'Catch snowflakes',icon:'flake',hit:'Catch the snowflake',reaction:'play',done:'You caught the snowflakes together!'},
 carrots:{title:'Find carrots',icon:'carrot',hit:'Pick up the carrot',reaction:'carrot',done:'You found all the carrots together!'},
 jumps:{title:'Practice jumps',icon:'star',hit:'Help the reindeer jump',reaction:'flight',done:'What a lovely practice flight!'}
};
function openStableGame(key){
 stableGame=key;gameStep=0;selectedTool='';syncPlaySelection();
 const room=app.querySelector('.stables-room');
 room.classList.add('mini-game-active');drawStableGame();
 room.scrollIntoView({block:'nearest'});
}
function drawStableGame(){
 const area=app.querySelector('.stable-game-area'),game=stableGames[stableGame];
 if(!area||!game)return;
 const done=gameStep>=3,spot=([0,2,1][gameStep]+['flakes','carrots','jumps'].indexOf(stableGame))%3;
 const surface=app.querySelector('.deer-stage [data-surface]');
 surface.setAttribute('aria-label',stableGame==='jumps'&&!done?game.hit:'Pet or care for '+stableFriend().name);
 area.hidden=false;
 const hay=[0,1,2].map(index=>`<button type="button" data-stable-search="${index===spot?'carrot':'hay'}" class="stable-play-hit stable-hay" aria-label="Look behind hay pile ${index+1}"><span aria-hidden="true"></span></button>`).join('');
 const target=stableGame==='carrots'?hay:stableGame==='flakes'?`<button type="button" aria-label="${game.hit}" data-stable-hit class="stable-play-hit stable-flake spot-${spot}">${playIcon('flake')}</button>`:'<span class="stable-jump-hint">Tap your reindeer to jump! <span aria-hidden="true">↑</span></span>';
 area.innerHTML='<div class="stable-game-header"><strong>'+game.title+'</strong><button type="button" class="quiet" data-stable-close aria-label="Finish playing">Done</button></div>'+
  (done?'<div class="stable-game-finish"><p role="status">✦ '+game.done+'</p><button class="primary" type="button" data-stable-game="'+stableGame+'">Play again</button></div>':
   '<div class="stable-play-lane '+stableGame+'">'+target+'</div><p class="stable-play-progress" role="status" aria-label="'+gameStep+' of 3">'+['○ ○ ○','✦ ○ ○','✦ ✦ ○'][gameStep]+'</p>');
 (area.querySelector(done?'[data-stable-game]':'[data-stable-hit],[data-stable-search]')||surface).focus({preventScroll:true});
}

function careFor(key){
 const state=playState(),name=stableFriend().name,previous=careCount(state);
 const action=key==='pet'&&++petCount%3===0?'play':key;
 const feedback={
  brush:`${name} relaxes as you brush their coat.`,carrot:`Crunch, crunch! ${name} loves the carrot.`,
  water:`Sip, sip. ${name} had a drink.`,bow:`A festive bow for ${name}!`,
  bell:`Jingle, jingle! ${name} bounces with the bell.`,pet:stableFriend().pet,play:`${name} hops up to play!`,flight:`${name} springs into the air!`
 };
 if(key==='brush')state.brush=true;
 if(key==='carrot')state.feed=true;
 if(key==='water')state.water=true;
 if(key==='bow'||key==='bell')state.accessory=key;
 if(key==='pet')state.pet=true;
 if(action==='play'||action==='flight'||key==='bell')state.happy=true;
 const count=careCount(state),ready=previous<5&&count===5;
 if(count!==previous)saveReindeerCare();
 if(key==='bow'||key==='bell')savePreferences();
 syncPlaySelection();chime({carrot:[370,493,587],water:[659,987],brush:[587,740],pet:[440,554],bell:[784,1047,1319],play:[523,659,880],flight:[523,784,1047]}[action]);
 const stage=app.querySelector('.deer-stage'),reaction=stage.querySelector('.deer-reaction');
 stage.removeAttribute('data-reaction');void stage.offsetWidth;stage.dataset.reaction=action;
 stage.classList.toggle('ready-to-fly',ready);
 stage.querySelector('.deer-accessory').innerHTML=state.accessory?playIcon(state.accessory):'';
 reaction.innerHTML=ready?'<span>✧ ★ ✧</span>':key==='carrot'?playIcon('carrot'):key==='water'?'<span>💧</span>':key==='brush'?'<span>✧ ✦</span>':key==='bell'?'<span>♪ ♫</span>':'<span>♡ ✦</span>';
 app.querySelector('.stable-feedback').textContent=feedback[action]+(ready?' Ready to Fly!':'');
 if(count!==previous)app.querySelector('.care-progress').innerHTML=readinessMarkup(state);
 clearTimeout(careTimer);
 careTimer=setTimeout(()=>{stage.removeAttribute('data-reaction');stage.classList.remove('ready-to-fly');reaction.replaceChildren()},1500);
}
function placeOnSurface(key,piece,x=.54,y=.46){
 if(route==='stables'){careFor(key||'pet');return}
 const state=playState(),list=pieces(state);
 if(piece<0&&!key)return;
 if(piece<0&&list.length>=40){message('The toy is full. Remove a decoration to make room.');return}
 checkpoint(state);
 const clamp=(v,min,max)=>Math.round(Math.min(max,Math.max(min,v))*1000)/10;
 if(piece<0){
  if(list.some(p=>Math.abs(p.x/100-x)<.015&&Math.abs(p.y/100-y)<.015)){x+=.08;y+=.06}
  piece=list.push({key,x:clamp(x,.14,.86),y:clamp(y,.14,.84)})-1;
 }else Object.assign(list[piece],{x:clamp(x,.14,.86),y:clamp(y,.14,.84)});
 selectedPiece=piece;
 finishToy('Decoration placed.',`[data-piece="${piece}"]`);
 app.querySelector(`[data-piece="${piece}"]`)?.classList.add('just-placed');
}
function pressToy(action){
 const state=playState(),[verb,n]=action.split('-'),index=Number(n);
 const collection=state.toys??=[];
 if(verb==='color'){
  if(!playsetColors[index]||state.color===index)return;
  checkpoint(state);state.color=index;savePreferences();
  app.querySelectorAll('.paint-pot').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.toy===action)));
  app.querySelector('.workshop-room .toy-model').dataset.color=index;
  app.querySelector('[data-toy=undo]').disabled=false;
  paintToyModels();message(playsetColors[index][0]+' selected.');
  return;
 }
 if(verb==='select'){
  if(!collection[index])return;
  savedToySelection=savedToySelection===index?-1:index;
  state.collectionOpen=true;
  render();syncPlaySelection();
  app.querySelector(`[data-toy="select-${index}"]`)?.focus({preventScroll:true});
  return;
 }
 if(verb==='gift'){if(!collection[index])return;go('toy-review');toyRequest=snapshotToy(collection[index]);render();return}
 if(verb==='save'){
  if(collection.length>=20){message('Your shelf is full. Remove a saved toy to make room.');return}
  collection.push(snapshotToy(state));state.collectionOpen=true;
 }else if(verb==='delete'){if(!collection[index])return;collection.splice(index,1);savedToySelection=-1;state.collectionOpen=true}
 else if(verb==='undo'){const prior=toyUndo.get(child.value)?.pop();if(!prior)return;Object.assign(state,prior)}
 else {
  if(verb==='remove'&&selectedPiece<0)return;
  checkpoint(state);
  if(verb==='type'&&Object.hasOwn(toyTypes,n)){state.type=n;state.pieces=[];state.color=0}
  if(verb==='remove')pieces(state).splice(selectedPiece,1);
  if(verb==='reset')Object.assign(state,{color:0,pieces:[]});
  if(verb==='open'){Object.assign(state,snapshotToy(collection[index]));state.collectionOpen=true}
 }
 selectedTool='';selectedPiece=-1;
 finishToy(verb==='save'?'Toy saved to your collection.':verb==='delete'?'Saved toy removed.':'',`[data-toy="${action}"]`);
 if(verb==='save')app.querySelector('.toy-collection')?.classList.add('just-saved');
}
function renderToyReview(){
 if(!toyRequest){app.innerHTML=screen('Send a toy',btn('Back to workshop','workshop'));return}
 app.innerHTML=screen('Send a toy',`${toyArt(toyRequest)}<p>A grown-up can look at your toy before it goes to Santa.</p><div class="actions">${btn('Back to workshop','workshop')}<button class="primary" data-request-toy type="button">Ask a grown-up</button></div>`);paintToyModels();
}
async function requestToy(button){
 if(saving||!toyRequest)return;
 saving=true;button.disabled=true;
 try{
  const toy=toyRequest,canvas=document.createElement('canvas');canvas.width=360;canvas.height=360;
  const ctx=canvas.getContext('2d');ctx.fillStyle='#edf9ff';ctx.fillRect(0,0,360,360);
  const draw=async markup=>{const node=new Image();node.src=markup.match(/src="([^"]+)"/)[1];await node.decode();return node};
  const model=new Image();model.src=await paintedToy(toy.type||'horse',playsetColors[toy.color]?toy.color:0);await model.decode();
  const scale=Math.min(360/model.width,360/model.height);
  ctx.drawImage(model,(360-model.width*scale)/2,(360-model.height*scale)/2,model.width*scale,model.height*scale);
  for(const {key,x,y} of toy.pieces){const piece=await draw(playIcon(key));ctx.drawImage(piece,x*3.6-25,y*3.6-25,50,50)}
  await kidApi('message',{child:child.value,format:'drawing',media:canvas.toDataURL('image/jpeg',.86),toyRequest:true});
  toyDelivery='Toy creation awaiting approval';chime();app.innerHTML=screen('Your grown-up can take a look',`${img('sealed')}<p>Your toy is waiting for approval in Santa Mail.</p>${btn('Back to workshop','workshop','primary')}${btn('Visit the Post Office','post')}`);
 }catch{button.disabled=false;message('Your request could not save. Try again.')}
 finally{saving=false}
}
function cancelPlayDrag(){pointerPlay?.ghost?.remove();pointerPlay=null;app.querySelector('.brushing')?.classList.remove('brushing')}
function playFinishedToy(){
 const state=playState(),kind=state.type||'horse';
 const toy=app.querySelector('.workshop-room .toy-model'),cue=app.querySelector('.toy-play-cue');
 if(!toy)return;
 const motion=kind==='bear'?(toy.dataset.play==='bear-wave'?'bear-cuddle':'bear-wave'):kind;
 toy.removeAttribute('data-play');void toy.offsetWidth;toy.dataset.play=motion;
 if(cue)cue.innerHTML=kind==='bear'?img(motion==='bear-wave'?'star':'book-mitten'):'';
 const lines={train:'Choo choo! Your train rolls down the track.',horse:'Your horse rocks back and forth.','bear-wave':'Teddy is waving hello. Can you wave back?','bear-cuddle':'Teddy snuggles up for a bedtime story.'};
 message(lines[motion]);if(sound)speak(lines[motion]);chime();
}
function bindPlaysets(){
 app.addEventListener('click',event=>{
  if(route==='stables'){
   const pick=event.target.closest('[data-stable-game]');
   if(pick){openStableGame(pick.dataset.stableGame);return;}
   const search=event.target.closest('[data-stable-search]');
   if(search?.dataset.stableSearch==='hay'){
    search.classList.add('searched');search.setAttribute('aria-label','This hay pile is empty');return;
   }
   if((search?.dataset.stableSearch==='carrot'||event.target.closest('[data-stable-hit]')||(stableGame==='jumps'&&event.target.closest('[data-surface]')))&&stableGame&&gameStep<3){careFor(stableGames[stableGame].reaction);gameStep++;drawStableGame();return;}
   if(event.target.closest('[data-stable-close]')){
    const choice=stableGame;stableGame='';app.querySelector('.stable-game-area').hidden=true;app.querySelector('.stables-room').classList.remove('mini-game-active');
    app.querySelector('.deer-stage [data-surface]').setAttribute('aria-label','Pet or care for '+stableFriend().name);
    app.querySelector('[data-stable-game="'+choice+'"]')?.focus();return;
   }
  }

  const button=event.target.closest('button');if(!button)return;
  if(button.dataset.tool){
   selectedTool=selectedTool===button.dataset.tool?'':button.dataset.tool;selectedPiece=-1;syncPlaySelection();return
  }
  if(button.dataset.piece!==undefined){
   if(selectedTool&&selectedPiece<0){placeOnSurface(selectedTool,-1,...surfacePoint(event,button));return}
   selectedPiece=Number(button.dataset.piece);selectedTool='';syncPlaySelection();return
  }
  if(button.hasAttribute('data-surface')){
   const piece=selectedPiece;placeOnSurface(selectedTool,piece,...surfacePoint(event,button));return
  }
  if(button.hasAttribute('data-play-toy')){playFinishedToy();return}
  if(button.dataset.toy)pressToy(button.dataset.toy);
  if(button.hasAttribute('data-request-toy'))void requestToy(button);
 });
 app.addEventListener('keydown',event=>{
  const piece=event.target.closest('[data-piece]');
  const offset={ArrowLeft:[-.08,0],ArrowRight:[.08,0],ArrowUp:[0,-.08],ArrowDown:[0,.08]}[event.key];
  if(!piece||!offset)return;
  event.preventDefault();
  const index=Number(piece.dataset.piece),{x,y}=pieces(playState())[index];
  placeOnSurface('',index,x/100+offset[0],y/100+offset[1]);
 });
 app.addEventListener('pointerdown',event=>{
  if(!event.isPrimary||event.button!==0)return;
  const source=event.target.closest('[data-tool],[data-piece]');
  if(!source)return;
  const piece=source.dataset.piece===undefined?-1:Number(source.dataset.piece);
  pointerPlay={source,id:event.pointerId,x:event.clientX,y:event.clientY,key:source.dataset.tool||pieces(playState())[piece].key,piece};
  source.setPointerCapture(event.pointerId);
 });
 app.addEventListener('pointermove',event=>{
  const drag=pointerPlay;
  if(!drag||event.pointerId!==drag.id)return;
  if(!drag.ghost&&Math.hypot(event.clientX-drag.x,event.clientY-drag.y)<7)return;
  if(!drag.ghost){
   drag.ghost=document.createElement('div');drag.ghost.className='play-drag-ghost';
   drag.ghost.innerHTML=playIcon(drag.key);document.body.append(drag.ghost);
  }
  if(route==='stables'&&drag.key==='brush'){
   const stage=app.querySelector('.deer-stage'),point=dropPoint(event,'brush');
   if(point&&point[1]>.35){
    drag.groomed=true;stage.classList.add('brushing');
    stage.style.setProperty('--groom-x',point[0]*100+'%');stage.style.setProperty('--groom-y',point[1]*100+'%');
   }else stage.classList.remove('brushing');
  }
  drag.ghost.style.transform=`translate(${event.clientX}px,${event.clientY}px) translate(-50%,-50%)`;
 },{passive:true});
 app.addEventListener('pointerup',event=>{
  const drag=pointerPlay;if(!drag||drag.id!==event.pointerId)return;
  const point=drag.ghost&&dropPoint(event,drag.key);cancelPlayDrag();
  if(!drag.ghost)return;
  // Pointer capture can dispatch a click back to the supply after a drag.
  const ignoreClick=e=>{e.stopImmediatePropagation();e.preventDefault()};
  app.addEventListener('click',ignoreClick,{capture:true,once:true});
  setTimeout(()=>app.removeEventListener('click',ignoreClick,true),0);
  if(point||drag.groomed){selectedTool='';placeOnSurface(drag.key,drag.piece,...(point||[]))}else message('Try dropping it a little closer.');
 });
 app.addEventListener('pointercancel',cancelPlayDrag);
 app.addEventListener('lostpointercapture',cancelPlayDrag);
}
function surfacePoint(event,button){
 if(!event.detail)return [.54,.46];
 const r=button.closest('.play-target').getBoundingClientRect();
 return [(event.clientX-r.left)/r.width,(event.clientY-r.top)/r.height];
}
function dropPoint(event,key){
 const target=app.querySelector('.play-target');if(!target)return null;
 const r=target.getBoundingClientRect(),x=(event.clientX-r.left)/r.width,y=(event.clientY-r.top)/r.height;
 if(x<-.10||x>1.10||y<-.10||y>1.10)return null;
 if(route==='stables'&&(key==='carrot'||key==='water')&&(x<.53||y>.66))return null;
 return [x,y];
}
