import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {guideMarkup,jumpToGuideRecipient} from '../family-guide-view.js';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const slice=(source,start,end)=>source.slice(source.indexOf(start),source.indexOf(end,source.indexOf(start)));
const E=value=>String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
{
 const plan={todos:[{id:'existing',name:'Wrap gifts',done:false}]};
 const appState={kidActive:false,gifts:[{id:'find1',name:'Science kit',kid:'1'}],thankYouClaims:[{gift_id:'find1',created_at:123,name:'Grandma',giftName:'Science kit',recipient:'1'}]};
 let locked=false;
 const ctx=vm.createContext({appState,window:{Surprises:{enabled:()=>true,unlocked:()=>!locked,adult:()=>true}},holidayPlan:()=>plan,holidayWrite:()=>{},kidName:()=> 'Poppy',escapeHTML:E,confirm:()=>true});
 vm.runInContext(slice(read('index.html'),'function thankYouVisible(){','function holidayTaskMarkup('),ctx);
 let rows=()=>vm.runInContext('thankYouRows()',ctx);
 assert.equal(rows().length,1);
 assert.equal(rows()[0].from,'Grandma');assert.equal(rows()[0].recipient,'Poppy');
 assert.match(vm.runInContext('thankYouSection()',ctx),/Thank Yous · 1 to send/);
 vm.runInContext("thankYouAction('holiday-thank-toggle','ty-claim-find1-123')",ctx);
 assert.equal(plan.todos.length,2);assert.equal(plan.todos[1].private,true);assert.equal(plan.todos[1].visibility,'private');
 assert.equal(rows()[0].done,true);
 vm.runInContext("thankYouAction('holiday-thank-toggle','ty-claim-find1-123')",ctx);
 assert.equal(rows().length,1);assert.equal(rows()[0].done,false);
 vm.runInContext("thankYouAction('holiday-thank-toggle','ty-claim-find1-123')",ctx);
 appState.thankYouClaims=[];
 assert.equal(rows().length,1);assert.equal(rows()[0].done,true);
 vm.runInContext("thankYouAction('holiday-thank-toggle','ty-claim-find1-123')",ctx);
 assert.equal(rows()[0].autoClaim,false);assert.equal(rows()[0].done,false);
 plan.todos.push({id:'manual',kind:'thank-you',private:true,visibility:'private',name:'Sled',from:'Uncle',recipient:'Finn',done:false});
 assert.equal(rows().length,2);
 locked=true;
 assert.equal(rows().length,0);
 assert(!vm.runInContext('thankYouSection()',ctx).includes('Grandma'));
 console.log('PASS: auto claim reminders, completion/reopen, retained completed history, private manual reminders and locked view.');
}
{
 globalThis.thumbnailKey=()=> 'gift';
 const list={
  children:[{id:'1',name:'Poppy',icon:'elf-lilac-girl'},{id:'2',name:'Finn',icon:'elf-green-boy'}],
  profiles:[{id:'1',guideInterests:[{label:'Skating'}],guideColors:[{label:'Lavender'}],clothingSize:'6'}],
  ideas:[
   {id:'p1',recipient:'1',name:'Watercolors',link:'https://example.org/paint',price:18},
   {id:'p2',recipient:'1',name:'Storybook',link:'https://example.org/book'},
   {id:'f1',recipient:'2',name:'Blocks'},
   {id:'s1',recipient:'both',name:'Family game'}
  ],
  bag:[{id:'p1',recipient:'1',name:'Watercolors'},{id:'b1',recipient:'1',name:'Holiday pajamas'}]
 };
 const render=(claims=[],mine=[],preview=false)=>guideMarkup(list,new Set(claims),'2',preview,false,new Set(mine));
 const html=render();
 assert.match(html,/Poppy’s wish list/);assert.match(html,/Finn’s wish list/);assert.match(html,/Shared gifts/);
 assert.equal((html.match(/data-guide-recipient=/g)||[]).length,3);
 assert.equal((html.match(/data-guide-child=/g)||[]).length,3);
 assert.match(html,/No account needed/);assert.match(html,/Favorites &amp; sizes/);assert.match(html,/Skating/);
 assert.match(html,/data-guide-claim="p1"/);assert.match(html,/data-guide-claim="f1"/);assert.match(html,/data-guide-claim="s1"/);
 assert.equal((html.match(/data-guide-gift-id="p1"/g)||[]).length,1); // stale duplicate bag entry ignored
 assert.match(html,/In Santa’s Bag/);assert.match(html,/Holiday pajamas/);
 const claimed=render(['p1','f1'],['p1']);
 assert.match(claimed,/Your claimed gifts \(1\)/);
 assert.match(claimed,/data-guide-undo="p1"/);assert.match(claimed,/You claimed this/);
 assert(!claimed.includes('data-guide-undo="f1"'));
 assert(!claimed.includes('data-guide-claim="p1"'));assert(!claimed.includes('data-guide-claim="f1"'));
 assert.match(claimed,/Claimed by someone else/);assert.match(claimed,/Already covered/);
 assert.match(claimed,/href="https:\/\/example.org\/paint"/); // own claim still supports purchase
 assert.equal((claimed.match(/data-guide-gift-id="p1"/g)||[]).length,1);
 assert.match(render([],[],true),/data-guide-claim="p1" disabled/);
 const focused=[];
 const root={querySelectorAll:()=>[{dataset:{guideRecipient:'2'},scrollIntoView:args=>focused.push(args.block),focus:args=>focused.push(args.preventScroll)}],querySelector:()=>null};
 jumpToGuideRecipient(root,'2');assert.deepEqual(focused,['start',true]);
 console.log('PASS: all recipient lists visible, jump navigation, claim ownership, separate already-covered gifts, deduplication and faithful disabled parent preview.');
}
{
 const src=read('hunt.js'),html=read('hunt.html'),css=read('hunt-play.css');
 const elements=new Map(),details=[];
 const $=id=>{if(!elements.has(id))elements.set(id,{hidden:false,dataset:{},value:'',textContent:'',setAttribute(k,v){this[k]=v},contains:()=>false,querySelectorAll:sel=>id==='quickResults'?(sel.includes('[open]')?details.filter(d=>d.open):sel==='[data-quick-group]'?details:[]):[]});return elements.get(id)};
 const state={playerId:'team',nickname:'Test team',hunt:{mode:'mega',seed:'test'},found:new Set(),picks:[{name:'Snowman',group:'workshop',category:'Characters'},{name:'Red lights',group:'colors',category:'Colors & styles'},{name:'Candy cane',group:'festive-decor',category:'Christmas decorations'}]};
 const patchHuntMarkup=(host,markup)=>{host.markup=markup;if(host!==$("quickResults"))return;details.splice(0,details.length,...[...markup.matchAll(/data-quick-group="([^"]+)"( open)?/g)].map(m=>({dataset:{quickGroup:m[1]},open:!!m[2]})))};
 const ctx=vm.createContext({$,state,megaView:'play',quickAlbumOpen:false,quickRemaining:false,quickUndo:null,quickGroupScope:'',quickGroupStates:new Map(),DEC_GROUPS:[['workshop','Santa’s Workshop'],['colors','Color Quest'],['festive-decor','Christmas Classics & Candy'],['light-show','Light Show']],chapterArtwork:{workshop:'toy',colors:'observatory','festive-decor':'bakery','light-show':'bandstand'},document:{body:{classList:{toggle(){}}},activeElement:{}},waiting:()=>false,canCapture:()=>true,renderPrivateMoments(){},isDecemberMega:()=>false,activeNight:()=>null,personalBoard:()=>null,personalIndices:()=>[0,1,2],patchHuntMarkup,availableBonus:()=>state.finale?.items[0]||null,quickMatches:(c,q)=>c.name.toLowerCase().includes(q.toLowerCase()),decGroupFor:c=>c.group,slugFor:s=>s.toLowerCase(),stickerRarities:{},photoForClue:()=>null,safe:E,captureClueArt:()=> 'sample',renderedHuntMarkup:new Map()});
 vm.runInContext(slice(src,'function quickGroupFor(clue){','function showQuickStatus('),ctx);
 const draw=()=>vm.runInContext('renderQuickHunt()',ctx);
 draw();assert.equal($('quickResults').markup.match(/data-quick-find/g).length,3);
 assert.equal(details.length,3);assert(!details.some(d=>d.open));
 assert.match($('quickResults').markup,/Santa’s Workshop/);assert.match($('quickResults').markup,/0 of 1 found/);
 details[0].open=true;state.found.add(0);draw();assert(details[0].open);assert(!details[1].open);assert.match($('quickResults').markup,/1 of 1 found/);
 assert.equal($('quickNext').hidden,true);assert.equal($('quickAll').hidden,true);assert.equal($('quickPhoto').hidden,true);
 $('quickSearch').value='snow';draw();assert.match($('quickResults').markup,/Snowman/);assert(! $('quickResults').markup.includes('Red lights'));assert(details[0].open);
 $('quickSearch').value='';draw();assert(details[0].open);assert(!details[1].open);
 assert.match(html,/id="simpleFeedOpen"[^>]*aria-describedby="simpleFeedStatus"/);assert.match(html,/feed-illustration[\s\S]*find-bonus-camera\.webp/);
 assert.match(css,/#simpleFeedOpen \.feed-copy/);
 assert.match(src,/\$\('captureMarkWithoutPhoto'\)\.hidden=true/);
 // Bonus remains separate from all regular clue categories/counts, including search.
 state.finale={items:[{id:'unique',title:'Most Unique Find'}],nominated:false};
 draw();
 assert.equal(details.at(-1).dataset.quickGroup,'unique-bonus');
 assert.equal(($('quickResults').markup.match(/data-finale-bonus/g)||[]).length,1);
 assert.equal(($('quickResults').markup.match(/data-quick-find/g)||[]).length,3);
 assert.match($('quickResults').markup,/Bonus award · Choose a photo/);
 assert.match($('quickResults').markup,/data-quick-group="unique-bonus"[\s\S]*find-bonus-camera\.webp/);
 $('quickSearch').value='unique';draw();assert.equal(details.length,1);assert.equal(details[0].dataset.quickGroup,'unique-bonus');assert(details[0].open);assert.equal($('quickEmpty').hidden,true);
 state.finale.nominated=true;draw();assert.match($('quickResults').markup,/Bonus award · Nominated/);
 $('quickSearch').value='';state.finale=null;draw();assert(! $('quickResults').markup.includes('data-quick-group="unique-bonus"'));
 assert.match(src,/includeBonus&&!selected\?`<section class="album-category" data-bonus-category/);

 // Remaining is an in-place, personal progress filter, not a different board.
 assert.match(html,/id="quickShowRemaining"[^>]*aria-pressed="false"/);
 assert.match(html,/id="quickShowAll"[^>]*aria-pressed="true"/);
 ctx.quickRemaining=true;draw();
 assert.equal($('quickRemainingCount').textContent,2);
 assert.equal($('quickShowRemaining')['aria-pressed'],'true');
 assert.equal($('quickShowAll')['aria-pressed'],'false');
 assert(! $('quickResults').markup.includes('Snowman'));
 assert(! $('quickResults').markup.includes('Santa’s Workshop'));
 assert.match($('quickResults').markup,/1 left/);
 $('quickSearch').value='red';draw();assert.equal(details.length,1);assert(details[0].open);
 $('quickSearch').value='snow';draw();assert.equal($('quickEmpty').hidden,false);
 assert.match($('quickEmpty').textContent,/No remaining clues match/);
 $('quickSearch').value='';draw();
 state.found.add(1);draw();assert.equal($('quickRemainingCount').textContent,1);assert(! $('quickResults').markup.includes('Red lights'));
 state.found.delete(1);draw();assert.equal($('quickRemainingCount').textContent,2);assert.match($('quickResults').markup,/Red lights/);
 state.found.add(1);state.found.add(2);draw();assert.equal($('quickRemainingCount').textContent,0);assert.match($('quickEmpty').textContent,/You found every clue/);
 state.finale={items:[{id:'unique',title:'Most Unique Find'}],nominated:false};draw();assert.equal(details.length,1);assert.equal(details[0].dataset.quickGroup,'unique-bonus');
 state.finale.nominated=true;draw();assert.equal(details.length,0);
 ctx.quickRemaining=false;draw();assert.equal(($('quickResults').markup.match(/data-quick-find/g)||[]).length,3);assert(details[0].open);assert.equal($('quickShowAll')['aria-pressed'],'true');
 assert.match($('quickResults').markup,/1 of 1 found/);
 console.log('PASS: one-tap Remaining filter, live count, search, auto-removal, undo, completed categories, bonus nomination and All lights recovery.');
 console.log('PASS: Most Unique Find occupies its own final expandable category, preserves nomination state, is searchable, and never enters regular clue counts.');
 console.log('PASS: expandable illustrated categories, progress, retained open section, search auto-expansion and illustrated photo-feed entry.');
}
{
 const src=read('hunt.js'),calls=[];
 const state={playerId:'team',token:'fictional',hunt:{mode:'mega',playMode:'competition'},found:new Set(),directFound:new Set(),picks:[{name:'Snowman',hint:'A snowy friend'}],photoMode:true};
 let dialog=null,allowed=true;
 const elements=new Map();
 const $=id=>id==='editLight'?dialog:elements.get(id)||{textContent:''};
 const document={createElement(){const d={open:false,innerHTML:'',setAttribute(){},showModal(){this.open=true},close(){this.open=false;this.onclose()},remove(){dialog=null},querySelectorAll(){return []}};return d},body:{append(d){dialog=d}}};
 const ctx=vm.createContext({state,$,document,room:'fictional-room',safe:E,activeNight:()=>null,captureScope:()=> 'fictional-scope',waiting:()=>false,canCapture:()=>allowed,ownedCluePhotos:()=>[],captureClueArt:()=> 'sample',openClueAlbum:(i,others)=>calls.push(['others',i,others]),openPhotoCapture:i=>calls.push(['photo',i]),collectSticker:i=>{calls.push(['collect',i]);state.found.add(i);state.directFound.add(i)},toggleFind:i=>{calls.push(['remove',i]);state.found.delete(i)},clearQuickStatus(){},changePhoto(){}});
 vm.runInContext(slice(src,'function editLight(index){',"$('quickResults').onclick"),ctx);
 const open=()=>{vm.runInContext('playSticker(0)',ctx);assert(dialog?.open);return dialog.innerHTML};
 const click=attr=>{const d=dialog;d.onclick({target:{closest:()=>({disabled:false,hasAttribute:key=>key===attr,dataset:{}})}})};
 let markup=open();assert.match(markup,/Add with photo/);assert.match(markup,/Add without photo/);assert.match(markup,/View others’ finds/);
 assert.equal((markup.match(/data-(add|check|others) /g)||[]).length,3);
 click('data-add');assert.deepEqual(calls.pop(),['photo',0]);assert(!state.found.has(0));
 open();click('data-others');assert.deepEqual(calls.pop(),['others',0,true]);assert(!state.found.has(0));
 open();click('data-check');assert.deepEqual(calls.pop(),['collect',0]);assert(state.found.has(0));
 markup=open();assert.match(markup,/Remove checkmark/);click('data-check');assert.deepEqual(calls.pop(),['remove',0]);assert(!state.found.has(0));
 allowed=false;state.photoMode=false;markup=open();assert.match(markup,/data-add disabled/);assert.match(markup,/Photos aren’t enabled for this hunt/);dialog.close();
 state.hunt.ended=true;markup=open();assert.match(markup,/data-check disabled/);assert(!markup.includes('data-others disabled'));dialog.close();
 state.hunt.playMode='solo';state.hunt.ended=false;markup=open();assert.match(markup,/data-others disabled/);dialog.close();
 console.log('PASS: clue actions route independently to photo capture, manual collect/removal and others-only album; classic, solo and archived restrictions preserved.');
}
{
 const src=read('hunt.js'),elements=new Map();
 const $=id=>{if(!elements.has(id))elements.set(id,{textContent:'',innerHTML:'',open:false,showModal(){this.open=true}});return elements.get(id)};
 const own={id:'own',playerId:'me',clueIndex:0,shared:true,createdAt:1};
 const other={id:'other',playerId:'friend',clueIndex:0,shared:true,createdAt:2};
 const privatePhoto={id:'private',playerId:'friend',clueIndex:0,shared:false,createdAt:3};
 const different={id:'different',playerId:'friend',clueIndex:1,shared:true,createdAt:4};
 const revoked={id:'revoked',playerId:'friend',clueIndex:0,shared:true,createdAt:5};
 const state={playerId:'me',token:'fictional',hunt:{playMode:'competition'},picks:[{name:'Snowman'}],photos:[own,other,privatePhoto,different,revoked],photoUrls:{own:'my.jpg',other:'friend.jpg',private:'private.jpg',different:'different.jpg',revoked:'revoked.jpg'},leaders:[{id:'me',nickname:'Our team',finds:[0]},{id:'friend',nickname:'Elf team',finds:[0]}],found:new Set([0])};
 const ctx=vm.createContext({$,state,room:'fictional',safe:E,activeNight:()=>null,captureScope:()=> 'fictional',photoTeamName:p=>state.leaders.find(t=>t.id===p.playerId)?.nickname,cacheHuntPhoto:async id=>{if(id==='revoked')revoked.shared=false}});
 vm.runInContext(slice(src,'function cluePhotos(index){',"$('huntBoard').addEventListener('click',event=>"),ctx);
 await vm.runInContext('openClueAlbum(0,true)',ctx);
 assert.equal($('clueAlbumTeams').textContent,'Found by Elf team');
 assert.match($('clueAlbumPhotos').innerHTML,/friend.jpg/);
 assert(!/my.jpg|private.jpg|different.jpg|revoked.jpg/.test($('clueAlbumPhotos').innerHTML));
 console.log('PASS: others’ clue album excludes your team, private, unrelated and newly unshared photos.');
}
{
 const src=read('hunt.js'),html=read('hunt.html');
 const nativePicker=html.match(/<input id="cluePhotoPicker"[^>]+>/)?.[0];
 assert(nativePicker?.includes('accept="image/*"'));
 assert(!/\b(?:capture|multiple)\b/.test(nativePicker)); // iOS chooses camera or library, not a forced camera or multi-picker
 assert(html.indexOf('id="cluePhotoPicker"')<html.indexOf('id="photoComposer"'));
 const state={token:'fictional',activeNightId:'night1',picks:[{name:'Snowman'},{name:'Candy cane'}],photoBusy:false};
 const log=[],opener={isConnected:true,focus:()=>log.push('focus')};
 const picker={value:'',files:[],click:()=>log.push('native picker')},toast={hidden:false};
 const captureSheet={open:false,showModal(){this.open=true;log.push('preview')}};
 const photo={type:'image/jpeg',name:'fictional-photo.jpg'};
 const ctx=vm.createContext({state,captureSheet,$:id=>id==='cluePhotoPicker'?picker:toast,pendingCluePhoto:null,captureDraft:null,captureStatus:'',captureScroll:0,captureOpener:null,scrollY:10,document:{activeElement:opener},canCapture:()=>true,canShareCapture:()=>true,captureScope:()=> 'fictional-room',drawCapture:()=>log.push('draw'),rememberCapture:()=>log.push('persist draft'),crypto:{randomUUID:()=> 'fake-id'}});
 vm.runInContext(slice(src,'function openCaptureSheet(opener','function captureFeedback('),ctx);
 vm.runInContext(slice(src,'function capturePicked(input,opener','async function resizeForHunt('),ctx);
 const start=i=>vm.runInContext('openPhotoCapture('+i+')',ctx);
 const select=()=>{picker.files=[photo];vm.runInContext("cluePhotoPicked($('cluePhotoPicker'))",ctx)};
 const reset=()=>{captureSheet.open=false;ctx.captureDraft=null;picker.files=[];log.length=0};
 start(1);assert.deepEqual(log,['native picker']);assert.equal(captureSheet.open,false);assert.equal(ctx.captureDraft,null);
 vm.runInContext("cancelCluePhotoPick($('cluePhotoPicker'))",ctx);assert.equal(ctx.pendingCluePhoto,null);assert.equal(ctx.captureDraft,null);assert(!captureSheet.open);
 reset();start(1);select();assert.deepEqual(log,['native picker','preview','draw','persist draft']);assert.equal(ctx.captureDraft.known,1);assert.equal(ctx.captureDraft.items[0].indices[0],1);assert.equal(ctx.captureDraft.items[0].file.name,photo.name);assert.equal(ctx.captureDraft.shared,false);
 // A saved photo draft is resumed, never discarded or overwritten by tapping another clue.
 captureSheet.open=false;log.length=0;start(0);assert.deepEqual(log,['preview','draw']);assert.equal(ctx.captureDraft.known,1);assert.match(ctx.captureStatus,/saved photo draft first/);
 reset();start(0);state.activeNightId='night2';select();assert.deepEqual(log,['native picker']);assert.equal(ctx.captureDraft,null);assert(!captureSheet.open);
 state.activeNightId='night1';reset();start(0);picker.files=[{type:'text/plain'}];vm.runInContext("cluePhotoPicked($('cluePhotoPicker'))",ctx);assert.equal(ctx.captureDraft,null);
 console.log('PASS: one direct native image picker, cancel without collection, correct preselected clue, preview only after selection, saved drafts retained, stale context rejected.');
}

{
 // Catalogue versions share exact stable indices, category and rarity with every other clue unchanged.
 for(const file of ['hunt.js','worker.js']){
  const src=read(file),ctx=vm.createContext({});
  vm.runInContext(slice(src,'const DEC_BASE =','function decemberCards')+slice(src,'function decemberCards','\n}\n')+'\n}',ctx);
  for(const seed of ['mega-v3-example','mega-v4-example']){
   const original=vm.runInContext('decemberCards([], '+JSON.stringify(seed)+', true)',ctx);
   const active=vm.runInContext('decemberCards([], '+JSON.stringify(seed)+', false)',ctx);
   assert.equal(active.length,125);
   assert.equal(new Set(active.map(c=>c.name.toLowerCase())).size,125);
   assert.equal(original[73].name,'Holly leaves');
   assert.equal(active[73].name,'Candy cane striped lights');
   assert.equal(original[113].name,'Christmas village');
   assert.equal(active[113].name,'Lights around a garage door');
   for(let i=0;i<125;i++){
    assert.equal(active[i].category,original[i].category);
    assert.equal(active[i].tier,original[i].tier);
    if(i!==73&&i!==113)assert.equal(JSON.stringify(active[i]),JSON.stringify(original[i]));
   }
  }
 }
 assert.match(read('hunt-print.html'),/"name":"Candy cane striped lights"/);
 assert.match(read('hunt-print.html'),/"name":"Lights around a garage door"/);
 console.log('PASS: active and historical 125-clue catalogues differ at exactly the two stable slots, keeping rarity and categories; printable samples updated.');
}
