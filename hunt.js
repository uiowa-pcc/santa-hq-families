/* Santa HQ guest Christmas lights hunt with original picture examples and an optional shared scoreboard.
   Multiplayer uses anonymous room credentials scoped to ONE hunt, never family account credentials. */
(()=>{
'use strict';

// December Mega v3: stable 125-clue catalogue, any 100 earns completion.
const DEC_BASE = ["Christmas tree","Glowing star","Candy cane","Santa Claus","Snowman","Reindeer","Holiday wreath","Big light-up gift","Christmas elf","Icicle lights","Colorful roof","Gingerbread person","Penguin","Glowing snowflake","Santa sleigh","Pink or purple lights","Giant inflatable","Giant ornament","Nativity scene","Light-up mailbox","","","","","","Music-synced lights","Holiday projector","Chasing light pattern","Light tunnel or arch","Lights spelling a word"];
const DEC_CATS = ["Christmas decorations","Christmas decorations","Christmas decorations","Characters","Characters","Animals & creatures","Christmas decorations","Christmas decorations","Characters","Colors & styles","Holiday scenes","Characters","Animals & creatures","Christmas decorations","Holiday scenes","Colors & styles","Holiday scenes","Christmas decorations","Holiday scenes","Holiday scenes","Characters","Characters","Characters","Characters","Characters","Words, music & effects","Words, music & effects","Words, music & effects","Words, music & effects","Words, music & effects"];
const DEC_EXTRA = [["Minnie Mouse","Characters",1],["Donald Duck","Characters",1],["Goofy","Characters",1],["Pluto","Characters",1],["Stitch","Characters",1],["Bluey","Characters",1],["Bingo (Bluey)","Characters",1],["Hello Kitty","Characters",1],["Charlie Brown","Characters",2],["Woodstock","Characters",2],["Sally Brown","Characters",2],["Max (The Grinch)","Characters",2],["Cindy Lou Who","Characters",2],["Elsa","Characters",2],["Anna","Characters",2],["Jack Skellington","Characters",2],["Grogu (Baby Yoda)","Characters",2],["Minion","Characters",2],["The Nutcracker","Characters",2],["Mrs. Claus","Characters",2],["Buddy the Elf","Characters",2],["The Abominable Snow Monster","Characters",2],["Tigger","Characters",3],["Eeyore","Characters",3],["Scooby-Doo","Characters",3],["Rudolph","Animals & creatures",0],["Polar bear","Animals & creatures",0],["Fox","Animals & creatures",0],["Owl","Animals & creatures",0],["Cardinal","Animals & creatures",0],["Squirrel","Animals & creatures",0],["Rabbit","Animals & creatures",1],["Dog in a Santa hat","Animals & creatures",1],["Cat in a Santa hat","Animals & creatures",1],["Dinosaur","Animals & creatures",1],["Unicorn","Animals & creatures",1],["Dragon","Animals & creatures",2],["Giraffe","Animals & creatures",2],["Elephant","Animals & creatures",2],["Flamingo","Animals & creatures",3],["Christmas stocking","Christmas decorations",0],["Giant bow","Christmas decorations",0],["Light-up bell","Christmas decorations",0],["Holly leaves","Christmas decorations",0],["Mistletoe","Christmas decorations",0],["Christmas candle","Christmas decorations",0],["Light-up lantern","Christmas decorations",0],["Christmas drum","Christmas decorations",1],["Toy soldier","Christmas decorations",1],["Candy cane pathway","Christmas decorations",1],["Gingerbread house","Christmas decorations",1],["Peppermint swirl","Christmas decorations",1],["Light-up lollipop","Christmas decorations",1],["Christmas angel","Christmas decorations",1],["Christmas crown","Christmas decorations",1],["Light-up candy cottage","Christmas decorations",2],["Giant Christmas Light Bulbs","Christmas decorations",2],["Lighted garland","Christmas decorations",2],["Light-up gift stack","Christmas decorations",2],["Light-up snow globe","Christmas decorations",3],["Red lights","Colors & styles",0],["Green lights","Colors & styles",0],["Blue lights","Colors & styles",0],["White lights","Colors & styles",0],["Purple lights","Colors & styles",0],["Pink lights","Colors & styles",0],["Yellow lights","Colors & styles",0],["Two colors together","Colors & styles",0],["Rainbow lights","Colors & styles",1],["Twinkling lights","Colors & styles",1],["Tree in a window","Holiday scenes",0],["Lighted front door","Holiday scenes",0],["Glowing bush","Holiday scenes",0],["Wrapped tree trunk","Holiday scenes",0],["Decorated porch","Holiday scenes",0],["Lighted fence","Holiday scenes",0],["Lighted driveway","Holiday scenes",1],["Lights on a balcony","Holiday scenes",1],["Santa on a roof","Holiday scenes",1],["Reindeer pulling a sleigh","Holiday scenes",1],["Christmas train","Holiday scenes",1],["Santa workshop","Holiday scenes",2],["North Pole sign","Holiday scenes",2],["Christmas village","Holiday scenes",2],["Lighted bridge","Holiday scenes",3],["JOY in lights","Words, music & effects",0],["NOEL in lights","Words, music & effects",0],["Merry Christmas in lights","Words, music & effects",0],["Happy Holidays in lights","Words, music & effects",0],["Peace Sign","Words, music & effects",1],["Color-changing lights","Words, music & effects",1],["Dancing light tree","Words, music & effects",1],["Laser light dots","Words, music & effects",1],["Animated Santa waving","Words, music & effects",2],["Singing Christmas display","Words, music & effects",2]];
const DEC_TIERS = ["common","common","common","common","common","common","common","common","common","common","common","common","common","common","common","common","common","common","uncommon","uncommon","uncommon","uncommon","uncommon","uncommon","uncommon","rare","uncommon","uncommon","uncommon","uncommon","common","uncommon","uncommon","uncommon","uncommon","uncommon","uncommon","uncommon","uncommon","uncommon","rare","rare","rare","rare","rare","rare","rare","rare","rare","rare","rare","rare","legendary","legendary","legendary","common","common","common","common","common","common","uncommon","uncommon","uncommon","uncommon","uncommon","rare","rare","rare","legendary","common","common","common","common","common","common","common","uncommon","uncommon","uncommon","uncommon","uncommon","uncommon","uncommon","uncommon","rare","rare","rare","rare","legendary","common","common","common","common","common","common","common","common","uncommon","uncommon","common","common","common","common","common","common","uncommon","uncommon","uncommon","uncommon","uncommon","rare","rare","rare","legendary","common","common","common","common","uncommon","uncommon","uncommon","uncommon","rare","rare"];
const DEC_RESERVE = ["Piglet","Rapunzel","SpongeBob SquarePants","Kermit the Frog","Pikachu","Mario","Yoshi","Peppa Pig","Elmo","Chase (PAW Patrol)"];
const decSlug = s=>String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const isDecemberMega = seed=>/^mega-v[34]-/.test(String(seed||''));
const isUniqueMega = seed=>String(seed||'').startsWith('mega-v4-');
const DEC_REPLACEMENTS = {"Pink or purple lights": "Orange lights", "Lights spelling a word": "PEACE in lights", "Toy soldier": "Light-up rocking horse", "Light-up candy cottage": "Lighted bicycle"};
const DEC_UNIQUE_HINTS = {"Orange lights": "Find a display glowing orange.", "PEACE in lights": "Find the word PEACE spelled with lights.", "Light-up rocking horse": "Spot an illuminated rocking horse decoration.", "Lighted bicycle": "Find a bicycle decorated with holiday lights.", "Two colors together": "Find a display using exactly two colors, not three or more.", "Rainbow lights": "Find a display with at least three different colors.", "Giant ornament": "Find one oversized glowing ornament, not an ornament cluster.", "Giant Christmas Light Bulbs": "Look for oversized Christmas light bulbs in a yard or on a house.", "Big light-up gift": "Find a single illuminated wrapped present.", "Light-up gift stack": "Find several illuminated presents stacked together.", "Candy cane": "Find a single candy cane decoration.", "Candy cane pathway": "Find multiple candy canes lining a path.", "Snowman": "Find a generic snowman, not a named character.", "Reindeer": "Find an ordinary reindeer without a red nose.", "Santa sleigh": "Find a sleigh displayed without a team of reindeer.", "Reindeer pulling a sleigh": "Find reindeer attached to a sleigh.", "Holiday projector": "Find projected holiday pictures or shapes, rather than just laser dots.", "Laser light dots": "Find a pattern of tiny projected light dots, not pictures.", "Music-synced lights": "Find lights timed to a song.", "Singing Christmas display": "Find a decoration that appears to sing, with a moving mouth or singing figure.", "Dancing light tree": "Find a tree-shaped display with animated patterns.", "Chasing light pattern": "Find lights that travel in sequence.", "Color-changing lights": "Find bulbs changing their colors over time.", "Twinkling lights": "Find lights that sparkle independently, rather than chasing in sequence.", "Light-up lollipop": "Find a candy decoration on a stick.", "Peppermint swirl": "Find a round peppermint decoration without a stick."};
// These two easier clues occupy the original slots and keep their category and rarity.
const PRACTICAL_CLUES = {
 'Holly leaves': {name:'Candy cane striped lights',hint:'Find red and white lights arranged in candy cane stripes on a post, railing or tree.'},
 'Christmas village': {name:'Lights around a garage door',hint:'Find a garage door outlined with Christmas lights.'}
};
const practicalClue=c=>Object.hasOwn(PRACTICAL_CLUES,c.name)?{...c,...PRACTICAL_CLUES[c.name]}:c;
// The catalogue seed keeps immutable slot IDs and a revision for each host replacement.
function swapPayload(seed){
 try{return JSON.parse(decodeURIComponent(String(seed).split('~')[1]||''))||{}}catch{return {}}
}
function characterSwaps(seed){return swapPayload(seed).clueSwaps||{}}
function catalogRevision(seed){return Math.max(0,...Object.values(characterSwaps(seed)).map(s=>Number(s.revision)||0))}
function staleClues(seed,indices,revision,clues){
 const swaps=characterSwaps(seed),seen=Number(revision)||0;
 return [...new Set(indices)].filter(i=>(swaps[clues?clues[i]?.megaIndex:i]?.revision||0)>seen);
}
function decemberCards(characters=[],seed='',historical=false){
 const unique=isUniqueMega(seed);
 const defaults=['Mickey Mouse','Winnie-the-Pooh','The Grinch','Snoopy','Olaf'];
 const names=DEC_BASE.map((name,i)=>i>=20&&i<=24?(characters[i-20]||defaults[i-20]):(unique?(DEC_REPLACEMENTS[name]||name):name));
 const used=new Set(names.map(decSlug));
 const cards=names.map((name,i)=>({name,category:DEC_CATS[i],tier:DEC_TIERS[i]}));
 for(const [original,category] of DEC_EXTRA){
  let name=unique?(DEC_REPLACEMENTS[original]||original):original;if(used.has(decSlug(name)))name=DEC_RESERVE.find(n=>!used.has(decSlug(n))&&!DEC_EXTRA.some(x=>decSlug(x[0])===decSlug(n)));
  if(!name)throw Error('December clue reserve exhausted');
  used.add(decSlug(name));cards.push({name,category:unique&&name!==original&&!DEC_REPLACEMENTS[original]?'Characters':category,tier:DEC_TIERS[cards.length]});
 }
 if(cards[119]?.name==='Peace Sign')cards[119].hint='Look for a circle of lights with a line down the middle and two branches pointing down.';
 if(unique)for(const card of cards)if(DEC_UNIQUE_HINTS[card.name])card.hint=DEC_UNIQUE_HINTS[card.name];
 // Apply only after the original deck and reserves are assigned; no other slot moves.
 const swaps=characterSwaps(seed);
 return cards.map((card,i)=>{
  const revised=swaps[i];
  if(revised&&typeof revised.name==='string'&&card.category==='Characters')return {...card,name:revised.name,hint:'Find '+revised.name+' as an illuminated holiday decoration.'};
  return !historical&&(i===73||i===113)?practicalClue(card):card;
 });
}

const CLUES=[
 ['Christmas tree','A tree covered in twinkles',0,'lights'],
 ['Glowing star','A star up high',1,'lights'],
 ['Candy cane','A striped candy decoration',2,'decor'],
 ['Santa Claus','Santa waving from a yard',3,'character'],
 ['Snowman','A snowman with a smile',4,'character'],
 ['Reindeer','Look for antlers!',5,'character'],
 ['Holiday wreath','A glowing circle on a door',6,'decor'],
 ['Big light-up gift','A wrapped surprise outdoors',7,'decor'],
 ['Christmas elf','A cheerful helper',8,'character'],
 ['Icicle lights','Lights hanging down like ice',9,'lights'],
 ['Colorful roof','Lights tracing the roof',10,'lights'],
 ['Gingerbread person','A sweet holiday character',11,'character'],
 ['Penguin','A winter friend in a hat',12,'character'],
 ['Glowing snowflake','A sparkly winter shape',13,'lights'],
 ['Santa sleigh','A glowing ride full of gifts',14,'decor'],
 ['Pink or purple lights','A surprise-colored glow',15,'lights']
];
// Mega retains the 16 existing photo clues and adds 14 newer finds.
// Custom images uploaded into hunt-images/ can replace any clue's example art.
const MEGA_NEW=[
 {name:'Giant inflatable',hint:'Find an illuminated, oversized yard inflatable.',tier:'easy',type:'decor',symbol:'WOW',icon:'🎈'},
 {name:'Giant ornament',hint:'A big glowing Christmas bauble or ornament.',tier:'tricky',type:'decor',symbol:'JOY',icon:'🟣'},
 {name:'Nativity scene',hint:'A light-up manger or stable scene.',tier:'tricky',type:'decor',symbol:'STAR',icon:'⭐'},
 {name:'Light-up mailbox',hint:'A mailbox outlined or wrapped in Christmas lights.',tier:'tricky',type:'decor',symbol:'MAIL',icon:'📫'},
 {name:'Mickey Mouse',hint:'An illuminated or projected Mickey Mouse decoration.',tier:'expert',type:'character',symbol:'MICKEY',icon:'◉◉'},
 {name:'Winnie-the-Pooh',hint:'Pooh Bear glowing in a holiday yard display.',tier:'expert',type:'character',symbol:'POOH',icon:'🍯'},
 {name:'The Grinch',hint:'A lit-up or projected Grinch decoration.',tier:'expert',type:'character',symbol:'GRINCH',icon:'😈'},
 {name:'Snoopy',hint:'Snoopy in a holiday light or inflatable display.',tier:'expert',type:'character',symbol:'SNOOPY',icon:'🐾'},
 {name:'Olaf',hint:'The snowman from Frozen as a light-up decoration.',tier:'expert',type:'character',symbol:'OLAF',icon:'⛄'},
 {name:'Music-synced lights',hint:'Find lights that change in time with music.',tier:'expert',type:'effect',symbol:'MUSIC',icon:'🎵'},
 {name:'Holiday projector',hint:'Moving holiday images projected onto a house.',tier:'expert',type:'effect',symbol:'PROJECT',icon:'🎥'},
 {name:'Chasing light pattern',hint:'Lights that appear to race or travel across a display.',tier:'expert',type:'effect',symbol:'MOVE',icon:'✨'},
 {name:'Light tunnel or arch',hint:'Walkway or driveway with an illuminated arch or tunnel.',tier:'expert',type:'effect',symbol:'TUNNEL',icon:'🌈'},
 {name:'Lights spelling a word',hint:'Letters in lights spelling JOY, NOEL, MERRY or another word.',tier:'expert',type:'effect',symbol:'WORDS',icon:'ABC'}
];
const MEGA_ORIGINAL_TIERS=['easy','easy','easy','easy','easy','easy','easy','easy','easy','tricky','tricky','tricky','tricky','tricky','tricky','tricky'];
const MEGA_TIERS=[['easy','Easy finds','Start with the classics'],['tricky','Tricky finds','Look a little closer'],['expert','Expert finds','Rare characters and wow-factor lights']];
// Preserve the exact clue set/order of previously shared #h= hunts.
function legacyCards(huntId){
 const EASY=[
  ['A Christmas tree','A tree all dressed in lights'],['A glowing star','Shining on a tree or roof'],['Red lights','Look for a bright red glow'],
  ['Green lights','Can you spot a green glow?'],['Blue lights','Find something glowing blue'],['White lights','A whole patch of white twinkles'],
  ['A candy cane','A tall striped candy decoration'],['Santa Claus','An outdoor Santa decoration'],['A snowman','A smiling frosty friend'],
  ['A reindeer','Antlers in the yard or lights'],['A wreath','A circle of Christmas cheer'],['A big present','An outdoor gift decoration'],
  ['An inflatable','A giant puffy decoration'],['A light-up window','A glowing window display'],['A glowing roof','Lights outlining a rooftop'],
  ['An elf','A little helper decoration'],['Pink or purple lights','Find a surprise color'],['A lighted doorway','A front door ready for Christmas'],
  ['An ornament','A giant bauble decoration'],['A snowflake','A twinkly winter shape'],['A sleigh','A little sleigh or Santa ride'],
  ['A glowing bush','Lights wrapped in leaves or branches'],['A yard full of lights','Lots of twinkles in one place'],['Two colors together','A display mixing bright colors']
 ];
 const HARD=[...EASY,
  ['Blinking lights','Lights that flash on and off'],['A penguin','A chilly bird decoration'],['An icicle shape','Dangling light-up icicles'],
  ['A light tunnel','A walkway or arch of lights'],['A gingerbread person','A sweet light-up figure'],['A glowing mailbox','Christmas lights near a mailbox'],
  ['Peace Sign','Look for a circle of lights with a line down the middle and two branches pointing down.'],['A dancing display','Lights that move to music'],['A nativity scene','A glowing stable display'],
  ['A decorated porch','A whole porch dressed up'],['A giant bow','An extra-large holiday ribbon'],['A tree in a window','A lit tree seen from outside']
 ];

 const easy=huntId.startsWith('e_'),items=easy?EASY:HARD,random=rng(huntId);
 const photoFor=name=>{const s=name.toLowerCase();
  if(s.includes('santa'))return 3;if(s.includes('snowman'))return 4;if(s.includes('reindeer'))return 5;
  if(s.includes('elf'))return 8;if(s.includes('gingerbread'))return 11;if(s.includes('penguin'))return 12;
  if(s.includes('candy'))return 2;if(s.includes('wreath'))return 6;if(s.includes('snowflake'))return 13;
  if(s.includes('sleigh'))return 14;if(s.includes('star'))return 1;if(s.includes('icicle'))return 9;
  if(s.includes('gift')||s.includes('present'))return 7;if(s.includes('roof')||s.includes('doorway')||s.includes('window'))return 10;
  if(s.includes('purple')||s.includes('pink'))return 15;if(s.includes('tree')||s.includes('bush'))return 0;return 10;};
 const cards=items.map((v,i)=>({name:v[0],hint:v[1],photo:photoFor(v[0]),type:'legacy',id:i}));
 for(let i=cards.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[cards[i],cards[j]]=[cards[j],cards[i]]}
 return cards.slice(0,easy?9:16);
}
const $=id=>document.getElementById(id);
const safe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const frag=location.hash;
const room=(frag.match(/^#room=([a-f0-9]{32})(?:&|$)/)||[])[1]||'';
const legacy=(frag.match(/^#h=([ef]_[a-f0-9]{24})$/)||[])[1]||'';
const requestedNight=(frag.match(/(?:^|&)night=([a-f0-9]{32})/)||[])[1]||'';
const state={crossCandidates:[],room,legacy,hunt:null,picks:[],photoOverrides:{},playerId:'',token:'',nickname:'',found:new Set(),leaders:[],saving:false,error:'',offline:false,photos:[],photoUrls:{},photoMode:false,photoBusy:false,photoSignature:'',megaPicks:[],megaFound:new Set(),directFound:new Set(),nights:[],nightLeaders:{},nightFound:{},completionYears:{},activeNightId:'',nightRequest:false,resend:false};
const key='santa_hq_hunt_player_v2_'+(room||legacy);
const slugFor=name=>String(name||'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
// The Cloudflare build automatically generates this manifest from the actual
// photo files placed in the repository's hunt-images/ folder. No JS edits needed.
async function loadPhotoOverrides(){
 try{
  const response=await fetch('./hunt-images/manifest.json',{cache:'no-cache'});
  if(!response.ok)return;
  const map=await response.json();
  if(!map||typeof map!=='object'||Array.isArray(map))return;
  for(const [slug,url] of Object.entries(map)){
   if(/^[a-z0-9-]+$/.test(slug)&&typeof url==='string'&&/^\.\/hunt-images\/[a-z0-9-]+\.(?:webp|png|jpe?g)$/.test(url)){
    state.photoOverrides[slug]=url;
   }
  }
 }catch{/* The original clue illustrations remain available offline. */}
}

function rng(seed){let n=2166136261;for(const c of seed)n=Math.imul(n^c.charCodeAt(0),16777619);return ()=>{n+=0x6d2b79f5;let t=n;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296}}
function generate(seed,mode){
 const cards=CLUES.map((x,i)=>({name:x[0],hint:x[1],photo:x[2],type:x[3],id:i}));
 let r=rng(seed);const shuffle=items=>{for(let i=items.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[items[i],items[j]]=[items[j],items[i]]}return items};
 if(mode==='mega'&&isDecemberMega(seed)){
  const old=[...cards,...MEGA_NEW.map((c,i)=>({...c,photo:null,id:16+i}))];
  return decemberCards(state.hunt?.characters,seed,state.hunt?.oldPracticalFinds).map((c,i)=>{const original=old[i];
   if(i===119&&state.hunt?.oldSpiral)c={...c,name:'Lights in a spiral',hint:'A swirl or wrap of twinkles'};
   if(i===86&&state.hunt?.oldCatalog)c={...c,name:'Christmas Ball Cluster',hint:'Find a group of ornaments displayed together.'};
   return {...original,...c,id:i,photo:i<16&&c.name===original.name?original.photo:null,type:i<16?original.type:c.category==='Characters'?'character':c.category==='Animals & creatures'?'character':c.category==='Colors & styles'?'lights':c.category==='Words, music & effects'?'effect':'decor',hint:c.hint||(i>=20&&i<=24?'Find '+c.name+' in a holiday light display.':original?.hint||'Spot '+c.name.toLowerCase()+' in a holiday display.'),icon:original?.icon||'✦'}});
 }
 if(mode==='mega'){
  const originals=cards.map((c,i)=>({...c,tier:MEGA_ORIGINAL_TIERS[i]}));
  let names=Array.isArray(state.hunt?.characters)&&state.hunt.characters.length===5?state.hunt.characters:null;
  const extras=MEGA_NEW.map((c,i)=>{
   if(i>=4&&i<=8&&names){const name=String(names[i-4]||'').slice(0,40);const familiar=MEGA_NEW.find(x=>x.name===name);c={...c,name,hint:'Find '+name+' as a light-up decoration, inflatable or projection.',icon:familiar?.icon||'🎄'};}
   return {...c,photo:null,id:CLUES.length+i,slug:slugFor(c.name)};
  });
  return [...originals,...extras]; // All thirty: ten per difficulty level.
 }
 if(mode==='family')return shuffle(cards);
 // Young kids always get several recognizable Christmas characters to spot.
 return shuffle([...shuffle(cards.filter(x=>x.type==='character')).slice(0,3),...shuffle(cards.filter(x=>x.type!=='character')).slice(0,6)]);
}
function errors(message){state.error=message||'';const el=$('errorBox');el.textContent=state.error;el.hidden=!state.error;}
function loadLocal(){try{
 const saved=JSON.parse(localStorage.getItem(key)||'{}');state.playerId=saved.playerId||'';state.token=saved.token||'';state.nickname=saved.nickname||'';
 if(legacy&&!state.nickname){state.nickname=localStorage.getItem('santa_hq_guest_lights_v1_'+legacy+':name')||'';if(state.nickname)state.playerId='local'}
 state.pendingOps=Array.isArray(saved.pendingOps)?saved.pendingOps:[];state.personalAdventure=saved.personalAdventure&&Array.isArray(saved.personalAdventure.indices)?{theme:String(saved.personalAdventure.theme),indices:[...new Set(saved.personalAdventure.indices.filter(x=>Number.isInteger(x)&&x>=0&&x<state.picks.length))]}:null;state.personalActive=!!saved.personalActive;
 state.completionYears=saved.completionYears&&typeof saved.completionYears==='object'&&!Array.isArray(saved.completionYears)?saved.completionYears:{};
 let found=saved.found||[];
 if(legacy&&state.nickname&&!saved.found){found=JSON.parse(localStorage.getItem('santa_hq_guest_lights_v1_'+legacy+':checks:'+state.nickname.toLowerCase())||'[]')}
 state.found=new Set(found.filter(n=>Number.isInteger(n)&&n>=0&&n<state.picks.length));
 state.megaFound=new Set(state.found);state.directFound=new Set((saved.directFound||found).filter(n=>Number.isInteger(n)&&n>=0&&n<state.picks.length));
 if(saved.nightFound&&typeof saved.nightFound==='object')state.nightFound=Object.fromEntries(Object.entries(saved.nightFound).map(([id,n])=>[id,Array.isArray(n)?n.filter(Number.isInteger):[]]));
 }catch{}}
function store(){try{localStorage.setItem(key,JSON.stringify({playerId:state.playerId,token:state.token,nickname:state.nickname,found:[...(state.megaPicks.length?state.megaFound:state.found)],directFound:[...state.directFound],nightFound:state.nightFound,completionYears:state.completionYears,personalAdventure:state.personalAdventure,personalActive:!!state.personalActive,pendingOps:state.pendingOps||[]}));if(legacy){const b='santa_hq_guest_lights_v1_'+legacy;localStorage.setItem(b+':name',state.nickname);localStorage.setItem(b+':checks:'+state.nickname.toLowerCase(),JSON.stringify([...state.found]))}}catch{}}
function activeNight(){return state.nights.find(n=>n.id===state.activeNightId)||null}
function nightClueIndex(card,index){return Number.isInteger(card.megaIndex)?card.megaIndex:index}
function photoForClue(card,index){return ownedCluePhotos(card,index)[0]}
function ownedCluePhotos(card,index){
 const n=activeNight();const megaIndex=n?card.megaIndex:index;
 return state.photos.filter(p=>!p.teamPhoto&&p.playerId===state.playerId&&(p.nightId?(n&&p.nightId===n.id&&p.clueIndex===index):Number.isInteger(megaIndex)&&p.clueIndex===megaIndex));
}
const joinedKey='santa_hq_joined_lights_v1';
function joinedHunts(){try{const records=JSON.parse(localStorage.getItem(joinedKey)||'[]');return Array.isArray(records)?records.filter(r=>r&&/^[a-f0-9]{32}$/.test(r.id)&&/^[a-f0-9]{64}$/.test(r.token)).slice(0,30):[]}catch{return []}}
function rememberJoined(){if(!room||!state.token||!state.playerId)return;try{const list=joinedHunts().filter(r=>r.id!==room);list.unshift({id:room,token:state.token,nickname:state.nickname,title:state.hunt?.title||'Christmas lights hunt'});localStorage.setItem(joinedKey,JSON.stringify(list.slice(0,30)))}catch{}}
function cardFromClue(c,i){const original=CLUES.find(x=>slugFor(x[0])===slugFor(c.name));const color=['red','green','blue','white','pink','rainbow'].find(n=>slugFor(c.name).startsWith(n+'-'));return {...c,id:i,photo:original?original[2]:null,tier:'night',type:color?'color-'+color:original?original[3]:'decor',icon:'✦'}}
function competitionClues(hunt){
 if(hunt.mode==='standalone')return Array.isArray(hunt.clues)?hunt.clues:[];
 if(hunt.mode==='mega'){
   if(isDecemberMega(hunt.seed))return decemberCards(hunt.characters,hunt.seed,hunt.oldPracticalFinds);
   const names=[...CLUES.map(x=>x[0]),...MEGA_NEW.map(x=>x.name)];
   (hunt.characters||[]).forEach((name,i)=>{if(i<5)names[20+i]=name});
   return names.map(name=>({name}));
 }
 return [];
}
function matchedClue(name,targetName){const a=slugFor(name),b=slugFor(targetName);return a===b}
async function refreshCrossChoices(){
 const container=$('otherHuntChoices');if(!container)return;
 container.hidden=true;container.innerHTML='';state.crossCandidates=[];
 const item=captureDraft?.items[0],index=item?.indices[0],clue=state.picks[index];if(!clue)return;
 const candidates=joinedHunts().filter(r=>r.id!==room).slice(0,12);
 if(!candidates.length)return;
 const accepted=[];
 for(const record of candidates){try{
  const response=await fetch('/api/hunts/'+record.id,{headers:{Authorization:'Bearer '+record.token},cache:'no-store'});
  if(!response.ok)continue;const data=await response.json(),target=data.hunt;
  if(!target||target.pending||target.archived||Date.now()>=target.expiresAt||!data.myProgress)continue;
  const main=competitionClues(target).map((c,i)=>({name:c.name,index:i,nightId:''})).filter(c=>matchedClue(clue.name,c.name));
  const nights=(data.nights||[]).flatMap(n=>(n.clues||[]).map((c,i)=>({name:c.name,index:i,nightId:n.id}))).filter(c=>matchedClue(clue.name,c.name));
  if(!main.length&&!nights.length)continue;
  accepted.push({record,target,main,nights,data});
 }catch{}}
 if(captureDraft?.items[0]!==item||item.indices[0]!==index||!captureSheet.open)return;
 state.crossCandidates=accepted;
 if(!accepted.length)return;
 container.hidden=false;
 container.innerHTML='<strong>Also count this find in another hunt?</strong><small>Copies save privately. You can share them from the other hunt.</small>'+
  accepted.map((c,i)=>`<label><input type="checkbox" data-cross-index="${i}"><span>${safe(c.target.title||c.record.title)} <small>${c.target.photoMode?'Photo + progress':'Progress only'}</small></span></label>`).join('');
}
async function uploadToOtherHunt(item,blob,uploadId){
 const {record,target,main,nights,data}=item;
 const selected=main[0]||nights[0];if(!selected)return;
 // Credentials from a DIFFERENT hunt are required to post to it; invites alone are insufficient.
 if(target.photoMode){
  const form=new FormData();form.append('photo',blob,'hunt-photo.jpg');form.append('clueIndex',String(selected.index));form.append('uploadId',uploadId);form.append('catalogRevision',String(target.catalogRevision||0));
  if(selected.nightId)form.append('nightId',selected.nightId);
  form.append('shared','0');
  const r=await fetch('/api/hunts/'+record.id+'/photos/upload',{method:'POST',headers:{Authorization:'Bearer '+record.token},body:form});
  const result=await r.json();if(!r.ok)throw Error(result.error||'Photo transfer failed');
 }
 if(main.length){
  const found=new Set(data.myProgress.direct||data.myProgress.found||[]);
  found.add(main[0].index);
  const result=await api('/api/hunts/'+record.id+'/progress',{playerToken:record.token,add:[main[0].index],remove:[],catalogRevision:target.catalogRevision||0});
  if(!result.ok)throw Error('Could not count the other hunt');
 }
 // A matching mini hunt in a different Mega competition also earns its nightly point.
 for(const night of nights){
  const found=new Set(data.myProgress.nights?.[night.nightId]||[]);found.add(night.index);
  await api('/api/hunts/'+record.id+'/nights/'+night.nightId+'/progress',{playerToken:record.token,add:[night.index],remove:[],catalogRevision:target.catalogRevision||0});
 }
}
const waiting=()=>!!state.hunt?.pending&&!state.hunt?.archived&&!state.hunt?.ended;
let serverOffset=0;
function syncHuntClock(){if(Number.isFinite(state.hunt?.serverNow))serverOffset=state.hunt.serverNow-Date.now()}
function updateCountdown(){
 const panel=$('huntCountdown');if(!panel)return;panel.hidden=!waiting();document.body.classList.toggle('hunt-waiting',waiting());if(!waiting())return;
 const left=Math.max(0,Math.ceil((state.hunt.startAt-Date.now()-serverOffset)/1000));
 const parts=[Math.floor(left/86400),Math.floor(left%86400/3600),Math.floor(left%3600/60),left%60];
 $('countdownDigits').textContent=parts.map(n=>String(n).padStart(2,'0')).join(' : ');
 $('countdownStart').textContent='Starts '+new Date(state.hunt.startAt).toLocaleString(undefined,{dateStyle:'full',timeStyle:'short'});
 $('countdownMessage').textContent=left===0?'Opening the hunt… checking with Santa HQ.':state.playerId?state.nickname+' is on the list! Come back when the countdown ends.':'Create a team or sign back in before the hunt starts.';
 const roster=$('countdownRoster');
 roster.hidden=state.hunt.playMode==='solo';
 if(roster.hidden)return;
 const teams=state.leaders||[];
 $('countdownTeams').textContent=teams.length?`${teams.length} ${teams.length===1?'team has':'teams have'} joined`:'No teams have joined yet';
 const list=$('countdownTeamList');
 const markup=teams.map(team=>`<li>${teamIcon(team.avatar)}${safe(team.nickname)}</li>`).join('');
 if(list.dataset.rendered!==markup){
  list.innerHTML=markup;
  list.dataset.rendered=markup;
 }
}
let megaView='play',megaInitialized=false,decSearch='';
const huntViewScroll=new Map();
function setMegaView(view){
 const button=view==='more'?$('huntTools'):document.querySelector(`#megaMenu [data-mega-view="${view}"]`);
 if(!button||button.hidden)view='play';
 const switching=megaView!==view;
 if(switching)huntViewScroll.set(megaView,window.scrollY);
 megaView=view;document.body.dataset.megaView=view;
 $('huntTools').textContent=view==='more'?'Back to Hunt':'Tools';
 $('huntTools').setAttribute('aria-expanded',String(view==='more'));
 if(switching&&view==='play')quickAlbumOpen=false;
 renderQuickHunt();
 window.huntMoments?.visibilityChanged();
 if(switching)window.scrollTo(0,huntViewScroll.get(view)??0);
 document.querySelectorAll('#megaMenu [data-mega-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.megaView===view)));
}
$('huntTools').onclick=()=>setMegaView(megaView==='more'?'play':'more');
$('megaMenu').addEventListener('click',e=>{const b=e.target.closest('[data-mega-view]');if(b)setMegaView(b.dataset.megaView)});
function updateMegaMenu(){
 const mega=state.hunt?.mode==='mega'||state.hunt?.mode==='standalone',solo=state.hunt?.playMode==='solo';
 document.body.classList.toggle('hunt-bottom-nav',mega&&!!state.playerId&&!waiting());
 $('huntCaptureShortcut').hidden=true;
 $('huntCaptureFloating').hidden=true;
 document.body.classList.toggle('mega-clean',mega);document.body.classList.toggle('mega-solo',!!solo);
 $('megaMenu').hidden=!mega;$('megaTeamTag').hidden=!mega||!state.playerId;$('megaTeamTag').textContent=state.nickname||'';if(!mega){document.body.dataset.megaView='play';megaView='play';renderQuickHunt();return;}
 const set=(name,hidden)=>{document.querySelector(`#megaMenu [data-mega-view="${name}"]`).hidden=hidden};
 set('scores',solo);set('photos',solo||!state.playerId);$('huntTools').hidden=!state.playerId||waiting();
 if(!megaInitialized){megaInitialized=true;if((state.hunt.ended||new URLSearchParams(frag.slice(1)).get('view')==='scores')&&!solo)megaView='scores'}
 setMegaView(megaView);
}
function renderHuntNav(){
 const el=$('nightNav');if(!el)return;
 if(!state.hunt||state.hunt.mode!=='mega'){el.hidden=true;return}
 el.hidden=false;
 const label=(found,total)=>`${Math.min(new Set(found).size,total)}/${total} found`;
 if(!state.nights.length){el.hidden=true;patchHuntMarkup(el,'');return}
 const options=[{id:'',title:'Mega Hunt',sub:`${state.megaFound.size} found`},...state.nights.map(n=>({id:n.id,title:n.title,sub:label(state.nightFound[n.id]||[],n.clues.length)}))];
 patchHuntMarkup(el,`<details${el.querySelector('details')?.open?' open':''}><summary>Host’s themed challenges</summary><div class="hunt-hq-tabs">${options.map(n=>`<button type="button" data-night-id="${safe(n.id)}" aria-pressed="${!personalBoard()&&n.id===state.activeNightId}"><strong>${safe(n.title)}</strong><small>${safe(n.sub)}</small></button>`).join('')}</div><p class="hunt-hq-note">Matching finds count toward Mega once. Older bonus clues stay in their themed challenge.</p></details>`);
}
const renderedHuntMarkup=new WeakMap();
function patchHuntMarkup(host,markup){
 if(renderedHuntMarkup.get(host)===markup)return;
 const fragment=document.createElement('template');
 fragment.innerHTML=markup.trim().replace(/>\s+</g,'><');
 function update(parent,next){
  for(let i=0;i<next.childNodes.length;i++){
   const incoming=next.childNodes[i],current=parent.childNodes[i];
   if(!current){parent.append(incoming.cloneNode(true));continue}
   if(current.nodeName!==incoming.nodeName){current.replaceWith(incoming.cloneNode(true));continue}
   if(current.nodeType!==Node.ELEMENT_NODE){
    if(current.nodeValue!==incoming.nodeValue)current.nodeValue=incoming.nodeValue;
    continue;
   }
   for(const name of current.getAttributeNames()){
    if(name!=='open'&&!incoming.hasAttribute(name))current.removeAttribute(name);
   }
   for(const {name,value} of incoming.attributes){
    if(name!=='open'&&current.getAttribute(name)!==value)current.setAttribute(name,value);
   }
   update(current,incoming);
  }
  while(parent.childNodes.length>next.childNodes.length)parent.lastChild.remove();
 }
 update(host,fragment.content);
 renderedHuntMarkup.set(host,markup);
}

function selectNight(id){
 if(id&&!state.nights.some(n=>n.id===id))return;
 state.activeNightId=id;if(id)state.personalActive=false;
 const night=activeNight();
 if(night){
  state.picks=night.clues.map((c,i)=>Number.isInteger(c.megaIndex)?{...state.megaPicks[c.megaIndex],megaIndex:c.megaIndex,tier:'night'}:{...c,photo:null,icon:'✨',tier:'night',type:'lights'});
  state.found=new Set(state.nightFound[night.id]||[]);
 }else{state.picks=state.megaPicks;state.found=new Set(state.megaFound)}
 }
function switchNight(id,updateURL=true){
 if(captureDraft?.items.length&&id!==state.activeNightId){openCaptureSheet();$('photoUploadStatus').textContent='Save or discard this draft before switching hunts.';return}
 selectNight(id);
 if(updateURL&&room)history.replaceState(null,'',location.pathname+location.search+'#room='+room+(id?'&night='+id:''));
 renderBoard();renderLeaders();
}
function applyRoomData(data){
 if(!data||!state.hunt)return;
 const boardKey=()=>JSON.stringify([state.hunt&&Object.fromEntries(Object.entries(state.hunt).filter(([key])=>key!=='serverNow')),state.nights,
  state.playerId,state.teamProfile,state.access,state.personalAdventure,state.personalActive,state.awards,state.finale,
  [...state.found].sort(),[...state.directFound].sort(),[...state.megaFound].sort(),state.nightFound,state.completionYears]);
 const scoresKey=()=>JSON.stringify([state.leaders,state.nightLeaders,state.hunt?.ended,state.activeNightId,state.playerId]);
 const before=boardKey(),previousScores=scoresKey();
 const previousHunt=state.hunt;
 state.hunt=data.hunt||state.hunt;
 if(state.hunt.seed!==previousHunt.seed||state.hunt.oldPracticalFinds!==previousHunt.oldPracticalFinds||state.hunt.practicalFindStart!==previousHunt.practicalFindStart){
  if(isDecemberMega(state.hunt.seed))state.megaPicks=generate(state.hunt.seed,state.hunt.mode);
  else if(state.hunt.mode==='standalone')state.megaPicks=state.hunt.clues.map(cardFromClue);
 }
 syncHuntClock();state.finale=data.finale;state.awards=data.awards||[];state.leaders=data.leaders||[];state.nights=Array.isArray(data.nights)?data.nights:[];state.nightLeaders=data.nightLeaders||{};
 if(state.token&&!data.myProgress){const listed=state.leaders.some(entry=>entry.id===state.playerId);clearPlayer();errors(listed?'Resume your hunt using your team name and PIN.':'This entry is no longer in the competition.');}
 if(data.myProgress){
   state.teamProfile=data.teamProfile;
   state.momentsActivity=Number(data.momentsActivity)||0;
   state.access=data.access||{};
   if(state.access.pinSet&&!state.adventureSaving){state.personalAdventure=state.access.adventure||null;state.completionYears={...state.completionYears,...state.access.completions};if(!state.personalAdventure)state.personalActive=false;}

   state.megaFound=new Set(data.myProgress.found||[]);
   state.directFound=new Set(data.myProgress.direct||[]);
   for(const [id,found] of Object.entries(data.myProgress.nights||{}))state.nightFound[id]=found;
 }
 if(state.activeNightId&&!state.nights.some(n=>n.id===state.activeNightId))state.activeNightId='';
 selectNight(state.activeNightId);
 if(before!==boardKey()){store();renderBoard()}
 if(previousScores!==scoresKey())renderLeaders();
}
async function fetchRoom(signal){
 const response=await fetch('/api/hunts/'+room,{headers:state.token?{'Authorization':'Bearer '+state.token}:{},cache:'no-store',signal});
 const data=await response.json();if(!response.ok)throw Error(data.error||'Cannot load the competition');
 return data;
}
$('nightNav')?.addEventListener('change',e=>{if(e.target.id==='personalTheme')personalChoice=e.target.value});
$('nightNav')?.addEventListener('click',event=>{const b=event.target.closest('[data-night-id]');if(b){state.personalActive=false;store();setMegaView('play');quickAlbumOpen=false;quickMode='suggestions';$('quickSearch').value='';$('quickCategory').value='';switchNight(b.dataset.nightId||'');return}if(event.target.closest('[data-personal-start]')){startPersonal(personalChoice);return}if(event.target.closest('[data-personal-resume]')){state.personalActive=true;store();setMegaView('play');switchNight('')}});
const stickerRarities={common:['Common','●'],uncommon:['Uncommon','✦'],rare:['Rare','◆'],legendary:['Legendary','✶']};
const coordinatedFinds=new Set(['christmas-gnome','peace-sign','giant-christmas-light-bulbs','christmas-tree','glowing-star','candy-cane','santa-claus','snowman','reindeer','holiday-wreath','big-light-up-gift','christmas-elf','icicle-lights','colorful-roof','gingerbread-person','penguin','glowing-snowflake','santa-sleigh','pink-or-purple-lights',
 'giant-inflatable','giant-ornament','nativity-scene','light-up-mailbox','music-synced-lights','holiday-projector','chasing-light-pattern','light-tunnel-or-arch',
 'light-up-bell','light-up-snow-globe','giant-bow','christmas-stocking','mistletoe','holly-leaves','candy-cane-striped-lights','lights-around-a-garage-door','peppermint-swirl','orange-lights']);
const cameraMarker='<span class="sticker-camera" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 7h4l2-3h6l2 3h4v13H3z"/><circle cx="12" cy="13" r="3"/></svg></span>';
function card(c,i,hidden=false){
 const slug=slugFor(c.name);
 const coordinated=coordinatedFinds.has(slug)?'./village-art/find-'+slug+'.webp':'';
 const example=state.photoOverrides[slug]||(slug==='the-abominable-snow-monster'?state.photoOverrides.bumble:'')||'';
 const myPhoto=photoForClue(c,i);
 const mySrc=myPhoto&&state.photoUrls[myPhoto.captureId||myPhoto.id];
 const fallback='./village-art/'+(chapterArtwork[decGroupFor(c)]||'arch')+'.webp';
 const art=mySrc||coordinated||example||fallback;
 const image=`<span class="sticker-art"><img class="custom-hunt-photo ${mySrc?'sticker-player-photo':coordinated?'village-sticker':'sticker-example'}" src="${safe(art)}" data-fallback="${fallback}" ${myPhoto&&!mySrc?`data-owned-photo="${safe(myPhoto.id)}"`:''} alt="" loading="lazy" decoding="async"></span>`;
 const found=state.found.has(i);
 const tier=Object.hasOwn(stickerRarities,c.tier)?c.tier:'';
 const rarity=stickerRarities[tier];
 const content=`${image}<span class="content"><strong>${safe(c.name)}</strong>${c.hint?`<small>${safe(c.hint)}</small>`:''}</span>${rarity?`<span class="sticker-rarity"><span aria-hidden="true">${rarity[1]}</span> ${rarity[0]}</span>`:''}${found?'<span class="sticker-check" aria-hidden="true">✓</span>':''}`;
 const label=`${safe(c.name)}${rarity?', '+rarity[0]:''}`;
 const control=`<button type="button" class="sticker-tap" data-play-sticker="${i}" aria-label="${label}${found?', collected':''}, find options">${content}</button>`;
 return `<article class="find sticker album-sticker ${found?'found':''}" ${hidden?'hidden':''} data-spot="${i}" data-rarity="${tier}">${control}</article>`;
}
// Presentation only: group by the actual clue name; never change saved clue indices.
const DEC_GROUPS=[["workshop","Santa’s Workshop","Christmas friends, presents and toys"],["disney","Disney Night","Disney, Pixar and Star Wars favorites"],["stories","Storybook & TV Favorites","Peanuts, Bluey, the Grinch and more"],["animals","Christmas Critters","Animals, pets and magical creatures"],["festive-decor","Christmas Classics & Candy","Ornaments, holiday symbols and sweet treats"],["neighborhood","Neighborhood Glow","Houses, trees, yards and big holiday displays"],["colors","Color Quest","Colors, twinkles and light styles"],["light-show","Light Show & Messages","Glowing words, music, motion and effects"]];
const decNamedGroups={
 classic:['Santa Claus','Snowman','Christmas elf','Gingerbread person','Mrs. Claus','The Nutcracker','Buddy the Elf','The Abominable Snow Monster','Bumble','Frosty the Snowman','Gingerbread Man','Rudolph','Reindeer'],
 disney:['Mickey Mouse','Minnie Mouse','Donald Duck','Goofy','Pluto','Winnie-the-Pooh','Winnie-the-Pooh and Piglet','Piglet','Tigger','Eeyore','Olaf','Elsa','Anna','Stitch','Jack Skellington','Zero (Nightmare Before Christmas)','Grogu (Baby Yoda)','The Mandalorian','Rapunzel','Simba'],
 candy:['Candy cane','Candy cane pathway','Gingerbread house','Peppermint swirl','Light-up lollipop','Light-up candy cottage'],
 home:['Colorful roof','Tree in a window','Lighted front door','Glowing bush','Wrapped tree trunk','Decorated porch','Lighted fence','Lighted driveway','Lights on a balcony','Light-up mailbox','Christmas tree'],
 words:['PEACE in lights','Lights spelling a word','JOY in lights','NOEL in lights','Merry Christmas in lights','Happy Holidays in lights']
};
const decNamedGroupMap=new Map(Object.entries(decNamedGroups).flatMap(([group,names])=>names.map(name=>[decSlug(name),group])));
function legacyDecGroupFor(c){return decNamedGroupMap.get(decSlug(c.name))||({'Characters':'stories','Animals & creatures':'animals','Christmas decorations':'decor','Colors & styles':'colors','Holiday scenes':'scenes','Words, music & effects':'effects'}[c.category])||'decor'}

// The same eight pools power both Mega sections and new mini hunts. Old theme IDs stay playable.
const workshopExtras=new Set(['Big light-up gift','Light-up gift stack','Christmas drum','Light-up rocking horse','Toy soldier','Lighted bicycle'].map(decSlug));
function decGroupFor(c){
 const old=legacyDecGroupFor(c);
 if(old==='classic'||(old==='decor'&&workshopExtras.has(decSlug(c.name))))return 'workshop';
 if(old==='decor'||old==='candy')return 'festive-decor';
 if(old==='home'||old==='scenes')return 'neighborhood';
 if(old==='words'||old==='effects')return 'light-show';
 return old;
}
const ACTIVE_THEME_DEFS=[["workshop","Santa’s Workshop","workshop"],["disney","Disney Night","disney"],["stories","Storybook & TV Favorites","stories"],["animals","Christmas Critters","animals"],["festive-decor","Christmas Classics & Candy","festive-decor"],["neighborhood","Neighborhood Glow","neighborhood"],["colors","Color Quest","colors"],["light-show","Light Show & Messages","light-show"],["random","Surprise Me","*"]];
const LEGACY_THEME_DEFS=[["christmas-friends","Christmas Friends","classic"],["classic","Christmas Classics","decor"],["candy","Candyland","candy"],["home","Neighborhood Glow","home"],["scenes","North Pole Adventure","scenes"],["words","Merry Messages","words"],["effects","Light Show Night","effects"]];
const THEME_DEFS=[...ACTIVE_THEME_DEFS,...LEGACY_THEME_DEFS];
function chooseThemeCards(cards,theme,seed,found=[],prior=[]){
 const def=THEME_DEFS.find(x=>x[0]===theme);if(!def)return [];
 const pool=cards.map((c,index)=>({...c,megaIndex:index})).filter(c=>def[2]==="*"||(LEGACY_THEME_DEFS.includes(def)?legacyDecGroupFor(c):decGroupFor(c))===def[2]);
 let h=2166136261;for(const c of String(seed))h=Math.imul(h^c.charCodeAt(0),16777619);
 const rand=()=>{h+=0x6d2b79f5;let t=h;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296};
 for(let i=pool.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
 const f=new Set(found),p=new Set(prior);pool.sort((a,b)=>Number(f.has(a.megaIndex))-Number(f.has(b.megaIndex))||Number(p.has(a.megaIndex))-Number(p.has(b.megaIndex)));
 return pool.slice(0,8);
}
let personalChoice='disney';
function personalBoard(){const p=state.personalAdventure;return !activeNight()&&state.personalActive&&isDecemberMega(state.hunt?.seed)&&p&&Array.isArray(p.indices)&&p.indices.length?p:null}
function personalIndices(){return personalBoard()?.indices||state.picks.map((_,i)=>i)}
function startPersonal(theme){
 if(waiting()||!state.playerId||state.hunt?.archived||!isDecemberMega(state.hunt?.seed))return;
 const previous=state.personalAdventure;if(previous?.indices?.some(i=>!state.megaFound.has(i))&&!confirm('Start a new themed adventure? Your Mega finds and photos stay saved, but this replaces your current adventure.'))return;
 const prior=previous?.theme===theme?previous.indices:[];
 const chosen=chooseThemeCards(state.megaPicks,theme,Date.now()+Math.random(),[...state.megaFound],prior);
 if(!chosen.length)return;
 state.personalAdventure={theme,indices:chosen.map(c=>c.megaIndex)};state.personalActive=true;store();setMegaView('play');switchNight('');void syncAdventure(true);
}

const categoryKey=key+':album-category';
 let albumPage='index';
 try{const previous=localStorage.getItem(categoryKey);if(DEC_GROUPS.some(([id])=>id===previous))albumPage=previous}catch{}

function openAlbumPage(page,focus=true){
 albumPage=page;
 if(DEC_GROUPS.some(([id])=>id===page))try{localStorage.setItem(categoryKey,page)}catch{}
 renderBoard();
 if(focus)($('albumPageTitle')||$('albumIndexTitle'))?.focus({preventScroll:false});
}
const chapterArtwork={workshop:'toy',disney:'castle',stories:'storybook',animals:'woods','festive-decor':'bakery',neighborhood:'arch',colors:'observatory','light-show':'bandstand'};
function availableBonus(){
 const f=state.finale;
 return f&&!activeNight()&&!personalBoard()&&!state.hunt.archived&&!state.hunt.ended&&f.phase==='waiting'&&!f.resolved&&f.items.find(a=>a.id==='unique'&&a.on);
}
function renderDecemberGroups(){
 const bonus=availableBonus();
 const includeBonus=bonus&&!state.decRarity&&(!state.decRemaining||!state.finale.nominated)&&quickMatches({name:bonus.title,hint:'most unique find bonus unusual creative photo'},decSearch);
 const board=$('huntBoard'),entries=state.picks.map((c,i)=>({c,i}));
 const groups=DEC_GROUPS.map(([key,title])=>({key,title,entries:entries.filter(x=>decGroupFor(x.c)===key)})).filter(g=>g.entries.length);
 const selected=decSearch?null:groups.find(g=>g.key===albumPage);
 const filtered=!!state.decRarity||!!state.decRemaining||!!decSearch;
 const matches=({c,i})=>(!decSearch||[c.name,c.category,groups.find(g=>g.key===decGroupFor(c))?.title].some(v=>String(v||'').toLowerCase().includes(decSearch)))&&(!state.decRarity||c.tier===state.decRarity)&&(!state.decRemaining||!state.found.has(i));
 const onIndex=albumPage==='index'&&!filtered;
 const chapterProgress=selected?selected.entries.filter(({i})=>state.found.has(i)).length+' / '+selected.entries.length+' found':'';
 patchHuntMarkup(board,`<div class="album-page-header">
  ${onIndex?`<div><p class="album-kicker">Collector’s album</p><h2 id="albumIndexTitle" tabindex="-1">Browse chapters</h2></div><button type="button" class="album-link" data-album-page="all">View all by category →</button>`:
  `<div class="album-chapter-heading"><button type="button" class="album-return" data-album-page="index">← All chapters</button><div class="album-chapter-title"><h2 id="albumPageTitle" tabindex="-1">${safe(selected?.title||(decSearch?'Search results':'All finds by category'))}</h2>${selected?'<span class="album-chapter-progress">'+chapterProgress+'</span>':''}</div></div>`}
 </div>
 ${onIndex?`<nav class="village-chapter-tabs" aria-label="Album chapter tabs">${groups.map(g=>`<button type="button" data-album-page="${g.key}" aria-label="${safe(g.title)}"><img src="./village-art/${chapterArtwork[g.key]}.webp" alt=""></button>`).join('')}</nav>
 <div class="album-index village-open-book"><picture><source media="(max-width: 650px)" srcset="./village-art/open-mobile.webp"><img src="./village-art/open.webp" alt=""></picture>${groups.map(g=>{
  const count=g.entries.filter(x=>state.found.has(x.i)).length;
  return `<button class="album-collection" type="button" data-album-page="${g.key}" data-theme="${g.key}">
   <img class="village-chapter-art" src="./village-art/${chapterArtwork[g.key]}.webp" alt="">
   <span class="album-collection-name">${safe(g.title)}</span>
   <span class="album-collection-count">${count} / ${g.entries.length} lights found</span>

  </button>`;
 }).join('')}</div>`:''}

 ${groups.map(group=>{
  const shown=group.entries.some(matches);
  return `<section class="album-category" ${onIndex||!shown||(selected&&selected!==group)?'hidden':''}>
   ${selected?'':`<h3>${safe(group.title)}</h3>`}
   <div class="album-canvas">${group.entries.map(item=>card(item.c,item.i,!matches(item))).join('')}</div>
  </section>`;
 }).join('')}
 ${includeBonus&&!selected?`<section class="album-category" data-bonus-category><h3>Most Unique Find</h3><div class="album-canvas"><article class="find sticker album-sticker ${state.finale.nominated?'found':''}"><button type="button" class="sticker-tap" data-finale-bonus><span class="sticker-art"><img src="./village-art/find-bonus-camera.webp" alt=""></span><strong>${safe(bonus.title)}</strong>${state.finale.nominated?'<span class="sticker-check">✓</span>':''}</button></article></div></section>`:''}
 ${!onIndex&&!(includeBonus&&!selected)&&!entries.some(x=>(!selected||decGroupFor(x.c)===selected.key)&&matches(x))?`<p class="album-empty">${filtered?'No lights match these filters.':'No lights in this collection.'}</p>`:''}`);
}
$('huntBoard').addEventListener('click',e=>{
 const b=e.target.closest('[data-album-page]');
 if(b){if(decSearch){decSearch='';$('decSearch').value=''}openAlbumPage(b.dataset.albumPage);}
});

function renderFinale(){
 const el=$('huntFinale'),h=state.hunt;if(!el)return;
 el.hidden=h?.mode!=='mega'||h.playMode==='solo'||(!h.ended&&!state.finale&&!h.awardHost);
 const note=$('huntEndedNote');
 note.hidden=!(h?.archived||h?.endAt);
 if(h?.ended)note.textContent='The Mega Hunt is over! Final scores are locked. You can still revisit your finds and photos.';
 else if(h?.archived)note.textContent='This hunt is archived. Scores and pictures are read-only.';
 else if(h?.endAt)note.textContent='Hunt ends '+new Date(h.endAt).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'})+' (local time).';
 if(el.hidden)return;
 const artwork={champion:'cup',treasure:'rosette',explorer:'pennant'};
 if(!h.ended){
  const f=state.finale;
  const label=f?.updated?'Awards updated':f?.mode==='surprise'?'Surprise Awards':'Awards';
  el.innerHTML=(f?'<button type="button" class="btn white" data-finale-open>'+label+'</button>':'')+
   (h.awardHost&&!h.archived?'<button type="button" class="btn primary" data-finale-host="'+room+'">Hunt Settings · Awards</button>':'');
  return;
 }
 if(state.finale){
  el.innerHTML=window.MegaAwards.shelf(state.finale.items,state.awards)+'<button class="btn primary" data-finale-open>Finale &amp; voting</button>';
  return;
 }
 const awards=state.awards||[];
 el.innerHTML=`<h2>Trophy Shelf</h2>${awards.length?`<div class="village-shelf"><img src="./village-art/empty-shelf.webp" alt=""><div class="finale-grid">${awards.map(a=>`<article class="finale-award" data-award="${safe(a.id)}">${artwork[a.id]?`<img class="village-prize" src="./village-art/${artwork[a.id]}.webp" alt="">`:''}<div class="award-caption"><h3>${safe(a.title)}</h3><p>${safe(a.description)}</p><span class="award-winner">${a.winners.map((name,index)=>teamIcon(a.winnerAvatars?.[index])+safe(name)).join(' &amp; ')}</span><span class="award-score">${a.score} ${safe(a.unit)}</span></div></article>`).join('')}</div></div>`:'<p>No competitive awards were earned in this hunt.</p>'}`;

}
const teamIconArt={
 'snowman':['Snowman','./village-art/find-snowman.webp'],
 'penguin':['Penguin','./village-art/find-penguin.webp'],
 'gingerbread-person':['Gingerbread Cookie','./village-art/find-gingerbread-person.webp'],
 'peppermint-swirl':['Peppermint Swirl','./village-art/find-peppermint-swirl.webp'],
 'snow-globe':['Snow Globe','./village-art/find-light-up-snow-globe.webp'],
 'santa-sleigh':['Santa’s Sleigh','./village-art/find-santa-sleigh.webp'],
 'santa-claus':['Santa','./village-art/find-santa-claus.webp'],
 'christmas-elf':['Christmas Elf','./village-art/find-christmas-elf.webp'],
 'candy-cane':['Candy Cane','./village-art/find-candy-cane.webp'],
 'christmas-tree':['Christmas Tree','./village-art/find-christmas-tree.webp'],
 'holiday-wreath':['Holiday Wreath','./village-art/find-holiday-wreath.webp'],
 'big-light-up-gift':['Wrapped Gift','./village-art/find-big-light-up-gift.webp']
};
const legacyTeamIcons={star:'Star',deer:'Reindeer',bell:'Bell',horse:'Rocking horse',bow:'Ribbon',carrot:'Snowman carrot'};
for(const [id,label] of Object.entries(legacyTeamIcons))teamIconArt[id]=[label,`./kid-art/${id}.webp`];
const lightCharacterNames={
 "bluey":"Bluey",
 "bingo-bluey":"Bingo",
 "snoopy":"Snoopy",
 "woodstock":"Woodstock",
 "charlie-brown":"Charlie Brown",
 "sally-brown":"Sally Brown",
 "the-grinch":"The Grinch",
 "cindy-lou-who":"Cindy Lou Who",
 "max-the-grinch":"Max",
 "frosty-the-snowman":"Frosty",
 "rudolph":"Rudolph",
 "buddy-the-elf":"Buddy the Elf",
 "bumble":"Bumble",
 "mrs-claus":"Mrs. Claus",
 "the-nutcracker":"The Nutcracker",
 "mickey-mouse":"Mickey Mouse",
 "minnie-mouse":"Minnie Mouse",
 "donald-duck":"Donald Duck",
 "goofy":"Goofy",
 "pluto":"Pluto",
 "olaf":"Olaf",
 "elsa":"Elsa",
 "anna":"Anna",
 "rapunzel":"Rapunzel",
 "stitch":"Stitch",
 "simba":"Simba",
 "winnie-the-pooh":"Winnie the Pooh",
 "piglet":"Piglet",
 "tigger":"Tigger",
 "eeyore":"Eeyore",
 "grogu-baby-yoda":"Grogu",
 "the-mandalorian":"The Mandalorian",
 "jack-skellington":"Jack Skellington",
 "zero-nightmare-before-christmas":"Zero",
 "hello-kitty":"Hello Kitty",
 "peppa-pig":"Peppa Pig",
 "chase-paw-patrol":"Chase",
 "marshall-paw-patrol":"Marshall",
 "elmo":"Elmo",
 "oscar-the-grouch":"Oscar the Grouch",
 "kermit-the-frog":"Kermit",
 "scooby-doo":"Scooby-Doo",
 "spongebob-squarepants":"SpongeBob",
 "patrick-star":"Patrick Star",
 "minion":"Minion",
 "mario":"Mario",
 "pikachu":"Pikachu",
 "yoshi":"Yoshi"
};
function teamIcon(id,picker=false){
 const character=id?.startsWith('lights:')?id.slice(7):'';
 const art=character?state.photoOverrides[character]:Object.hasOwn(teamIconArt,id)?teamIconArt[id][1]:'';
 return art?`<img class="team-icon${character?' team-icon-character':''}" src="${art}" alt=""${picker?' loading="lazy"':''}>`:'';
}
let profileOwner='',profileRequest=false;
function addTeamMember(name=''){
 const list=$('teamMembers');
 if(list.children.length>=10)return;
 const row=document.createElement('div'),input=document.createElement('input'),remove=document.createElement('button');
 row.className='team-member-row';
 input.maxLength=24;input.value=name;input.setAttribute('aria-label','Team member '+(list.children.length+1));
 remove.type='button';remove.className='btn white';remove.textContent='Remove';
 remove.setAttribute('aria-label','Remove '+(name||'this team member'));
 input.addEventListener('input',()=>remove.setAttribute('aria-label','Remove '+(input.value||'this team member')));
 remove.addEventListener('click',()=>{
  row.remove();$('addTeamMember').disabled=false;
  (list.querySelector('input')||$('addTeamMember')).focus();
 });
 row.append(input,remove);list.append(row);
 $('addTeamMember').disabled=list.children.length>=10;
 return input;
}
$('addTeamMember').onclick=()=>addTeamMember()?.focus();
function renderTeamProfile(){
 const panel=$('teamProfile');
 panel.hidden=!room||!state.playerId||!state.token||state.hunt?.playMode==='solo'||!!state.hunt?.archived;
 if(panel.hidden){panel.open=false;profileOwner='';return}
 if(!state.teamProfile||profileOwner===state.playerId)return;
 profileOwner=state.playerId;
 const profile=state.teamProfile;
 $('teamDisplayName').value=profile.name;
 $('shareTeamMembers').checked=profile.shareMembers===true;
 $('teamMembers').replaceChildren();
 (profile.members.length?profile.members:['']).forEach(addTeamMember);
 const iconChoice=([id,label])=>`<label><input type="radio" name="team-avatar" value="${id}" ${id===profile.avatar?'checked':''}>${teamIcon(id,true)}${label}</label>`;
 const characters=Object.entries(lightCharacterNames).filter(([id])=>state.photoOverrides[id]).map(([id,label])=>['lights:'+id,label]);
 const festive=Object.entries(teamIconArt).map(([id,[label]])=>[id,label]);
 const missingChoice=profile.avatar&&!characters.concat(festive).some(([id])=>id===profile.avatar);
 $('teamNoIcon').innerHTML=[['','No icon'],...(missingChoice?[[profile.avatar,'Keep current icon']]:[])].map(iconChoice).join('');
 $('teamCharacters').innerHTML=characters.map(iconChoice).join('');
 $('teamCharacterGroup').hidden=!characters.length;
 $('teamFestive').innerHTML=festive.map(iconChoice).join('');

 $('teamProfileStatus').textContent='';
}
$('teamProfileForm').onsubmit=async event=>{
 event.preventDefault();
 if(profileRequest||!state.token)return;
 const token=state.token,form=event.currentTarget,status=$('teamProfileStatus'),submit=form.querySelector('[type=submit]');
 profileRequest=true;submit.disabled=true;
 try{
  const response=await fetch('/api/hunts/'+room+'/team-profile',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},
   body:JSON.stringify({name:$('teamDisplayName').value,members:[...$('teamMembers').querySelectorAll('input')].map(input=>input.value),avatar:new FormData(form).get('team-avatar'),shareMembers:$('shareTeamMembers').checked})});
  const data=await response.json();
  if(!response.ok)throw Error(data.error||'Could not save your team profile.');
  if(token!==state.token)return;
  state.teamProfile=data.teamProfile;
  status.textContent='Team profile saved.';
  const latest=await fetchRoom();
  if(token===state.token)applyRoomData(latest);
 }catch(error){if(token===state.token)status.textContent=error.message}
 finally{profileRequest=false;submit.disabled=false}
};
const shortcutPlatform=/iPhone|iPad|iPod/i.test(navigator.userAgent)||
 (navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)?'apple':
 /Android/i.test(navigator.userAgent)?'android':'other';

function renderHuntShortcut(){
 const shortcut=$('huntShortcut');
 shortcut.hidden=!room||!state.playerId||!state.token||state.hunt?.playMode==='solo';
 if(shortcut.hidden){
  shortcut.open=false;

  return;
 }
 const steps=$('huntShortcutSteps');
 if(shortcutPlatform==='apple'){
  steps.innerHTML='In Safari, tap <strong>Share</strong> → <strong>Add to Home Screen</strong> → <strong>Add</strong>. If you see <strong>Open as Web App</strong>, leave it off so the icon opens in your browser.';
 }else if(shortcutPlatform==='android'){
  steps.innerHTML='In Chrome, tap <strong>⋮</strong> → <strong>Add to home screen</strong> → <strong>Create shortcut</strong> → <strong>Add</strong>.';
 }else{
  steps.textContent='Open your original hunt link on your phone and sign back in with your team nickname and PIN. Then open Edit my team for the Home Screen steps.';
 }
}
function renderBoard(){
 window.huntMoments?.updateEntry();
 const swapButton=$('huntCharacterSwaps');
 if(swapButton){swapButton.hidden=!state.hunt?.characterSwapHost||state.hunt?.archived||state.hunt?.ended;swapButton.dataset.characterSwaps=room||'';}
 const competitive=!!room&&state.hunt?.playMode!=='solo';
 $('huntEntryTitle').textContent=competitive?(state.hunt?.title||'Join the lights hunt'):'Get ready to hunt';
 $('huntEntryHelp').hidden=!competitive;
 $('huntEntryHelp').textContent='Spot Christmas lights and share the fun with your group. No account needed.';
 $('huntEntryCredentials').hidden=!competitive;
 $('startBtn').textContent=competitive?'Join the hunt':'Start hunt';
 $('resumeBtn').textContent='Resume hunt';
 setQuickJoin(quickJoinMode);
 renderHuntShortcut();
 renderTeamProfile();
 $('teamSettings').hidden=$('teamProfile').hidden&&$('huntShortcut').hidden;
 const board=$('huntBoard');
 const openSticker=board.querySelector('.sticker-details[open]');
 const openLabel=openSticker?.querySelector('summary')?.getAttribute('aria-label');
 const focusWasInside=openSticker?.contains(document.activeElement);
 const focusedSticker=board.contains(document.activeElement)?document.activeElement.closest('[data-spot]')?.dataset.spot:null;
 updateCountdown();
 if(waiting()){
  document.body.classList.remove('hunt-bottom-nav');
  setMegaView('play');$('boardTitle').textContent=state.hunt.title||'Mega Lights Hunt';$('boardSubtitle').textContent='The Christmas countdown is on!';$('joinPanel').hidden=!!state.playerId;$('gamePanel').hidden=true;$('nightNav').hidden=true;$('megaMenu').hidden=true;$('backToMega').hidden=true;patchHuntMarkup($('huntBoard'),'');$('huntFinale').hidden=true;$('huntEndedNote').hidden=true;$('leaderPanel').hidden=true;$('startBtn').hidden=false;$('teamAccess').hidden=true;return;
 }
 const personal=personalBoard(),indices=personalIndices(),count=indices.length,done=indices.filter(index=>state.found.has(index)).length;
 const december=!personal&&!activeNight()&&isDecemberMega(state.hunt?.seed),goal=december?100:count;
 const percentage=goal?Math.min(100,Math.round(100*done/goal)):0;
 const night=activeNight();
 const theme=personal?.theme||night?.theme||(state.hunt?.mode==='standalone'?state.hunt.theme:'');
 const boardId=personal?'personal:'+personal.theme:night?.id||'standalone';
 if(state.playerId&&theme&&theme!=='random'&&count&&done===count&&!state.completionYears[boardId]){
  state.completionYears[boardId]=new Date().getFullYear();
  store();void syncAdventure(false);
 }
 $('joinPanel').hidden=!!state.playerId;
 $('gamePanel').hidden=!state.playerId;
 if(state.hunt?.mode!=='mega'&&$('teamAccess').parentElement!==$('gamePanel'))$('gamePanel').append($('teamAccess'));
 $('classicHuntIntro').hidden=state.photoMode; $('photoModeIntro').hidden=!state.photoMode; $('photoFeedPanel').hidden=!room||!state.playerId||state.hunt?.playMode==='solo';
 $('backToMega').hidden=!(state.hunt?.mode==='mega'&&(personal||night));
 const themeTitle=THEME_DEFS.find(x=>x[0]===theme)?.[1]||night?.title||'';
 document.body.dataset.stickerTheme=theme||'';
 document.body.dataset.theme=theme||'';
 $('huntBoard').dataset.printTheme=theme||'';
 $('huntBoard').dataset.printTitle=theme?themeTitle:(state.hunt?.title||'Christmas Lights Hunt');
 $('boardTitle').textContent=personal?(THEME_DEFS.find(x=>x[0]===personal.theme)?.[1]||'Personal themed hunt'):activeNight()?activeNight().title:(state.hunt?.title||'Christmas lights hunt');
 $('boardSubtitle').textContent=personal?`${count} clues · counts toward Mega`:activeNight()?`${count} clues · ${activeNight().title} · linked to your Mega competition`:state.hunt?.mode==='standalone'?`${count} clues · ${THEME_DEFS.find(x=>x[0]===state.hunt.theme)?.[1]||state.hunt.theme} · ${state.hunt.playMode==='solo'?'play independently':'play together'}`:december?'Collect any 100 of 125 stickers':count===30?'30 clues · ongoing Mega lights hunt':count===16?'16 photo clues · group challenge':'9 photo clues · little lights hunt';
 $('leaderPanel').hidden=state.hunt?.playMode==='solo';$('resetBtn').hidden=!!personal;$('shareBtn').hidden=!!personal;
 renderFinale();
 $('joinPanel').hidden=!!state.playerId;
 setQuickJoin(quickJoinMode);
 $('playerPin').hidden=!room;$('pinLabel').hidden=!room;$('accountResume').hidden=!room;
 $('teamAccess').hidden=!room||!state.playerId;
 $('teamNameDisplay').textContent=state.nickname;
 $('setupPinBtn').hidden=!!state.access?.pinSet;
 $('linkAccountBtn').hidden=!state.access?.pinSet||!!state.access?.accountLinked;
 $('accessStatus').textContent=state.access?.pinSet?'Cross-device access enabled. Use your team name and PIN on another device.':'Set up a PIN to keep this team accessible on another device.';

 $('resetBtn').disabled=!!state.hunt?.archived;
 $('progressCount').textContent=december?Math.min(done,100)+' / 100':done+' / '+count;
 $('progressLabel').textContent=december
  ? [done+' found',done>=goal?'Goal reached':'Goal: '+goal+' finds',count+' clues available'].join(' · ')
  : done+' / '+count+' found';
 $('progressPct').textContent=percentage+'%';
 $('progressBar').style.width=percentage+'%';
 $('challengeSummary').textContent=`Challenge progress · ${done} of ${count} found`;
 patchHuntMarkup($('challengeClues'),indices.map(index=>{const clue=state.picks[index];return `<li><span>${safe(clue.name)}</span><strong>${state.found.has(index)?'Found':'Still to find'}</strong></li>`}).join(''));
 renderHuntNav();updateMegaMenu();
 for(const image of board.querySelectorAll('[data-owned-photo]'))ownedPhotoObserver.observe(image);
 $('huntBoard').classList.toggle('challenge',count===16);
 $('huntBoard').classList.toggle('mega',count===30||december);
 let milestones=$('decemberMilestones');
 if(!milestones){milestones=document.createElement('details');milestones.id='decemberMilestones';milestones.style.cssText='margin:14px 0;padding:16px;border:1px solid #d8bda0;background:#fffdf5;color:#294b38;border-radius:18px';document.querySelector('.album-tool-content').append(milestones)}
 milestones.hidden=!december;
 if(december){const levels=[[25,'Junior Light Explorer'],[50,'Christmas Light Detective'],[75,'North Pole Scout'],[90,'Master Light Hunter'],[100,'Christmas Lights Legend']];const next=levels.find(x=>x[0]>done);milestones.innerHTML=`<summary>${next?`${next[0]-done} until ${next[1]}`:done===125?'Every clue discovered!':'Legend achieved!'}</summary><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(105px,1fr));gap:8px">${levels.map(([n,label])=>`<div style="padding:9px;border:1px solid ${done>=n?'#39744c':'#ddd3c2'};border-radius:12px;background:${done>=n?'#e7f1df':'#faf7ef'}"><strong>${done>=n?'✓ ':'✦ '}${n}</strong><div style="font-size:.75rem">${label}</div></div>`).join('')}</div>`;}
 $('huntBoard').classList.toggle('december-board',december);
 if(personal)patchHuntMarkup(board,`<div class="album-canvas">${indices.map(index=>card(state.picks[index],index)).join('')}</div>`);
 else if(december)renderDecemberGroups();
 else if(!personal&&count===30){
  patchHuntMarkup(board,MEGA_TIERS.map(([tier,title,description])=>{
   const entries=state.picks.map((c,i)=>({c,i})).filter(x=>x.c.tier===tier);
   const spotted=entries.filter(x=>state.found.has(x.i)).length;
   return `<section class="mega-group tier-${tier}" aria-label="${title}"><header class="mega-head"><div><span class="mega-tier">${title}</span><small>${description}</small></div><strong>${spotted}/${entries.length}</strong></header><div class="mega-grid">${entries.map(x=>card(x.c,x.i)).join('')}</div></section>`;
  }).join(''));
 }else patchHuntMarkup(board,`<div class="album-canvas">${state.picks.map((clue,index)=>card(clue,index)).join('')}</div>`);
 // All 125 cards remain in the DOM for the matching printable, even when collapsed or filtered.
 let filters=$('decemberFilters');
 if(!filters){
  filters=document.createElement('div');filters.id='decemberFilters';$('huntBoard').before(filters);
  filters.innerHTML=`<div class="dec-sticker-toolbar">
   <div id="decSearchWrap"><label class="sticker-sr" for="decSearch">Search all 125 clues</label><input type="search" id="decSearch" placeholder="Search 125 clues" autocomplete="off"></div>
   <details class="dec-filter-menu"><summary>Filters <span id="stickerFilterCount"></span></summary><div class="dec-filter-options">
    <label><input id="decRemaining" type="checkbox"> Still to find</label>
    <label>Rarity <select id="decRarity"><option value="">All</option>${Object.entries(stickerRarities).map(([id,[label]])=>`<option value="${id}">${label}</option>`).join('')}</select></label>
    <div class="dec-filter-actions"><button type="button" data-filter-clear>Clear filters</button></div>
   </div></details></div>
`;
  $('decSearch').addEventListener('input',e=>{decSearch=e.target.value.trim().toLowerCase();renderBoard()});
  filters.addEventListener('change',e=>{if(e.target.id==='decRarity')state.decRarity=e.target.value;else if(e.target.id==='decRemaining')state.decRemaining=e.target.checked;else return;if(albumPage==='index')albumPage='all';renderBoard()});
  filters.addEventListener('click',e=>{
   if(!e.target.closest('[data-filter-clear]'))return;
   state.decRarity='';state.decRemaining=false;decSearch='';$('decSearch').value='';
   filters.querySelector('details').open=false;renderBoard();$('decSearch').focus();
  });
 }
 filters.hidden=!december;
 if(december){
  $('decRarity').value=state.decRarity||'';
  $('decRemaining').checked=!!state.decRemaining;
  const active=Number(!!state.decRarity)+Number(!!state.decRemaining);
  $('stickerFilterCount').textContent=active?'('+active+')':'';
 }else filters.querySelector('details').open=false;
 if(openLabel){
  const summary=[...board.querySelectorAll('.sticker-details summary')].find(el=>el.getAttribute('aria-label')===openLabel&&!el.closest('[hidden],.dec-filtered-out'));
  if(summary){
   summary.parentElement.open=true;
   if(focusWasInside&&!openSticker.contains(document.activeElement))summary.focus({preventScroll:true});
  }
 }
 if(focusedSticker!=null&&!board.contains(document.activeElement))
  board.querySelector(`[data-spot="${focusedSticker}"]:not([hidden]) :is(summary,button)`)?.focus({preventScroll:true});
 $('winBanner').textContent=december?(done===125?'All 125 finds! You discovered every clue!':'Christmas Lights Legend! You reached 100 finds. Keep hunting for bonus discoveries.'):activeNight()?'All themed-night finds complete! Great spotting!':count===30?'All 30 clues found! You are a Mega Lights Hunt champion!':'Every clue found! Well done!';
 $('winBanner').hidden=done<goal;
}
$('huntBoard').addEventListener('error',event=>{
 const image=event.target;
 if(image.matches?.('.custom-hunt-photo')&&image.dataset.fallback){image.className='sticker-fallback';image.src=image.dataset.fallback}
},true);
function standingsName(player){
 const label=teamIcon(player.avatar)+safe(player.nickname);
 return state.token?`<button type="button" class="team-profile-link" data-team-roster="${safe(player.id)}">${label}</button>`:label;
}
document.addEventListener('click',event=>{
 const link=event.target.closest('[data-team-roster]');
 if(!link)return;
 const team=state.leaders.find(player=>player.id===link.dataset.teamRoster);
 if(!team)return;
 $('teamRosterTitle').textContent=team.nickname;
 const members=team.members||[];
 $('teamRosterMembers').replaceChildren(...members.map(name=>Object.assign(document.createElement('li'),{textContent:name})));
 $('teamRosterEmpty').hidden=members.length>0;
 $('teamRosterDialog').showModal();
});
for(const [button,panel] of [['welcomeTeam','teamProfile'],['welcomeShortcut','huntShortcut']]){
 $(button).onclick=()=>{
  $('teamWelcome').hidden=true;
  if(!$('megaMenu').hidden)setMegaView('more');
  $('teamSettings').open=true;
  $(panel).open=true;
  $(panel).querySelector('summary').focus();
 };
}
$('dismissTeamWelcome').onclick=()=>{
 $('teamWelcome').hidden=true;
 ($('megaMenu').hidden?$('teamSettings').querySelector('summary'):document.querySelector('[data-mega-view=play]')).focus();
};
function renderLeaders(){
 const megaStandings=$('megaNightStandings');
 if(megaStandings){
  megaStandings.hidden=!activeNight();
  if(activeNight())patchHuntMarkup($('megaNightList'),(state.leaders||[]).slice(0,4).map((p,i)=>`<div><span>${i+1}. ${standingsName(p)}</span><strong>${p.score}/${isDecemberMega(state.hunt.seed)?125:30}</strong></div>`).join('')||'<small>Start spotting to see the overall competition.</small>');
 }
 const leaders=activeNight()?(state.nightLeaders[state.activeNightId]||[]):state.leaders,maximum=state.picks.length;
 if(!leaders.length){$('leaderText').textContent=state.legacy?'This older hunt keeps scores on each device. Start a new hunt for a live leaderboard.':'Nobody has joined yet. Share this link and invite your teams!';patchHuntMarkup($('leaderboard'),'');return;}
 const goal=!activeNight()&&isDecemberMega(state.hunt?.seed)?100:maximum;
 if(state.hunt?.ended)$('liveStatus').textContent='Final scores';
 const high=leaders[0].score,winners=leaders.filter(p=>p.score===high),leaderNames=winners.map(p=>p.nickname);
 $('leaderText').textContent=state.hunt?.ended?`Final standings · ${leaderNames.join(' & ')} · ${high} finds`:high>=goal&&goal===100?`🏆 ${leaderNames.join(' & ')} reached Legend status · ${high} finds!`:high>=goal?`🏆 ${leaderNames.join(' & ')} finished!`:winners.length===1?`🏆 ${leaderNames[0]} is leading with ${high} finds!`:`🏆 It's a tie at ${high} finds: ${leaderNames.join(' & ')}`;
 patchHuntMarkup($('leaderboard'),`<ol class="album-score-list">${leaders.map((p,i)=>`<li class="album-score ${p.id===state.playerId?'is-you':''}"><span class="album-place">${i+1}</span><div><strong>${standingsName(p)}${p.id===state.playerId?' (you)':''}</strong><progress max="${maximum}" value="${Math.min(p.score,maximum)}" aria-label="${p.score} of ${maximum} finds"></progress></div><span class="album-score-value">${p.score}<small>finds</small></span></li>`).join('')}</ol>`);
}
async function api(path,body){const response=await fetch(path,{method:body?'POST':'GET',credentials:'same-origin',headers:body?{'Content-Type':'application/json'}:{},...(body?{body:JSON.stringify(body)}:{})});let data={};try{data=await response.json()}catch{}if(!response.ok)throw Object.assign(Error(data.error||'Could not connect to the hunt'),{status:response.status,staleIndices:data.staleIndices});return data}
function clearPlayer(){
 window.MegaAwards.reset();
 $('photoViewer').hidden=true;$('photoViewerImg').removeAttribute('src');
 latestRoom=null;galleryDirty=false;
 clearQuickStatus();quickRemaining=false;quickAlbumOpen=false;quickMode='suggestions';$('quickSearch').value='';$('quickCategory').value='';
 if(captureDraft){hideCapture();captureDraft=null;}
 restoredCaptureScope='';
 if(room){try{localStorage.setItem(joinedKey,JSON.stringify(joinedHunts().filter(entry=>entry.id!==room)))}catch{}}
 window.huntMoments?.reset();
 state.momentsActivity=0;
 state.teamProfile=null;profileOwner='';
 $('teamWelcome').hidden=true;
 $('teamSettings').open=false;
 $('teamProfile').open=false;
 $('huntShortcut').open=false;
 state.playerId='';state.token='';state.nickname='';state.access=null;state.pendingOps=[];state.found=new Set();state.megaFound=new Set();state.directFound=new Set();state.nightFound={};state.personalAdventure=null;state.personalActive=false;state.completionYears={};state.photos=[];state.photoSignature='';for(const v of Object.values(state.photoUrls))URL.revokeObjectURL(v);state.photoUrls={};$('setupPinForm').hidden=true;$('newTeamPin').value='';$('confirmTeamPin').value='';store();
}
async function syncAdventure(setAdventure){
 if(waiting()||!room||!state.token||!state.access?.pinSet)return;
 state.adventureSaving=(state.adventureSaving||0)+1;try{await api('/api/hunts/'+room+'/adventure',{playerToken:state.token,setAdventure,adventure:state.personalAdventure,completions:state.completionYears})}catch(e){errors('Adventure settings could not sync: '+e.message)}finally{state.adventureSaving--}
}
let progressRevision=0, interactionTimer, latestRoom=null, galleryDirty=false;
const heldPointers=new Set();
function flushHuntSync(){
 if(heldPointers.size||captureSheet.open||state.photoBusy)return;
 if(latestRoom){
  const {result,token,revision}=latestRoom;
  latestRoom=null;
  if(token===state.token&&revision===progressRevision&&!state.saving&&!state.pendingOps?.length)applyRoomData(result);
 }
 if(galleryDirty){
  const ownedChanged=galleryDirty==='owned';
  galleryDirty=false;
  if(ownedChanged)renderBoard();
  window.huntMoments?.photosChanged();
 }
 window.huntMoments?.refresh();
}
function scheduleHuntSync(){clearTimeout(interactionTimer);interactionTimer=setTimeout(()=>{interactionTimer=null;flushHuntSync()},140)}
document.addEventListener('pointerdown',event=>{
 if(event.target.closest('#huntBoard,#quickHunt,#photoFeedPanel,#leaderPanel'))heldPointers.add(event.pointerId);
},true);
for(const type of ['pointerup','pointercancel'])document.addEventListener(type,event=>{
 if(heldPointers.delete(event.pointerId))scheduleHuntSync();
},true);
window.addEventListener('blur',()=>{heldPointers.clear();scheduleHuntSync()});
function queueProgress(add,remove,nightId=state.activeNightId||''){
 if(waiting()||!room||!state.token)return;
 progressRevision++;
 (state.pendingOps??=[]).push({nightId,add,remove,catalogRevision:state.hunt?.catalogRevision||0});store();
}
function setHuntConnection(online){
 state.offline=!online;
 const live=online?(state.hunt?.ended?'Final scores':'● Live'):'Offline';
 if($('liveStatus').textContent!==live)$('liveStatus').textContent=live;
 const note=document.querySelector('.hunt-sync-note');
 const status=online?'':'Offline · finds will sync when connected';
 if(note.textContent!==status)note.textContent=status;
}
window.addEventListener('hunt-characters-changed',()=>{void refresh()});
async function refresh(){
 if(!room||document.hidden||state.saving||state.refreshing||state.photoBusy)return;
 if(state.pendingOps?.length){await sendProgress();return;}
 state.refreshing=true;const token=state.token,revision=progressRevision;
 try{
  const result=await fetchRoom();
  if(token!==state.token||revision!==progressRevision||state.saving||state.pendingOps?.length)return;
  latestRoom={result,token,revision};
  if(!heldPointers.size&&!interactionTimer)flushHuntSync();
  setHuntConnection(true);
  if(state.photoMode&&state.playerId&&!window.huntMoments?.active())await loadGallery();
 }catch{
  setHuntConnection(false);
 }finally{state.refreshing=false}
}
async function sendProgress(){
 if(!room||!state.token||state.saving||!state.pendingOps?.length)return;
 state.saving=true;let ok=true;
 try{while(state.pendingOps.length){
   const op=state.pendingOps[0];const target=op.nightId?'/api/hunts/'+room+'/nights/'+op.nightId+'/progress':'/api/hunts/'+room+'/progress';
   try{await api(target,{playerToken:state.token,add:op.add,remove:op.remove,catalogRevision:op.catalogRevision||0});state.pendingOps.shift();store();}
   catch(e){if(!e.staleIndices?.length)throw e;op.add=op.add.filter(i=>!e.staleIndices.includes(i));op.remove=op.remove.filter(i=>!e.staleIndices.includes(i));if(!op.add.length&&!op.remove.length)state.pendingOps.shift();store();errors('A character was replaced. Check the updated clue before marking it. Other finds will still sync.');}
 }}catch(e){
  if(e.status===401){
   try{const current=await fetchRoom();if(!current.myProgress){applyRoomData(current);return;}}catch{}
  }
  ok=false;
  if(!e.status||e.status>=500)setHuntConnection(false);
  else errors(e.message+' Your pending finds will retry when connected.');
  if(state.hunt?.archived||/has ended|archived|unavailable/.test(e.message)){state.pendingOps=[];store();ok=true}}
 finally{state.saving=false}
 if(ok)await refresh();
}
async function start(mode='join'){
 const nickname=$('playerName').value.trim().slice(0,24),pin=$('playerPin').value;
 if(mode!=='account'&&!nickname){errors('Choose a nickname or team name first.');$('playerName').focus();return}
 if(room&&mode!=='account'&&!/^\d{4}$/.test(pin)){errors('Enter a four-digit PIN.');$('playerPin').focus();return}
 if(state.joinBusy)return;
 const joinButtons=['startBtn','resumeBtn','accountResume'].map($);
 state.joinBusy=true;
 joinButtons.forEach(button=>button.disabled=true);
 try{let result;if(room){result=await api('/api/hunts/'+room+'/'+mode,{nickname,pin});}else{result={playerId:'local',playerToken:'',nickname}};
 clearPlayer();state.playerId=result.playerId;state.token=result.playerToken;state.nickname=result.nickname||nickname;state.access={pinSet:!!room};$('playerPin').value='';
 if(legacy){try{state.found=new Set(JSON.parse(localStorage.getItem('santa_hq_guest_lights_v1_'+legacy+':checks:'+nickname.toLowerCase())||'[]'));state.megaFound=new Set(state.found)}catch{}}
 store();rememberJoined();errors('');await refresh();renderBoard();
 if(!waiting()){const target=$('quickHunt').hidden?$('boardTitle'):$('quickTitle');target.focus({preventScroll:true});}
 if(state.photoMode){await loadGallery();void restoreCapture()}
 }catch(e){errors(e.message)}finally{state.joinBusy=false;joinButtons.forEach(button=>button.disabled=false)}
}
async function saveAccess(linkAccount=false){
 if(!room||!state.token)return;
 try{let body={playerToken:state.token,linkAccount};if(!linkAccount){const nickname=$('setupTeamName').value.trim(),pin=$('newTeamPin').value;if(!nickname){errors('Choose a team name.');return}if(!/^\d{4}$/.test(pin)){errors('Enter exactly four digits.');return}if($('confirmTeamPin').value!==pin){errors('PINs did not match.');return}body={...body,nickname,pin};}
 const result=await api('/api/hunts/'+room+'/access',body);if(result.nickname)state.nickname=result.nickname;state.access={...state.access,pinSet:true,accountLinked:linkAccount||state.access?.accountLinked};store();rememberJoined();if(!linkAccount)await syncAdventure(true);$('setupPinForm').hidden=true;$('newTeamPin').value='';$('confirmTeamPin').value='';await refresh();renderBoard();errors('');
 }catch(e){errors(e.message)}
}

// Guest photo hunt: private R2 originals with D1 metadata; only opted-in photos appear in the feed.
const photoUrl=id=>'/api/hunts/'+room+'/photos/file/'+id;
const photoAuth=()=>({'Authorization':'Bearer '+state.token});
let galleryRequest=null;
const activePhotoRequests=new Map();

async function cacheHuntPhoto(id){
 const key=state.photos.find(p=>p.id===id)?.captureId||id,token=state.token;
 if(state.photoUrls[key])return state.photoUrls[key];
 const requestKey=token+':'+key;
 if(!activePhotoRequests.has(requestKey)){
  const request=(async()=>{try{
    const r=await fetch(photoUrl(id),{headers:photoAuth(),cache:'no-store'});
    if(!r.ok)return '';
    const blob=await r.blob();
    if(token!==state.token||!state.photos.some(photo=>photo.id===id))return '';
    return state.photoUrls[key]??=URL.createObjectURL(blob);
   }catch{return ''}})().finally(()=>activePhotoRequests.delete(requestKey));
  activePhotoRequests.set(requestKey,request);
 }
 return activePhotoRequests.get(requestKey);
}
function loadGallery(){
 if(waiting()||!state.photoMode||!room||!state.playerId||!state.token)return Promise.resolve();
 const token=state.token;
 if(galleryRequest?.token===token)return galleryRequest.promise;
 const promise=(async()=>{
  try{
   const response=await fetch('/api/hunts/'+room+'/photos',{headers:photoAuth(),cache:'no-store'});
   const data=await response.json();if(!response.ok)throw Error(data.error||'Photo feed unavailable');
   if(token!==state.token)return;
   const photos=Array.isArray(data.photos)?data.photos:[];
   const signature=JSON.stringify(photos);
   const owned=items=>JSON.stringify(items.filter(photo=>photo.playerId===state.playerId));
   const ownedChanged=owned(state.photos)!==owned(photos);
   state.photos=photos;
   if(signature===state.photoSignature)return;
   const retained=new Set(photos.map(photo=>photo.captureId||photo.id));
   for(const [key,url] of Object.entries(state.photoUrls))if(!retained.has(key)){URL.revokeObjectURL(url);delete state.photoUrls[key]}
   const shared=new Set(photos.filter(photo=>photo.shared).map(photo=>photo.id));
   for(const image of $('clueAlbumPhotos').querySelectorAll('[data-album-photo]'))if(!shared.has(image.dataset.albumPhoto))image.closest('figure').remove();
   state.photoSignature=signature;
   galleryDirty=ownedChanged?'owned':galleryDirty||'shared';
   if(!heldPointers.size&&!interactionTimer)flushHuntSync();
  }catch(e){if(token===state.token)errors(e.message)}
 })().finally(()=>{if(galleryRequest?.promise===promise)galleryRequest=null});
 galleryRequest={token,promise};
 return promise;
}
const ownedPhotoObserver=new IntersectionObserver(records=>{
 for(const {target,isIntersecting} of records)if(isIntersecting){
  ownedPhotoObserver.unobserve(target);
  void cacheHuntPhoto(target.dataset.ownedPhoto).then(src=>{
   if(!src||!target.isConnected)return;
   target.src=src;target.classList.add('sticker-player-photo');
  });
 }
},{rootMargin:'120px'});
function photoTeamName(photo){
 return state.leaders.find(team=>team.id===photo.playerId)?.nickname||photo.nickname||(photo.playerId===state.playerId?state.nickname:'Hunt team');
}
function cluePhotos(index){
 const night=activeNight(),clue=state.picks[index];
 return state.photos.filter(photo=>photo.shared&&!photo.teamPhoto&&(
  photo.nightId?photo.nightId===night?.id&&photo.clueIndex===index:
  photo.clueIndex===(night?clue?.megaIndex:index)
 )).sort((a,b)=>b.createdAt-a.createdAt);
}
async function openClueAlbum(index,othersOnly=false){
 const clue=state.picks[index],night=activeNight(),scope=captureScope(),token=state.token;
 if(!clue||!room||!state.playerId||!state.token||state.hunt?.playMode==='solo')return;
 const dialog=$('clueAlbumDialog');
 if(dialog.open)return;
 const valid=()=>scope===captureScope()&&token===state.token&&night?.id===activeNight()?.id&&clue.name===state.picks[index]?.name;
 const teams=night?state.nightLeaders[night.id]||[]:state.leaders;
 const visiblePhotos=()=>cluePhotos(index).filter(photo=>!othersOnly||photo.playerId!==state.playerId);
 const matching=visiblePhotos();
 const found=new Map(teams.filter(team=>team.finds?.includes(index)).map(team=>[team.id,team.nickname]));
 if(night&&Number.isInteger(clue.megaIndex)){
  for(const team of state.leaders.filter(team=>team.finds?.includes(clue.megaIndex)))found.set(team.id,team.nickname);
 }
 for(const photo of matching)if(!found.has(photo.playerId))found.set(photo.playerId,photoTeamName(photo));
 if(othersOnly)found.delete(state.playerId);
 else if(state.found.has(index))found.set(state.playerId,state.leaders.find(team=>team.id===state.playerId)?.nickname||state.nickname);
 $('clueAlbumTitle').textContent=othersOnly?clue.name+' · Others’ finds':clue.name;
 $('clueAlbumTeams').textContent=found.size?'Found by '+[...found.values()].join(', '):othersOnly?'No other teams have marked this light found yet.':'No teams have marked this light found yet.';
 $('clueAlbumPhotos').innerHTML=matching.length?'<p>Loading shared photos…</p>':'<p>No photos shared for this light yet.</p>';
 dialog.showModal();
 if(!matching.length)return;
 await Promise.allSettled(matching.map(photo=>cacheHuntPhoto(photo.id)));
 if(!dialog.open||!valid()||$('clueAlbumTitle').textContent!==(othersOnly?clue.name+' · Others’ finds':clue.name))return;
 const stillShared=visiblePhotos().filter(photo=>matching.some(old=>old.id===photo.id));
 $('clueAlbumPhotos').innerHTML=stillShared.length?stillShared.map(photo=>{const url=state.photoUrls[photo.captureId||photo.id];const priorTrain=(state.hunt.trainReplacements||[]).find(r=>r.index===(night?clue.megaIndex:index)&&photo.createdAt<r.activeFrom);return `<figure>${url?`<img data-album-photo="${safe(photo.id)}" src="${safe(url)}" alt="Find shared by ${safe(photoTeamName(photo))}" loading="lazy">`:'<p>Photo unavailable.</p>'}<figcaption>${safe(photoTeamName(photo))}${priorTrain?' · '+safe(priorTrain.original):clue.name==='Giant Christmas Light Bulbs'&&photo.createdAt<state.hunt.bulbStart?' · Christmas Ball Cluster':clue.name==='Peace Sign'&&photo.createdAt<state.hunt.peaceStart?' · Lights in a spiral':photo.createdAt<state.hunt.practicalFindStart&&clue.name==='Candy cane striped lights'?' · Holly leaves':photo.createdAt<state.hunt.practicalFindStart&&clue.name==='Lights around a garage door'?' · Christmas village':''}</figcaption></figure>`}).join(''):'<p>No photos shared for this light yet.</p>';
 $('clueAlbumPhotos').scrollLeft=0;
}
$('huntBoard').addEventListener('click',event=>{
 const button=event.target.closest('[data-clue-album]');
 if(button)openClueAlbum(Number(button.dataset.clueAlbum));
});
let captureDraft=null,pendingCluePhoto=null,restoredCaptureScope='',captureOpener=null,captureScroll=0,previewObject='',captureStatus='',captureWriting=Promise.resolve(),toastTimer;
const captureSheet=$('photoComposer');
const captureScope=()=>room&&state.playerId?room+':'+state.playerId:'';
let huntMemoryScope='';
async function offerHuntMemories(){
 const draft=captureDraft,item=draft?.items[0];if(!item||!window.SantaMemoryCapture)return;
 try{huntMemoryScope=await SantaMemoryCapture.permission();if(captureDraft===draft&&draft.items[0]===item){
  $('huntMemoryChoice').hidden=!huntMemoryScope;
  $('huntMemory').checked=item.memoryScope===huntMemoryScope;
 }}catch{}
}
const captureSharingKey=()=>'santa-hunt-capture-sharing:'+captureScope();
const canShareCapture=()=>state.hunt?.playMode!=='solo';
const canCapture=()=>!!(room&&state.playerId&&state.token&&state.photoMode&&!waiting()&&!state.hunt?.ended&&!state.hunt?.archived);
function rememberCapture(){
 const key=captureScope(),snapshot=captureDraft?.items.length?structuredClone(captureDraft):null;
 if(!key)return Promise.resolve();
 captureWriting=captureWriting.catch(()=>{}).then(()=>snapshot?window.huntCaptureDrafts.write(key,snapshot):window.huntCaptureDrafts.remove(key));
 return captureWriting.catch(()=>{if(captureSheet.open)$('photoUploadStatus').textContent='Photo held in this tab. Keep it open until saved.'});
}
async function restoreCapture(){
 const key=captureScope();if(!key||key===restoredCaptureScope||!canCapture())return;
 restoredCaptureScope=key;
 try{
  const stored=await window.huntCaptureDrafts.read(key);
  if(!stored?.items?.length||captureDraft||key!==captureScope())return;
  captureDraft=stored;
  if(stored.night!==state.activeNightId){captureDraft=null;switchNight(stored.night);captureDraft=stored;}
  captureFeedback('Photo draft ready',true);
 }catch{}
}
function hideCapture(){
 scheduleHuntSync();
 if(captureSheet.open)captureSheet.close();
 if(previewObject)URL.revokeObjectURL(previewObject);
 previewObject='';$('photoPreview').removeAttribute('src');
 (captureOpener?.isConnected?captureOpener:document.querySelector(`[data-spot="${captureDraft?.items[0]?.indices[0]??captureDraft?.known}"] :is(summary, button)`))?.focus({preventScroll:true});
 window.scrollTo({top:captureScroll,behavior:'instant'});
}
function openCaptureSheet(opener=null){
 if(!captureSheet.open){captureScroll=scrollY;captureOpener=opener?.isConnected?opener:document.activeElement;captureSheet.showModal()}
 drawCapture();
}
function openPhotoCapture(index=null,teamPhoto=false){
 if(!canCapture()||state.photoBusy)return;
 $('huntCaptureToast').hidden=true;
 // Never overwrite a saved, unconfirmed photo. Resume it instead.
 if(captureDraft?.items.length){
  pendingCluePhoto=null;
  if(index!=null&&(!captureDraft.items[0].indices.includes(index)||captureDraft.night!==state.activeNightId))captureStatus='Finish or discard your saved photo draft first.';
  openCaptureSheet();return;
 }
 if(index!=null&&!teamPhoto&&state.picks[index]){
  // A single image input with no forced capture mode lets the phone present
  // its own camera/photo library menu directly in the user-click gesture.
  const picker=$('cluePhotoPicker');
  pendingCluePhoto={scope:captureScope(),token:state.token,night:state.activeNightId,index,name:state.picks[index].name,opener:document.activeElement};
  picker.value='';
  picker.click();
  return;
 }
 pendingCluePhoto=null;
 captureDraft={scope:captureScope(),night:state.activeNightId,known:index,teamPhoto:teamPhoto&&canShareCapture(),items:[],shared:teamPhoto?canShareCapture():false};
 captureStatus='';
 openCaptureSheet();
}
function cluePhotoPicked(input){
 const pick=pendingCluePhoto;
 pendingCluePhoto=null;
 if(!pick||!canCapture()||state.photoBusy||pick.scope!==captureScope()||pick.token!==state.token||pick.night!==state.activeNightId||pick.name!==state.picks[pick.index]?.name||![...input.files].some(file=>file.type.startsWith('image/'))){input.value='';return}
 // A restored draft may have arrived while the OS picker was open.
 if(captureDraft?.items.length){input.value='';captureStatus='Finish or discard your saved photo draft first.';openCaptureSheet(pick.opener);return}
 captureDraft={scope:pick.scope,night:pick.night,known:pick.index,teamPhoto:false,items:[],shared:false};
 captureStatus='';
 capturePicked(input,pick.opener);
}
function cancelCluePhotoPick(input){
 const opener=pendingCluePhoto?.opener;
 pendingCluePhoto=null;input.value='';
 opener?.isConnected&&opener.focus({preventScroll:true});
}
function captureFeedback(text,pending=false){
 clearTimeout(toastTimer);
 $('photoActionStatus').textContent=text;
 $('huntCaptureAgain').textContent='Resume photo';
 $('huntCaptureAgain').hidden=!pending;
 $('huntCaptureToast').hidden=false;
 if(!pending)toastTimer=setTimeout(()=>{$('huntCaptureToast').hidden=true},9000);
}
function selectedCaptureClues(){return captureDraft?.items[0]?.indices||[]}
function captureClueArt(clue){
 const slug=slugFor(clue.name);
 return coordinatedFinds.has(slug)?'./village-art/find-'+slug+'.webp':state.photoOverrides[slug]||'./village-art/'+(chapterArtwork[decGroupFor(clue)]||'arch')+'.webp';
}
// Match legacy labels to public illustrations only. Never print participant media.
function printArtwork(clue){
 const slug=slugFor(clue.name),short=slug.replace(/^an?-/,'');
 const aliases={wreath:'holiday-wreath','big-present':'big-light-up-gift',inflatable:'giant-inflatable',
  'light-up-window':'tree-in-a-window','glowing-roof':'colorful-roof',elf:'christmas-elf',
  'lighted-doorway':'lighted-front-door',ornament:'giant-ornament',snowflake:'glowing-snowflake',
  sleigh:'santa-sleigh','yard-full-of-lights':'decorated-porch','blinking-lights':'twinkling-lights',
  'icicle-shape':'icicle-lights','light-tunnel':'light-tunnel-or-arch','glowing-mailbox':'light-up-mailbox',
  'dancing-display':'music-synced-lights'};
 for(const key of [slug,short,aliases[short]]){
  if(coordinatedFinds.has(key))return './village-art/find-'+key+'.webp';
  if(Object.hasOwn(state.photoOverrides,key))return state.photoOverrides[key];
 }
 return '';
}
window.huntPrintSnapshot=async()=>{
 if(!state.playerId||waiting())return null;
 const token=state.token,player=state.playerId,night=activeNight(),personal=personalBoard();
 const indices=personalIndices(),picks=state.picks,revision=progressRevision;
 const title=$('boardTitle').textContent,team=state.nickname;
 let found=new Set(state.found),cached=!room||!token||!navigator.onLine||state.saving||!!state.pendingOps?.length;
 if(room&&token&&!cached&&!state.saving){
  try{
   const {myProgress}=await fetchRoom(AbortSignal.timeout?.(2500));
   if(!myProgress)return null;
   if(revision===progressRevision&&!state.pendingOps?.length){
    found=new Set(night?myProgress.nights?.[night.id]||[]:myProgress.found||[]);
   }else{found=new Set(state.found);cached=true}
  }catch{cached=true}
 }
 if(token!==state.token||player!==state.playerId||night?.id!==activeNight()?.id||personal?.theme!==personalBoard()?.theme)return null;
 const clues=indices.map(index=>{
  const clue=picks[index],group=decGroupFor(clue);
  const tier=night&&Number.isInteger(clue.megaIndex)?state.megaPicks[clue.megaIndex]?.tier:clue.tier;
  return {name:clue.name,art:printArtwork(clue),symbol:clue.icon,found:found.has(index),
   category:DEC_GROUPS.find(([key])=>key===group)?.[1]||clue.category||'Christmas lights',
   rarity:['rare','legendary'].includes(tier)?stickerRarities[tier][0]:''};
 });
 return {title,team,clues,cached,goal:!night&&!personal&&isDecemberMega(state.hunt?.seed)?100:clues.length};
};
function renderCaptureClues(){
 const query=slugFor($('captureSearch').value),selected=selectedCaptureClues();
 const choices=state.picks.map((clue,index)=>({clue,index,found:state.found.has(index)}))
  .filter(({clue})=>quickMatches(clue,query))
  .sort((a,b)=>Number(a.found)-Number(b.found)||a.clue.name.localeCompare(b.clue.name));
 if(!query){const recent=quickUndo?.index;choices.sort((a,b)=>Number(b.index===recent)-Number(a.index===recent));choices.splice(8);}
 $('captureClueResults').innerHTML=choices.length?choices.map(({clue,index,found})=>`<button type="button" data-capture-clue="${index}" aria-pressed="${selected.includes(index)}"><img src="${safe(captureClueArt(clue))}" alt="" loading="lazy"><span>${safe(clue.name)}${found?'<small>Collected</small>':''}</span></button>`).join(''):'<p>No matching clues. Try a shorter search.</p>';
}
function updateCaptureAssignment(){
 const item=captureDraft.items[0],indices=item?.indices??(captureDraft.known==null?[]:[captureDraft.known]);
 const clues=indices.map(i=>state.picks[i]).filter(Boolean);
 $('captureClueSummary').hidden=!clues.length;
 $('captureClueSummary').innerHTML=clues.map(clue=>`<li><img src="${safe(captureClueArt(clue))}" alt=""><span>${safe(clue.name)}</span></li>`).join('');
 $('capturePickClue').textContent=!clues.length?'Match to clues (optional)':clues.length<6?'+ Add or edit clues':'Edit clues';
 $('photoClueSelect').replaceChildren(...(item?.indices||[]).map(i=>new Option(state.picks[i]?.name,i)));
 $('photoSave').disabled=state.photoBusy||!captureDraft.teamPhoto&&!clues.length;
 for(const control of ['captureCameraButton','captureLibraryButton','capturePickClue','photoShare','huntMemory','captureSearch'])$(control).disabled=state.photoBusy||!!item?.attempted;
 $('captureClueResults').inert=!!item?.attempted;
 $('photoSave').textContent=item?.attempted?'Retry Save':'Save Privately';
 $('captureShareAction').hidden=!item||!canShareCapture()||!!item.attempted;
 $('captureShareAction').disabled=state.photoBusy;
 $('captureShareScope').hidden=$('captureShareAction').hidden;
 $('captureShareScope').textContent='Visible to teams in '+(state.hunt.title||'this competition')+'.';
 $('captureShareAction').textContent=clues.length?'Collect & Post to Feed':'Post to Photo Feed';
 $('captureCaptionLabel').hidden=!item;
 $('captureCaption').disabled=state.photoBusy||!!item?.attempted;
 $('photoSave').disabled=state.photoBusy;
 $('photoSave').hidden=!item;

}
function drawCapture(){
 const item=captureDraft.items[0],hasPhoto=!!item;
 captureSheet.classList.toggle('has-photo',hasPhoto);
 $('photoComposerTitle').textContent=hasPhoto?'Your photo':(captureDraft.known!=null?state.picks[captureDraft.known]?.name||'Add photo':'Add photo');
 if(previewObject)URL.revokeObjectURL(previewObject);
 previewObject=item?URL.createObjectURL(item.blob||item.file):'';
 $('photoPreview').hidden=!hasPhoto;
 if(previewObject)$('photoPreview').src=previewObject;
 $('captureCameraButton').textContent=hasPhoto?'Retake':'Camera';
 $('captureCameraButton').classList.toggle('primary',!hasPhoto);
 $('captureCameraButton').classList.toggle('white',hasPhoto);
 $('captureLibraryButton').classList.toggle('primary',!hasPhoto);
 $('captureLibraryButton').classList.toggle('white',hasPhoto);
 $('captureLibraryButton').textContent=hasPhoto?'Choose Different Photo':'Photo Library';
 $('captureAssignment').hidden=$('photoSave').hidden=$('captureDiscard').hidden=!hasPhoto;
 $('captureMarkWithoutPhoto').hidden=true;
 $('captureQueue').hidden=captureDraft.items.length<2;
 $('captureQueue').textContent=captureDraft.items.length+' photos left · Save this photo to continue';
 $('capturePickClue').hidden=captureDraft.teamPhoto;
 $('photoShareLabel').hidden=true;
 $('huntMemoryChoice').hidden=!hasPhoto||!huntMemoryScope;
 $('huntMemory').checked=!!huntMemoryScope&&item?.memoryScope===huntMemoryScope;
 if(hasPhoto)void offerHuntMemories();
 $('captureCaption').value=item?.caption||'';
 $('captureCaptionLabel').open=!!item?.caption;
 $('photoShare').checked=captureDraft.shared;
 $('captureCluePicker').hidden=true;
 $('capturePickClue').setAttribute('aria-expanded',String(!$('captureCluePicker').hidden));
 $('captureSearch').value='';
 $('photoUploadStatus').textContent=captureStatus||(item?.attempted?'Save not confirmed. Retry to finish.':'');
 updateCaptureAssignment();
 if(!$('captureCluePicker').hidden)renderCaptureClues();
 if(hasPhoto&&!captureDraft.teamPhoto&&item.indices.length)void refreshCrossChoices();
}
function capturePicked(input,opener=null){
 if(!captureDraft||!canCapture()||state.photoBusy||captureDraft.scope!==captureScope()||captureDraft.night!==state.activeNightId){input.value='';return}
 const files=[...input.files].filter(f=>f.type.startsWith('image/')).slice(0,captureDraft.teamPhoto||captureDraft.known!=null?1:6);
 input.value='';if(!files.length)return;
 const previous=captureDraft.items[0],indices=previous?.indices||(captureDraft.known==null?[]:[captureDraft.known]);
 const incoming=files.map((file,i)=>({id:crypto.randomUUID().replaceAll('-',''),file,indices:i===0?[...indices]:[],catalogRevision:state.hunt?.catalogRevision||0}));
 captureDraft.items.splice(0,previous?1:0,...incoming);
 captureStatus='';
 if(captureSheet.open)drawCapture();else openCaptureSheet(opener);
 void rememberCapture();
}
async function resizeForHunt(file){
 if(!file||!file.type.startsWith('image/'))throw Error('Choose a picture from your camera or photo library.');
 const object=URL.createObjectURL(file);
 try{
  const img=await new Promise((res,rej)=>{const im=new Image();im.onload=()=>res(im);im.onerror=()=>rej(Error('Cannot open this image. Try a JPG or PNG photo.'));im.src=object});
  const width=img.naturalWidth,height=img.naturalHeight;if(!width||!height)throw Error('Invalid photo.');
  const scale=Math.min(1,1280/Math.max(width,height));
  const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(width*scale));canvas.height=Math.max(1,Math.round(height*scale));
  canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
  const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('Photo conversion failed.')),'image/jpeg',.77));
  if(blob.size>2*1024*1024)throw Error('This photo is too large. Choose a smaller photo.');
  return blob; // Redrawing via canvas strips the source image's EXIF/GPS metadata.
 }finally{URL.revokeObjectURL(object)}
}
function sendHuntPhoto(url,form,report){
 if(window.huntPlayPreview)return fetch(url,{method:'POST',body:form,headers:photoAuth()}).then(async response=>{const result=await response.json();if(!response.ok)throw Error(result.error||'Could not save the demo photo.');return result});
 return new Promise((resolve,reject)=>{
  const xhr=new XMLHttpRequest();
  xhr.open('POST',url);xhr.timeout=60000;xhr.responseType='json';
  xhr.setRequestHeader('Authorization',photoAuth().Authorization);
  xhr.upload.onprogress=event=>{if(event.lengthComputable)report(Math.min(100,Math.round(event.loaded/event.total*100)))};
  xhr.onload=()=>xhr.status>=200&&xhr.status<300?resolve(xhr.response):reject(Object.assign(Error(xhr.response?.error||'Could not upload the photo.'),{staleIndices:xhr.response?.staleIndices}));
  xhr.onerror=xhr.ontimeout=()=>reject(Error('The upload was interrupted. Your photo is still here. Try again when you have a connection.'));
  xhr.send(form);
 });
}
async function uploadPhoto(){
 const draft=captureDraft,item=draft?.items[0];
 if(!canCapture()||state.photoBusy||!item)return;
 if(draft.scope!==captureScope()||draft.night!==state.activeNightId)return;
 state.photoBusy=true;
 for(const id of ['photoSave','photoCancel','captureDiscard','captureCameraButton','captureLibraryButton','capturePickClue','photoShare','huntMemory','captureSearch'])$(id).disabled=true;
 $('captureClueResults').inert=true;$('otherHuntChoices').inert=true;
 $('photoUploadStatus').textContent='Preparing photo…';
 try{
  if(state.pendingOps?.length){await sendProgress();if(state.pendingOps?.length)throw Error('Your earlier finds are still syncing. Retry when connected.')}
  const blob=item.blob??=await resizeForHunt(item.file);
  item.file=null;
  item.route??=!item.attempted&&!item.indices.length&&draft.shared?'moments':'capture';
  item.attempted=true;
  const savedChoices=state.crossCandidates.filter((c,i)=>$('otherHuntChoices').querySelector('[data-cross-index="'+i+'"]')?.checked);
  await rememberCapture();
  const form=new FormData();form.append('photo',blob,'hunt-photo.jpg');form.append('uploadId',item.id);form.append('catalogRevision',String(item.catalogRevision||0));
  if(draft.teamPhoto||!item.indices.length){
   if(draft.shared)form.append('teamPhoto','1');
   else form.append('privateMoment','1');
  }
  else{
   const night=activeNight(),targets=item.indices.map(index=>{
    const megaIndex=night?state.picks[index]?.megaIndex:null;
    return {index:Number.isInteger(megaIndex)?megaIndex:index,nightId:night&&!Number.isInteger(megaIndex)?night.id:''};
   });
   form.append('clueIndex',String(targets[0].index));
   if(targets[0].nightId)form.append('nightId',targets[0].nightId);
   if(night)form.append('captureNightId',night.id);
   if(targets.length>1)form.append('associations',JSON.stringify(targets));
   form.append('shared',draft.shared&&canShareCapture()?'1':'0');
  }
  if(item.caption)form.append('caption',item.caption);
  let endpoint='/api/hunts/'+room+'/photos/upload';
  let payload=form;
  if(item.route==='moments'){
   endpoint='/api/hunts/'+room+'/moments/create';
   payload=new FormData();
   payload.append('uploadId',item.id);
   payload.append('photos',blob,'moment.jpg');
   payload.append('caption',item.caption||'');
  }
  const saved=await sendHuntPhoto(endpoint,payload,percent=>$('photoUploadStatus').textContent=percent===100?'Saving your photo…':'Uploading · '+percent+'%');
  let albumFeedback='';
  if(huntMemoryScope&&item.memoryScope===huntMemoryScope&&window.SantaMemoryCapture){
   try{
    const date=SantaMemoryCapture.today();
    const memoryKey=item.id.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/,'$1-$2-$3-$4-$5');
    const result=await SantaMemoryCapture.save(blob,{source:'Lights & Hunts',prompt:'A night of Christmas lights',note:item.caption||'',date},huntMemoryScope,memoryKey);
    albumFeedback=result.pending?' Album photo will sync when you reconnect.':' Added to Christmas Memories.';
   }catch{albumFeedback=' Hunt photo saved. Your Christmas Memories album could not be reached.';}
  }
  if(item.indices.length){
   progressRevision++;
   const additions=item.indices.filter(index=>!state.found.has(index));
   if(additions.length&&!saved?.progressSaved)queueProgress(additions,[]);
   item.indices.forEach(index=>state.found.add(index));
   if(activeNight())state.nightFound[state.activeNightId]=[...state.found];
   else additions.forEach(index=>{state.directFound.add(index);state.megaFound.add(index)});
   store();
   if(!activeNight()&&!state.hunt.ended){
    state.leaders=state.leaders.map(team=>team.id===state.playerId?{...team,score:state.megaFound.size}:team).sort((a,b)=>b.score-a.score);
    renderLeaders();
   }
  }
  draft.items.shift();
  const success=(draft.shared?(item.indices.length?'Find shared!':'Moment shared!'):(item.indices.length?'Find and photo saved privately.':'Moment saved privately.'))+albumFeedback;
  captureStatus=draft.items.length?'Saved · Next photo ready':success;
 if(!draft.items.length){hideCapture();captureDraft=null;captureFeedback(success)}
  await rememberCapture();
  renderBoard();
  if(!draft.items.length&&item.indices.length){
   const sticker=$('huntBoard').querySelector(`[data-spot="${item.indices[0]}"]`);
   sticker?.classList.add('sticker-just-found');
  }
  void (async()=>{
   if(item.indices.length)await sendProgress();
   await loadGallery();
   if(draft.shared&&draft.scope===captureScope())window.huntMoments?.shared(saved?.id||saved?.photoId);
   else window.huntMoments?.refresh(true);
   void refresh();
   const failures=[];
   for(const choice of savedChoices){try{await uploadToOtherHunt(choice,blob,item.id)}catch(e){failures.push(choice.target.title)}}
   if(failures.length)captureFeedback('Saved here. Could not copy to '+failures.join(', ')+'.');
  })();
 }catch(error){
  if(error.staleIndices?.length){
   item.attempted=false;item.indices=[];draft.known=null;item.id=crypto.randomUUID().replaceAll('-','');item.route=null;
   try{const fresh=await fetchRoom();applyRoomData(fresh);item.catalogRevision=state.hunt?.catalogRevision||0;}catch{}
   await rememberCapture();drawCapture();
  }
  captureStatus=(item.attempted?'Retry · ':'')+error.message;
  $('photoUploadStatus').textContent=captureStatus;
 }finally{
  state.photoBusy=false;
  scheduleHuntSync();
  for(const id of ['photoCancel','captureDiscard','captureCameraButton','captureLibraryButton','capturePickClue','photoShare','huntMemory','captureSearch'])$(id).disabled=false;
  $('captureClueResults').inert=false;$('otherHuntChoices').inert=false;
  if(captureDraft){
   if(captureDraft.items[0]!==item)drawCapture();
   else updateCaptureAssignment();
  }
 }
}
async function changePhoto(id,operation){
 const row=state.photos.find(p=>p.id===id&&p.playerId===state.playerId);if(!row)return;
 if(operation==='delete'&&!confirm(row.teamPhoto?'Remove this team photo from the feed?':state.hunt?.ended?'Remove this photo? Final scores will stay unchanged.':'Remove this photo from this light? Your checkmark stays as it is. Shared photos disappear from the feed unless linked to another light.'))return;
 try{
  const r=await fetch('/api/hunts/'+room+'/photos/'+operation+'/'+id,{method:'POST',headers:{...photoAuth(),'Content-Type':'application/json'},body:JSON.stringify(operation==='visibility'?{shared:!row.shared}:{})});
  const data=await r.json();if(!r.ok)throw Error(data.error||'Could not update photo');
  if(state.photoUrls[id]&&operation==='delete'){URL.revokeObjectURL(state.photoUrls[id]);delete state.photoUrls[id]}
  if(galleryRequest)await galleryRequest.promise;
  state.photoSignature='';await loadGallery();
 }catch(e){errors(e.message)}
}
$('huntCaptureShortcut').onclick=$('huntCaptureFloating').onclick=()=>openPhotoCapture();
$('huntCaptureAgain').onclick=()=>openPhotoCapture();
$('huntCaptureDismiss').onclick=()=>{$('huntCaptureToast').hidden=true};
$('captureCameraButton').onclick=()=>$('captureCamera').click();
$('captureLibraryButton').onclick=()=>$('photoCapture').click();
$('captureCamera').onchange=e=>capturePicked(e.target);
$('photoCapture').onchange=e=>capturePicked(e.target);
$('cluePhotoPicker').onchange=e=>cluePhotoPicked(e.target);
$('cluePhotoPicker').addEventListener('cancel',e=>cancelCluePhotoPick(e.target));
$('capturePickClue').onclick=()=>{
 const picker=$('captureCluePicker');
 picker.hidden=!picker.hidden;
 $('capturePickClue').setAttribute('aria-expanded',String(!picker.hidden));
 if(!picker.hidden)renderCaptureClues();
};
$('captureSearch').oninput=renderCaptureClues;
$('captureClueResults').onclick=event=>{
 const button=event.target.closest('[data-capture-clue]');
 if(!button||state.photoBusy||captureDraft.items[0].attempted)return;
 const item=captureDraft.items[0],index=Number(button.dataset.captureClue);
 const firstSelection=!item.indices.length;
 if(firstSelection)item.catalogRevision=state.hunt?.catalogRevision||0;
 if(item.indices.length){
  if(item.indices.includes(index))item.indices=item.indices.filter(i=>i!==index);
  else if(item.indices.length<6)item.indices.push(index);
 }else item.indices=[index];
 updateCaptureAssignment();
 if(firstSelection){$('captureCluePicker').hidden=true;$('capturePickClue').setAttribute('aria-expanded','false');$('capturePickClue').focus({preventScroll:true})}
 else renderCaptureClues();
 void rememberCapture();void refreshCrossChoices();
};
$('photoShare').onchange=()=>{
 if(!canShareCapture()||captureDraft.teamPhoto||captureDraft.items[0]?.attempted||state.photoBusy)return;
 captureDraft.shared=$('photoShare').checked;
 try{localStorage.setItem(captureSharingKey(),captureDraft.shared?'shared':'private')}catch{}
 updateCaptureAssignment();void rememberCapture();
};
function pauseCapture(){
 if(state.photoBusy)return;
 hideCapture();
 if(captureDraft?.items.length){void rememberCapture();captureFeedback('Photo draft ready',true)}
 else captureDraft=null;
}
captureSheet.addEventListener('cancel',e=>{e.preventDefault();pauseCapture()});
$('photoCancel').onclick=pauseCapture;
$('captureMarkWithoutPhoto').onclick=()=>{
 const index=captureDraft?.known;
 if(index==null||captureDraft.items.length||state.photoBusy||!canCapture()||state.found.has(index))return;
 pauseCapture();
 collectSticker(index);
};
$('captureDiscard').onclick=()=>{
 if(state.photoBusy||!confirm(captureDraft.items[0]?.attempted?'Discard this draft? If the upload reached the hunt, its photo may already be saved.':'Discard the pending photos on this device?'))return;
 hideCapture();captureDraft=null;captureStatus='';$('huntCaptureToast').hidden=true;void rememberCapture();
};
$('huntMemory').onchange=()=>{if(captureDraft?.items[0]){captureDraft.items[0].memoryScope=$('huntMemory').checked?huntMemoryScope:'';void rememberCapture();}};
$('captureCaption').oninput=()=>{
 if(captureDraft?.items[0]&&!captureDraft.items[0].attempted){
  captureDraft.items[0].caption=$('captureCaption').value.trim();
  void rememberCapture();
 }
};
$('photoSave').onclick=()=>{
 if(captureDraft&&!captureDraft.items[0]?.attempted)captureDraft.shared=false;
 void uploadPhoto();
};
$('captureShareAction').onclick=()=>{
 if(!canShareCapture()||!captureDraft||captureDraft.items[0]?.attempted)return;
 captureDraft.shared=true;
 void uploadPhoto();
};
$('huntBoard').addEventListener('click',e=>{
 const shot=e.target.closest('[data-photo-for]');if(shot){openPhotoCapture(Number(shot.dataset.photoFor));return}
 const share=e.target.closest('[data-photo-share]');if(share){changePhoto(share.dataset.photoShare,'visibility');return}
 const remove=e.target.closest('[data-photo-remove]');if(remove){changePhoto(remove.dataset.photoRemove,'delete');return}
});
$('photoViewerClose').addEventListener('click',()=>{$('photoViewer').hidden=true;$('photoViewerImg').removeAttribute('src')});
async function init(){
 if(!room&&!legacy){errors('This is not a valid hunt link. Ask the hunt host for a fresh link.');$('joinPanel').hidden=true;return;}
 try{if(room){const data=await api('/api/hunts/'+room);state.hunt=data.hunt;syncHuntClock();state.finale=data.finale;state.awards=data.awards||[];state.leaders=data.leaders||[];state.nights=data.nights||[];state.nightLeaders=data.nightLeaders||{};}else{state.hunt={mode:legacy.startsWith('f_')?'family':'easy',seed:legacy};state.leaders=[];$('liveStatus').textContent='Solo scoring';}}
 catch(e){errors(e.message);$('joinPanel').hidden=true;return}
 await loadPhotoOverrides();state.photoMode=!!state.hunt.photoMode;state.picks=legacy?legacyCards(legacy):state.hunt.mode==='standalone'?state.hunt.clues.map(cardFromClue):generate(state.hunt.seed,state.hunt.mode);state.megaPicks=state.picks.slice();loadLocal();rememberJoined();if(!$('playerName').value)$('playerName').value=state.nickname;switchNight(requestedNight&&state.nights.some(n=>n.id===requestedNight)?requestedNight:'',false);if(room){if(state.playerId&&state.token)await refresh();if(state.photoMode&&state.playerId){await loadGallery();void restoreCapture()}setInterval(refresh,8000);setInterval(updateCountdown,1000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()})}
}
$('backToMega').addEventListener('click',()=>{state.personalActive=false;store();setMegaView('play');switchNight('');$('quickTitle').focus({preventScroll:true});});
$('startBtn').addEventListener('click',()=>start('join'));
$('resumeBtn').addEventListener('click',()=>start('resume'));
$('accountResume').addEventListener('click',()=>start('account'));
$('setupPinBtn').addEventListener('click',()=>{$('setupTeamName').value=state.nickname;$('setupPinForm').hidden=false;$('newTeamPin').focus()});
$('saveTeamPin').addEventListener('click',()=>saveAccess(false));
$('cancelTeamPin').addEventListener('click',()=>{$('setupPinForm').hidden=true;$('newTeamPin').value='';$('confirmTeamPin').value=''});
$('linkAccountBtn').addEventListener('click',()=>saveAccess(true));
$('switchTeamBtn').addEventListener('click',()=>{
 if(state.saving||state.refreshing||state.photoBusy||state.adventureSaving||state.pendingOps?.length){errors('Wait for your finds to sync before leaving.');return}
 const warning=state.access?.pinSet?'Your team and its progress will stay in the competition. You can return with the team name and PIN.':'Your team and its progress will stay in the competition. Set up a PIN first if you’ll need to sign back in.';
 if(!confirm('Leave this team on this device?\n\n'+warning))return;
 const old=state.nickname;clearPlayer();$('playerName').value=old;switchNight('');errors('');
});
$('playerPin').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();void start(quickJoinMode)}});
$('playerName').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();if(room)$('playerPin').focus();else start('join')}});
function toggleFind(i,manual=false){
 if(waiting()||state.hunt?.archived||state.hunt?.ended||!state.playerId||!Number.isInteger(i)||i<0||i>=state.picks.length)return;
 if(manual!==state.photoMode)return;
 const night=activeNight(),next=!state.found.has(i);
 // Do not clear an existing photo or a find earned only through a linked themed hunt.
 if((!next&&!night&&state.hunt?.mode==='mega'&&!state.directFound.has(i)))return;
 queueProgress(next?[i]:[],next?[]:[i]);if(next)state.found.add(i);else state.found.delete(i);
 if(night)state.nightFound[state.activeNightId]=[...state.found];
 else{if(next)state.directFound.add(i);else state.directFound.delete(i);state.megaFound=new Set(state.found)}
 store();renderBoard();
 if(!night&&state.hunt?.mode==='mega'){
  state.leaders=state.leaders.map(team=>team.id===state.playerId?{...team,score:state.megaFound.size}:team).sort((a,b)=>b.score-a.score);
  renderLeaders();
 }
 void sendProgress();
}
$('huntBoard').addEventListener('click',e=>{
 const sticker=e.target.closest('[data-play-sticker]');
 if(sticker){
  const index=Number(sticker.dataset.playSticker);
  playSticker(index);
  return;
 }
 const edit=e.target.closest('[data-edit-light]');
 if(edit)editLight(Number(edit.dataset.editLight));
});
$('resetBtn').addEventListener('click',()=>{if(waiting()||state.hunt?.archived||personalBoard())return;if(!confirm('Clear finds for this board? Mega keeps points earned in other themed nights.'))return;queueProgress([],activeNight()?[...state.found]:[...state.directFound]);state.found.clear();if(activeNight())state.nightFound[state.activeNightId]=[];else{state.directFound.clear();state.megaFound.clear()}store();renderBoard();sendProgress()});

