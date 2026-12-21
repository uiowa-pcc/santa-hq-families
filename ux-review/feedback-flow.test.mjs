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
 const src=read('hunt.js');
 const elements=new Map();
 const $=id=>{if(!elements.has(id))elements.set(id,{hidden:false,dataset:{},value:'',textContent:'',contains:()=>false,querySelectorAll:()=>[]});return elements.get(id)};
 const state={playerId:'team',nickname:'Test team',hunt:{mode:'mega',seed:'test'},found:new Set(),picks:[{name:'Snowman',group:'workshop'},{name:'Red lights',group:'colors'},{name:'Candy cane',group:'festive-decor'}]};
 const ctx=vm.createContext({$,state,megaView:'play',quickAlbumOpen:false,quickUndo:null,document:{body:{classList:{toggle(){}}},activeElement:{}},waiting:()=>false,canCapture:()=>true,renderPrivateMoments(){},isDecemberMega:()=>false,activeNight:()=>null,personalBoard:()=>null,personalIndices:()=>[0,1,2],patchHuntMarkup:(host,markup)=>host.markup=markup,availableBonus:()=>null,quickMatches:(c,q)=>c.name.toLowerCase().includes(q.toLowerCase()),decGroupFor:c=>c.group,slugFor:s=>s.toLowerCase(),stickerRarities:{},photoForClue:()=>null,safe:E,captureClueArt:()=> 'sample',renderedHuntMarkup:new Map()});
 vm.runInContext(slice(src,'function renderQuickHunt(){','function showQuickStatus('),ctx);
 const draw=()=>vm.runInContext('renderQuickHunt()',ctx);
 draw();assert.equal($('quickResults').markup.match(/data-quick-find/g).length,3);
 assert.equal($('quickNext').hidden,true);assert.equal($('quickAll').hidden,true);assert.equal($('quickPhoto').hidden,true);
 $('quickCategory').value='colors';draw();assert.match($('quickResults').markup,/Red lights/);assert(! $('quickResults').markup.includes('Snowman'));
 $('quickCategory').value='';$('quickSearch').value='snow';draw();assert.match($('quickResults').markup,/Snowman/);assert(! $('quickResults').markup.includes('Red lights'));
 console.log('PASS: one sticker grid, single category selection, search and removal of alternate photo shortcut.');
}
