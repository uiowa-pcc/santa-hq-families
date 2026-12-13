/* Tradition countdowns share the existing family calendar and shopping profile. */
(() => {
'use strict';
const names={kindness:'Little Acts of Christmas Kindness',storybook:'Christmas Storybook Countdown',
 movie:'Christmas Movie Countdown',baking:'Christmas Baking Planner',memory:'December Memory Maker',advent:'Build Your Own Advent'};
const artwork={kindness:'gift',storybook:'books',movie:'cocoa',baking:'ginger',memory:'present',advent:'crafts'};
const groups={
 'Helping at home':[
 ['A place for everyone','Set out napkins and count a place for each person.'],
 ['Coat hook helper','With a grown-up, sort hats and mittens into their usual spots.'],
 ['Sock match','Pair clean socks so someone has one less thing to fold.'],
 ['Pet water helper','Help a grown-up refill your pet’s bowl with fresh water.'],
 ['Story shelf tidy','Put a handful of books back where younger readers can reach them.'],
 ['Welcome-home slippers','Put someone’s slippers beside their usual chair.'],
 ['Kitchen reset','Wipe the table with a damp cloth after snack.'],
 ['Toy rescue','Return three toys to their owners or their homes.'],
 ['Breakfast surprise','Help put out bowls and spoons before the others wake.'],
 ['Make a cozy spot','Fold a blanket and set it on the sofa for someone who needs a rest.']
 ],
 Gratitude:[
 ['Thank-you picture','Draw something a grown-up did that made your day better.','Paper'],
 ['Gratitude popcorn','Take turns naming little things someone did for you this week.'],
 ['Thank the cook','Tell whoever made your meal which part you liked and why.'],
 ['Teacher thank-you','Dictate or write one specific thanks for a teacher or coach.','Paper'],
 ['Thank the helpers','Say thank you to someone helping at the library or store while your grown-up is with you.'],
 ['Favorite family memory','Tell someone about a happy moment they made possible.'],
 ['A mail carrier wave','Wave or say thanks with your grown-up if you see your mail carrier.'],
 ['The bedtime thank-you','Tell someone one kind thing you noticed them do today.'],
 ['Good things jar','Draw a little good thing and put it in a clean jar or box.','Paper'],
 ['Thank a reader','Tell someone why you like hearing them read a story to you.']
 ],
 Friendship:[
 ['Let a friend choose','Offer a friend or sibling the first pick of a game or story.'],
 ['A turn at the front','Give someone else the first turn in a game you already play.'],
 ['Invite someone in','Ask someone you know if they want to join your game.'],
 ['A tiny cheer','Name something a friend worked hard on and celebrate it.'],
 ['Listen to their story','Ask someone to tell you about their day and give them time to finish.'],
 ['Make room beside you','Offer someone a seat during a shared story or snack.'],
 ['The helpful hint','Ask whether someone wants help with a puzzle before offering a hint.'],
 ['A game for both of us','Adapt a game so a younger sibling can have fun too.'],
 ['Friendship bookmark','Fold a scrap of paper into a bookmark for a friend.','Paper'],
 ['Make it right','If someone feels hurt, ask what small thing might make it better.']
 ],
 Generosity:[
 ['Pass on a favorite','Choose a clean toy you’re ready to pass on. Let a grown-up arrange where it goes.',null,10],
 ['A spare winter hat','Ask a grown-up whether an outgrown hat can be shared with someone who needs it.',null,10],
 ['A book to pass on','Pick a gently used book to offer to another family through your grown-up.'],
 ['Craft supplies to share','Set aside extra paper or stickers for a sibling to use.'],
 ['Give a little time','Ask someone you know what five minutes of help would mean to them.'],
 ['Choose the extra','With a grown-up, see if your pantry has an unopened item a food pantry requests.',null,15],
 ['Library donation check','Ask a grown-up to check whether your library accepts used books before packing one.',null,10,5],
 ['A warm welcome','Offer a visiting family member a cushion and help them get settled.'],
 ['Make the quiet choice','Let someone who needs rest choose a quiet activity.'],
 ['Share your know-how','Offer to teach someone you know a simple fold, song or silly dance.',null,10]
 ],
 Creativity:[
 ['A paper hug','Draw open arms and write or dictate “I’m thinking of you.”','Paper'],
 ['Make a joy chain','Add one link for a kind thing you saw, then share the story.','Paper, Tape',10],
 ['Design a cheer-up sign','Make a small colorful sign for someone’s usual spot at home.','Paper'],
 ['A concert of one','Sing a short song to someone who wants to hear it.'],
 ['Kindness puppet show','Use a sock puppet to act out helping someone who dropped things.',null,10],
 ['Draw a family coupon','Offer a small thing you can really do, like putting away shoes.','Paper'],
 ['Make a paper snowflake','Ask an adult to help with cutting. Give the snowflake to someone you know.','Paper, Child-safe scissors',15],
 ['Make a kind ending','Tell a two-minute story in which a character notices someone needs help.'],
 ['Make a story basket','Set two books and a blanket by a chair for someone to enjoy.'],
 ['Make a reusable gift tag','Cut a tag from scrap card with a grown-up and decorate the blank side.','Scrap card, String',10]
 ],
 Community:[
 ['Put it back where it goes','Return a library book or shopping basket to its correct spot with a grown-up.'],
 ['A little library visit','With a grown-up, leave a suitable book at a Little Free Library if it has room.',null,15],
 ['Say hello to a neighbor','Offer a friendly wave with your grown-up on your usual walk.'],
 ['Hold the door together','With an adult beside you, help hold a safe, easy-to-open door.'],
 ['Give the path some room','Move over with your grown-up to give someone space on the sidewalk.'],
 ['Clean-up crew','Pick up your own craft materials so the next group has a tidy table.'],
 ['Thank a community helper','Make a card for a helper you know, signed only as your grown-up agrees.','Paper',10],
 ['Give kindly at a drive','Let a grown-up check a donation drive’s needs and choose one item together.',null,15,4,5],
 ['Care for a shared bench','On a dry day, tell your grown-up if a favorite park bench needs attention.'],
 ['Help park the cart','While holding your grown-up’s hand, help return your cart to the store’s cart area.']
 ],
 Nature:[
 ['Water a plant','Ask how much water a houseplant needs, then give it a little together.'],
 ['Leave a little shelter','Keep a small patch of leaves undisturbed for bugs and other tiny neighbors.'],
 ['Winter bird count','Watch quietly from inside and tell someone which birds visited.'],
 ['A scrap-paper tray','Save blank sides of scrap paper for future drawings.'],
 ['Lights-off helper','Turn off a light when everyone leaves a room.'],
 ['Sort the recycling','With a grown-up, sort a few clean paper items according to local rules.'],
 ['Pick up safely','On your own walk, point out litter so an adult can collect safe pieces with gloves.','Gloves',10],
 ['Share a nature discovery','Notice an evergreen, seed or bird track and show someone without disturbing it.'],
 ['Check your pet’s cozy spot','Make sure your pet has their usual dry blanket, with a grown-up’s help.'],
 ['Remember the reusable bag','Put a reusable bag by the door for your next family errand.']
 ]
};
// Keep existing catalog IDs and show warmer wording for unchanged saved suggestions.
const kindnessCopy={
 'act-0-0':['Make room for everyone','Put out a napkin for each person so everyone has a place at the table.'],
 'act-0-1':['Help someone get cozy','Ask who needs their mittens or hat, then bring them the right pair.'],
 'act-0-2':['Make a matching pair','Find a pair of socks for someone you love and bring it to them.'],
 'act-0-3':['Give your pet a drink','Help a grown-up refill your pet’s bowl with fresh water.'],
 'act-0-4':['Pick a story to share','Choose a book and invite someone to read it with you.'],
 'act-0-6':['Make a snack spot for someone','Ask who would like to sit with you. Make a clean spot and invite them over.'],
 'act-0-7':['Give a toy a new turn','Offer someone a turn with a toy you love. Play together if they’d like.'],
 'act-0-8':['Surprise someone at breakfast','Ask a grown-up how you can make breakfast feel special for someone.'],
 'act-1-1':['Say something kind','Take turns telling each other one kind thing you noticed this week.'],
 'act-1-3':['Thank your teacher','Tell or draw one thing your teacher or coach did that helped you.'],
 'act-1-7':['Say thank you at bedtime','Tell someone one kind thing you noticed them do today.'],
 'act-2-1':['Let someone go first','Invite someone else to take the first turn in a game you already play.'],
 'act-2-8':['Make a bookmark for a friend','Fold a scrap of paper into a bookmark for a friend.'],
 'act-3-0':['Share a toy you’ve outgrown','Choose a toy you’re ready to share. A grown-up can help it find a new home.'],
 'act-3-6':['Share a story with the library','Ask a grown-up whether your library takes book donations. If it does, choose a book together.'],
 'act-4-2':['Make someone smile','Draw a sign for someone with a picture or a few words to brighten their day.'],
 'act-4-5':['Make a kindness coupon','Draw a coupon for something you’d like to do together, like reading a story.'],
 'act-5-0':['Help at the library','Return a book with a grown-up so another family can read it.'],
 'act-5-5':['Leave a place ready for friends','At a shared craft table, tidy up the things you used so the next group can have fun.'],
 'act-5-8':['Look after a favorite park spot','Tell a grown-up if a place you share with neighbors needs a little care.'],
 'act-6-3':['Share paper for drawing','Save the blank side of a used page and offer it to someone who likes to draw.'],
 'act-6-4':['Make a cozy moment','Ask a grown-up to dim a light and invite someone to sit with you for a quiet moment.'],
 'act-6-7':['Show someone a winter wonder','Find a pinecone or bird track. Invite someone to look with you and leave it where it is.']
};
const actLocation={
 'act-1-4':'Out and about','act-1-6':'Out and about','act-3-6':'Out and about',
 'act-5-0':'Out and about','act-5-1':'Out and about','act-5-2':'Out and about','act-5-3':'Out and about',
 'act-5-4':'Out and about','act-5-5':'Out and about','act-5-7':'Out and about','act-5-8':'Out and about',
 'act-5-9':'Out and about','act-6-6':'Out and about'
};
const originalActs=Object.entries(groups).flatMap(([group,rows],i)=>rows.map(([title,steps,supplies,minutes=5,age=3,cost=0],j)=>({id:'act-'+i+'-'+j,title,steps,group,supplies:supplies?.split(', ')||[],minutes,age,cost})));
const acts=originalActs.map(item=>{
 const [title,steps]=kindnessCopy[item.id]||[item.title,item.steps];
 return {...item,title,steps,location:actLocation[item.id]||'At home'};
});
const originalById=new Map(originalActs.map(act=>[act.id,act]));
const kindnessById=new Map(acts.map(act=>[act.id,act]));
const progressNames={kindness:['Kindness tree','kind acts'],storybook:['Story trail','stories read'],movie:['Movie marquee','movies watched'],
 baking:['Christmas bakery','bakes finished'],memory:['Memory collection','memories made'],advent:['Advent stars','days complete']};
const featureArt={kindness:'kid-art/letter',storybook:'kid-art/book-snow',movie:'peppermint-art/calendar-and-cocoa',
 baking:'planner-art/gingerbread',memory:'peppermint-art/christmas-lantern',advent:'kid-art/bell'};
const kindnessArt={'Helping at home':'kid-art/house',Gratitude:'kid-art/envelope',Friendship:'kid-art/book-mitten',
 Generosity:'peppermint-art/wrapped-gifts',Creativity:'kid-art/pen',Community:'kid-art/post',Nature:'kid-art/deer'};
const ornamentRows=[[52,29,2,8],[51,39,3,9],[51,49,4,9],[51,59,5,9],[51,70,7,8],[51,80,10,6]];
const ornamentPositions=ornamentRows.flatMap(([cx,y,n,gap])=>Array.from({length:n},(_,i)=>[cx+(i-(n-1)/2)*gap,y]));

const activityPrintCSS=`
@page{size:letter portrait;margin:.42in}
body:has(.print-tradition){box-sizing:border-box;margin:16px auto;padding:0 14px;max-width:8.3in}
.print-tradition{--accent:#a42e51;--deep:#173e32;--mint:#e5f4e9;--rim:#81ad99;color:var(--deep);font:11pt/1.25 "Trebuchet MS",system-ui,sans-serif}
.print-storybook{--accent:#544785;--mint:#eeedfc;--rim:#a79dc3}
.print-movie{--accent:#a1394c;--mint:#ffedf0;--rim:#d09ba1}
.print-baking{--accent:#9e3f2c;--mint:#fff0da;--rim:#ca9b75}
.print-memory{--accent:#704f81;--mint:#f4eef8;--rim:#bea8c8}
.print-advent{--accent:#1b624d;--mint:#e2f4ed;--rim:#85ae9d}
.print-hero{display:grid;grid-template-columns:minmax(0,1fr) 166px;gap:12px;align-items:center;
 padding:10px 14px 6px;border:1.5px solid var(--rim);border-top:6px solid var(--accent);border-radius:15px;background:var(--mint);margin:8px 0 12px;break-inside:avoid}
.print-kindness .print-hero{grid-template-columns:minmax(0,1fr) 218px}
.print-kindness.monthly .print-hero{grid-template-columns:minmax(0,1fr) 198px}
.print-brand::after{content:"";display:block;width:54px;height:5px;margin-top:3px;border-radius:10px;
 background:repeating-linear-gradient(125deg,var(--accent) 0 5px,#fff 5px 10px)}
.print-hero h1{font:bold clamp(21pt,4vw,31pt)/1.03 Georgia,serif;color:var(--deep);letter-spacing:-.035em;margin:2px 0 7px;padding:0;border:0;overflow-wrap:anywhere}
.print-brand{font-weight:800;color:var(--accent);letter-spacing:.04em}
.print-hero p{margin:5px 0 6px;white-space:normal}
.print-hero .tr-tree{position:relative;width:100%;aspect-ratio:1}
.print-hero .tr-tree img,.print-feature{display:block;width:100%;height:100%;max-width:none;object-fit:contain}
.print-hero .tr-ornament{position:absolute;left:var(--x);top:var(--y);transform:translate(-50%,-50%);display:grid;place-items:center;
 width:13px;height:13px;border-radius:50%;border:1.25px solid #143d33;background:#fff;color:#771b3e;font:10px/1 system-ui}
.print-hero .tr-ornament.filled{background:#ffd1df}
.print-tradition h2{font:700 14pt Georgia,serif;color:var(--accent);margin:4px 0}
.print-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}
.print-grid>b{color:var(--accent);font-size:9pt;text-align:center;padding-bottom:2px}
.print-date,.print-count li{border:1px solid var(--rim);border-radius:8px;padding:5px;overflow-wrap:anywhere;break-inside:avoid}
.print-date{min-height:92px}
.print-date p,.print-count p{display:flex;align-items:flex-start;gap:5px;line-height:1.2;margin:4px 0 0;white-space:normal}
.print-date p{font-size:9.5pt}
.print-instruction{display:block;margin-top:3px;font-size:9.5pt;font-weight:400;color:var(--deep)}
.print-date .print-instruction{font-size:8pt}
.print-date strong,.print-count strong{font-weight:650}
.print-check{display:inline-grid;place-items:center;flex:none;width:24px;height:24px;border:1.5px solid var(--accent);border-radius:50%;color:var(--accent);line-height:1}
.print-date .print-check{width:17px;height:17px}
.print-count{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;padding:0;margin:0;list-style:none}
.print-count li{min-height:69px;padding:9px 10px}
.print-count li:nth-child(4n+1),.print-count li:nth-child(4n+4){background:var(--mint)}
.print-short .print-count li{box-sizing:border-box;min-height:93px}.print-count li>b,.print-date>b{font-size:9pt;color:var(--accent)}
.print-tradition.countdown:not(.ink){--accent:#a61f44;--deep:#3e2030;--mint:#ffe7ef;--rim:#db95aa}
.countdown .print-hero{position:relative;border-top:1.5px solid var(--rim);overflow:hidden;padding-top:14px}
.countdown .print-hero::before{content:"";position:absolute;inset:0 0 auto;height:7px;background:repeating-linear-gradient(130deg,#ac2149 0 9px,#ffd3e0 9px 16px,#fff9fb 16px 24px)}
.countdown .print-brand{color:var(--accent)}
.countdown:not(.ink) .print-hero{background:linear-gradient(112deg,#ffe7ef,#fff4f7 70%,#ffe0e9)}
.countdown .print-candy{display:block;width:74px;height:36px;object-fit:contain;margin:4px 0 0}
.countdown .print-count li{border-radius:12px;border-left:4px solid var(--rim)}
.countdown:not(.ink) .print-count li{background:#fff8fa}
.countdown:not(.ink) .print-count li:nth-child(4n+1),.countdown:not(.ink) .print-count li:nth-child(4n+4){background:#ffe9f1;border-left-color:#ac2149}
.countdown .print-day{display:inline-block;padding:2px 8px;border-radius:30px;background:var(--mint);color:var(--accent);font-size:9pt}
.countdown:not(.ink) .print-count li:nth-child(4n+1) .print-day,.countdown:not(.ink) .print-count li:nth-child(4n+4) .print-day{background:#a61f44;color:#fff}
.countdown:not(.ink) .print-check{background:#fff}
.countdown.ink .print-hero::before{background:repeating-linear-gradient(130deg,#777 0 2px,white 2px 10px)}
.countdown.ink .print-candy{filter:grayscale(1);opacity:.55}
.print-tradition.ink{--accent:#222;--deep:#111;--mint:white;--rim:#737373}
.ink .print-hero img{filter:grayscale(1) brightness(1.6);opacity:.42}
.ink .print-hero .tr-ornament.filled{background:#ddd;color:#111}
@media print{
 body:has(.print-tradition){margin:0;padding:0;max-width:none}
 body>button{display:none!important}
 .print-tradition{print-color-adjust:exact;-webkit-print-color-adjust:exact}
}
`;
const classics='https://www.penguinrandomhouse.com/the-read-down/classic-christmas-books-for-kids/';
const booksBase=[
 ['The Snowy Day','Ezra Jack Keats','Snow & winter',2,5,7,'https://www.penguinrandomhouse.com/books/323302/the-snowy-day-by-ezra-jack-keats/'],
 ['Pick a Pine Tree','Patricia Toht','Family traditions',3,7,8,'https://www.candlewick.com/9781536216028/pick-a-pine-tree/'],
 ['Bear Stays Up for Christmas','Karma Wilson','Animals & kindness',3,7,8,'https://www.simonandschuster.com/books/Bear-Stays-Up-for-Christmas/Karma-Wilson/The-Bear-Books/9781416958963'],
 ['The Lost Gift','Kallie George','Animals & kindness',3,7,8,'https://www.kalliegeorge.com/all-books/lost-gift'],
 ['Christmas','Britta Teckentrup','Family traditions',3,7,8,'https://www.penguinrandomhouse.com/books/824393/christmas-by-britta-teckentrup/'],
 ['How to Catch Santa','Jean Reagan','Santa & surprises',4,8,10,'https://www.rhcbooks.com/books/240957/how-to-catch-santa'],
 ['The Christmas Wish','Lori Evert','Snow & winter',3,8,10,'https://www.penguinrandomhouse.com/books/224221/the-christmas-wish-by-lori-evert-illustrated-by-per-breiehagen/'],
 ['The Jolly Christmas Postman','Janet & Allan Ahlberg','Santa & surprises',5,9,15,'https://www.hachettebookgroup.com/titles/allan-ahlberg/the-jolly-christmas-postman/9780316127158/'],
 ["Little Blue Truck’s Christmas",'Alice Schertle','Family traditions',2,5,6,'https://library.wasatchcounty.gov/Record/203466'],
 ['Dream Snow','Eric Carle','Snow & winter',2,6,6,'https://www.scholastic.com/content/dam/teachers/lesson-plans/migrated-featured-files/booklist_holiday.pdf'],
 ['The Polar Express','Chris Van Allsburg','Santa & surprises',4,9,12,'https://www.scholastic.com/content/dam/teachers/lesson-plans/migrated-featured-files/booklist_holiday.pdf'],
 ['The Mitten','Jan Brett','Animals & kindness',3,8,10,'https://janbrett.com/bookstores/mitten_book.htm'],
 ['How the Grinch Stole Christmas!','Dr. Seuss','Animals & kindness',4,9,12,classics],
 ['Mr. Willowby’s Christmas Tree','Robert Barry','Family traditions',3,8,10,'https://www.penguinrandomhouse.com/books/9144/mr-willowbys-christmas-tree-by-robert-barry-illustrated-by-robert-barry/']
].map(([title,author,theme,min,max,minutes,source],i)=>({id:'book-'+i,title,author,theme,min,max,minutes,source}));
const T=globalThis.SantaTraditionTools;
const books=booksBase.concat(globalThis.SantaTraditionCatalog.books);
const {films}=globalThis.SantaTraditionCatalog;
const {recipes,prompts,fold,day:validDate,dateList,inYear}=T;
// Standalone ideas use the public suggestions only, never assignments in a family countdown.
const activitySources=[
 [acts,'Kindness','gift',a=>({place:a.location==='Out and about'?'Outdoor':'Indoor',cost:a.cost})],
 [books,'Christmas Reading','books',a=>({age:a.min,steps:'Read aloud together. '+a.title+' by '+a.author+'. Borrow a copy or read one you already have.',supplies:['Book'],prep:5})],
 [films,'Christmas Movies','cocoa',a=>({steps:[a.rating,a.notes,'Check where to watch before movie night.'].filter(Boolean).join(' '),prep:5})],
 [recipes,'Christmas Baking','ginger',a=>({ingredients:a.ingredients,supplies:a.ingredients.map(i=>i.name),variation:a.prep,prep:15})],
 [prompts.map((title,i)=>({title,id:'prompt-'+i})),'Memory-Making','present',a=>({steps:'Talk about this moment together. Save a note or photo in Christmas Memories if you’d like.',cost:0})]
];
const standalone=activitySources.flatMap(([items,category,art,details])=>items.map(a=>({
 key:'tradition-idea-'+a.id,name:a.title,category,art,age:a.age||3,duration:a.minutes||(art==='ginger'?45:10),
 prep:0,place:'Indoor',cost:null,supplies:a.supplies||[],steps:a.steps||'',source:a.source,...details(a)
})));
const acquisition={owned:'Already own',borrowed:'Borrowed',borrow:'Plan to borrow',buy:'Plan to buy',other:'Other arrangement'};
const libraryTitle={storybook:'My Christmas Books',movie:'My Christmas Watchlist',baking:'My Family Recipes'};
const kindLabel={kindness:'Kindness',storybook:'Storybook',movie:'Movie night',baking:'Baking',memory:'Memory',advent:'Advent'};
const introduction={kindness:'Small ways to make someone’s day',storybook:'One cozy story at a time',movie:'Make movie nights a tradition',
 baking:'Bake, decorate and share',memory:'Keep the little moments',advent:'Make the countdown your own'};
const blanks={kindness:'Choose a kind act',storybook:'Choose a story',movie:'Choose a movie',baking:'Choose what to bake',memory:'Save a little memory',advent:'Choose an Advent activity'};
const clean=s=>String(s??'').trim();
const docTitle=(row,e)=>e?.title||blanks[row.kind];
const running=row=>!row.lifecycle||row.lifecycle==='active';
const protectedRow=row=>row.visibility==='private'||row.kind==='memory'||row.kind==='storybook'&&row.surprise;
const generic=row=>row.kind==='storybook'?'Storybook night':'Advent surprise';
const templates={
 kindness:{name:'12 Days of Little Kindness',description:'One small, free act a day, usually five minutes.',length:'12',frequency:'daily'},
 storybook:{name:'24 Cozy Christmas Stories',description:'A story a night through Christmas Eve. Use books you own or try the library.',length:'eve',frequency:'daily'},
 movie:{name:'Christmas Movie Weekends',description:'One Saturday showing per weekend, with short and family-friendly picks.',length:'month',frequency:'custom'},
 baking:{name:'Our Christmas Cookie Day',description:'Decorated sugar cookies and gingerbread stars, with one ingredient list.',length:'1',frequency:'daily'},
 memory:{name:'A December to Remember',description:'One gentle memory prompt a week, with room for photos and notes.',length:'month',frequency:'weekly'},
 advent:{name:'24 Days of Christmas Magic',description:'A mix of kindness, crafts, and cozy moments through Christmas Eve.',length:'eve',frequency:'daily'}
};
const datesFor=row=>[...new Set(row.entries.map(e=>e.date).filter(validDate))].sort();
const nightsFor=row=>datesFor(row).length;
const readingTitle=count=>count+' Cozy Christmas '+(count===1?'Story':'Stories');
const nightSummary=row=>{
 const count=nightsFor(row);
 return count+' '+(row.kind==='storybook'?'reading '+(count===1?'night':'nights'):
  row.kind==='movie'?'movie '+(count===1?'night':'nights'):
  row.kind==='baking'?'baking '+(count===1?'day':'days'):(count===1?'date':'dates'));
};
const visible=(row,unlocked)=>Object.hasOwn(names,row?.kind)&&(unlocked||!protectedRow(row)||row.projected);
function home(rows=[],today,tomorrow,unlocked){
 const scheduled=rows.filter(row=>running(row)&&visible(row,unlocked));
 const entries=scheduled.flatMap(row=>row.entries.filter(e=>e.date===today&&e.status!=='skipped'&&!e.ref&&(e.title||e.projected))
  .filter(e=>row.kind!=='kindness'||row.reveal).map(e=>({row,e})));
 if(entries.length>1&&entries.some(({e})=>!e.status))return ["Today’s Traditions",'tradition','today',today];
 const next=entries.find(({e})=>!e.status);
 if(next){
  const {row,e}=next;
  const title=e.projected?e.title:protectedRow(row)?(row.kind==='memory'?'Make a Christmas memory':generic(row)):e.private?generic(row):docTitle(row,e);
  return ['Today · '+title,'tradition',row.key,today];
 }
 const prepare=scheduled.find(row=>row.entries.some(e=>e.date===tomorrow&&e.title&&!e.status&&
  (row.kind==='baking'&&!e.baked&&(!e.private||unlocked)||unlocked&&row.kind==='storybook'&&row.wrap&&!e.wrapped)));
 if(prepare)return ['Get ready · '+(prepare.kind==='baking'?'Christmas baking':'Wrap a storybook'),'tradition',prepare.key,tomorrow];
 return null;
}
function mount({state,bridge,root,modal,open,change,today,add,short,long,safe,art,notify,activities,onActivity,readMemoryPhoto}){
 const unlocked=()=>bridge.surprisesUnlocked?.()??true;
 const series=()=>state.series.filter(row=>visible(row,unlocked()));
 const get=key=>series().find(row=>row.key===key);
 const isBook=row=>row.kind==='storybook';
 const locked=(row,e)=>!!(row.projected||e?.projected||protectedRow(row)&&!unlocked());
 const byDate=entries=>[...entries].sort((a,b)=>a.date.localeCompare(b.date));
 const earlier=(key)=>series().filter(row=>row.kind===key).sort((a,b)=>b.start.localeCompare(a.start))[0];
 const catalog=(kind)=>kind==='storybook'?books:kind==='movie'?films:kind==='baking'?recipes:[];
 const libraryRows=kind=>kind==='storybook'?state.seriesBooks:state.seriesCatalog.filter(b=>b.kind===kind);
 const find=(kind,id)=>libraryRows(kind).find(item=>item.key===id)||catalog(kind).find(item=>item.id===id);
 const normalize=s=>fold(s).replace(/[’‘]/g,"'");
 const editable=row=>!row.projected&&(!protectedRow(row)||unlocked())&&(!row.entries.some(e=>e.private||e.projected)||unlocked());
 const requireUnlock=()=>bridge.unlockSurprises?.();
 const title=row=>row.kind==='storybook'&&!row.projected&&/^\d+ Cozy Christmas (Story|Stories)$/.test(row.name||'')?
  readingTitle(nightsFor(row)):row.name||names[row.kind];
 const groupName=row=>row.kind==='baking'?'Baking Plan':'Countdown';
 const completionLabel=row=>isBook(row)?'Mark read':row.kind==='movie'?'Mark watched':'Complete';
 const canComplete=(row,e)=>running(row)&&!e.status&&!e.ref&&!locked(row,e)&&e.title;
 const canChange=(row,e)=>editable(row)&&running(row)&&!e.status&&!e.reserved&&!e.ref&&!locked(row,e)&&
  !state.seriesMemories.some(m=>m.seriesKey===row.key&&m.entryId===e.id)&&
  !state.series.some(plan=>plan.entries.some(slot=>slot.ref?.seriesKey===row.key&&slot.ref?.entryId===e.id));
 const dateState=(row,e)=>({done:'Completed',skipped:'Skipped'}[entryStatus(e)]||(e.date===today?'Today':e.date<today?'Missed':'Upcoming'));
 const participation=(row,e,context='scheduleStatus')=>canComplete(row,e)||running(row)&&!e.ref&&!locked(row,e)&&e.status==='done'?
  '<label class="tr-complete"><input type="checkbox" data-tradition-status="'+context+'" data-series="'+safe(row.key)+'" data-entry="'+safe(e.id)+'" '+(e.status==='done'?'checked':'')+'><span class="tr-complete-caption">'+safe(e.status==='done'?'Completed':'We did it!')+'</span><span class="sr-only"> '+safe(display(row,e))+'</span></label>':'';

 const display=(row,e)=>e.projected?e.title:row.kind==='kindness'&&originalById.get(e.item)?.title===e.title?
  kindnessById.get(e.item).title:docTitle(row,e);
 const instructions=e=>originalById.get(e.item)?.steps===e.steps?kindnessById.get(e.item)?.steps||e.steps:e.steps;
 const illustration=(path,cls)=>'<img src="./'+path+'.webp" class="'+cls+'" alt="">';
 function kindnessTree(count,goal){
  const positions=ornamentPositions.slice(0,Math.min(31,Math.max(goal,count)));
  return '<div class="tr-tree" aria-hidden="true"><img src="./art/tree.svg" alt="">'+positions.map(([x,y],i)=>
   '<span class="tr-ornament'+(i<count?' filled':'')+'" style="--x:'+x+'%;--y:'+y+'%">'+(i<count?'✓':'')+'</span>').join('')+'</div>';
 }
 const resolveActivity=key=>activities().find(item=>item.key===key)||state.custom.find(item=>item.key===key);
 function entryStatus(e){
  if(!e.ref)return e.status;
  if(e.ref.activityKey)return state.items.some(item=>item.key===e.ref.activityKey&&item.done)?'done':'';
  const peer=get(e.ref.seriesKey),source=peer?.entries.find(item=>item.id===e.ref.entryId);
  return source&&!source.ref?source.status:'';
 }
 const label=(name,action,key='',id='',extra='')=>'<button type="button" '+extra+' data-tradition-action="'+action+'" data-series="'+safe(key)+'" data-entry="'+safe(id)+'">'+safe(name)+'</button>';
 const opts=(rows,value)=>rows.map(([k,v])=>'<option value="'+safe(k)+'" '+(String(k)===String(value)?'selected':'')+'>'+safe(v)+'</option>').join('');
 const sel=(text,name,rows,value)=>'<label>'+text+'<select name="'+name+'">'+opts(rows,value)+'</select></label>';
 const check=(name,text,value)=>'<label class="check"><input type="checkbox" name="'+name+'" '+(value?'checked':'')+'> '+text+'</label>';
 const heading=(row,e)=>'<p class="tr-date">'+safe(long(e.date))+(e.status==='done'?' · Completed':e.status==='skipped'?' · Skipped':'')+'</p>';
 const back=(row,e)=>isSetupDraft(row)?label('‹ Review schedule','draftReview',row.key):label('‹ '+groupName(row),'view',row.key,e?.id);
 const seasons=()=>[...new Set(series().filter(r=>r.kind==='memory').flatMap(r=>[r.start.slice(0,4),...state.seriesMemories.filter(m=>m.seriesKey===r.key).map(m=>m.date.slice(0,4))]))].sort().reverse();
 const replacementFilters=new Map();
 const filterOptions=[['','All activities'],['home','At Home'],['out','Going Out'],['quick','Quick & Easy'],['supplies','No Supplies Needed']];
 let draft=null,recommendationFilters={},activityMemory=null,pendingPhoto=null,printPreview=null;
 const isSetupDraft=row=>!!row&&draft?.plan===row&&!draft.replace;
 const setupDraftFor=key=>draft?.plan.key===key&&isSetupDraft(draft.plan)?draft.plan:null;
 function closePrintPreview(){printPreview?.close();printPreview=null}
 window.addEventListener('santa-surprises-locked',closePrintPreview);
 window.addEventListener('pagehide',closePrintPreview);
 function ideas(){
  const cards=Object.keys(names).map(kind=>{
   const row=series().find(r=>r.kind===kind&&running(r)&&r.start.slice(0,4)===today.slice(0,4));
   return {kind,key:row?.key,title:names[kind],subtitle:row?'Open your tradition':templates[kind].name};
  });
  return '<section class="section tr-ideas"><div class="heading"><h2>Tradition Planners</h2><button class="quiet" data-tradition-action="scanActivities">Import list</button></div>'+covers(cards)+'</section>';
 }
 function covers(rows){
  return '<div class="tr-collection">'+rows.map(({title,subtitle,kind,key})=>'<button type="button" class="tr-cover" data-tradition-action="'+(key?'view':'start')+'" data-series="'+safe(key||kind)+'">'+art(artwork[kind])+'<span><b>'+safe(title)+'</b><small>'+safe(subtitle)+'</small></span><span aria-hidden="true">›</span></button>').join('')+'</div>';
 }
 function bucket(filter){
  const complete=row=>['archived','ended'].includes(row.lifecycle)||row.entries.length&&row.entries.every(entryStatus);
  const list=series().filter(row=>filter==='All'||filter===(complete(row)?'Completed':'Scheduled')).sort((a,b)=>Number(running(b))-Number(running(a))||b.start.localeCompare(a.start));
  return list.length?covers(list.map(row=>({kind:row.kind,title:title(row),key:row.key,
   subtitle:(row.lifecycle==='paused'?'Paused':row.lifecycle==='ended'?'Ended':row.lifecycle==='archived'?'Archived':complete(row)?'Finished':row.projected?'Family tradition':next(row)?'Next · '+short(next(row).date):'Open tradition')+' · '+row.start.slice(0,4)}))):'';
 }
 function dated(date,history=false){
  return series().flatMap(row=>row.entries.filter(e=>e.date===date&&!e.ref&&e.status!=='skipped'&&
   (history?running(row)||e.status==='done':running(row)&&!e.status)).map(e=>({row,e})));
 }
 function preparationsFor(date){
  return series().filter(row=>running(row)&&!row.projected&&(!protectedRow(row)||unlocked())).flatMap(row=>row.entries
   .filter(e=>!e.status&&!e.ref&&!e.projected&&(!e.private||unlocked())&&e.date===add(date,1)&&
    (row.kind==='baking'&&e.title&&!e.baked||isBook(row)&&unlocked()&&row.wrap&&e.title&&!e.wrapped||e.prepText&&!e.ready))
   .map(e=>({row,e})));
 }
 function day(date){
  const entries=dated(date,true),preparations=preparationsFor(date);
  if(!entries.length&&!preparations.length)return '';
  const activityCount=entries.filter(({e})=>!e.status).length+(state.items||[]).filter(it=>it.date===date&&!it.done).length;
  const prepare=preparations.length?label('Prep for tomorrow · '+(preparations.length>1?'Traditions':kindLabel[preparations[0].row.kind]),
   preparations.length>1?'dayPrep':'entry',preparations[0].row.key,preparations[0].e.id,'class="prep-note" data-date="'+date+'"'):'';
  const busy=activityCount>1||activityCount>0&&preparations.length;
  return '<div class="tr-calendar-group" aria-label="Traditions on '+safe(long(date))+'">'+(date===today&&entries.length>1?label('Today’s Traditions','daily','','','data-date="'+date+'" class="tr-daily-link"'):'')+entries.map(({row,e})=>'<div class="tr-calendar-line">'+
   '<button type="button" class="mini-plan tr-day" data-tradition-action="entry" data-series="'+safe(row.key)+'" data-entry="'+safe(e.id)+'">'+art(artwork[row.kind])+'<span><small>'+kindLabel[row.kind]+'</small>'+safe(e.private||protectedRow(row)&&row.kind!=='memory'&&!e.projected?generic(row):row.kind==='memory'?'Save a memory':display(row,e))+(e.status==='done'?' · ✓':'')+'</span></button>'+
   (canComplete(row,e)?label('✓','quickDone',row.key,e.id,'class="tr-check-day" aria-label="Complete '+safe(display(row,e))+'"'):'')+'</div>').join('')+
   prepare+(busy?'<small class="tr-conflict">'+(preparations.length?'Plans and preparation share this date':'More than one activity today')+'</small>':'')+'</div>';
 }
 function prep(start,end){
  return series().filter(row=>running(row)&&!row.projected&&(!protectedRow(row)||unlocked())).map(row=>{
   const entries=row.entries.filter(e=>!e.projected&&!e.ref&&e.title&&!e.status&&e.date>=start&&e.date<=end);
   if(isBook(row)&&unlocked()&&entries.some(e=>!e.ready||row.wrap&&(!e.wrapped||row.number&&!e.numbered)))return label('Get storybooks ready','preparation',row.key,'','class="weekly-prep-line"');
   if(row.kind==='baking'&&entries.length)return label('Review baking ingredients','bakeDay',row.key,'','class="weekly-prep-line"');
   const pending=entries.find(e=>(e.prepText||e.supplies?.length)&&!e.ready);
   return pending?label('Prepare · '+(pending.private?generic(row):pending.title),'entry',row.key,pending.id,'class="weekly-prep-line"'):'';
  }).join('');
 }
 function selectedItems(kind,keys=[]){
  const saved=libraryRows(kind),selected=new Set(keys);
  const collection=kind==='baking'?[...saved,...recipes.filter(r=>!saved.some(x=>x.catalog===r.id))]:saved;
  return collection.map(b=>'<label class="check"><input type="checkbox" name="items" value="'+safe(b.key||b.id)+'" '+((selected.size?selected.has(b.key||b.id):kind==='baking'?b.id==='recipe-sugar-cookies':true)?'checked':'')+'> '+safe(b.title)+(kind==='storybook'?' · '+safe(acquisition[b.acquisition]||'Try borrowing this title'):'')+'</label>').join('')||'<p>Your collection is empty. You can add titles now or fill open nights later.</p>';
 }
 function setup(kind,source=null,edit=false,customize=false,adjustDraft=false){
  if(!names[kind])return;
  if(['storybook','memory'].includes(kind)&&!unlocked()||source&&!editable(source)){requireUnlock();return}
  const prior=source||earlier(kind),existing=source?.preferences||{};
  const start=edit?source.start:source?inYear(source.start,Math.max(+today.slice(0,4),+source.start.slice(0,4)+1)):today;
  const count=existing.count??(kind==='baking'?1:12),frequency=existing.frequency??(kind==='memory'?'weekly':'daily');
  const length=existing.mode==='count'?([1,7,12,24,25].includes(count)?String(count):'custom'):existing.mode||String(count);
  const end=existing.end?(source&&!edit?inYear(existing.end,+start.slice(0,4)+Number(existing.end.slice(0,4))-Number(source.start.slice(0,4))):existing.end):start.slice(0,4)+'-12-24';
  const template=templates[kind];
  const startName=kind==='storybook'?readingTitle(dateList(templateDates(kind)).length):template.name;
  const quick=!source&&!edit?'<section class="tr-quickstart">'+art(artwork[kind])+'<div><h3>'+safe(startName)+'</h3><p>'+safe(template.description)+'</p></div>'+
   label('Review suggested plan','quickStart',kind,'','class="primary tr-main"')+'</section>':'';
  const optionsStart=quick?'<details class="tr-customize" '+(customize?'open':'')+'><summary>Customize your tradition</summary>':'';
  open(edit?'Settings & options':names[kind],quick+optionsStart+
   '<form class="form tr-form" data-tradition-form="setup" data-series="'+kind+'" data-choice="'+safe(source?.key)+'" data-edit="'+edit+'" data-adjust-draft="'+adjustDraft+'">'+
   '<p>'+introduction[kind]+'. Review the dates before adding them to Calendar.</p>'+
   '<div class="tr-pair"><label>Starts<input type="date" name="start" required min="2000-01-01" max="2099-12-31" value="'+start+'"></label>'+
   sel('Schedule length','length',[[1,'1 occurrence'],[7,'7 occurrences'],[12,'12 occurrences'],[24,'24 occurrences'],[25,'25 occurrences'],['custom','Custom number'],['eve','Through Christmas Eve'],['christmas','Through Christmas Day'],['month','Through the end of the starting month'],['end','Choose an end date']],length)+'</div>'+
   '<label data-length '+(length==='custom'?'':'hidden')+'>Number of occurrences<input name="count" type="number" min="1" max="31" value="'+count+'"></label>'+
   '<label data-end '+(length==='end'?'':'hidden')+'>Ends<input type="date" name="end" min="2000-01-01" max="2099-12-31" value="'+safe(end)+'"></label>'+
   sel('When','frequency',[['daily','Every day'],['weekly','Once a week'],['weekday','Weekdays'],['weekend','Weekends'],['custom','Choose days']],frequency)+
   '<fieldset data-weekdays '+(frequency==='custom'?'':'hidden')+'><legend>Choose days</legend><div class="tr-checks">'+['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((d,i)=>'<label><input type="checkbox" name="weekday" value="'+i+'" '+(existing.weekdays?.includes(i)?'checked':'')+'> '+d+'</label>').join('')+'</div></fieldset>'+
   (kind==='kindness'?check('reveal','Show today’s kind act on shared Home',prior?.reveal??true):'')+
   (kind==='storybook'?check('wrap','Wrap books',prior?.wrap??true)+check('number','Number wrapped books',prior?.number)+check('surprise','Keep titles and preparations private',prior?.surprise??true)+check('shareGeneric','Show a generic Storybook night on the family Calendar',prior?.shareGeneric??true):'')+
   (libraryTitle[kind]?'<details><summary>Choose '+(kind==='baking'?'recipes':kind==='movie'?'movies':'books')+'</summary>'+selectedItems(kind,source?.entries.map(e=>e.item))+'</details>':'')+
   '<details '+(edit?'open':'')+'><summary>More options</summary><label>Tradition name<input name="name" maxlength="80" value="'+safe(source?.name)+'"></label>'+
   (kind==='kindness'?'<div class="tr-pair">'+sel('Effort','effort',[[5,'Up to 5 minutes'],[10,'Up to 10 minutes'],[15,'Up to 15 minutes']],prior?.effort??10)+
    sel('Spending','cost',[[0,'Free'],[5,'Up to $5 per act']],prior?.cost??0)+sel('Child age','age',[['','Use family ages'],...[3,4,5,6,7,8,9,10,11,12].map(a=>[a,a])],prior?.age||'')+
    sel('Kind of kindness','category',[['','Mix of activities'],...Object.keys(groups).map(g=>[g,g])],prior?.category||'')+'</div>'+check('reuse','Include your favorite and custom acts',true):'')+
   (kind==='advent'?check('random','Mix up suggested activities',false)+check('private','Keep this countdown behind Surprises',source?.visibility==='private')+check('shareGeneric','Show a generic Advent entry on the family Calendar',source?.shareGeneric):'')+
   '</details><button class="primary">'+(edit?'Review schedule changes':kind==='storybook'?'Plan reading nights':kind==='kindness'?'Suggest my countdown':'Review suggested plan')+'</button>'+
   (libraryTitle[kind]?label(libraryTitle[kind],'library',kind):'')+(prior&&!source?label('Open previous '+(kind==='baking'?'baking plan':'countdown'),'view',prior.key):'')+'</form>'+(quick?'</details>':'')+(adjustDraft?back(source):''));
 }
 function kindnessPool(row){
  return acts.filter(a=>a.age<=(row.age||bridge.age||3)&&a.minutes<=(row.effort||10)&&a.cost<=(row.cost||0)&&(!row.category||a.group===row.category)).concat(row.custom||[]);
 }
 function kindnessSuggestions(row){
  const pool=kindnessPool(row),used=new Set();
  const cats=row.category?[row.category]:['Gratitude','Friendship','Generosity','Creativity','Community','Friendship','Nature','Gratitude','Helping at home','Generosity'];
  const seed=Number(row.start.replaceAll('-',''));
  return row.entries.map((_,i)=>{
   const group=cats[i%cats.length],candidates=pool.filter(a=>!used.has(a.id)&&a.group===group);
   const choice=candidates.find(a=>row.favorites.includes(a.id))||candidates[(seed+i)%candidates.length]||pool.find(a=>!used.has(a.id));
   if(choice)used.add(choice.id);
   return choice;
  });
 }
 function assign(e,item,type){
  Object.assign(e,{item:item?.key||item?.id||'',title:item?.title||'',steps:item?.steps||'',prepText:'',supplies:item?.supplies||[],type,
   minutes:item?.minutes||0,batches:1,ready:false,wrapped:false,numbered:false,baked:false,decorated:false,packaged:false});
  e.ref=null;
 }
 function blank(id,date){return {id,date,status:''}}
 function fresh(e,id,date){
  const {status,ready,wrapped,numbered,baked,decorated,packaged,ref,revealOn,spontaneous,...plan}=e||{};
  return {...plan,...blank(id,date),...(revealOn?{revealOn:date}:{}),...(ref?{title:'',item:'',type:''}:{})};
 }
 function next(row){
  const active=byDate(row.entries).filter(e=>!entryStatus(e));
  return active.find(e=>e.date>=today);
 }
 function manage(row){
  const actions=
   (editable(row)?label('Customize activities','editActivities',row.key)+label('Settings & options','edit',row.key)+
    (running(row)||row.lifecycle==='paused'?label(row.lifecycle==='paused'?'Resume':'Pause',row.lifecycle==='paused'?'resume':'pause',row.key):'')+
    label(row.lifecycle==='archived'?'Return to Bucket List':'Archive',row.lifecycle==='archived'?'unarchive':'archive',row.key)+
    (running(row)||row.lifecycle==='paused'?label('End tradition','end',row.key):''):'')+
    label('Duplicate','duplicate',row.key)+label('Reuse next Christmas','reuse',row.key);
  open('Manage tradition', '<div class="tr-actions">'+actions+'</div>'+back(row));
 }
 function view(row){
  const n=byDate(row.entries).find(e=>e.date===today&&e.title)||next(row);
  const goal=row.entries.filter(e=>!e.spontaneous).length;
  const count=row.entries.filter(e=>entryStatus(e)==='done').length;
  const stateLabel=row.lifecycle&&row.lifecycle!=='active'?'<small>'+safe({paused:'Paused',ended:'Ended',archived:'Archived'}[row.lifecycle]||'')+'</small>':'';
  const tools=row.projected?'':(isBook(row)&&unlocked()?label('Prepare books','preparation',row.key):'')+
   (libraryTitle[row.kind]&&(!isBook(row)||unlocked())?label(libraryTitle[row.kind],'library',row.key):'')+
   (['storybook','movie'].includes(row.kind)&&(!isBook(row)||unlocked())?label('Fill open nights','fill',row.key):'')+
   (row.kind==='baking'?label('Review baking day','bakeDay',row.key):'')+
   (row.kind==='memory'?label('Annual keepsake','keepsake',row.key):'')+
   label('Manage tradition','manage',row.key);
  const [progressTitle,unit]=progressNames[row.kind];
  const progress=row.projected?'': '<section class="tr-progress-card tr-progress-'+row.kind+'">'+
   (row.kind==='kindness'?kindnessTree(count,goal):illustration(featureArt[row.kind],'tr-progress-art'))+
   '<div><h3>'+progressTitle+'</h3><p><strong>'+count+'</strong> of '+goal+' '+unit+'</p>'+
   '<progress aria-label="'+progressTitle+'" value="'+count+'" max="'+Math.max(1,goal)+'"></progress>'+
   (row.kind==='kindness'?label('Record an extra kind act','extraAct',row.key,'','class="quiet tr-extra"'):'')+'</div></section>';
  open(title(row),(stateLabel||'')+
   (n&&running(row)?'<button type="button" class="tr-today-link" data-tradition-action="entry" data-series="'+safe(row.key)+'" data-entry="'+safe(n.id)+'"><span><small>'+(n.date===today?'Today’s activity':'Next activity')+'</small>'+safe(display(row,n))+'</span><span aria-hidden="true">›</span></button>':'')+
   progress+'<div class="tr-schedule-tools">'+label('Print Calendar','printOptions',row.key,'','class="quiet"')+
   (!row.projected?label('Settings & options',editable(row)?'edit':'unlock',row.key,'','class="quiet"'):'')+
   (tools?'<details><summary>More tradition tools</summary><div class="tr-schedule-other-tools">'+tools+'</div></details>':'')+'</div>'+
   '<ol class="tr-list tr-compact-schedule">'+byDate(row.entries).map(e=>{
    const status=locked(row,e)?'Surprise':dateState(row,e);
    const note=e.date===today?'Today':e.status==='done'?'':status==='Upcoming'?'':status;
    const control=participation(row,e);
    return '<li class="tr-participate'+(e.date===today?' tr-is-today':'')+(e.status==='done'?' tr-is-done':'')+'">'+
     '<button type="button" data-tradition-action="entry" data-series="'+safe(row.key)+'" data-entry="'+safe(e.id)+'">'+
     '<time datetime="'+safe(e.date)+'">'+safe(short(e.date))+'</time><span>'+safe(display(row,e))+
     (note||e.reserved?'<small>'+safe([note,e.reserved?'Reserved':''].filter(Boolean).join(' · '))+'</small>':'')+'</span></button>'+
     (control||'<span class="tr-row-status">'+(status==='Completed'?'✓':status==='Surprise'?'🔒':'')+'</span>')+'</li>';
   }).join('')+'</ol>'+
   (!row.projected?label('Start another tradition','start',row.kind,'','class="quiet"'):''));

 }
 function alternativePool(row,e,filter=''){
  const type=row.kind==='advent'?(e.type==='advent'?'activity':e.type||'activity'):row.kind;
  const items=type==='kindness'?kindnessPool(row):type==='memory'?prompts.map((title,i)=>({id:'prompt-'+i,title})):
   type==='activity'?activities().filter(a=>a.art!=='elf'&&a.visibility!=='private').map(a=>({...a,id:a.key,title:a.name,minutes:a.duration})):
   [...libraryRows(type),...catalog(type).filter(item=>!libraryRows(type).some(saved=>saved.catalog===item.id))];
  const used=new Set(row.entries.map(slot=>slot.item).filter(Boolean));
  return items.filter(item=>item.title!==e.title&&!used.has(item.key||item.id)&&
   (!filter||filter==='quick'&&item.minutes>0&&item.minutes<=10||
    filter==='supplies'&&Array.isArray(item.supplies)&&!item.supplies.length||
    filter==='out'&&item.location==='Out and about'||
    filter==='home'&&(item.location==='At home'||['storybook','movie','baking','memory'].includes(type))))
   .map(item=>({item,type}));
 }
 function different(row,e,filter=replacementFilters.get(row.key)||''){
  const pool=alternativePool(row,e,filter), upcoming=byDate(row.entries).filter(slot=>slot.date>e.date&&slot.title&&canChange(row,slot));
  open('Choose something different today','<p class="tr-date">'+safe(long(e.date))+'</p>'+
   '<div class="tr-actions">'+label('Surprise me','randomDay',row.key,e.id,'data-choice="'+safe(filter)+'"')+label('Write your own','custom',row.key,e.id)+
   label('More activity choices','swap',row.key,e.id)+'</div>'+
   (row.kind==='kindness'?'<div class="tr-filter-strip" aria-label="Filter activities">'+[['','All'],['home','At Home'],['out','Going Out'],['quick','Quick & Easy'],['supplies','No Supplies Needed']].map(([key,name])=>label(name,'dayFilter',row.key,e.id,'data-choice="'+key+'" aria-pressed="'+(filter===key)+'"')).join('')+'</div>':'')+
   (upcoming.length?'<details><summary>Swap with an upcoming activity</summary><ul class="tr-list">'+upcoming.map(slot=>'<li>'+label(short(slot.date)+' · '+display(row,slot),'exchange',row.key,e.id,'data-target="'+safe(slot.id)+'"')+'</li>').join('')+'</ul></details>':'')+
   '<ul class="tr-list tr-replacements">'+pool.slice(0,18).map(({item})=>'<li>'+label(item.title,'dayChoice',row.key,e.id,'data-choice="'+safe(item.key||item.id)+'" data-target="'+safe(filter)+'"')+
    (item.steps||item.notes?'<p>'+safe(item.steps||item.notes)+'</p>':'')+
    '<small>'+safe([item.location,item.minutes?item.minutes+' min':'',Array.isArray(item.supplies)?item.supplies.join(', ')||'No supplies':''].filter(Boolean).join(' · '))+'</small></li>').join('')+'</ul>'+
   (!pool.length?'<p>No matches for these choices. Try another filter or write your own.</p>':'') +label('‹ Back','entry',row.key,e.id));
 }
 function activityEditor(row,selected=[]){
  const filter=replacementFilters.get(row.key)||'';
  open('Customize activities','<form class="form" data-tradition-form="activitySelection" data-series="'+safe(row.key)+'">'+
   (row.kind==='kindness'?sel('Random replacement filter','replacementFilter',filterOptions,filter):'')+
   '<ol class="tr-list tr-edit-rows" tabindex="0" aria-label="Scheduled activities">'+byDate(row.entries).map(e=>'<li><label class="check"><input type="checkbox" name="selection" value="'+safe(e.id)+'" '+
   (!canChange(row,e)?'disabled ':selected.includes(e.id)?'checked ':'')+'>'+safe(short(e.date)+' · '+display(row,e))+'</label></li>').join('')+'</ol>'+
   '<div class="tr-edit-footer"><output aria-live="polite">'+selected.length+' selected</output><div class="tr-actions"><button name="operation" value="random">Random replacements</button><button class="primary" name="operation" value="choices">Edit selected activities</button></div></div></form>'+back(row));
 }
 function selectedActivityChoices(row,ids){
  open('Edit selected activities','<ul class="tr-list">'+ids.map(id=>row.entries.find(e=>e.id===id)).filter(Boolean).map(e=>'<li><b>'+safe(short(e.date)+' · '+display(row,e))+'</b><div class="tr-actions">'+
   label('Suggested alternatives or swap dates','different',row.key,e.id)+label('Edit activity','custom',row.key,e.id)+label('Move to another date','move',row.key,e.id)+'</div></li>').join('')+'</ul>'+label('‹ Customize activities','editActivities',row.key));
 }
 function renewShopping(row,e,update){
  const matches=ref=>ref.seriesKey===row.key&&ref.entryId===e.id;
  const sources=state.shopping.filter(i=>i.seriesRefs?.some(matches)||i.ingredientRefs?.some(matches));
  const supplies=sources.some(i=>i.seriesRefs?.some(matches)&&i.source!=='storybook');
  const book=sources.some(i=>i.seriesRefs?.some(matches)&&i.source==='storybook');
  const ingredients=sources.some(i=>i.ingredientRefs?.some(matches));
  update();
  for(const item of sources){
   if(item.seriesRefs)item.seriesRefs=item.seriesRefs.filter(ref=>!matches(ref));
   if(item.ingredientRefs)item.ingredientRefs=item.ingredientRefs.filter(ref=>!matches(ref));
  }
  if(supplies)queueSupplies(row,e,'supplies',new Set(supplyList(row,e,'supplies')));
  if(book)queueSupplies(row,e,'purchase',new Set(supplyList(row,e,'purchase')));
  if(ingredients)queueIngredients(row,e,e.date,new Set(ingredientsFor(row,e,e.date).map(i=>i.key)));

 }
 function replaceActivity(row,e,{item,type}){
  const update=()=>{assign(e,item,type);if(type==='storybook'&&row.kind==='advent'){e.private=true;e.revealGeneric=true;}};
  if(isSetupDraft(row))update();else renewShopping(row,e,update);
 }
 function exchangeDates(row,e,other){
  const date=e.date;e.date=other.date;other.date=date;
  for(const slot of [e,other]){
   if(slot.revealOn===date||slot.revealOn===e.date)slot.revealOn=slot.date;
   if(row.number)slot.numbered=false;
  }
 }
 function review(plan,replace='',expanded='',bulk=false){
  draft={plan,replace};
  const dates=datesFor(plan),baking=plan.kind==='baking',inline=isSetupDraft(plan)&&editable(plan);
  const range=dates.length===1?short(dates[0]):dates.length?short(dates[0])+' to '+short(dates.at(-1)):'';
  const summary='<p><strong>'+safe(title(plan))+'</strong></p><p>'+nightSummary(plan)+(range?' · '+safe(range):'')+'</p>';
  const settings=label('Settings & options',inline?'draftSettings':replace?'edit':'customize',inline?plan.key:replace||plan.kind,'','class="quiet"');
  const save=label(replace?'Save schedule':baking?'Add baking plan to Calendar':'Add countdown to Calendar','schedule',plan.key,'','class="primary tr-main"');
  if(!inline){
   open(replace?'Review schedule changes':baking?'Review your baking plan':'Review your countdown',summary+save+settings+
    '<ol class="tr-list">'+byDate(plan.entries).map(e=>'<li class="tr-book">'+mediaFor(plan,e)+'<span>'+safe(short(e.date)+' · '+display(plan,e))+
     (isBook(plan)&&e.title?'<small>'+safe(bookReadiness(plan,e))+'</small>':'')+'</span></li>').join('')+'</ol>');
   return;
  }
  open(baking?'Review your baking plan':'Review your countdown',summary+
   '<div class="tr-review-tools">'+settings+'<p>Tap an activity to edit it before you save.</p></div>'+
   '<details class="tr-review-bulk"'+(bulk?' open':'')+'><summary>Replace several activities</summary>'+
   (plan.kind==='kindness'?'<label>Random replacement filter<select data-review-bulk-filter>'+opts(filterOptions,replacementFilters.get(plan.key)||'')+'</select></label>':'')+
   label('Replace selected at random','reviewBulk',plan.key,'','class="quiet"')+'</details>'+
   '<ol class="tr-list tr-review-activities">'+byDate(plan.entries).map(e=>reviewActivity(plan,e,expanded)).join('')+'</ol>'+
   '<div class="tr-review-save">'+save+'</div>');
 }
 function reviewActivity(row,e,expanded){
  const name=display(row,e),media=mediaFor(row,e);
  const heading='<span class="tr-review-date">'+safe(short(e.date))+'</span>'+media+'<span class="tr-review-name">'+safe(name)+
   (isBook(row)&&e.title?'<small>'+safe(bookReadiness(row,e))+'</small>':'')+'</span>';
  if(!canChange(row,e))return '<li><div class="tr-review-row">'+heading+'</div></li>';
  const filter=replacementFilters.get(row.key)||'';
  const suggestions=alternativePool(row,e,filter).slice(0,18);
  const entries=byDate(row.entries).filter(other=>other.id!==e.id&&other.date!==e.date&&canChange(row,other));
  const attributes=' data-series="'+safe(row.key)+'" data-entry="'+safe(e.id)+'"';
  return '<li class="tr-review-editable"><input type="checkbox" data-review-select value="'+safe(e.id)+'" aria-label="'+safe('Select '+short(e.date)+' '+name)+'"><details class="tr-review-activity"'+attributes+(e.id===expanded?' open':'')+'><summary class="tr-review-row">'+heading+'<span class="tr-review-edit">Edit</span></summary>'+
   '<div class="tr-review-fields form">'+
   '<label>Activity name<input maxlength="120" data-review-field="title" value="'+safe(e.title===name?e.title:e.title?name:'')+'"></label>'+
   '<label>What will you do?<textarea rows="2" maxlength="400" data-review-field="steps">'+safe(instructions(e))+'</textarea></label>'+
   '<label>Supplies (optional)<input maxlength="150" data-review-field="supplies" value="'+safe(e.supplies?.join(', '))+'"></label>'+
   (row.kind==='advent'?'<label>Preparation reminder<input maxlength="120" data-review-field="prepText" value="'+safe(e.prepText)+'"></label>':'')+
   '<div class="tr-review-choices">'+
   (row.kind==='kindness'?'<label>Filter activities<select data-review-filter'+attributes+'>'+opts(filterOptions,filter)+'</select></label>':'')+
   (suggestions.length?'<label>Suggested replacement<select data-review-replacement'+attributes+'>'+opts([['','Choose an activity'],...suggestions.map(({item})=>[item.key||item.id,item.title])],'')+'</select></label>'+
    label('Surprise me','reviewRandom',row.key,e.id,'class="quiet"'):'')+
   (entries.length?'<label>Swap with another date<select data-review-swap'+attributes+'>'+opts([['','Choose a date'],...entries.map(other=>[other.id,short(other.date)+' · '+display(row,other)])],'')+'</select></label>':'')+
   '</div></div></details></li>';
 }
 function updateReviewFields(row){
  if(!isSetupDraft(row)||!editable(row))return;
  for(const details of modal.querySelectorAll('.tr-review-activity')){
   if(details.dataset.series!==row.key)continue;
   const e=row.entries.find(entry=>entry.id===details.dataset.entry);
   if(!e||!canChange(row,e))continue;
   const field=name=>details.querySelector('[data-review-field="'+name+'"]');
   const title=clean(field('title').value),steps=clean(field('steps').value),supplies=field('supplies').value.split(',').map(clean).filter(Boolean).slice(0,12);
   const visibleTitle=e.title?display(row,e):'';
   const prep=field('prepText')?clean(field('prepText').value):e.prepText;
   if(title===visibleTitle&&steps===(instructions(e)||'')&&supplies.join(', ')===(e.supplies||[]).join(', ')&&prep===e.prepText)continue;
   if(title!==visibleTitle){
    e.item='';e.title=title;
   }
   e.steps=steps;e.supplies=supplies;e.prepText=prep;
   details.querySelector('.tr-review-name').textContent=display(row,e);
  }
 }
 function changeReviewChoice(row,e,select){
  updateReviewFields(row);
  if(select.hasAttribute('data-review-filter')){
   if(filterOptions.some(([key])=>key===select.value))replacementFilters.set(row.key,select.value);
  }else if(select.hasAttribute('data-review-swap')){
   const other=row.entries.find(slot=>slot.id===select.value&&slot.date!==e.date&&canChange(row,slot));
   if(!other)return;
   exchangeDates(row,e,other);
  }else{
   const choice=alternativePool(row,e,replacementFilters.get(row.key)||'').find(({item})=>(item.key||item.id)===select.value);
   if(!choice)return;
   replaceActivity(row,e,choice);
  }
  review(row,'',e.id);
 }
 function detail(row,e){
  if(e.ref){
   const peer=get(e.ref.seriesKey),linked=peer?.entries.find(item=>item.id===e.ref.entryId);
   if(linked&&!linked.ref)return detail(peer,linked);
   if(e.ref.activityKey&&onActivity(e.ref.activityKey))return;
   open('Linked family activity','<p>The original activity is unavailable in this view.</p>'+back(row));return;
  }
  if(locked(row,e)){
   open(display(row,e),heading(row,e)+'<p>There’s a little Christmas magic planned.</p>'+label('Open Surprises','unlock',row.key)+back(row));return;
  }

  const item=find(e.type||row.kind,e.item);
  const bakery=row.kind==='baking'||e.type==='baking';
  const viewing=row.kind==='movie'||e.type==='movie';
  const full=editable(row);
  const activitiesToday=(state.items||[]).filter(it=>it.date===e.date&&!it.done).length+dated(e.date).filter(other=>other.e!==e&&!other.e.status).length;
  const controls=full&&running(row)?label('Reschedule','move',row.key,e.id)+
   (e.status==='done'?'':label(e.status==='skipped'?'Restore day':'Skip',e.status==='skipped'?'restore':'skip',row.key,e.id))+
   (e.title?label(e.reserved?'Unreserve date':'Reserve date','reserve',row.key,e.id):'')+
   (e.item&&['kindness','storybook','movie'].includes(row.kind)?label(row.favorites.includes(e.item)?'Remove favorite':'Keep as a favorite','favorite',row.key,e.id):'')+
   (e.supplies?.length?label('Add supplies to Shopping','supplies',row.key,e.id):'')+
   (isBook(row)&&item?.acquisition==='buy'&&unlocked()?label('Add book to Shopping','purchase',row.key,e.id):'')+
   (e.prepText?label(e.ready?'✓ Prepared':'Mark prepared','readyEntry',row.key,e.id):'')+
   (row.kind==='advent'?label('Customize this day','custom',row.key,e.id):''):'';
  const subject=e.type==='kindness'||row.kind==='kindness'?kindnessArt[kindnessById.get(e.item)?.group]||featureArt.kindness:featureArt[row.kind];
  const steps=instructions(e)||item?.steps||'';
  open(display(row,e),'<div class="tr-daily-scene">'+illustration(subject,'tr-daily-picture')+
   '<div>'+heading(row,e)+(steps?'<p>'+safe(steps)+'</p>':'')+'</div>'+
   ('speechSynthesis' in window?label('🔊','readActivity',row.key,e.id,'class="quiet tr-listen" aria-label="Read aloud" title="Read aloud"'):'')+'</div>'+
   (item?.author?'<p>By '+safe(item.author)+(item.minutes?' · about '+item.minutes+' min':'')+'</p>':'')+
   (viewing&&item?'<p>'+safe([item.year,item.minutes?item.minutes+' min':'',item.rating&&item.rating!=='NR'?'Rating '+item.rating:'Rating not listed'].filter(Boolean).join(' · '))+'</p><p>'+safe(item.age?'Age guide '+item.age+'+. ':'')+safe(item.notes)+'</p>':'')+
   (e.prepText||item?.prep?'<p><b>Prepare:</b> '+safe(e.prepText||item.prep)+'</p>':'')+
   (bakery&&item?.sourceName?'<small>'+safe(item.sourceName)+'</small>':'')+(item?.source&&safeLink(item.source)?'<p><a href="'+safe(safeLink(item.source))+'" target="_blank" rel="noopener noreferrer">'+(bakery?'Open recipe source':'Source information')+'</a></p>':'')+
   '<div class="tr-daily-actions">'+participation(row,e,'detailStatus')+
   (canChange(row,e)?label('Swap activity','different',row.key,e.id,'class="quiet tr-different"'):'')+
   (e.status==='done'&&!e.private&&!e.projected?label('Add a memory','captureMemory',row.key,e.id,'class="quiet tr-different"'):'')+'</div>'+
   (row.kind==='memory'&&unlocked()?label('Save a note or photo','memory',row.key,e.id):'')+
   (row.kind==='kindness'&&e.status==='done'?
     (window.SantaFamilies?.kindnessReported(row.key,e.id)?'<p>Sent to Santa ✓</p>':'<button type="button" class="tr-tell" data-tradition-action="tellSanta" data-series="'+safe(row.key)+'" data-entry="'+safe(e.id)+'">'+illustration('kid-art/post','tr-tell-art')+'<span>Tell Santa!<small>Share your kind act with a little note</small></span></button>'):'')+
   (viewing&&full?'<form class="form tr-form" data-tradition-form="snacks" data-series="'+safe(row.key)+'" data-entry="'+safe(e.id)+'"><label>Snacks or supplies<input name="supplies" maxlength="150" value="'+safe(e.supplies?.join(', '))+'" placeholder="Popcorn, cocoa"></label><button>Save snacks</button></form>':'')+
   (bakery&&item?bakingDetails(row,e,item):'')+
   (controls?'<details class="tr-customize"><summary>Grown-up options</summary>'+(activitiesToday?'<p class="tr-conflict">'+activitiesToday+(activitiesToday===1?' other activity is':' other activities are')+' planned for this date.</p>':'')+'<div class="tr-actions">'+controls+'</div></details>':'')+'<div class="tr-actions">'+
   (isBook(row)&&unlocked()?label('Prepare books','preparation',row.key):'')+'</div>'+back(row));
 }
 function safeLink(value){
  try{const url=new URL(value);return url.protocol==='https:'&&!url.username&&!url.password?url.href:''}catch{return ''}
 }
 function mediaFor(row,e){
  if(!e.title||locked(row,e)||!['storybook','movie'].includes(row.kind))return '';
  const cover=isBook(row)&&unlocked()?safeLink(find('storybook',e.item)?.cover):'';
  return cover?'<img class="tr-book-cover" src="'+safe(cover)+'" referrerpolicy="no-referrer" loading="lazy" alt="">':art(artwork[row.kind],'tr-book-cover');
 }
 function bookReadiness(row,e){
  const book=find('storybook',e.item);
  const source={owned:'On hand · gather this book',borrowed:'Borrowed · gather this book',borrow:'Still to borrow',buy:'Still to purchase',other:'Confirm how you’ll get this book'}[book?.acquisition]||'Try the library';
  const ready=e.ready&&(!row.wrap||e.wrapped&&(!row.number||e.numbered));
  const gathering=ready?'Ready to read':e.ready?'Gathered · still to '+(e.wrapped?'number':'wrap'):source;
  return e.ready&&book?.acquisition?gathering+' · '+acquisition[book.acquisition]:gathering;
 }
 function library(kind,key='',id=''){
  if(kind==='storybook'&&!unlocked()){requireUnlock();return}
  const shape=kind==='storybook'?sel('How will you get it?','acquisition',Object.entries(acquisition),'owned'):kind==='movie'?
    '<label>Runtime in minutes (optional)<input type="number" name="minutes" min="1" max="300"></label>':'';
  open(libraryTitle[kind],'<form class="form tr-form" data-tradition-form="library" data-kind="'+kind+'" data-series="'+safe(key)+'" data-entry="'+safe(id)+'"><div class="tr-pair"><label>'+({storybook:'Book title',movie:'Movie title',baking:'Recipe name'}[kind])+'<input name="title" required maxlength="120"></label>'+shape+'</div>'+
   '<details><summary>Optional details</summary>'+libraryFields(kind,{})+'</details><button class="primary">'+({storybook:'Add book',movie:'Add movie',baking:'Add recipe'}[kind])+'</button></form>'+
   '<div class="tr-actions">'+label(kind==='storybook'?'Find book ideas':kind==='movie'?'Find movies':'Browse starter recipes','recommend',key||kind,id,'data-kind="'+kind+'"')+
   (kind==='storybook'?label('Add several books','bulk',key||kind,id):'')+
   label(key?'‹ '+groupName({kind}):kind==='storybook'?'‹ Set up reading nights':'‹ Set up tradition',key?'view':'start',key||kind)+
   (id?label('Choose for this day','swap',key,id):'')+'</div>'+
   '<ul class="tr-list">'+libraryRows(kind).map(b=>'<li class="tr-book">'+(safeLink(b.cover)&&kind==='storybook'?'<img class="tr-book-cover" src="'+safe(safeLink(b.cover))+'" referrerpolicy="no-referrer" loading="lazy" alt="">':art(artwork[kind],'tr-book-cover'))+
    label(b.title+(kind==='storybook'?' · '+(acquisition[b.acquisition]||''):b.must?' · Must-watch':b.favorite?' · Favorite':''),'libraryEdit',key||kind,id,'data-choice="'+safe(b.key)+'"')+'</li>').join('')+'</ul>');
 }
 function libraryFields(kind,item){
  const fields=kind==='storybook'?'<label>Author<input name="author" maxlength="100" value="'+safe(item.author)+'"></label><label>Cover image URL<input name="cover" type="url" maxlength="500" value="'+safe(item.cover)+'"></label>':
   kind==='movie'?'<div class="tr-pair"><label>Release year<input type="number" name="year" min="1890" max="2099" value="'+safe(item.year||'')+'"></label><label>Rating<input name="rating" maxlength="12" value="'+safe(item.rating)+'" placeholder="PG"></label></div>'+check('favorite','Favorite',item.favorite)+check('must','Must-watch',item.must):
   '<label>Recipe source URL<input name="source" type="url" maxlength="500" value="'+safe(item.source)+'"></label><div class="tr-pair"><label>Yield<input name="yieldCount" type="number" min="1" max="999" value="'+safe(item.yieldCount||'')+'"></label><label>Yield type<input name="yieldUnit" maxlength="30" value="'+safe(item.yieldUnit)+'" placeholder="cookies, loaves"></label></div>'+
   '<label>Ingredients (one per line: ingredient | amount | unit)<textarea name="ingredients" maxlength="1500" placeholder="Flour | 2 | cup">'+safe(item.ingredients?.map(i=>[i.name,i.amount,i.unit].join(' | ')).join('\n'))+'</textarea></label>'+
   '<small>Units: cup, tbsp, tsp, mL (ml), L (l), g, kg, oz, lb, each.</small><label>Method<textarea name="steps" maxlength="1800">'+safe(item.steps)+'</textarea></label><label>Preparation, decorating or gifting<textarea name="prep" maxlength="450">'+safe(item.prep)+'</textarea></label>'+check('favorite','Favorite',item.favorite);
  return fields+'<label>'+ (kind==='baking'?'Dietary preferences, allergy notes or variations':'Notes')+'<textarea name="notes" maxlength="500">'+safe(item.notes)+'</textarea></label>';
 }
 function libraryEdit(kind,key,id,item){
  if(!item||kind==='storybook'&&!unlocked())return;
  open(item.title,'<form class="form tr-form" data-tradition-form="library" data-kind="'+kind+'" data-series="'+safe(key)+'" data-entry="'+safe(id)+'" data-choice="'+safe(item.key)+'"><label>Title<input name="title" required maxlength="120" value="'+safe(item.title)+'"></label>'+
   (kind==='storybook'?sel('How will you get it?','acquisition',Object.entries(acquisition),item.acquisition):kind==='movie'?'<label>Runtime in minutes<input type="number" name="minutes" min="1" max="300" value="'+safe(item.minutes||'')+'"></label>':'')+
   libraryFields(kind,item)+'<button class="primary">Save changes</button></form>');
 }
 function recommend(kind,key,id,{theme='',length='',age='',query=''}={}){
  if(kind==='storybook'&&!unlocked()){requireUnlock();return}
  recommendationFilters={theme,length,age,query};
  const source=catalog(kind),group=x=>x.theme||x.mood;
  const list=source.filter(b=>(!query||fold(b.title+' '+(b.author||'')).includes(fold(query)))&&(!theme||group(b)===theme)&&(!length||(b.minutes||0)<=+length)&&(!age||
   (b.min!==undefined?b.min<=+age&&+age<=b.max:(b.age||0)<=+age)));
  const own=new Set(libraryRows(kind).map(b=>b.catalog||normalize(b.title)));
  open(kind==='storybook'?'Find a story to borrow':kind==='movie'?'Find a festive movie':'Choose what to bake',
   '<form class="form tr-form" data-tradition-form="recommend" data-kind="'+kind+'" data-series="'+safe(key)+'" data-entry="'+safe(id)+'">'+
   '<label>Search titles<input type="search" name="query" value="'+safe(query)+'"></label><div class="tr-pair">'+
   sel(kind==='movie'?'Mood':'Theme','theme',[['','All'],...[...new Set(source.map(group))].map(t=>[t,t])],theme)+
   (kind==='baking'?'':sel(kind==='movie'?'Runtime':'Reading time','length',[['','Any'],...(kind==='movie'?[[25,'25 minutes or less'],[45,'45 minutes or less'],[90,'90 minutes or less']]:[[8,'Up to 8 minutes'],[12,'Up to 12 minutes']])],length)+
    sel('Age','age',[['','Any'],...[2,3,4,5,6,7,8,9,10,12,14,17,18].map(a=>[a,a])],age))+'</div><button>'+ (kind==='storybook'?'Find stories':'Apply filters')+'</button></form>'+
   (kind==='storybook'?'<p>Look for these at your library. Read-aloud times and ages are suggestions.</p>':kind==='movie'?'<p>Ratings and editorial ages are separate. Runtime can vary by edition.</p>':'<p>Review package labels and cross-contact for your household.</p>')+
   '<ul class="tr-list">'+list.map(item=>'<li><b>'+safe(item.title)+'</b><small>'+safe(
    kind==='storybook'?item.author+' · '+group(item)+' · Ages '+item.min+'–'+item.max+' · ~'+item.minutes+' min':
    kind==='movie'?[item.year,item.minutes+' min',item.rating==='NR'?'Rating not listed':item.rating,'Age guide '+item.age+'+',group(item)].join(' · '):group(item)+' · Makes '+item.yieldCount+' '+item.yieldUnit)+'</small>'+
    (kind==='movie'?'<small>'+safe(item.notes)+'</small>':'')+
    '<div class="tr-actions">'+(own.has(item.id)||own.has(normalize(item.title))?'<small>In your collection</small>':label(kind==='storybook'?'Plan to borrow':kind==='movie'?'Add to watchlist':'Save recipe','collect',key||kind,id,'data-choice="'+safe(item.id)+'"'))+
    (id&&kind!=='storybook'?label('Choose for this day','chooseCatalog',key,id,'data-kind="'+kind+'" data-choice="'+safe(item.id)+'"'):'')+
    (safeLink(item.source)?'<a href="'+safe(safeLink(item.source))+'" target="_blank" rel="noopener noreferrer">'+(kind==='storybook'?'Book information':'Source information')+'</a>':'')+'</div></li>').join('')+'</ul>'+
   (list.length?'':'<p>No matches. Try a different filter.</p>')+label('‹ '+libraryTitle[kind],'library',key||kind,id,'data-kind="'+kind+'"'));
 }
 function suggestions(row,e,type=row.kind,group='',quick=false){
  const used=new Set(row.entries.filter(r=>r.id!==e.id&&r.status!=='skipped').map(r=>r.item));
  const pool=type==='kindness'?kindnessPool(quick?{...row,effort:5,cost:0,category:''}:row):type==='storybook'?[...libraryRows(type),...books.filter(b=>!libraryRows(type).some(x=>x.catalog===b.id||normalize(x.title)===normalize(b.title))&&
   (bridge.age?bridge.age>=b.min&&bridge.age<=b.max:true))]:type==='movie'||type==='baking'?
   [...libraryRows(type),...catalog(type).filter(a=>!libraryRows(type).some(i=>i.catalog===a.id))]:type==='activity'?activities():[];
  const matching=pool.filter(a=>a.private!==true&&(!group||a.group===group)&&(!quick||a.minutes>0&&a.minutes<=(type==='storybook'?8:30))&&e.item!==(a.key||a.id)&&(!used.has(a.key||a.id)||type!=='kindness'));
  open(type==='kindness'?'Choose a kind act':blanks[row.kind],'<div class="tr-actions">'+
   (type==='kindness'||row.kind==='advent'?label('Write your own','custom',row.key,e.id):'')+
   (libraryTitle[type]?label(type==='storybook'?'My Christmas Books':libraryTitle[type],'typedLibrary',row.key,e.id,'data-kind="'+type+'"'):'')+
   (['kindness','storybook','movie'].includes(type)?label(type==='kindness'?'Quick and free ideas':type==='storybook'?'Shorter reads':'Shorter options','shorter',row.key,e.id,'data-kind="'+type+'"'):'')+
   label('‹ Back','entry',row.key,e.id)+'</div>'+
   (row.kind==='advent'?'<div class="tr-actions">'+[['activity','Activities'],['kindness','Kindness'],['storybook','Books'],['movie','Movies'],['baking','Baking'],['reference','Link a planned tradition']].map(([t,n])=>label(n,'type',row.key,e.id,'aria-pressed="'+(type===t)+'" data-kind="'+t+'"')).join('')+'</div>':'')+
   (type==='reference'?references(row,e):'')+
   (type==='kindness'?'<label>Kind of kindness<select data-tradition-group data-series="'+safe(row.key)+'" data-entry="'+safe(e.id)+'">'+opts([['','All kinds'],...Object.keys(groups).map(g=>[g,g])],group)+'</select></label>':'')+
   '<ul class="tr-list">'+matching.map(a=>'<li>'+label((a.title||a.name)+(a.minutes?' · '+a.minutes+' min':'')+(used.has(a.key||a.id)?' · Swap dates':''),'choose',row.key,e.id,'data-kind="'+type+'" data-choice="'+safe(a.key||a.id)+'"')+
    (type==='kindness'&&a.steps?'<small>'+safe(a.steps)+'</small>':'')+'</li>').join('')+'</ul>'+
   (!matching.length&&type!=='reference'?'<p>No matching entries yet. Add a title or choose another kind of activity.</p>':''));
 }
 function references(row,e){
  const linked=new Set(row.entries.filter(entry=>entry.id!==e.id&&entry.ref).map(entry=>entry.ref.seriesKey+'|'+entry.ref.entryId));
  const entries=series().filter(other=>other.key!==row.key&&!other.projected&&other.kind!=='memory'&&running(other)).flatMap(other=>other.entries.filter(it=>it.title&&!it.ref&&!it.projected&&(!it.private||unlocked())&&!linked.has(other.key+'|'+it.id)).map(it=>({other,it})));
  const activityLinks=state.items.filter(item=>item.date&&(unlocked()||item.visibility==='family')&&
   !row.entries.some(entry=>entry.id!==e.id&&entry.ref?.activityKey===item.key)).flatMap(item=>{
   const activity=resolveActivity(item.key);
   return activity&&activity.art!=='elf'?[{item,activity}]:[];
  });
  return entries.length||activityLinks.length?'<ul class="tr-list">'+entries.map(({other,it})=>'<li>'+label(short(it.date)+' · '+it.title,'reference',row.key,e.id,'data-choice="'+safe(other.key)+'" data-target="'+safe(it.id)+'"')+'</li>').join('')+
   activityLinks.map(({item,activity})=>'<li>'+label(short(item.date)+' · '+activity.name,'referenceActivity',row.key,e.id,'data-choice="'+safe(item.key)+'"')+'</li>').join('')+'</ul>':'<p>No other scheduled activities to link yet.</p>';
 }
 function preparation(row){
  if(!unlocked())return requireUnlock();
  open('Prepare your storybooks','<div class="tr-actions">'+label('Print preparation checklist','print',row.key)+(row.wrap&&row.number?label('Print number labels','numbers',row.key):'')+back(row)+'</div>'+
   '<ol class="tr-list">'+byDate(row.entries).map((e,i)=>{
    const b=find('storybook',e.item);
    const shopping=state.shopping.find(item=>item.seriesRefs?.some(ref=>ref.seriesKey===row.key&&ref.entryId===e.id));
    return '<li><div class="tr-book">'+mediaFor(row,e)+'<span><b>'+(i+1)+'. '+safe(docTitle(row,e))+'</b><small>'+safe(short(e.date))+(e.title?' · '+safe(bookReadiness(row,e)):'')+(shopping?' · '+(shopping.done?'Checked off in Shopping':'On Shopping List'):'')+'</small></span></div>'+
     (e.title?'<div class="tr-actions">'+[['ready','Gathered'],...(row.wrap?[['wrapped','Wrapped']]:[]),...(row.wrap&&row.number?[['numbered','Numbered']]:[])].map(([key,n])=>
      label((e[key]?'✓ ':'')+n,key,row.key,e.id,'aria-pressed="'+!!e[key]+'"')).join('')+
      (b?.acquisition==='buy'?label('Add to Shopping','purchase',row.key,e.id):'')+'</div>':'')+'</li>';
   }).join('')+'</ol>');
 }
 function printOptions(row){
  open('Print Calendar','<form class="form" data-tradition-form="printCalendar" data-series="'+safe(row.key)+'">'+
   sel('Format','layout',[['december','December calendar'],['countdown','Numbered countdown']],row.entries.length<=16?'countdown':'december')+
   check('ink','Ink-friendly',false)+check('completed','Include completion marks',true)+
   (unlocked()&&!row.projected&&(protectedRow(row)||row.entries.some(e=>e.private))?check('reveal','Include protected activity titles in this printout',false):'')+
   '<button class="primary">Open printable calendar</button></form>'+back(row));
 }
 function printCalendar(row,options){
  const reveal=unlocked()&&!row.projected&&options.has('reveal');
  const hidden=protectedRow(row)||row.projected;
  const color=!options.has('ink'),marks=options.has('completed');
  const calendar=options.get('layout')==='december';
  const entries=byDate(row.entries);
  const lines=e=>{
   const protectedEntry=hidden||e.private||e.projected;
   const caption=protectedEntry&&!reveal?(row.kind==='memory'?'Christmas memory':generic(row)):display(row,e);
   const text=protectedEntry&&!reveal?'':String(instructions(e)||'').trim();
   const cap=calendar?75:136;
   const sentence=text.match(/^.{1,136}?[.!?](?=\s|$)/)?.[0]||text;
   const instruction=sentence&&fold(sentence)!==fold(caption)?sentence.length<=cap?sentence:sentence.slice(0,cap-1).replace(/\s+\S*$/,'')+'…':'';
   return '<span class="print-check" aria-label="'+(marks&&(!protectedEntry||reveal)&&entryStatus(e)==='done'?'Completed':'Check off')+'">'+(marks&&(!protectedEntry||reveal)&&entryStatus(e)==='done'?'✓':'')+'</span><span><strong>'+safe(caption)+'</strong>'+
    (instruction?'<small class="print-instruction">'+safe(instruction)+'</small>':'')+'</span>';
  };
  const year=row.start.slice(0,4);
  const count=marks?entries.filter(e=>entryStatus(e)==='done'&&(!hidden&&!e.private&&!e.projected||reveal)).length:0;
  const goal=entries.filter(e=>!e.spontaneous).length;
  const december=Array.from({length:31},(_,i)=>{
   const date=year+'-12-'+String(i+1).padStart(2,'0');
   return '<div class="print-date"><b>'+String(i+1)+'</b>'+entries.filter(e=>e.date===date).map(e=>'<p>'+lines(e)+'</p>').join('')+'</div>';
  }).join('');
  const list=(rows)=>'<ol class="print-count">'+rows.map((e,i)=>'<li><b class="print-day">Day '+(i+1)+' · '+safe(short(e.date))+'</b><p>'+lines(e)+'</p></li>').join('')+'</ol>';
  const weekday=new Date(Date.UTC(+year,11,1)).getUTCDay();
  const grid='<h2>December '+safe(year)+'</h2><div class="print-grid">'+['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d=>'<b>'+d+'</b>').join('')+'<div style="grid-column:span '+weekday+'" '+(weekday?'':'hidden')+'></div>'+december+'</div>';
  const outside=entries.filter(e=>!e.date.startsWith(year+'-12-'));
  const heading=hidden&&!reveal?names[row.kind]:title(row);
  const header='<header class="print-hero"><div><span class="print-brand">Santa HQ</span><h1>'+safe(heading)+'</h1><p>'+
   (row.kind==='kindness'?'Color an ornament for every kind thing you do.':'Check a circle after each Christmas activity.')+'</p>'+(calendar?'':illustration('peppermint-art/peppermint-and-candy-canes','print-candy'))+'</div>'+
   (row.kind==='kindness'?kindnessTree(count,goal):illustration(featureArt[row.kind],'print-feature'))+'</header>';
  const body=calendar?grid+(outside.length?'<h2>More activity dates</h2>'+list(outside):''):list(entries);
  printable(heading,'<main class="print-tradition print-'+row.kind+(color?'':' ink')+(calendar?' monthly':entries.length<=12?' countdown print-short':' countdown')+'">'+header+body+'</main>',true);

 }
 function printable(heading,contents,activitySheet=false){
  closePrintPreview();
  const popup=window.open('','_blank');
  if(!popup){notify('Allow pop-ups to open the printable sheet.');return}
  printPreview=popup;
  popup.document.write('<!doctype html><html lang="en"><meta charset="utf-8"><title>'+safe(heading)+'</title><style>body{font:16px system-ui;color:#153b31;margin:32px}h1,h2{font-family:Georgia,serif}h1{border-bottom:3px solid #ad2146;padding-bottom:12px}.numbers{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;padding:0;list-style:none}.numbers li{border:2px dashed #a52948;text-align:center;padding:15px;font-size:24px}article,li{break-inside:avoid;padding:8px}figure{margin:12px 0}img{max-width:40%;border-radius:12px}p{white-space:pre-wrap}article{border:1px solid #efd9d0;border-left:4px solid #a52948;border-radius:9px;margin:14px 0;background:#fffaf3}article h3{font-family:Georgia,serif;color:#87334b;margin:4px 0}article figure img{max-width:65%;max-height:260px;object-fit:contain}@media print{button{display:none}article{print-color-adjust:exact}}</style>'+(activitySheet?'<style>'+activityPrintCSS+'</style>':'<h1>'+safe(heading)+'</h1>')+contents);
  const button=popup.document.createElement('button');
  button.textContent='Print';button.onclick=()=>popup.print();
  popup.document.body.prepend(button);popup.document.close();popup.opener=null;
 }
 function printBooks(row,numbers){
  if(!unlocked())return;
  const contents='<ol class="'+(numbers?'numbers':'')+'">'+byDate(row.entries).map((e,i)=>'<li>'+(numbers?i+1:safe(short(e.date)+' · '+(row.surprise?'Storybook '+(i+1):docTitle(row,e)))+
   '<br><small>'+[e.ready?'✓ Gathered':'□ Gather',...(row.wrap?[e.wrapped?'✓ Wrapped':'□ Wrap']:[]),...(row.wrap&&row.number?[e.numbered?'✓ Numbered':'□ Number']:[])].join(' · ')+'</small>')+'</li>').join('')+'</ol>';
  printable(numbers?'Storybook number labels':'Storybook preparation checklist',contents);
 }
 const ingredientStatus=(row,e)=>state.shopping.filter(i=>i.done&&i.ingredientRefs?.some(ref=>ref.seriesKey===row.key&&ref.entryId===e.id)).length;
 function bakingDetails(row,e,item){
  return '<p>'+safe((item.yieldCount||1)*(e.batches||1)+' '+(item.yieldUnit||'batch')+' planned')+
   (ingredientStatus(row,e)?' · '+ingredientStatus(row,e)+' ingredients checked off in Shopping':'')+'</p>'+
   (item.notes?'<p><b>Family notes:</b> '+safe(item.notes)+'</p>':'')+
   '<p class="small">Review ingredient labels and cross-contact for your household.</p>'+
   (editable(row)&&running(row)?'<form class="form tr-form" data-tradition-form="batch" data-series="'+safe(row.key)+'" data-entry="'+safe(e.id)+'">'+
    '<label>Batches<input type="number" name="batches" value="'+safe(e.batches||1)+'" min="0.5" max="12" step="0.5" required></label><button>Update yield</button></form>'+
    '<div class="tr-actions">'+[['baked','Baked'],['decorated','Decorated'],['packaged','Packaged']].map(([k,n])=>label((e[k]?'✓ ':'')+n,k,row.key,e.id,'aria-pressed="'+!!e[k]+'"')).join('')+label('Review ingredient shopping','ingredients',row.key,e.id)+'</div>':'');
 }
 function bakingDay(row,date=''){
  const assigned=byDate(row.entries).filter(e=>e.title&&!e.ref&&(!e.private||unlocked()));
  const dates=[...new Set(assigned.map(e=>e.date))];
  const selected=date||dates.find(d=>d>=today)||dates[0]||today;
  const onDay=assigned.filter(e=>e.date===selected);
  open('Baking day · '+short(selected),'<form class="form tr-form" data-tradition-form="bakeDay" data-series="'+safe(row.key)+'">'+
   '<label>Baking date<input name="date" type="date" value="'+selected+'" required></label><button>View date</button></form>'+
   '<div class="tr-actions">'+(onDay.length?label('Review combined ingredients','ingredients',row.key,'','data-date="'+selected+'" class="primary"'):'')+
   label('Add a recipe to this day','addBake',row.key,'','data-date="'+selected+'"')+'</div>'+
   '<ul class="tr-list">'+onDay.map(e=>'<li>'+label(e.title+' · '+(e.batches||1)+' batch'+((e.batches||1)===1?'':'es'),'entry',row.key,e.id)+'</li>').join('')+'</ul>'+back(row));
 }
 function ingredientsFor(row,e,date){
  const entries=e?[e]:row.entries.filter(x=>x.date===date&&x.title);
  return T.ingredients(entries.filter(x=>!x.ref&&(!x.private||unlocked())).flatMap(x=>(find('baking',x.item)?.ingredients||[])
   .map(ingredient=>({ingredient,entryId:x.id,multiplier:x.batches||1}))));
 }
 function ingredientForm(row,e,date){
  const rows=ingredientsFor(row,e,date);
  open('Review ingredient shopping','<p>Uncheck anything in your pantry. Compatible units combine, and each recipe keeps its own quantities.</p>'+
   '<form class="form tr-form" data-tradition-form="ingredients" data-series="'+safe(row.key)+'" data-entry="'+safe(e?.id)+'" data-date="'+safe(date)+'">'+
   rows.map(i=>'<label class="check"><input name="ingredients" type="checkbox" checked value="'+safe(i.key)+'"> '+safe(i.name)+' · '+safe(T.displayAmount(i.unit,i.contributions.reduce((n,ref)=>n+ref.amount,0)))+'</label>').join('')+
   (rows.length?'<button class="primary">Add checked ingredients to Shopping</button>':'<p>No ingredients are entered for these recipes yet.</p>')+'</form>'+back(row,e));
 }
 function queueIngredients(row,e,date,selected){
  let count=0,updated=0;
  for(const ingredient of ingredientsFor(row,e,date).filter(i=>selected.has(i.key))){
   const visibility=protectedRow(row)||ingredient.contributions.some(ref=>row.entries.find(x=>x.id===ref.entryId)?.private)?'private':'family';
   if(visibility==='private'&&!unlocked())continue;
   let item=state.shopping.find(i=>i.visibility===visibility&&i.ingredientKey===ingredient.key);
   if(!item)item=state.shopping.find(i=>i.visibility===visibility&&!i.ingredientKey&&bridge.supplyKey(i.name)===bridge.supplyKey(ingredient.name));
   if(!item){
    item={id:bridge.id(),name:ingredient.name,done:false,visibility,source:'tradition',ingredientKey:ingredient.key,ingredientUnit:ingredient.unit,ingredientRefs:[]};
    state.shopping.push(item);count++;
   }
   const before=JSON.stringify(item.ingredientRefs);
   item.ingredientKey=ingredient.key;item.ingredientUnit||=ingredient.unit;
   const refs=new Map((item.ingredientRefs||[]).map(ref=>[ref.seriesKey+'|'+ref.entryId,ref]));
   for(const ref of ingredient.contributions)refs.set(row.key+'|'+ref.entryId,{...ref,seriesKey:row.key});
   item.ingredientRefs=[...refs.values()];
   if(before!==undefined&&before!==JSON.stringify(item.ingredientRefs))updated++;
  }
  return count?'Added '+count+' ingredient items':updated?'Shopping quantities updated':selected.size?'Already on Shopping List':'No ingredients selected';
 }
 function supplyList(row,e,mode){
  if(mode==='purchase'){
   const book=find('storybook',e.item);
   return unlocked()&&book?.acquisition==='buy'?[book.title]:[];
  }
  return e.supplies||[];
 }
 function shoppingForm(row,e,mode='supplies'){
  const list=supplyList(row,e,mode);
  open('Confirm Shopping List items','<form class="form" data-tradition-form="shopping" data-series="'+safe(row.key)+'" data-entry="'+safe(e.id)+'" data-mode="'+mode+'">'+list.map(name=>'<label class="check"><input name="supply" type="checkbox" checked value="'+safe(name)+'"> '+safe(name)+'</label>').join('')+'<button class="primary">Add selected to Shopping</button></form>');
 }
 function queueSupplies(row,e,mode,selected){
  const visibility=mode==='purchase'||protectedRow(row)||e.private?'private':'family';
  if(visibility==='private'&&!unlocked())return 'Open Surprises to add these items';
  let count=0,giftAlreadyPlanned=false;
  for(const name of supplyList(row,e,mode).filter(name=>selected.has(name))){
   if(mode==='purchase'&&bridge.giftAlreadyPlanned?.(name)){giftAlreadyPlanned=true;continue;}
   const key=bridge.supplyKey(name);
   if(!key)continue;
   let item=state.shopping.find(item=>(item.visibility||'family')===visibility&&bridge.supplyKey(item.name)===key);
   if(!item){
    item={id:bridge.id(),name,visibility,done:false,source:mode==='purchase'?'storybook':'tradition',taskKind:'series',taskId:row.key,seriesEntryId:e.id};
    state.shopping.push(item);count++;
   }
   item.seriesRefs??=[];
   if(!item.seriesRefs.some(ref=>ref.seriesKey===row.key&&ref.entryId===e.id))item.seriesRefs.push({seriesKey:row.key,entryId:e.id});
  }
  return count?'Added '+count+' to Shopping':giftAlreadyPlanned?'This title is already on your family gift list':selected.size?'Already on Shopping List':'No items selected';
 }
 function memoryFromActivity(key){
  if(!unlocked())return requireUnlock();
  const item=state.items.find(item=>item.key===key);
  const activity=activities().find(item=>item.key===key)||state.custom.find(item=>item.key===key);
  if(!item||!activity||activity.art==='elf'||item.visibility==='private'||!item.done&&!(activity.local&&item.date))return;
  if(window.ChristmasMemories)return ChristmasMemories.compose({prompt:activity.name,date:item.date||today,fixedDate:true,source:'Calendar & outings',entryId:key});
  const date=item.date||today,old=state.seriesMemories.find(m=>m.activityKey===key&&m.date===date);
  const collection=get(old?.seriesKey)||series().find(r=>r.kind==='memory'&&r.start.slice(0,4)===date.slice(0,4));
  const row=collection||{key:bridge.id(),kind:'memory',start:date,visibility:'private',lifecycle:'active',favorites:[],custom:[],entries:[]};
  const e={...blank(old?.entryId||bridge.id(),date),title:activity.name,status:'done'};
  activityMemory={row,e,key,pending:!collection};
  memoryEditor(row,e);
 }
 function memoryEditor(row,e){
  if(!unlocked()){requireUnlock();return}
  const saved=state.seriesMemories.find(m=>!m.removed&&m.seriesKey===row.key&&m.entryId===e.id);
  open('Save a Christmas memory',heading(row,e)+(e.title?'<p>'+safe(e.title)+'</p>':'')+
   '<form class="form tr-form" data-tradition-form="memory" data-series="'+safe(row.key)+'" data-entry="'+safe(e.id)+'">'+
   '<label>What would you like to remember?<textarea name="note" maxlength="600">'+safe(saved?.note)+'</textarea></label>'+
   '<label>Private photo (optional)<input type="file" name="photo" accept="image/jpeg,image/png,image/webp,image/heic"></label>'+
   (memoryPhoto(saved)?'<img class="memory" alt="Your saved family memory" src="'+safe(memoryPhoto(saved))+'">'+check('removePhoto','Remove saved photo',false):'')+
   '<p class="small">This memory stays with your household.</p><button class="primary">Save memory</button></form>'+
   '<div class="tr-actions">'+label('Annual keepsake','keepsake',row.key)+(e.status?'':label('Skip this prompt','skip',row.key,e.id))+'</div>'+back(row,e));
 }
 const validPhoto=photo=>/^data:image\/jpeg;base64,[a-z\d+/=]+$/i.test(photo||'');
 function memoryPhoto(memory,printing=false){
  if(unlocked()&&pendingPhoto?.id===memory?.photoId&&pendingPhoto?.preview)return pendingPhoto.preview;
  if(/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(memory?.mailPhotoId||memory?.photoId||'')){
   const path='/api/private/memory-photo/'+(memory.mailPhotoId||memory.photoId);
   return printing?new URL(path,window.location.href).href:path;
  }
  return validPhoto(memory?.photo)?memory.photo:'';
 }
 function memoryCards(year,filter='',printing=false){
  return [...state.seriesMemories].filter(m=>!m.removed&&m.date.startsWith(year+'-')&&(!filter||m.seriesKey===filter))
   .sort((a,b)=>a.date.localeCompare(b.date)).map(m=>{
    const photo=memoryPhoto(m,printing);
    return '<article class="tr-memory">'+(!printing&&photo?memoryPicture(photo):'')+
     '<div class="tr-memory-caption"><time datetime="'+safe(m.date)+'">'+safe(short(m.date))+'</time><h3>'+safe(m.prompt||'Christmas memory')+'</h3>'+
     (printing&&photo?memoryPicture(photo,true):'')+(m.note?'<p>'+safe(m.note)+'</p>':'')+'</div></article>';
   }).join('');
 }
 function memoryPicture(photo,printing=false){
  return '<figure><img src="'+safe(photo)+'" alt="Saved family memory" '+(printing?'':'loading="lazy"')+'></figure>';
 }
 function keepsake(row,year='',filter=''){
  if(!unlocked())return requireUnlock();
  const list=[...new Set([...seasons(),...state.seriesMemories.map(m=>m.date.slice(0,4)),row.start.slice(0,4)])].sort().reverse();
  year||=row.start.slice(0,4);
  const memories=memoryCards(year,filter);
  open('Christmas Memory Book · '+year,'<div class="tr-book-title">'+art('books')+'<p>A little record of the Christmas you made together.</p></div><form class="form tr-form" data-tradition-form="keepsake" data-series="'+safe(row.key)+'">'+
   '<div class="tr-pair">'+sel('Year','year',list.map(y=>[y,y]),year)+sel('Tradition','filter',[['','All traditions'],...series().filter(r=>state.seriesMemories.some(m=>m.seriesKey===r.key)).map(r=>[r.key,title(r)])],filter)+'</div><button>Show memories</button></form>'+
   (memories?'<section class="tr-memory-gallery" aria-label="Saved memories">'+memories+'</section>':'<p>No saved memories for this view yet. Save a note or a photo from a completed activity whenever you like.</p>')+
   '<div class="tr-actions">'+label('Open printable keepsake','printMemory',row.key,'','data-year="'+year+'" data-target="'+safe(filter)+'"')+back(row)+'</div>');
 }
 function custom(row,e){
  if(!editable(row))return requireUnlock();
  open(row.kind==='kindness'?'Write a kind act':'Customize this activity','<form class="form tr-form" data-tradition-form="custom" data-series="'+safe(row.key)+'" data-entry="'+safe(e.id)+'">'+
   '<label>'+(row.kind==='kindness'?'Kind act':'Activity')+'<input name="title" required maxlength="120" value="'+safe(e.title)+'"></label><label>What will you do?<textarea name="steps" maxlength="400">'+safe(e.steps)+'</textarea></label>'+
   '<label>Optional supplies, separated by commas<input name="supplies" maxlength="150" value="'+safe(e.supplies?.join(', '))+'"></label>'+
   (row.kind==='advent'?'<label>Preparation reminder<input name="prepText" maxlength="120" value="'+safe(e.prepText)+'"></label>'+
    check('private','Private surprise',e.private)+check('generic','Show a generic entry before reveal',e.revealGeneric)+
    '<label>Reveal the title on this date (optional)<input name="revealOn" type="date" value="'+safe(e.revealOn)+'"></label>':'')+
   '<button class="primary">'+(row.kind==='kindness'?'Use kind act':'Save activity')+'</button></form>');
 }
 const store=message=>change(message);
 function completionMessage(row,e){
  const planned=row.entries.filter(slot=>!slot.spontaneous);
  if(!e.spontaneous&&planned.length&&planned.every(slot=>entryStatus(slot)==='done'))return 'Tradition completed!';
  return row.kind==='kindness'?'Kind act completed':row.kind==='storybook'?'Story marked as read':row.kind==='movie'?'Movie marked as watched':
   row.kind==='baking'?'Bake completed':'Activity completed';
 }
 function switchItem(row,e,item,type){
  if(!item||!editable(row)||locked(row,e)||!running(row))return;
  if(!canChange(row,e)){notify('This activity can’t be replaced.');return}
  const other=row.entries.find(n=>n.id!==e.id&&n.item===(item.key||item.id)&&!n.ref);
  if(other&&['storybook','movie'].includes(row.kind)){
   if(!canChange(row,other)){notify('That title is on a reserved or completed date.');return}
   exchangeDates(row,e,other);e=other;
  }else replaceActivity(row,e,{item:type==='activity'?{...item,title:item.title||item.name,minutes:item.duration}:item,type});
  if(type==='storybook'&&row.kind==='advent'){e.private=true;e.revealGeneric=true;}
  detail(row,e);store(row.kind==='baking'?'Baking plan updated':'Countdown updated');
 }
 function fill(row){
  const type=row.kind;
  if(isBook(row)&&!unlocked())return requireUnlock();
  const saved=libraryRows(type), used=new Set(row.entries.flatMap(e=>[e.item,find(type,e.item)?.catalog]).filter(Boolean));
  const candidates=type==='storybook'?saved.filter(b=>['owned','borrowed','borrow'].includes(b.acquisition)).sort((a,b)=>Number(a.acquisition==='borrow')-Number(b.acquisition==='borrow')):
   [...saved.filter(f=>f.must||f.favorite||!f.age||f.age<=(bridge.age||8)).sort((a,b)=>Number(b.must||b.favorite)-Number(a.must||a.favorite)),
    ...films.filter(f=>f.age<=(bridge.age||8)&&!saved.some(m=>m.catalog===f.id))];
  const available=candidates.filter(f=>!used.has(f.key||f.id)&&!used.has(f.catalog));
  const gaps=byDate(row.entries).filter(e=>!e.title&&!e.status&&!e.reserved&&!e.ref);
  const count=Math.min(gaps.length,available.length);
  if(!count){notify('No open nights or unused titles. Add titles to your collection to fill more nights.');return}
  gaps.slice(0,count).forEach((e,i)=>assign(e,available[i],type));
  view(row);store(count+' nights filled');
 }
 function templateDates(kind){
  const template=templates[kind],season=today.slice(0,4);
  let start=today.slice(5,7)==='12'?today:season+'-12-01';
  if(template.length==='eve'&&start>season+'-12-24')start=(+season+1)+'-12-01';
  const options={start,mode:['1','12'].includes(template.length)?'count':template.length,count:+template.length,
   frequency:template.frequency,weekdays:[6]};
  if(kind==='movie'&&!dateList(options).length)options.start=(+season+1)+'-12-01';
  return options;
 }
 function quickStart(kind){
  const template=templates[kind];
  if(!template)return;
  if(['storybook','memory'].includes(kind)&&!unlocked())return requireUnlock();
  const {start}=templateDates(kind);
  const data=new FormData();
  for(const [key,value] of Object.entries({start,length:template.length,frequency:template.frequency,name:kind==='storybook'?readingTitle(dateList(templateDates(kind)).length):template.name,effort:'5',cost:'0',reveal:'on',reuse:'on'}))data.set(key,value);
  if(kind==='movie')data.set('weekday','6');
  if(kind==='storybook')for(const key of ['wrap','number','surprise','shareGeneric'])data.set(key,'on');
  if(kind==='baking')for(const id of ['recipe-sugar-cookies','recipe-gingerbread']){
   data.append('items',libraryRows('baking').find(recipe=>recipe.catalog===id)?.key||id);
  }
  produce(kind,data,null,false,true);
 }
 function produce(kind,data,source,editing,quick=false,adjustDraft=false){
  const value=name=>clean(data.get(name)), from=value('start'), length=value('length');
  const numeric=Number(length),mode=numeric||length==='custom'?'count':length,
   count=numeric||(length==='custom'?+value('count'):12);
  const preferences={mode,count,frequency:value('frequency'),weekdays:data.getAll('weekday').map(Number),end:value('end')};
  const dates=dateList({start:from,...preferences});
  if(!dates.length){notify('Choose a valid date range with 1–31 occurrences and at least one matching day.');return}
  if((kind==='advent'&&(data.has('private')||source?.entries.some(e=>e.private)))&&!unlocked()){requireUnlock();return}
  const prev=source||earlier(kind), surprise=kind==='storybook'&&data.has('surprise');
  const plan={key:editing?source.key:bridge.id(),kind,start:from,name:value('name'),visibility:surprise||kind==='memory'||data.has('private')?'private':'family',
   surprise,shareGeneric:['storybook','advent'].includes(kind)&&data.has('shareGeneric'),wrap:kind==='storybook'&&data.has('wrap'),number:kind==='storybook'&&data.has('wrap')&&data.has('number'),
   reveal:data.has('reveal'),effort:+value('effort')||10,cost:+value('cost'),age:+value('age'),category:value('category'),preferences,
   tz:source?.tz||Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC',lifecycle:editing?(source.lifecycle||'active'):'active',
   favorites:(editing||source||data.has('reuse'))?[...(prev?.favorites||[])]:[],custom:(editing||source||data.has('reuse'))?structuredClone(prev?.custom||[]):[],
   entries:dates.map(date=>blank(bridge.id(),date))
  };
  if(kind==='kindness'){
   const suggested=kindnessSuggestions(plan);plan.entries.forEach((e,i)=>assign(e,suggested[i],'kindness'));
  }
  if(kind==='memory')plan.entries.forEach((e,i)=>assign(e,{title:prompts[i%prompts.length]},'memory'));
  if(kind==='advent'){
   const activity=activities().filter(a=>a.duration<=30).slice(0,14).map(a=>({...a,id:a.key,title:a.name,minutes:a.duration,type:'activity'}));
   const simple=acts.filter(a=>a.cost===0&&a.minutes===5).map(a=>({...a,type:'kindness'}));
   const pool=[...simple.slice(0,5),...activity,...simple.slice(5)];
   if(data.has('random'))for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}
   plan.entries.forEach((e,i)=>assign(e,pool[i],pool[i]?.type||'activity'));
  }
  if(libraryTitle[kind]){
   const explicit=new Set(data.getAll('items'));
   let selected=(kind==='baking'?[...libraryRows(kind),...recipes]:libraryRows(kind)).filter(b=>explicit.has(b.key||b.id));
   if(kind==='storybook'){
    const rank={owned:0,borrowed:1,borrow:2,other:3,buy:4};
    if(quick){
     const owned=libraryRows(kind).filter(b=>b.acquisition!=='buy');
     const savedTitles=new Set(libraryRows(kind).map(b=>normalize(b.title)));
     const age=bridge.age||5;
     selected=[...owned.sort((a,b)=>(rank[a.acquisition]??3)-(rank[b.acquisition]??3)),...books
      .filter(b=>age>=b.min&&age<=b.max&&b.minutes<=15&&!savedTitles.has(normalize(b.title)))
      .sort((a,b)=>Number(b.theme==='Christmas classics')-Number(a.theme==='Christmas classics')||a.minutes-b.minutes)];
    }else selected.sort((a,b)=>(rank[a.acquisition]??3)-(rank[b.acquisition]??3));
   }
   if(kind==='movie'){
    selected.sort((a,b)=>Number(b.must||b.favorite||false)-Number(a.must||a.favorite||false));
    if(quick){
     const age=bridge.age||7,eligible=f=>!f.age||f.age<=age;
     const saved=libraryRows(kind).filter(eligible).sort((a,b)=>Number(b.must||b.favorite||false)-Number(a.must||a.favorite||false));
     const ids=['film-1965-a-charlie-brown-christmas','film-1982-the-snowman','film-1992-the-muppet-christmas-carol','film-2011-arthur-christmas','film-2019-klaus'];
     const featured=ids.map(id=>films.find(f=>f.id===id)).filter(f=>f&&eligible(f));
     selected=[...saved,...[...new Set([...featured,...films.filter(eligible)])].filter(f=>!saved.some(m=>m.catalog===f.id||normalize(m.title)===normalize(f.title)))];
    }else if(!selected.length)selected=films.filter(f=>f.age<=(bridge.age||8));
   }
   plan.entries.forEach((e,i)=>assign(e,selected[i],kind));
   if(kind==='baking'&&selected.length>plan.entries.length){
    for(const [i,recipe] of selected.slice(plan.entries.length).entries()){
     const e=blank(bridge.id(),dates[dates.length-1]);assign(e,recipe,'baking');plan.entries.push(e);
     if(i+dates.length>=30)break;
    }
   }
  }
  if(source&&!editing&&!data.has('fromScratch')){
   const template=byDate(source.entries).filter(e=>!e.spontaneous).filter(e=>e.title||e.ref);
   const reserved=new Map(template.filter(e=>e.reserved).map(e=>[inYear(e.date,+from.slice(0,4)+Number(e.date.slice(0,4))-Number(source.start.slice(0,4))),e]));
   const used=new Set();
   const mapped=plan.entries.map(e=>{
    const prior=reserved.get(e.date);
    if(!prior)return e;
    used.add(prior.id);return fresh(prior,e.id,e.date);
   });
   const left=template.filter(e=>!used.has(e.id));
   let i=0;
   plan.entries=mapped.map(e=>e.reserved?e:left[i]?{...fresh(left[i++],e.id,e.date),reserved:false}:e);
   if(kind==='baking')for(const entry of left.slice(i)){
    if(plan.entries.length>=31)break;
    const date=inYear(entry.date,+from.slice(0,4)+Number(entry.date.slice(0,4))-Number(source.start.slice(0,4)));
    if(dates.includes(date))plan.entries.push(fresh(entry,bridge.id(),date));
   }
  }
  if(editing){
   // Keep completed, reserved, past and linked occurrences at their existing dates.
   const prior=byDate(source.entries);
   const needed=new Set(state.series.flatMap(r=>r.entries).filter(e=>e.ref?.seriesKey===source.key).map(e=>e.ref.entryId));
   const keep=prior.filter(e=>e.status||e.reserved||e.date<today||needed.has(e.id)||state.seriesMemories.some(m=>m.seriesKey===source.key&&m.entryId===e.id)||
    state.shopping.some(i=>[...(i.seriesRefs||[]),...(i.ingredientRefs||[])].some(ref=>ref.seriesKey===source.key&&ref.entryId===e.id)));
   const consumed=new Set(keep.map(e=>e.date));
   const future=prior.filter(e=>!keep.includes(e));
   const retained=new Set();
   plan.entries=keep.concat(plan.entries.filter(e=>!consumed.has(e.date)).map((e,i)=>{
    const match=future.find(old=>old.date===e.date&&!retained.has(old.id))||future.find(old=>!retained.has(old.id));
    if(!match)return e;
    retained.add(match.id);return {...match,date:e.date};
   }));
   if(plan.entries.length>31){notify('This edit exceeds 31 dates including your past entries. Shorten the new range or start another tradition.');return}
  }
  review(plan,editing&&!adjustDraft?source.key:'');
 }
 function daily(date,focusId=''){
  const entries=series().filter(running).flatMap(row=>row.entries.filter(e=>e.date===date&&!e.ref&&(e.title||e.projected)).map(e=>({row,e})));
  open("Today’s Traditions",'<p class="tr-date">'+safe(long(date))+'</p><ul class="tr-daily">'+entries.map(({row,e})=>{
   const status=locked(row,e)?'Surprise':e.status==='done'?'Completed':e.status==='skipped'?'Skipped':'Today';
   return '<li>'+art(artwork[row.kind])+label(kindLabel[row.kind]+' · '+display(row,e),'dailyEntry',row.key,e.id,'class="tr-daily-title" data-date="'+date+'"')+
    (canComplete(row,e)?label('We did it!','dailyDone',row.key,e.id,'data-date="'+date+'" aria-label="'+safe(completionLabel(row)+' '+display(row,e))+'"'):'<small class="tr-daily-status">'+(status==='Completed'?'<span aria-hidden="true">✓</span> ':'')+safe(status)+'</small>')+(status==='Completed'?label('Undo','dailyUndo',row.key,e.id,'data-date="'+date+'"'):'')+'</li>';
  }).join('')+'</ul>'+(entries.length?'':'<p>No traditions scheduled for this day.</p>'));
  if(focusId)[...modal.querySelectorAll('[data-tradition-action="dailyEntry"]')].find(button=>button.dataset.entry===focusId)?.focus();
 }
 function openEntry(key,date){
  if(key==='today')return daily(date);
  const row=get(key), e=row?.entries.find(e=>e.date===date&&!e.status&&!e.ref)||row?.entries.find(e=>e.date===date);
  if(e)detail(row,e);
 }
 root.addEventListener('change',event=>{
  const input=event.target,form=input.closest('form[data-tradition-form="setup"]');
  if(form&&input.name==='length'){
   form.querySelector('[data-length]').hidden=input.value!=='custom';
   form.querySelector('[data-end]').hidden=input.value!=='end';
  }
  if(form&&input.name==='frequency')form.querySelector('[data-weekdays]').hidden=input.value!=='custom';
  const selection=input.closest('[data-tradition-form="activitySelection"]');
  if(selection&&input.name==='selection')selection.querySelector('output').textContent=selection.querySelectorAll('[name=selection]:checked').length+' selected';
  if(selection&&input.name==='replacementFilter'&&filterOptions.some(([key])=>key===input.value))replacementFilters.set(selection.dataset.series,input.value);
  if(input.matches('[data-review-filter],[data-review-swap],[data-review-replacement]')){
   const row=setupDraftFor(input.dataset.series),e=row?.entries.find(slot=>slot.id===input.dataset.entry);
   if(e&&canChange(row,e))changeReviewChoice(row,e,input);
   return;
  }
  if(input.hasAttribute('data-review-field')){
   const row=setupDraftFor(input.closest('.tr-review-activity')?.dataset.series);
   if(row)updateReviewFields(row);
   return;
  }
  if(input.dataset.traditionStatus){
   const row=get(input.dataset.series),e=row?.entries.find(slot=>slot.id===input.dataset.entry);
   if(!e||locked(row,e)||!running(row)||e.ref||input.checked&&!canComplete(row,e)||!input.checked&&e.status!=='done')return;
   e.status=input.checked?'done':'';
   if(input.dataset.traditionStatus==='detailStatus')detail(row,e);else view(row);
   modal.querySelector('[data-tradition-status][data-entry="'+CSS.escape(e.id)+'"]')?.focus();
   store(input.checked?completionMessage(row,e):'Completion undone');return;
  }
  if(input.hasAttribute('data-tradition-group')){
   const row=get(input.dataset.series),e=row?.entries.find(e=>e.id===input.dataset.entry);
   if(e)suggestions(row,e,'kindness',input.value);
  }
 });
 root.addEventListener('click',event=>{
  const button=event.target.closest('[data-tradition-action]');
  if(!button)return;
  const {traditionAction:action,series:key,entry:id,choice,target,kind,date}=button.dataset;
  const setupActions=['draftReview','draftSettings','reviewRandom','reviewBulk'];
  const row=get(key)||(setupActions.includes(action)?setupDraftFor(key):null);
  const e=row?.entries.find(entry=>entry.id===id), type=kind||row?.kind||key;
  if(isSetupDraft(row)&&!editable(row))return requireUnlock();
  if(action==='draftReview'&&isSetupDraft(row))return review(row);
  if(action==='draftSettings'&&isSetupDraft(row)){updateReviewFields(row);return setup(row.kind,row,true,false,true);}
  if(action==='reviewBulk'&&isSetupDraft(row)){
   updateReviewFields(row);
   const selected=new Set([...modal.querySelectorAll('[data-review-select]:checked')].map(input=>input.value));
   const slots=byDate(row.entries).filter(slot=>selected.has(slot.id)&&canChange(row,slot));
   if(!slots.length)return notify('Select the activities you want to change.');
   const filter=modal.querySelector('[data-review-bulk-filter]')?.value||'';
   if(!filterOptions.some(([value])=>value===filter))return;
   replacementFilters.set(row.key,filter);
   let changed=0;
   for(const slot of slots){
    const pool=alternativePool(row,slot,filter);
    if(pool.length){replaceActivity(row,slot,pool[Math.floor(Math.random()*pool.length)]);changed++;}
   }
   if(!changed)return notify('No replacements match the selected filter.');
   review(row,'','',true);notify(changed+' of '+slots.length+' activities replaced');return;
  }
  if(action==='reviewRandom'&&isSetupDraft(row)&&e&&canChange(row,e)){
   updateReviewFields(row);
   const pool=alternativePool(row,e,replacementFilters.get(row.key)||'');
   if(!pool.length)return notify('No replacements match the selected filter.');
   replaceActivity(row,e,pool[Math.floor(Math.random()*pool.length)]);
   return review(row,'',e.id);
  }
  if(action==='unlock')return requireUnlock();
  if(['daily','dailyBack'].includes(action)&&validDate(date))return daily(date,id);
  if(action==='annualAlbum'){
   if(!unlocked())return requireUnlock();
   return window.ChristmasMemories?.open({rows:state.seriesMemories,family:bridge.familyName?.()||'',source:id=>get(id)?title(get(id)):''});
  }
  if(action==='scanActivities'){
   const offered=series().filter(r=>running(r)&&editable(r)&&r.visibility==='family'&&!r.surprise&&!r.projected&&!r.entries.some(e=>e.private||e.projected)&&['advent','kindness','baking','movie','storybook'].includes(r.kind)&&!r.wrap);
   SantaScan.show({kind:'traditions',choices:[['','New Advent schedule'],['new-kind','New kindness schedule'],...offered.map(r=>[r.key,title(r)])],
    save(rows,choice){
     if(!root.host.isConnected)throw Error('Reopen Plans before saving.');
     const prior=offered.find(r=>r.key===choice);
     if(prior&&!editable(prior))throw Error('Reopen your planner first.');
     const dates=new Set(prior?.entries.map(e=>e.date)||[]);
     for(const r of rows){
      if(dates.has(r.date))throw Error('That date already has an activity. Choose another day.');
      dates.add(r.date);
     }
     if(dates.size>31)throw Error('Choose up to 31 dates per schedule.');
     const plan=prior?structuredClone(prior):{key:bridge.id(),kind:choice?'kindness':'advent',name:choice?'Our kindness calendar':'Our Advent calendar',
      visibility:'family',lifecycle:'active',favorites:[],custom:[],entries:[],tz:Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC'};
     for(const r of rows){
      const slot=blank(bridge.id(),r.date),item={id:bridge.id(),title:r.name,steps:r.notes||'',group:'Creativity',supplies:[]};
      if(plan.kind==='kindness')(plan.custom??=[]).push(item);
      assign(slot,item,plan.kind);plan.entries.push(slot);
     }
     plan.entries=byDate(plan.entries);plan.start=plan.entries[0].date;
     if(!prior)plan.preferences={mode:'count',count:plan.entries.length,frequency:'daily',weekdays:[]};
     review(plan,prior?.key||'');
    }});
   return;
  }
  if(action==='activityMemory')return memoryFromActivity(key);
  if(action==='start')return setup(key);
  if(action==='quickStart')return quickStart(key);
  if(action==='customize')return setup(key,null,false,true);
  if(action==='schedule'&&draft?.plan.key===key){
   if(!editable(draft.plan))return requireUnlock();
   updateReviewFields(draft.plan);
   const {plan,replace}=draft;draft=null;
   if(replace){
    const index=state.series.findIndex(s=>s.key===replace);
    if(index<0)return;
    state.series[index]=plan;
   }else state.series.push(plan);
   view(plan);store(replace?'Schedule updated':groupName(plan)+' added to Calendar and Bucket List');return;
  }
  if(['library','typedLibrary'].includes(action))return library(type,row?.key,id);
  if(action==='libraryEdit')return libraryEdit(type,row?.key||'',id,libraryRows(type).find(b=>b.key===choice));
  if(action==='recommend')return recommend(type,row?.key||'',id,type==='storybook'?{age:bridge.age||''}:{});
  if(action==='bulk'&&unlocked()){
   open('Add several books','<form class="form tr-form" data-tradition-form="bulk" data-series="'+safe(row?.key)+'" data-entry="'+safe(id)+'"><label>One book per line (title | author is optional)<textarea name="titles" rows="8" maxlength="3600" required></textarea></label>'+sel('How will you get them?','acquisition',Object.entries(acquisition),'owned')+'<button class="primary">Add books</button></form>');
   return;
  }
  if(action==='collect'){
   if(type==='storybook'&&!unlocked())return requireUnlock();
   const item=catalog(type).find(m=>m.id===choice),list=type==='storybook'?state.seriesBooks:state.seriesCatalog;
   if(item&&!libraryRows(type).some(b=>b.catalog===item.id||normalize(b.title)===normalize(item.title))){
    list.push({...item,catalog:item.id,key:('saved-'+type+'-'+item.id).slice(0,170),kind:type,acquisition:type==='storybook'?'borrow':undefined,visibility:type==='storybook'?'private':'family'});
    recommend(type,row?.key||'',id,recommendationFilters);store(type==='storybook'?'Added to My Christmas Books':'Added to your collection');
   }
   return;
  }
  if(!row)return;
  if(action==='view')return view(row);
  if(action==='manage')return manage(row);
  if(action==='editActivities'&&editable(row))return activityEditor(row);
  if(action==='printOptions')return printOptions(row);
  if(action==='extraAct'&&row.kind==='kindness'&&editable(row)&&running(row)){
   open('Record an extra kind act','<form class="form" data-tradition-form="extraAct" data-series="'+safe(row.key)+'"><label>What did you do?<input name="title" maxlength="120" required></label><button class="primary">Save kind act</button></form>'+back(row));return;
  }

  if(action==='edit')return setup(row.kind,row,true);
  if(action==='reuse')return setup(row.kind,row);
  if(action==='duplicate'&&editable(row)){
   const clone={...structuredClone(row),key:bridge.id(),name:(title(row)+' copy').slice(0,80),lifecycle:'active',entries:row.entries.map(e=>fresh(e,bridge.id(),e.date))};
   review(clone);return;
  }
  if(['pause','resume','archive','unarchive','finish'].includes(action)&&editable(row)){
   if(action==='archive')row.previousLifecycle=row.lifecycle||'active';
   row.lifecycle={pause:'paused',resume:'active',archive:'archived',unarchive:row.previousLifecycle||'paused',finish:'ended'}[action];
   view(row);store('Tradition updated');return;
  }
  if(action==='end'&&editable(row)){
   open('End this tradition?', '<p>Future entries come off Calendar. Completed entries and memories stay in your collection.</p>'+label('End tradition','finish',row.key,'','class="primary"')+back(row));return;
  }
  if(action==='fill'&&editable(row))return fill(row);
  if(action==='preparation')return preparation(row);
  if(action==='print'||action==='numbers')return printBooks(row,action==='numbers');
  if(action==='bakeDay')return bakingDay(row,date);
  if(action==='addBake'&&editable(row)&&validDate(date)){
   if(row.entries.length>=31){notify('This collection has 31 entries. Start another baking day to add more.');return}
   // Keep the new slot as a draft until a recipe is selected.
   open('Choose another recipe','<ul class="tr-list">'+[...libraryRows('baking'),...recipes].map(r=>'<li>'+label(r.title,'saveBake',row.key,'','data-date="'+date+'" data-choice="'+safe(r.key||r.id)+'"')+'</li>').join('')+'</ul>'+back(row));return;
  }
  if(action==='saveBake'&&editable(row)&&validDate(date)&&row.entries.length<31){
   const recipe=find('baking',choice);
   if(recipe){const entry=blank(bridge.id(),date);assign(entry,recipe,'baking');row.entries.push(entry);bakingDay(row,date);store('Baking session added');}
   return;
  }
  if(action==='keepsake'){
   if(!unlocked())return requireUnlock();
   if(window.ChristmasMemories)return ChristmasMemories.open({rows:state.seriesMemories,year:row.start.slice(0,4),family:bridge.familyName?.()||'',source:id=>get(id)?title(get(id)):''});
   return keepsake(row);
  }
  if(action==='printMemory'&&unlocked()&&/^\d{4}$/.test(button.dataset.year))return printable('Christmas Memory Book · '+button.dataset.year,memoryCards(button.dataset.year,target,true));
  if(action==='ingredients'&&editable(row))return ingredientForm(row,e,date);
  if(!e)return;
  if(action==='entry')return detail(row,e);
  if(action==='dailyEntry'&&validDate(date)){
   detail(row,e);
   modal.append(Object.assign(document.createElement('button'),{type:'button',textContent:'‹ Today’s Traditions'}));
   Object.assign(modal.lastElementChild.dataset,{traditionAction:'dailyBack',date,entry:id});
   return;
  }
  if(action==='dayPrep'&&validDate(date)){
   open('Prepare for tomorrow','<div class="tr-actions">'+preparationsFor(date).map(({row,e})=>label(docTitle(row,e),'entry',row.key,e.id)).join('')+'</div>');return;
  }
  if(locked(row,e))return requireUnlock();
  if(action==='captureMemory'&&e.status==='done'&&!e.private&&!e.projected){
   if(!unlocked())return requireUnlock();
   return window.ChristmasMemories?.compose({prompt:docTitle(row,e),date:e.date,fixedDate:true,source:title(row),seriesKey:row.key,entryId:e.id});
  }
  if(action==='memory')return memoryEditor(row,e);
  if(action==='readActivity'&&'speechSynthesis' in window){
   window.speechSynthesis.cancel();
   window.speechSynthesis.speak(new SpeechSynthesisUtterance([display(row,e),instructions(e)].filter(Boolean).join('. ')));return;
  }
  if(action==='tellSanta'&&row.kind==='kindness'&&!protectedRow(row)&&!e.private&&e.status==='done'){
   return window.SantaFamilies?.switchToKids({kindness:{seriesKey:row.key,entryId:e.id}});
  }
  if(['different','dayFilter','exchange','randomDay','dayChoice'].includes(action)){
   if(!canChange(row,e))return;
   if(action==='different')return different(row,e);
   if(action==='dayFilter'){
    if(filterOptions.some(([key])=>key===choice))replacementFilters.set(row.key,choice);
    return different(row,e);
   }
   if(action==='exchange'){
    const other=row.entries.find(slot=>slot.id===target&&slot.date>e.date&&canChange(row,slot));
    if(!other)return;
    exchangeDates(row,e,other);detail(row,other);store('Activities swapped');return;
   }
   const pool=alternativePool(row,e,action==='dayChoice'?target:choice);
   const selected=action==='dayChoice'?pool.find(({item})=>(item.key||item.id)===choice):pool[Math.floor(Math.random()*pool.length)];
   if(!selected)return notify('No matching alternatives. Try another filter or write your own.');
   replaceActivity(row,e,selected);detail(row,e);store('Activity updated');return;
  }

  if(!running(row))return;
  if(action==='dailyUndo'&&validDate(date)&&date===e.date&&!e.ref&&e.status==='done'){e.status='';daily(date,id);store('Completion undone');return;}
  if(action==='dailyDone'&&validDate(date)&&date===e.date&&canComplete(row,e)){
   e.status='done';daily(date,id);store(completionMessage(row,e));return;
  }
  if(action==='done'||action==='quickDone'||action==='restore'||action==='skip'){
   if(action==='done'||action==='quickDone'){if(!canComplete(row,e))return;e.status='done';}
   if(action==='restore')e.status='';
   if(action==='skip'&&!e.status)e.status='skipped';
   if(action!=='quickDone')detail(row,e);
   store(e.status==='done'?completionMessage(row,e):'Calendar updated');return;
  }
  if(!editable(row))return requireUnlock();
  if(action==='swap'||action==='type'||action==='shorter'){
   const selection=kind||(row.kind==='advent'?(e.type==='advent'?'activity':e.type||'activity'):row.kind);
   if(selection==='storybook'&&!unlocked())return requireUnlock();
   return suggestions(row,e,selection,'',action==='shorter');
  }
  if(action==='custom'&&canChange(row,e))return custom(row,e);
  if(action==='choose'||action==='chooseCatalog'){
   const item=type==='kindness'?kindnessPool({...row,category:'',effort:15,age:row.age||bridge.age}).find(a=>a.id===choice):
    type==='activity'?activities().find(a=>a.key===choice):find(type,choice);
   if(type==='storybook'&&!unlocked())return requireUnlock();
   return switchItem(row,e,item,type);
  }
  if(action==='reference'||action==='referenceActivity'){
   if(e.reserved||entryStatus(e)||row.kind!=='advent')return;
   if(action==='referenceActivity'){
    const active=state.items.find(item=>item.key===choice&&item.date&&(unlocked()||item.visibility==='family'));
    const activity=resolveActivity(choice);
    if(!active||!activity||activity.art==='elf'||row.entries.some(entry=>entry.id!==e.id&&entry.ref?.activityKey===choice))return;
    e.ref={activityKey:choice};
   }else{
    const peer=get(choice),original=peer?.entries.find(x=>x.id===target);
    if(!original||locked(peer,original)||original.ref||row.entries.some(entry=>entry.id!==e.id&&entry.ref?.seriesKey===choice&&entry.ref?.entryId===target))return;
    e.ref={seriesKey:choice,entryId:target};
   }
   e.title='Linked family activity';e.item='';e.steps='';e.supplies=[];
   view(row);store('Linked to the original Calendar entry');return;
  }
  if(action==='move'){
   open('Reschedule','<form class="form" data-tradition-form="move" data-series="'+safe(key)+'" data-entry="'+safe(id)+'"><label>New date<input type="date" name="date" required min="2000-01-01" max="2099-12-31" value="'+safe(e.date)+'"></label><p>'+ (row.kind==='baking'?'Several recipes can share a date.':'If this tradition already uses the date, the two dates will be swapped.')+'</p><button class="primary">Save date</button></form>');return;
  }
  if(action==='supplies'||action==='purchase')return shoppingForm(row,e,action);
  if(action==='favorite'){
   row.favorites=row.favorites.includes(e.item)?row.favorites.filter(x=>x!==e.item):row.favorites.concat(e.item);
  }else if(action==='reserve')e.reserved=!e.reserved;
  else if(action==='readyEntry')e.ready=!e.ready;
  else if(['ready','wrapped','numbered','baked','decorated','packaged'].includes(action)){
   e[action]=!e[action];
   if(isBook(row)){preparation(row);store('Preparation updated');return}
  }else return;
  detail(row,e);store('Saved');
 });
 root.addEventListener('submit',async event=>{
  const form=event.target;
  if(!form.matches('form[data-tradition-form]'))return;
  event.preventDefault();
  const data=new FormData(form),value=name=>clean(data.get(name)),action=form.dataset.traditionForm;
  const {series:key,entry:id,kind,choice,date,mode}=form.dataset;
  const fromActivity=action==='memory'&&activityMemory?.row.key===key&&activityMemory.e.id===id?activityMemory:null;
  const row=get(key)||fromActivity?.row;
  const e=row?.entries.find(entry=>entry.id===id)||fromActivity?.e;
  if(action==='setup'){
   const adjusting=form.dataset.adjustDraft==='true';
   const source=adjusting?setupDraftFor(choice):get(choice);
   if(adjusting&&!source)return;
   if(!names[key]||(['storybook','memory'].includes(key)&&!unlocked())||source&&!editable(source))return requireUnlock();
   produce(key,data,source,form.dataset.edit==='true',false,adjusting);return;
  }
  if(action==='library'){
   if(kind==='storybook'&&!unlocked())return requireUnlock();
   const title=value('title'), list=kind==='storybook'?state.seriesBooks:state.seriesCatalog;
   const prior=libraryRows(kind).find(item=>item.key===choice);
   if(!title)return;
   if(libraryRows(kind).some(b=>b.key!==choice&&normalize(b.title)===normalize(title))){notify('That title is already in your collection.');return}
   const item={...prior,key:prior?.key||bridge.id(),kind,title,notes:value('notes'),visibility:kind==='storybook'?'private':'family'};
   if(kind==='storybook')Object.assign(item,{author:value('author'),cover:safeLink(value('cover')),acquisition:value('acquisition')});
   if(kind==='movie')Object.assign(item,{minutes:+value('minutes')||0,year:+value('year')||0,rating:value('rating'),favorite:data.has('favorite'),must:data.has('must')});
   if(kind==='baking'){
    const ingredients=T.ingredientRows(value('ingredients'));
    if(value('ingredients')&&ingredients.length!==value('ingredients').split('\n').filter(x=>x.trim()).length){notify('Enter each ingredient as name | amount | unit, using a unit listed above.');return}
    Object.assign(item,{source:safeLink(value('source')),ingredients,steps:value('steps'),prep:value('prep'),yieldCount:+value('yieldCount')||1,yieldUnit:value('yieldUnit')||'batch',favorite:data.has('favorite')});
   }
   if(prior){
    Object.assign(prior,item);
    for(const plan of state.series)for(const e of plan.entries)if(e.item===item.key&&!e.status){e.title=item.title;}
   }else list.push(item);
   library(kind,key,id);store('Saved to your collection');return;
  }
  if(action==='bulk'&&unlocked()){
   const known=new Set(state.seriesBooks.map(b=>normalize(b.title)));
   let count=0;
   for(const line of value('titles').split('\n').slice(0,31)){
    const [title,author]=line.split('|').map(s=>clean(s).slice(0,120));
    if(!title||known.has(normalize(title)))continue;
    known.add(normalize(title));state.seriesBooks.push({key:bridge.id(),kind:'storybook',title,author,acquisition:value('acquisition'),visibility:'private'});count++;
   }
   library('storybook',key,id);if(count)store(count+' books saved');else notify('Those books are already in your collection.');return;
  }
  if(action==='recommend')return recommend(kind,key,id,{theme:value('theme'),age:value('age'),length:value('length'),query:value('query')});
  if(!row)return;
  if(action==='activitySelection'&&editable(row)){
   const ids=data.getAll('selection'),slots=byDate(row.entries).filter(e=>ids.includes(e.id)&&canChange(row,e));
   if(!slots.length)return notify('Select the activities you want to change.');
   if(event.submitter?.value!=='random')return selectedActivityChoices(row,slots.map(e=>e.id));
   const filter=row.kind==='kindness'?replacementFilters.get(row.key)||'':'';
   let changed=0;
   for(const e of slots){
    const pool=alternativePool(row,e,filter);
    if(pool.length){replaceActivity(row,e,pool[Math.floor(Math.random()*pool.length)]);changed++;}
   }
   activityEditor(row,ids);
   if(!changed)return notify('No replacements match the selected filter.');
   const message=changed+' of '+slots.length+' activities replaced';
   return store(message);
  }
  if(action==='extraAct'&&row.kind==='kindness'&&editable(row)&&running(row)){
   if(!value('title')||row.entries.length>=31)return notify('This tradition has room for up to 31 activities.');
   const extra={...blank(bridge.id(),today),title:value('title'),type:'kindness',status:'done',spontaneous:true};
   row.entries.push(extra);detail(row,extra);store('Kind act recorded');return;
  }
  if(action==='printCalendar')return printCalendar(row,data);
  if(action==='keepsake'&&/^\d{4}$/.test(value('year')))return keepsake(row,value('year'),value('filter'));
  if(action==='bakeDay'&&validDate(value('date')))return bakingDay(row,value('date'));
  if(action==='ingredients'&&editable(row)){
   const result=queueIngredients(row,e,date,new Set(data.getAll('ingredients')));
   if(e)detail(row,e);else bakingDay(row,date);
   store(result);return;
  }
  if(!e||locked(row,e))return;
  if(action==='memory'){
   if(!unlocked())return requireUnlock();
   const note=value('note'),file=data.get('photo'),saved=state.seriesMemories.find(m=>!m.removed&&m.seriesKey===row.key&&m.entryId===e.id);
   const key=saved?.key||bridge.id();
   let photo=data.has('removePhoto')?'':saved?.photo||'',photoId=data.has('removePhoto')?'':saved?.photoId||'';
   if(file?.size){
    const submit=form.querySelector('button[type="submit"],button.primary');
    if(submit?.disabled)return;
    if(submit)submit.disabled=true;
    try{
     const jpeg=await readMemoryPhoto(file,1000);
     if(!unlocked()||!form.isConnected)return;
     photoId=await bridge.uploadMemoryPhoto(key,jpeg);
     if(unlocked()&&form.isConnected)pendingPhoto={id:photoId,preview:jpeg};
     photo='';
    }catch(err){
     if(form.isConnected)notify(err.message||'The photo couldn’t be saved. Reconnect or clear it to save the note.');
     return;
    }finally{if(submit)submit.disabled=false;}
    if(!unlocked()||!form.isConnected)return;
   }
   if(!note&&!photo&&!photoId){notify('Add a short note or a photo to save this memory.');return}
   const memory={key,seriesKey:row.key,entryId:e.id,date:saved?.date||e.date,prompt:saved?.prompt||docTitle(row,e),note,photo,photoId,visibility:'private',
    ...(fromActivity?{activityKey:fromActivity.key}:{})};
   if(fromActivity?.pending)state.series.push(row);
   if(fromActivity)activityMemory=null;
   if(saved)Object.assign(saved,memory);else state.seriesMemories.push(memory);
   if(row.kind==='memory')e.status='done';
   keepsake(row,memory.date.slice(0,4));store('Private memory saved');return;
  }
  if(!editable(row)||!running(row))return;
  if(action==='move'){
   const nextDate=value('date'),other=row.kind==='baking'?null:row.entries.find(n=>n.date===nextDate&&n.id!==e.id);
   if(!validDate(nextDate))return;
   if(e.reserved||other?.reserved||other&&locked(row,other)){notify('Unreserve the date before moving these entries.');return}
   const before=byDate(row.entries).map(item=>item.id);
   if(other)other.date=e.date;
   e.date=nextDate;
   if(isBook(row)&&row.number)byDate(row.entries).forEach((entry,i)=>{if(entry.id!==before[i])entry.numbered=false;});
   detail(row,e);store('Date updated');return;
  }
  if(action==='custom'){
   if(!canChange(row,e)){notify('This activity can’t be replaced.');return}
   if(!value('title'))return;
   const supplies=value('supplies').split(',').map(clean).filter(Boolean).slice(0,12);
   const item={id:bridge.id(),title:value('title'),steps:value('steps'),group:'Creativity',supplies};
   if(row.kind==='kindness')row.custom.push(item);
   if(row.kind==='advent'&&(data.has('private')||value('revealOn')||data.has('generic'))&&!unlocked())return requireUnlock();
   replaceActivity(row,e,{item,type:row.kind});
   if(row.kind==='advent')Object.assign(e,{private:data.has('private')||!!value('revealOn'),revealGeneric:data.has('generic'),revealOn:validDate(value('revealOn'))?value('revealOn'):'',prepText:value('prepText')});
   detail(row,e);store('Activity saved');return;
  }
  if(action==='snacks'){
   e.supplies=value('supplies').split(',').map(clean).filter(Boolean).slice(0,12);
   detail(row,e);store('Snacks and supplies saved');return;
  }
  if(action==='batch'){
   const count=+value('batches');
   if(count>=.5&&count<=12){e.batches=count;detail(row,e);store('Batch quantity updated');}
   return;
  }
  if(action==='shopping'){
   const result=queueSupplies(row,e,mode,new Set(data.getAll('supply')));
   detail(row,e);store(result);
  }
 });
 return {ideas,bucket,dated,day,prep,openEntry,artwork};
}
globalThis.SantaTraditions={mount,home,standalone};
})();
