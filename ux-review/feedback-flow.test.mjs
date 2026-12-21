import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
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
 const src=read('family-hq.js');
 const current={ideas:['a','b'],bag:[],shareId:'',claims:[],loaded:true,error:'',includeProductPhotos:false,includePrices:false};
 const appState={gifts:[{id:'a',kid:'1',name:'Puzzle',status:'Idea'},{id:'b',kid:'2',name:'Blocks',status:'Idea'}]};
 const ctx=vm.createContext({E,current,appState,location:{origin:'https://santa.test'},safeLink:()=>'',ico:()=>'',householdGiftRecipients:()=>[{id:'1',name:'Poppy'},{id:'2',name:'Finn'}],configuredChildren:()=>[],settings:{},projectGuide:()=>({profiles:[]}),publishedMode:false,mobilePreview:false,editingProfile:false,chosen:new Set(['1']),options:()=>({})});
 vm.runInContext(slice(src,'function eligible(type)','function editFamilyGift(')+slice(src,'function people(){','async function load()'),ctx);
 assert.equal(vm.runInContext('draft().ideas.join(",")',ctx),'a');
 const markup=()=>vm.runInContext('sharingPage()',ctx);
 assert.match(markup(),/Select all|Clear all/);assert(!markup().includes('Blocks'));
 assert.match(markup(),/Preview list/);
 current.shareId='stable-share';ctx.publishedMode=true;
 assert.match(markup(),/Your wish list is ready/);assert.match(markup(),/Share List/);assert.match(markup(),/Copy Link/);assert.match(markup(),/View Shared List/);assert(!markup().includes('Choose gifts to share'));
 ctx.publishedMode=false;ctx.mobilePreview=true;
 assert.match(markup(),/Update &amp; share/);assert.match(markup(),/Updating keeps the same link/);
 console.log('PASS: wishlist explicit recipient selection, preview, share-ready screen and stable link update.');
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