$('shareBtn').addEventListener('click',async()=>{const url=room?location.origin+location.pathname+'#room='+room:location.href;try{if(navigator.share){await navigator.share({title:'Santa HQ Christmas lights hunt',url,text:'Join our Christmas lights hunt!'});return}await navigator.clipboard.writeText(url);$('shareBtn').textContent='Link copied!';setTimeout(()=>$('shareBtn').textContent='Share hunt',2200)}catch(e){if(e.name!=='AbortError')prompt('Copy the hunt link:',url)}});
window.addEventListener('online',()=>{if(room){sendProgress();refresh()}});
window.addEventListener('offline',()=>{if(room)setHuntConnection(false)});
let quickRemaining=false;
let quickMode='suggestions', quickAlbumOpen=false, quickUndo=null, quickUndoTimer, quickJoinMode='join';
let quickSuggestions={key:'',slots:[],offset:0};
let quickGroupScope='';
const quickGroupStates=new Map();
const quickAliases={
 'snowman':'snow man snowperson snow person',
 'grogu-baby-yoda':'yoda baby alien mandalorian',
 'the-abominable-snow-monster':'bumble yeti abominable snowman',
 'gingerbread-person':'ginger bread cookie man',
 'santa-claus':'father christmas st nick saint nicholas santa clause',
 'the-grinch':'green grump mean one whoville',
 'rudolph':'red nose reindeer',
 'olaf':'frozen snowman snow man',
 'bluey':'blue dog heeler',
 'snoopy':'white dog peanuts',
 'peace-sign':'peace symbol circle',
 'giant-christmas-light-bulbs':'jumbo oversized big outdoor yard giant christmas lights bulbs',
 'peppermint-swirl':'mint candy round red white',
 'candy-cane-striped-lights':'peppermint striped red white light post railing column',
 'lights-around-a-garage-door':'garage frame outline doorway house lights',
 'candy-cane':'striped candy red white cane'
};
function quickMatches(clue,query){
 const tokens=slugFor(query).split('-').filter(Boolean);
 if(!tokens.length)return true;
 const name=slugFor(clue.name);
 const key=Object.keys(quickAliases).find(alias=>name===alias||name.endsWith('-'+alias));
 const words=slugFor([clue.name,clue.category,clue.hint,quickAliases[key]].filter(Boolean).join(' '));
 return tokens.every(word=>words.includes(word));
}
function renderPrivateMoments(){
 const section=$('quickPrivateAlbum'),list=$('quickPrivatePhotos');
 const photos=state.photos.filter(photo=>photo.playerId===state.playerId&&photo.teamPhoto&&!photo.shared);
 section.hidden=!photos.length;
 const markup=photos.map(photo=>`<figure><button type="button" data-private-moment="${safe(photo.id)}">View private photo</button>
 ${photo.caption?`<figcaption>${safe(photo.caption)}</figcaption>`:''}
 <button type="button" data-photo-remove="${safe(photo.id)}">Remove photo</button></figure>`).join('');
 if(list.dataset.markup!==markup){list.innerHTML=markup;list.dataset.markup=markup}
}
$('quickPrivatePhotos').onclick=async event=>{
 const open=event.target.closest('[data-private-moment]'),remove=event.target.closest('[data-photo-remove]');
 if(remove){await changePhoto(remove.dataset.photoRemove,'delete');return}
 if(!open)return;
 const photo=state.photos.find(row=>row.id===open.dataset.privateMoment&&row.playerId===state.playerId&&!row.shared);
 if(!photo)return;
 const token=state.token,src=await cacheHuntPhoto(photo.id);
 if(src&&token===state.token){
  $('photoViewerImg').src=src;$('photoViewerTitle').textContent=photo.caption||'Private Christmas moment';$('photoViewer').hidden=false;$('photoViewerClose').focus()
 }
};
function quickGroupFor(clue){
 // Legacy clues may have no explicit category. Classify for display only.
 if(clue.category)return decGroupFor(clue);
 const named=String(clue.name||'').replace(/^(?:a|an) /i,'');
 const name=named.toLowerCase();
 let type=clue.type?.startsWith('color-')?'Colors & styles':{character:'Characters',lights:'Colors & styles',effect:'Words, music & effects'}[clue.type];
 if(/penguin|reindeer/.test(name))return 'animals';
 if(/snowman|santa|elf|sleigh|gingerbread person|present|gift/.test(name))return 'workshop';
 if(/roof|window|door|porch|bush|mailbox|yard|christmas tree/.test(name))return 'neighborhood';
 if(/tunnel|dancing|peace sign|music|projector|word/.test(name))return 'light-show';
 if(/(?:red|blue|green|white|pink|purple|blink|icicle|two colors).*light|two colors|icicle shape/.test(name))return 'colors';
 return decGroupFor({...clue,name:named,...(type?{category:type}:{})});
}
function renderQuickHunt(){
 const enabled=!!state.playerId&&!!state.hunt&&!waiting();
 const playing=enabled&&megaView==='play'&&!quickAlbumOpen;
 document.body.classList.toggle('hunt-quick',playing);
 $('quickHunt').hidden=!playing;
 $('quickAlbumBack').hidden=!(enabled&&megaView==='play'&&quickAlbumOpen);
 if(quickUndo&&(quickUndo.scope!==captureScope()||quickUndo.board!==state.activeNightId||!state.found.has(quickUndo.index)||megaView!=='play')){
  clearTimeout(quickUndoTimer);
  quickUndo=null;
  $('quickActions').hidden=true;
 }
 $('quickPhoto').hidden=true;
 renderPrivateMoments();
 $('quickAlbum').hidden=!['mega','standalone'].includes(state.hunt?.mode);
 $('quickMini').hidden=!isDecemberMega(state.hunt?.seed)||!!(activeNight()||personalBoard())||!!state.hunt?.ended||!!state.hunt?.archived;
 if(!playing)return;
 const focus=document.activeElement;
 const focusedRow=$('quickResults').contains(focus)?focus.dataset.quickFind:null;
 $('quickTitle').textContent=$('boardTitle').textContent;
 $('quickTeam').textContent=state.nickname+(state.hunt.ended?' · Hunt ended':state.hunt.archived?' · Archived':personalBoard()?' · Counts toward Mega':'');
 const available=personalIndices();
 const ids=available;
 const count=available.filter(i=>state.found.has(i)).length;
 const remaining=available.length-count;
 $('quickShowAll').setAttribute('aria-pressed',String(!quickRemaining));
 $('quickShowRemaining').setAttribute('aria-pressed',String(quickRemaining));
 $('quickRemainingCount').textContent=remaining;
 const goal=!activeNight()&&!personalBoard()&&isDecemberMega(state.hunt.seed)?100:available.length;
 patchHuntMarkup($('quickProgress'),count+' found <small>Goal: '+goal+'</small>');
 const query=$('quickSearch').value.trim();
 const f=state.finale;
 const bonus=availableBonus();
 const bonusMatch=bonus&&quickMatches({name:bonus.title,hint:'most unique find bonus unusual creative photo'},query);
 const bonusTile=bonusMatch?`<li class="quick-tile${f.nominated?' is-found':''}"><button type="button" class="quick-collect" data-finale-bonus><span class="quick-sticker"><img src="./village-art/find-bonus-camera.webp" alt="">${f.nominated?'<span class="quick-check" aria-label="Nominated">✓</span>':''}</span><strong>${safe(bonus.title)}</strong></button></li>`:'';
 // Keep the bonus outside picks, scoring and persisted clue indices.
 const category=$('quickCategory').value;
 const filteredBonus=bonusMatch&&(!category||category==='unique-bonus')&&(!quickRemaining||!f.nominated);
 const eligible=i=>state.picks[i]&&(!quickRemaining||!state.found.has(i))&&quickMatches(state.picks[i],query)&&(!category||quickGroupFor(state.picks[i])===category);
 const shown=ids.filter(eligible);
 if(query){
  const exact=slugFor(query);
  shown.sort((a,b)=>Number(slugFor(state.picks[b].name)===exact)-Number(slugFor(state.picks[a].name)===exact));
 }
 $('quickNext').hidden=true;
 $('quickAll').hidden=true;
 $('quickHeading').hidden=true;
 $('editLightHint').hidden=!(shown.length||filteredBonus);
 $('quickEmpty').hidden=!!shown.length||!!filteredBonus;
 $('quickEmpty').textContent=quickRemaining&&!remaining?'You found every clue! Switch to All lights to revisit your finds.':quickRemaining?'No remaining clues match. Search again or switch to All lights.':'No matching lights. Try a different category or search.';
 const justFound=quickUndo&&quickUndo.board===state.activeNightId&&quickUndo.celebrate?quickUndo.index:-1;
 const tile=i=>{
  const clue=state.picks[i],found=state.found.has(i),rarity=stickerRarities[clue.tier]?.[0];
  return `<li class="quick-tile${found?' is-found':''}${i===justFound?' just-collected':''}"><button class="quick-collect" type="button" data-quick-find="${i}" aria-label="${safe(clue.name)}${found?', collected':''}, find options"><span class="quick-sticker"><img src="${safe(captureClueArt(clue))}" alt="" loading="lazy">${found?'<span class="quick-check" aria-hidden="true">✓</span>':''}</span><strong>${safe(clue.name)}</strong>${rarity&&['rare','legendary'].includes(clue.tier)?'<small>'+rarity+'</small>':''}</button></li>`;
 };
 const groups=DEC_GROUPS.map(([id,title])=>({id,title,all:ids.filter(i=>state.picks[i]&&quickGroupFor(state.picks[i])===id),shown:shown.filter(i=>quickGroupFor(state.picks[i])===id)})).filter(g=>g.shown.length);
 if(filteredBonus)groups.push({id:'unique-bonus',title:'Most Unique Find',all:[],shown:[],bonus:true});
 const host=$('quickResults'),scope=JSON.stringify([state.hunt.seed,state.playerId,state.activeNightId,personalBoard()?.theme||'',query,category]);
 if(quickGroupScope){
  // A completed category disappears in Remaining, but retain its open state for All lights.
  const previous=new Set(quickGroupStates.get(quickGroupScope)||[]);
  for(const section of host.querySelectorAll('[data-quick-group]')){if(section.open)previous.add(section.dataset.quickGroup);else previous.delete(section.dataset.quickGroup)}
  quickGroupStates.set(quickGroupScope,previous);
  if(quickGroupStates.size>40)quickGroupStates.delete(quickGroupStates.keys().next().value);
 }
 quickGroupScope=scope;
 const expanded=quickGroupStates.get(scope)||new Set(query||category||groups.length===1?groups.map(g=>g.id):[]);
 const markup=groups.map(g=>{
  const done=g.all.filter(i=>state.found.has(i)).length;
  return `<li class="quick-category"><details data-quick-group="${g.id}"${expanded.has(g.id)?' open':''}><summary><span class="quick-chapter-art"><img src="./village-art/${g.bonus?'find-bonus-camera':chapterArtwork[g.id]}.webp" alt="" loading="lazy"></span><span class="quick-chapter-title"><strong>${safe(g.title)}</strong><small>${g.bonus?'Bonus award · '+(f.nominated?'Nominated':'Choose a photo'):query?g.shown.length+(quickRemaining?' left matching':' matching'):quickRemaining?g.shown.length+' left':done+' of '+g.all.length+' found'}</small></span><span class="quick-chapter-chevron" aria-hidden="true"></span></summary><ul class="quick-results">${g.shown.map(tile).join('')}${g.bonus?bonusTile:''}</ul></details></li>`;
 }).join('');
 if(renderedHuntMarkup.get($('quickResults'))!==markup){
  const focusedSlot=focusedRow==null?-1:[...$('quickResults').querySelectorAll('[data-quick-find]')].indexOf(focus);
  patchHuntMarkup(host,markup);
  for(const section of host.querySelectorAll('[data-quick-group]'))section.open=expanded.has(section.dataset.quickGroup);
  if(focusedRow!=null&&(!focus.isConnected||focus.dataset.quickFind!==focusedRow)){
   ($('quickResults').querySelector(`[data-quick-find="${focusedRow}"]`)||$('quickResults').querySelectorAll('button')[focusedSlot]||$('quickSearch')).focus({preventScroll:true});
  }
 }
}
function showQuickStatus(index,showUndo=true){
 clearTimeout(quickUndoTimer);
 const clue=state.picks[index];
 quickUndo={scope:captureScope(),board:state.activeNightId,index,celebrate:showUndo};
 const rare=showUndo&&['rare','legendary'].includes(clue.tier);
 $('quickActions').classList.toggle('quick-celebration',rare);
 $('quickStatus').textContent=(rare?stickerRarities[clue.tier][0]+' find! ':'')+clue.name+' collected';
 $('quickUndo').hidden=!showUndo;
 $('quickActions').hidden=false;
 const dismiss=()=>{
  if($('quickActions').contains(document.activeElement))quickUndoTimer=setTimeout(dismiss,1200);
  else clearQuickStatus();
 };
 quickUndoTimer=setTimeout(dismiss,9000);
}
function clearQuickStatus(){
 quickUndo=null;
 $('quickActions').hidden=true;
 renderQuickHunt();
}
function setQuickJoin(mode){
 quickJoinMode=mode;
 const competitive=!!room&&state.hunt?.playMode!=='solo';
 $('quickJoinModes').hidden=!competitive;
 $('startBtn').hidden=!!state.hunt?.archived||(competitive&&mode==='resume');
 $('resumeBtn').hidden=!competitive||mode!=='resume';
 $('huntEntryCredentials').textContent=mode==='resume'?'Use your original team name and four-digit PIN.':'Choose a team name and four-digit PIN.';
 $('huntEntryCredentials').hidden=!competitive;
 $('quickJoinModes').querySelectorAll('[data-join-mode]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.joinMode===mode)));
}
$('quickJoinModes').onclick=event=>{
 const button=event.target.closest('[data-join-mode]');
 if(button)setQuickJoin(button.dataset.joinMode);
};
$('quickCategory').replaceChildren(new Option('All lights',''),...DEC_GROUPS.map(([id,title])=>new Option(title,id)));
$('quickCategory').onchange=renderQuickHunt;
$('quickShowAll').onclick=()=>{quickRemaining=false;renderQuickHunt()};
$('quickShowRemaining').onclick=()=>{quickRemaining=true;renderQuickHunt()};
$('quickSearch').oninput=renderQuickHunt;
$('simpleFeedOpen').onclick=()=>{if(['mega','standalone'].includes(state.hunt?.mode))setMegaView('photos');else $('momentsEntryOpen').click()};
$('quickNext').onclick=()=>{
 quickSuggestions.offset+=6;quickSuggestions.slots=[];
 renderQuickHunt();
 if($('quickNext').hidden)$('quickResults').querySelector('button')?.focus({preventScroll:true});
};
$('quickAll').onclick=()=>{quickMode=quickMode==='all'&&!$('quickSearch').value.trim()?'suggestions':'all';$('quickSearch').value='';renderQuickHunt()};
$('quickAlbum').onclick=()=>{setMegaView('play');quickAlbumOpen=true;renderQuickHunt();openAlbumPage('index')};
$('quickAlbumBack').onclick=()=>{quickAlbumOpen=false;renderQuickHunt();$('quickSearch').focus({preventScroll:true})};
$('quickMini').onclick=()=>{
 const options=$('quickMiniOptions');
 options.hidden=!options.hidden;
 $('quickMini').setAttribute('aria-expanded',String(!options.hidden));
 if(!options.hidden){$('quickTheme').focus();options.scrollIntoView({block:'center'})}
};
$('quickTheme').replaceChildren(...ACTIVE_THEME_DEFS.map(([id,name])=>new Option(name,id)));
$('quickStartMini').onclick=()=>{
 $('quickMiniOptions').hidden=true;
 $('quickMini').setAttribute('aria-expanded','false');
 $('quickSearch').value='';$('quickCategory').value='';quickMode='suggestions';quickAlbumOpen=false;
 startPersonal($('quickTheme').value);
 if(personalBoard()){window.scrollTo(0,0);$('quickTitle').focus({preventScroll:true})}
};
$('quickPhoto').onclick=()=>{
 if(quickUndo?.scope===captureScope()&&quickUndo.board===state.activeNightId)openPhotoCapture(quickUndo.index)
};
function collectSticker(index){
 if(state.found.has(index))return;
 toggleFind(index,state.photoMode);
 if(!state.found.has(index))return;
 showQuickStatus(index);
 $('huntBoard').querySelector(`[data-spot="${index}"]`)?.classList.add('sticker-just-found');
 renderQuickHunt();
}
function editLight(index){
 const clue=state.picks[index],night=activeNight(),scope=captureScope(),token=state.token;
 const valid=()=>clue&&state.playerId&&scope===captureScope()&&token===state.token&&night?.id===activeNight()?.id&&clue.name===state.picks[index]?.name&&!waiting();
 if(!valid()||$('editLight'))return;
 const checked=state.found.has(index),locked=!!(state.hunt?.archived||state.hunt?.ended);
 const photos=ownedCluePhotos(clue,index),linked=checked&&!night&&state.hunt?.mode==='mega'&&!state.directFound.has(index);
 const photoAllowed=canCapture(),othersAllowed=!!(room&&state.token&&state.hunt?.playMode!=='solo');
 const dialog=document.createElement('dialog');
 dialog.id='editLight';dialog.setAttribute('aria-labelledby','editLightName');
 const icon=(name)=>({camera:'<svg viewBox="0 0 24 24"><path d="M3 7h4l2-3h6l2 3h4v13H3z"/><circle cx="12" cy="13" r="4"/></svg>',check:'<svg viewBox="0 0 24 24"><path d="m5 12 4 4L19 6"/></svg>',friends:'<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="m4 16 5-5 4 4 3-3 4 4"/><circle cx="15.5" cy="8.5" r="1"/></svg>'}[name]);
 dialog.innerHTML=`<header class="clue-sheet-head"><img src="${safe(captureClueArt(clue))}" alt=""><div><h2 id="editLightName">${safe(clue.name)}</h2><p>${checked?'✓ Found':clue.hint?safe(clue.hint):'Ready to find!'}</p></div><button type="button" data-close aria-label="Close options" autofocus>×</button></header>
 <div class="clue-sheet-actions">
  <button type="button" data-add ${photoAllowed?'':'disabled'}><span class="clue-sheet-icon">${icon('camera')}</span><span><strong>${photos.length?'Add another photo':'Add with photo'}</strong>${!photoAllowed?'<small>'+(locked?'Hunt has ended':state.photoMode?'Photo capture unavailable':'Photos aren’t enabled for this hunt')+'</small>':''}</span></button>
  <button type="button" data-check ${locked||linked?'disabled':''}><span class="clue-sheet-icon">${icon('check')}</span><span><strong>${checked?'Remove checkmark':'Add without photo'}</strong>${linked?'<small>Found in a themed challenge</small>':checked&&photos.length?'<small>Your saved photos stay</small>':''}</span></button>
  <button type="button" data-others ${othersAllowed?'':'disabled'}><span class="clue-sheet-icon">${icon('friends')}</span><span><strong>View others’ finds</strong>${!othersAllowed?'<small>Available in shared hunts</small>':''}</span></button>
 </div>
 ${photos.length&&!locked?`<details class="clue-saved-photos"><summary>Manage saved photos (${photos.length})</summary>${photos.map((photo,i)=>`<div><img alt="Photo ${i+1}" width="62" height="62" data-clue-photo="${i}"><span><small>${photo.shared?'Shared':'Private'}</small><button type="button" data-remove="${i}" aria-label="Remove photo ${i+1}">Remove photo</button>${othersAllowed?`<button type="button" data-visibility="${i}">${photo.shared?'Unshare photo':'Share photo'}</button>`:''}</span></div>`).join('')}</details>`:''}`;
 document.body.append(dialog);
 dialog.onclose=()=>dialog.remove();
 dialog.showModal();
 dialog.querySelectorAll('[data-clue-photo]').forEach(async img=>{
  const src=await cacheHuntPhoto(photos[Number(img.dataset.cluePhoto)].id);
  if(src&&dialog.open&&valid())img.src=src;
 });
 dialog.onclick=e=>{
  const button=e.target.closest('button');
  if(!button||button.disabled)return;
  dialog.close();
  if(!valid())return;
  const readOnly=state.hunt?.archived||state.hunt?.ended;
  if(button.hasAttribute('data-others')&&othersAllowed)void openClueAlbum(index,true);
  else if(button.hasAttribute('data-check')&&!readOnly&&!linked&&state.found.has(index)===checked){
   if(checked){toggleFind(index,state.photoMode);clearQuickStatus();$('stickerAnnouncement').textContent=clue.name+(state.found.has(index)?' checked.':' unchecked.');}
   else collectSticker(index);
  }else if(button.hasAttribute('data-remove')&&!readOnly)void changePhoto(photos[Number(button.dataset.remove)].id,'delete');
  else if(button.hasAttribute('data-visibility')&&!readOnly&&othersAllowed)void changePhoto(photos[Number(button.dataset.visibility)].id,'visibility');
  else if(button.hasAttribute('data-add')&&canCapture())openPhotoCapture(index);
 };
}
function playSticker(index){editLight(index)}
$('quickResults').onclick=event=>{
 const button=event.target.closest('[data-quick-find]');
 if(!button)return;
 playSticker(Number(button.dataset.quickFind));
};
$('quickUndo').onclick=()=>{
 const undo=quickUndo;
 if(undo?.scope===captureScope()&&undo.board===state.activeNightId&&state.found.has(undo.index)){
  toggleFind(undo.index,state.photoMode);
  $('stickerAnnouncement').textContent=state.found.has(undo.index)?'This find was earned in another adventure.':state.picks[undo.index].name+' removed from finds.';
 }
 clearQuickStatus();
};

window.MegaAwards.connect({room,state,resizeForHunt,refresh});
window.mountHuntMoments?.({$,state,room,safe,slugFor,coordinatedFinds,teamIcon,photoUrl,photoAuth,loadGallery,setMegaView,waiting,openPhotoCapture,changePhoto,resizeForHunt,sendHuntPhoto});
init();
})();

// A phone shortcut can open this page directly without visiting the dashboard.
if('serviceWorker' in navigator&&window.isSecureContext){
 void navigator.serviceWorker.register('./sw.js').then(registration=>{
  document.addEventListener('visibilitychange',()=>{
   if(!document.hidden)void registration.update().catch(()=>{});
  });
 }).catch(()=>{});
}
