/* Santa HQ family edition. Never cache account, gift, invitation, or claim API responses. */
const CACHE='santa-hq-v223-home-day-ideas';
const CORE=['./village-art/find-christmas-gnome.webp','./village-art/find-candy-cane-striped-lights.webp','./village-art/find-lights-around-a-garage-door.webp','./village-art/find-peace-sign.webp','./mega-ui.js','./mega-ui.js?v=swap-safe-2','./mega-finale.css','./village-art/find-giant-christmas-light-bulbs.webp','./village-art/find-bonus-camera.webp','./','./index.html','./parent-finish.css','./santa-hq-design.css','./santa-hq-details.css','./gift-studio.css','./hunt-stickers.css','./hunt-village.css','./christmas-planner.css','./item-thumbnails.js','./santa-home.webp','./family-sync.js?v=196','./family-hq.js?v=197','./family-guide-data.js','./family-guide-view.js?v=197','./family-guide.css?v=197','./family.html','./hunt.html','./hunt.js','./hunt-photos.webp','./elf-avatars.webp','./kid-santa-new.webp'];
CORE.push('./scan-list.js','./calendar-core.js','./calendar-ui.js','./hunt-images/manifest.json','./hunt-play.css?v=remaining-1','./surprise-workshop.css','./hunt-capture.css?v=capture-polish-1','./hunt-capture-drafts.js','./hybrid-home.css','./hybrid-home.js','./other-gifts.js','./village-art/landscape.webp','./hunt-village.css?v=20261202-village-polish','./christmas-plans.js','./christmas-plans.css','./near-planner.js','./tradition-tools.js','./tradition-catalog.js','./tradition-planners.js','./hunt-moments.js?v=polar-fix-1','./hunt-moments.css?v=capture-polish-1','./hunt.js?v=polar-fix-1','./hunt-worksheet.js?v=share-1','./hunt-print.js?v=worksheet-2','./hunt-print.html');
CORE.push('./kids.html','./kid-village.js?v=reindeer-care-2','./kid-village.css?v=reindeer-care-3','./kid-playsets.js?v=reindeer-care-2','./tracker-destinations.js?v=christmas-world-2','./kid-tracker.js?v=christmas-world-2','./kid-tracker.css?v=christmas-world-1','./north-pole-adventure.js','./guide-fonts/outfit-latin-wght-normal.woff2');
CORE.push('./santa-seasonal-tools.js?v=1','./santa-seasonal-tools.css?v=1','./guide-fonts/caveat-regular.woff');
CORE.push('./family-media-drafts.js','./christmas-memory-capture.js','./christmas-memory-exports.js','./christmas-memories.js','./christmas-memories.css');
CORE.push('./winter.html','./winter.css?v=2','./winter.js?v=2','./winter-passport.js?v=2','./wonder.html','./wonder.css?v=5','./wonder.css?v=6','./wonder.css?v=9','./wonder-chrome.css?v=5','./wonder-appearance.js?v=2','./wonder-home.css?v=6','./wonder-home.js?v=6','./wonder-planner.js?v=3','./wonder.js?v=12','./wonder-worlds.js?v=5','./spring.html','./spring.css?v=1','./spring.js?v=1','./spring-data.js?v=1','./love.html','./love.css?v=1','./love.js?v=1','./love-club.js?v=1','./wonder-themes.js?v=4','./guide-fonts/dm-sans-latin-wght-normal.woff2','./guide-fonts/wonder-serif-regular.woff','./guide-fonts/wonder-serif-italic.woff','./guide-fonts/wonder-serif-bold.woff','./guide-fonts/wonder-display-bold.woff');
CORE.push('./home-day-core.js','./home-day-ui.js?v=2','./home-day.css?v=2','./wonder-sync-bootstrap.js?v=3','./wonder-home.js?v=9','./wonder-sync-core.js','./wonder-sync-client.js','./wonder-sync-bootstrap.js?v=1','./wonder-sync.css?v=1','./wonder-home.js?v=7','./winter.js?v=3','./love.js?v=2','./spring.js?v=2','./wonder-planner.js','./winter-passport.js','./love-club.js','./spring-data.js');
const OPTIONAL=[...['book','cocoa','calendar','gift','adventure','task'].map(name=>'./wonder-art/agenda-'+name+'.webp'),'./wonder-art/editorial-winter.webp','./wonder-art/editorial-santa.webp',...['notebook','postcards','envelope','activity'].map(name=>'./wonder-art/daybook-'+name+'.webp'),'./wonder-art/home-desk.webp',...['bunny-hq','egg-garden','basket','bunny-letter','blossoms','robin','puddle','seedlings'].map(name=>'./wonder-art/spring-stamp-'+name+'.webp'),...['secret-note','doorstep-surprise','heart-cookies','family-date','kindness-mail','thankful-hearts'].map(name=>'./wonder-art/love-stamp-'+name+'.webp'),...['cocoa-cafe','color-hunt','reading-nook','library-surprise','winter-postcard','snowball-toss','winter-ride','game-night'].map(name=>'./wonder-art/winter-stamp-'+name+'.webp'),...['winter','love','spring','summer','autumn','halloween','gratitude','santa'].flatMap(name=>['./wonder-art/'+name+'.webp','./wonder-art/hero-'+name+'.webp']),...['baking','food','cocoa','wrapping','decorations','toys','dolls','plush','building','books','crafts','clothing','games','electronics','sports','beauty','experiences','supplies','gift','bag'].map(name=>`./thumbnail-art/${name}.webp`),...['gingerbread','lights','skates','eve','morning','present'].map(name=>`./planner-art/${name}.webp`),'./sticker-art/mega-album.webp','./sticker-art/neighborhood.webp','./sticker-art/animals.webp',...['calendar-and-cocoa', 'christmas-lantern', 'north-pole-doorway', 'peppermint-and-candy-canes', 'peppermint-pinwheel', 'santa-hq-wordmark', 'santa-with-peppermint-cocoa', 'shopping-bag', 'snowy-north-pole-landscape', 'wrapped-gifts'].map(name=>`./peppermint-art/${name}.webp`),'./manifest.webmanifest','./icon-192.png','./icon-512.png','./art/crayons.svg','./art/elf.svg','./art/letter.svg','./art/mailbox.svg','./art/microphone.svg','./art/ornament.svg','./art/present.svg','./art/santa-full.svg','./art/santa-peek.svg','./art/stocking.svg','./art/tree.svg'];
OPTIONAL.push(...['tracker-flight','desktop','mobile','post','clock','workshop','stables','house','santa','bell','book-light','star','tracker-pole','tracker-sydney','tracker-tokyo','tracker-london','tracker-auckland','tracker-manila','tracker-singapore','tracker-agra','tracker-dubai','tracker-giza','tracker-capetown','tracker-rome','tracker-paris','tracker-rio','tracker-newyork','tracker-chicago','stables-room','workshop-room','toy-train','deer','carrot','horse','brush','book-mitten','book-snow','bow','sealed','mailbox','pen','envelope','mic','camera'].map(name=>'./kid-art/'+name+'.webp'),'./kid-art/tracker-world.svg','./village-art/find-santa-sleigh.webp');
OPTIONAL.push(...['open-mobile','open','toy','castle','storybook','woods','bakery','arch','observatory','bandstand'].map(name=>'./village-art/'+name+'.webp'));
// Let active sessions finish on their current worker. The new cache takes over
// through the normal lifecycle once those clients close or navigate away.
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(CACHE).then(async cache=>{
  await cache.addAll(CORE);
  await Promise.all(OPTIONAL.map(asset=>cache.add(asset).catch(()=>{})));
 }));
});
self.addEventListener('activate',event=>{
 event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('santa-hq-')&&key!==CACHE).map(key=>caches.delete(key)))));
});
self.addEventListener('fetch',event=>{
  const u=new URL(event.request.url);
  if(event.request.method!=='GET'||u.origin!==self.location.origin)return;
  // All account, household and published-list data is always checked against the live server.
  if(u.pathname.startsWith('/api/'))return;
  const staticAsset=CORE.concat(OPTIONAL).some(path=>new URL(path,self.location.href).pathname===u.pathname)||/^\/(?:art|christmas-plans-art|guide-fonts|hunt-images|kid-art|peppermint-art|planner-art|sticker-art|thumbnail-art|village-art|wonder-art)\/[a-z0-9_.-]+\.(?:svg|webp|png|jpe?g|woff2)$/i.test(u.pathname);
  if(!staticAsset&&event.request.mode!=='navigate')return;
  event.respondWith(fetch(event.request).then(r=>{
    if(staticAsset&&r.ok&&!u.search&&!u.hash&&!/no-store/i.test(r.headers.get('Cache-Control')||'')){const copy=r.clone();event.waitUntil(caches.open(CACHE).then(c=>c.put(event.request,copy)))}
    return r;
  }).catch(async()=>{
    const found=await caches.match(event.request,{ignoreSearch:false});if(found)return found;
    if(event.request.mode==='navigate'){
      // The printable reads the job from the original URL and local device storage.
      if(/^\/wonder(?:\.html)?$/.test(u.pathname))return await caches.match('./wonder.html')||Response.error();
      if(/^\/winter(?:\.html)?$/.test(u.pathname))return await caches.match('./winter.html')||Response.error();
      if(/^\/love(?:\.html)?$/.test(u.pathname))return await caches.match('./love.html')||Response.error();
      if(/^\/spring(?:\.html)?$/.test(u.pathname))return await caches.match('./spring.html')||Response.error();
      if(u.pathname==='/hunt-print.html')return await caches.match('./hunt-print.html')||Response.error();
      const page=/\/kids(?:\.html)?$/.test(u.pathname)?'./kids.html':/\/hunt(?:\.html)?$/.test(u.pathname)?'./hunt.html':'./index.html';
      return await caches.match(page)||Response.error();
    }
    return Response.error();
  }));
});
