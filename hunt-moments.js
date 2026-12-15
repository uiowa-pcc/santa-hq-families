/* Christmas Moments uses the existing hunt session and media, with no separate account. */
window.mountHuntMoments=({$,state,room,safe,slugFor,coordinatedFinds,teamIcon,photoUrl,photoAuth,loadGallery,setMegaView,waiting,openPhotoCapture,changePhoto,resizeForHunt,sendHuntPhoto}) => {
 const panel=$('photoFeedPanel'),dialog=$('momentsDialog'),gallery=$('momentsGallery');
 const host=document.createElement('div');
 host.className='moments';
 panel.prepend(host);
 const awards=document.createElement('div');
 panel.prepend(awards);
 const dateLabel=new Intl.DateTimeFormat('en-US',{timeZone:'America/Chicago',month:'short',day:'numeric'});
 const clock=new Intl.DateTimeFormat('en-US',{timeZone:'America/Chicago',hour:'numeric',minute:'2-digit'});
 const localDay=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Chicago',year:'numeric',month:'2-digit',day:'2-digit'});
 let data=null,tab='feed',albumTab='lights',teamId='',loading=false,reloadQueued=false,lastLoad=0,previous='',expanded=new Set(),visibleCount=15;
 const mediaCache=new Map(),inflight=new Map();
 const ownShares=new Set();
 const apiPath=()=>'/api/hunts/'+room+'/moments';
 const active=()=>!!state.token&&!panel.hidden&&(!['mega','standalone'].includes(state.hunt?.mode)||document.body.dataset.megaView==='photos')&&!document.hidden;
 const team=id=>state.leaders.find(row=>row.id===id)||{nickname:id===state.playerId?state.nickname:'Hunt team',members:[]};
 const postAvatar=id=>teamIcon(team(id).avatar)||'<img class="team-icon" src="./peppermint-art/peppermint-pinwheel.webp" alt="">';
 const teamButton=id=>`<button class="moments-text" type="button" data-mom-team="${safe(id)}">${safe(team(id).nickname)}</button>`;
 const pic=(id,legacy=false)=>({id,legacy,key:(legacy?'hunt:':'moment:')+id});
 const icon=name=>`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">${{camera:'<path d="M3 7h4l2-3h6l2 3h4v13H3z"/><circle cx="12" cy="13" r="4"/>',heart:'<path d="M20 5c-3-3-7-1-8 2-1-3-5-5-8-2-5 5 8 14 8 14s13-9 8-14z"/>',sparkle:'<path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z"/>',comment:'<path d="M4 4h16v12H9l-5 4z"/>'}[name]}</svg>`;
 const clue=(source,index)=>source?state.nights.find(n=>n.id===source)?.clues[index]:state.megaPicks[index];
 const stickerArt=find=>{
  const slug=slugFor(find.name);
  if(slug==='lights-in-a-spiral')return './hunt-images/lights-in-a-spiral.png';
  if(slug==='christmas-ball-cluster')return './hunt-images/christmas-ball-cluster.png';
  return coordinatedFinds.has(slug)?'./village-art/find-'+slug+'.webp':'./kid-art/star.webp';
 };
 function clueRef(source,index,at){
  const card=clue(source,index);
  const spiral=card?.name==='Peace Sign'&&at<state.hunt.peaceStart&&
    (state.hunt.mode==='standalone'||(source?card.megaIndex:index)===119);
  const historical=state.hunt?.mode==='mega'&&(source?card?.megaIndex:index)===86&&
    (state.hunt.oldCatalog||at<state.hunt.bulbStart);
  return {ref:(source||'')+':'+index,name:spiral?'Lights in a spiral':historical?'Christmas Ball Cluster':card?.name||'Holiday lights',tier:card?.tier||''};
 }
 function feed(){
  if(!data)return [];
  const posts=data.moments.map(row=>({id:row.id,team:row.player_id,at:row.created_at,caption:row.caption,photos:data.media.filter(file=>file.moment_id===row.id).map(file=>pic(file.id))}));
  const recaps=new Map();
  const recap=(id,team,at)=>{
   if(!recaps.has(id))recaps.set(id,{id,team,at,photos:[],finds:[]});
   const row=recaps.get(id);row.at=Math.max(row.at,at);return row;
  };
  for(const row of data.finds)recap(row.post_key,row.player_id,row.found_at).finds.push(clueRef(row.source,row.clue,row.found_at));
  const legacyKeys=new Set();
  for(const photo of state.photos.filter(row=>row.shared)){
   const image={...pic(photo.id,true),team:photo.playerId,caption:photo.caption};
   if(photo.teamPhoto){
    const key='legacy:'+(photo.captureId||photo.id);
    if(!legacyKeys.has(key))posts.push({id:key,team:photo.playerId,at:photo.createdAt,caption:photo.caption||'Out hunting together',photos:[image]});
    legacyKeys.add(key);continue;
   }
   image.find=clueRef(photo.nightId,photo.clueIndex,photo.createdAt);
   image.finds=[image.find];
   const sameNight=recap('night:'+photo.playerId+':'+localDay.format(photo.createdAt),photo.playerId,photo.createdAt);
   const existing=photo.captureId&&sameNight.photos.find(p=>p.captureId===photo.captureId);
   if(existing)existing.finds.push(image.find);
   else sameNight.photos.push({...image,captureId:photo.captureId});
  }
  return posts.concat([...recaps.values()]).sort((a,b)=>b.at-a.at);
 }
 const getPost=id=>feed().find(post=>post.id===id);
 const sharedPictures=()=>feed().flatMap(post=>post.photos.map(photo=>({...photo,team:post.team})));
 const photoMarkup=(photo,alt='Shared Christmas photo')=>`<img data-mom-image="${safe(photo.key)}" alt="${safe(alt)}" loading="lazy">`;
 function rail(items){
  if(!items.length)return '';
  const keys=items.map(p=>p.key).join(',');
  return `<div class="moments-carousel"><div class="moments-rail" aria-label="${items.length===1?'Photo':'Swipe through '+items.length+' photos'}" tabindex="0">${items.map((p,i)=>`<figure><button type="button" data-mom-gallery="${safe(keys)}" data-mom-index="${i}" aria-label="Open photo ${i+1} of ${items.length}">${photoMarkup(p,p.find?.name)}</button>${window.MegaAwards.nominated(p.id)?'<strong>★ Current nomination</strong>':''}${p.caption&&p.find?`<span class="moments-photo-caption">${safe(p.caption)}</span>`:''}${p.find?`<figcaption>${(p.finds||[p.find]).map(find=>`<button class="moments-text" type="button" data-mom-light="${safe(find.ref)}">${safe(find.name)}</button>`).join(' · ')}</figcaption>`:p.team?`<figcaption>${safe(team(p.team).nickname)}</figcaption>`:''}</figure>`).join('')}</div>${items.length>1?`<span class="moments-photo-count" aria-hidden="true">1 / ${items.length}</span><div class="moments-dots">${items.map((_,i)=>`<button type="button" data-mom-dot="${i}" aria-label="Show photo ${i+1}" aria-current="${i===0}"></button>`).join('')}</div>`:''}</div>`;
 }
 const sticker=find=>`<button type="button" class="moments-sticker" data-mom-light="${safe(find.ref)}"><img src="${stickerArt(find)}" alt=""><span>${safe(find.name)}${['rare','legendary'].includes(find.tier)?` <small>${safe(find.tier)}</small>`:''}</span></button>`;
 function postMarkup(post){
  const reactions=data.reactions.filter(r=>r.post_key===post.id),comments=data.comments.filter(c=>c.post_key===post.id).reverse();
  const own=post.team===state.playerId,legacy=post.id.startsWith('legacy:'),editable=!post.finds&&!legacy;
  const actions=(editable&&(own||data.moderator))||(legacy&&own);
  const tonight=localDay.format(post.at)===localDay.format(Date.now());
  const recapLabel=tonight&&!data.closed&&!state.hunt?.ended?"Tonight's finds":'Nightly recap';
  const heading=post.finds?post.finds.length
   ?`${team(post.team).nickname} found ${post.finds.length} ${post.finds.length===1?'light':'lights'} ${tonight?'tonight':'on '+dateLabel.format(post.at)}!`
   :`${team(post.team).nickname} shared lights from ${dateLabel.format(post.at)}.`:post.caption;
  return `<article class="moments-post" data-mom-post="${safe(post.id)}"><header>${postAvatar(post.team)}<div>${teamButton(post.team)}<small>${post.finds?recapLabel:'Christmas moment'} · ${dateLabel.format(post.at)}, ${clock.format(post.at)}</small></div>
   ${actions?`<details class="moments-options"><summary aria-label="Post options">•••</summary>${editable&&own&&!data.closed?'<button type="button" data-mom-edit>Edit caption</button>':''}<button type="button" data-mom-remove>Remove post</button></details>`:''}</header>
   ${rail(post.photos)}
   ${heading?`<p class="moments-caption">${safe(heading)}</p>`:''}
   <div class="moments-social">${['heart','sparkle'].map(kind=>{
    const matches=reactions.filter(r=>r.reaction===kind),selected=matches.some(r=>r.player_id===state.playerId);
    return `<button type="button" class="moments-icon" data-mom-react="${kind}" aria-pressed="${selected}" aria-label="${kind==='heart'?'Love':'Sparkle'} · ${matches.length}" ${data.closed?'disabled':''}>${icon(kind)} ${matches.length}</button>`;
   }).join('')}<button type="button" class="moments-icon" data-mom-comments aria-label="Comments · ${comments.length}">${icon('comment')} ${comments.length}</button></div>
   ${comments.length?`<p class="moments-peek"><b>${safe(team(comments[0].player_id).nickname)}</b> ${safe(comments[0].text)}</p>`:''}
   <details class="moments-comments" ${expanded.has(post.id)?'open':''}><summary class="moments-text">${comments.length?'View comments':'Add a comment'}</summary><ul>${comments.map(c=>`<li><b>${safe(team(c.player_id).nickname)}</b> ${safe(c.text)} ${c.player_id===state.playerId||data.moderator?`<button type="button" class="moments-text" data-mom-delete-comment="${safe(c.id)}">Remove</button>`:''}</li>`).join('')}</ul>${data.closed?'':`<form class="moments-comment"><input maxlength="240" required aria-label="Write a comment" placeholder="Leave a little cheer"><button class="btn secondary">Post</button></form>`}</details>
   ${post.finds?.length?`<div class="moments-stickers ${post.photos.length?'':'is-illustrated'}"><small>Collected stickers</small><div>${post.finds.slice(0,4).map(sticker).join('')}</div>${post.finds.length>4?`<details><summary class="moments-text">See all ${post.finds.length} discoveries</summary><div>${post.finds.slice(4).map(sticker).join('')}</div></details>`:''}</div>`:''}
  </article>`;
 }
 const entry=$('momentsEntry'),intro=$('momentsIntro'),recent=$('huntRecentActivity');
 const recentWindow=90*60*1000;
 let recentRefreshAt=0;
 function updateRecent(){
  if(!recent)return false;
  const lastSeen=Number(readFlag('seen')),cutoff=Date.now()-recentWindow,inFind=document.body.dataset.megaView==='play';
  const candidates=[
   ...state.photos.filter(p=>p.shared&&p.playerId!==state.playerId&&p.createdAt>lastSeen&&p.createdAt>cutoff).map(p=>({...pic(p.id,true),captureId:p.captureId,at:p.createdAt})),
   ...(data?.moments||[]).filter(p=>p.player_id!==state.playerId&&p.created_at>lastSeen&&p.created_at>cutoff).flatMap(p=>
    data.media.filter(m=>m.moment_id===p.id).slice(0,1).map(m=>({...pic(m.id),at:p.created_at})))
  ].sort((a,b)=>b.at-a.at);
  const unique=new Map();
  for(const photo of candidates){
   const id=photo.captureId?'capture:'+photo.captureId:photo.key;
   if(!unique.has(id))unique.set(id,photo);
  }
  const pictures=[...unique.values()].slice(0,3);
  const newPosts=(data?.moments||[]).some(p=>p.player_id!==state.playerId&&p.created_at>lastSeen&&p.created_at>cutoff);
  const hasActivity=!!(pictures.length||newPosts);
  recent.hidden=!inFind||!hasActivity||!state.token||waiting();
  const signature=pictures.map(p=>p.key).join(',');
  if(!recent.hidden&&recent.dataset.photos!==signature){
   recent.dataset.photos=signature;
   recent.innerHTML=`<button id="huntRecentOpen" type="button">${pictures.map(p=>photoMarkup(p,'')).join('')}<span>New from other teams</span><span class="hunt-feed-peek-action">See Friends &amp; Photos ›</span></button>`;
   observe(recent);
  }
  return Number(state.momentsActivity)>lastSeen||
   state.photos.some(p=>p.shared&&p.playerId!==state.playerId&&p.createdAt>lastSeen)||
   (data?.moments||[]).some(p=>p.player_id!==state.playerId&&p.created_at>lastSeen)||
   (data?.finds||[]).some(p=>p.player_id!==state.playerId&&p.found_at>lastSeen);
 }
 async function refreshRecent(){
  if(!state.token||!room||state.hunt?.playMode==='solo'||waiting()||active()||
    (Number(state.momentsActivity)||0)<=Math.max(Number(readFlag('seen')),Date.now()-recentWindow)||
    Date.now()-recentRefreshAt<25000)return;
  const token=state.token;recentRefreshAt=Date.now();
  try{const next=await request();if(token===state.token&&!active()){data=next;updateEntry()}}catch{}
 }
 recent?.addEventListener('click',e=>{if(e.target.closest('#huntRecentOpen')){tab='feed';teamId='';setMegaView('photos');draw();void refresh(true)}});
 const localFlags=new Map();
 const preferenceKey=label=>'santa-moments:'+room+':'+state.playerId+':'+label;
 function readFlag(label){
  const key=preferenceKey(label);
  try{return localStorage.getItem(key)||localFlags.get(key)||''}catch{return localFlags.get(key)||''}
 }
 function writeFlag(label,value){
  const key=preferenceKey(label);
  localFlags.set(key,String(value));
  try{localStorage.setItem(key,String(value))}catch{}
 }
 function updateEntry(){
  const available=!!(room&&state.playerId&&state.token&&state.hunt?.playMode!=='solo'&&!waiting());
  const opened=available&&['mega','standalone'].includes(state.hunt.mode)&&document.body.dataset.megaView==='photos';
  const inAlbum=['mega','standalone'].includes(state.hunt?.mode);
  entry.hidden=!available||opened||(inAlbum&&document.body.dataset.megaView!=='play');
  if(!available&&recent)recent.hidden=true;
  intro.hidden=!available||opened||inAlbum||!!readFlag('intro');
  const unseen=available&&updateRecent();
  $('momentsActivityDot').hidden=$('momentsActivityLabel').hidden=!unseen;
  const nav=document.querySelector('#megaMenu [data-mega-view=photos]');
  nav?.setAttribute('aria-label',unseen?'Friends & Photos, new activity':'Friends & Photos');
  if(nav?.querySelector('.friends-nav-dot'))nav.querySelector('.friends-nav-dot').hidden=!unseen;
 }
 // Advance only to a post actually shown on screen. A server timestamp can
 // refer to a newer post still waiting behind See new activity.
 const seenObserver=new IntersectionObserver(entries=>{
  if(!active()||tab!=='feed'||dialog.open||gallery.open)return;
  let seen=Number(readFlag('seen'));
  for(const {target,isIntersecting,intersectionRatio} of entries){
   if(!isIntersecting||intersectionRatio<0.12||!host.contains(target)||target.hidden)continue;
   seen=Math.max(seen,Number(target.dataset.friendTime)||0);
  }
  if(seen>Number(readFlag('seen'))){writeFlag('seen',seen);updateEntry()}
 },{threshold:0.12});
 function watchActivity(posts){
  seenObserver.disconnect();
  if(!active()||tab!=='feed')return;
  const times=new Map(posts.filter(p=>p.team!==state.playerId).map(p=>[p.id,p.at]));
  for(const node of host.querySelectorAll('[data-mom-post]')){
   const time=times.get(node.dataset.momPost);
   if(time>Number(readFlag('seen'))){node.dataset.friendTime=time;seenObserver.observe(node)}
  }
 }
 $('momentsIntroDismiss').onclick=()=>{
  writeFlag('intro',1);
  intro.hidden=true;
  $('momentsEntryOpen').focus();
 };
 $('momentsEntryOpen').onclick=()=>{
  if(['mega','standalone'].includes(state.hunt.mode))setMegaView('photos');
  else panel.scrollIntoView({block:'start'});
  void refresh(true);
 };
 function latestTeams(posts){
  return [...new Set(posts.map(p=>p.team).concat(state.leaders.map(t=>t.id)))].slice(0,40);
 }
 function albums(posts){
  const pictures=sharedPictures();
  const cover=(name,items,key,art='./kid-art/star.webp')=>`<button type="button" class="moments-cover" ${key}>${items.length?photoMarkup(items[0]):`<img class="illustrated" src="${art}" alt="Illustrated album cover">`}<b>${safe(name)}</b><small>${items.length} ${items.length===1?'photo':'photos'}</small></button>`;
  let cards='';
  if(albumTab==='lights'){
   const entries=state.megaPicks.map((_,i)=>clueRef('',i));
   for(const night of state.nights)night.clues.forEach((c,i)=>{if(!Number.isInteger(c.megaIndex))entries.push(clueRef(night.id,i))});
   const grouped=new Map();for(const image of pictures.filter(p=>p.find))for(const find of image.finds||[image.find]){if(!grouped.has(find.ref))grouped.set(find.ref,[]);grouped.get(find.ref).push(image)}
   cards=entries.sort((a,b)=>Number(grouped.has(b.ref))-Number(grouped.has(a.ref))).map(find=>cover(find.name,grouped.get(find.ref)||[],`data-mom-light="${safe(find.ref)}"`,stickerArt(find))).join('');
  }
  if(albumTab==='teams')cards=latestTeams(posts).map(id=>cover(team(id).nickname,pictures.filter(p=>p.team===id),`data-mom-team="${safe(id)}"`)).join('');
  if(albumTab==='nights')cards=[...new Set(posts.filter(p=>p.finds).map(p=>localDay.format(p.at)))].map(day=>{
   const selected=posts.filter(p=>p.finds&&localDay.format(p.at)===day);
   return cover(dateLabel.format(selected[0].at)+' · Lights hunt',selected.flatMap(p=>p.photos),`data-mom-night="${day}"`);
  }).join('');
  if(albumTab==='moments')cards=posts.filter(p=>!p.finds).map(p=>cover(p.caption||team(p.team).nickname,p.photos,`data-mom-album-post="${safe(p.id)}"`)).join('');
  return `<div class="moments-filters">${[['lights','Lights'],['teams','Teams'],['nights','Nights'],['moments','Moments']].map(([id,title])=>`<button class="btn secondary" type="button" data-mom-album="${id}" aria-pressed="${albumTab===id}">${title}</button>`).join('')}</div><div class="moments-covers">${cards||'<p>No photos have been shared here yet.</p>'}</div>`;
 }
 function scrapbook(posts){
  if(!teamId)return `<div class="moments-team-list">${latestTeams(posts).map(id=>`<div>${teamIcon(team(id).avatar)}${teamButton(id)}</div>`).join('')}</div>`;
  const profile=team(teamId),selected=posts.filter(p=>p.team===teamId),unique=new Map();
  selected.flatMap(p=>p.finds||[]).filter(f=>['rare','legendary'].includes(f.tier)).forEach(f=>unique.set(f.ref,f));
  return `<button class="moments-text" type="button" data-mom-team-back>‹ ${profileOrigin?.tab==='feed'?'Feed':profileOrigin?.tab==='albums'?'Albums':'All teams'}</button><div class="moments-scrapbook">${teamIcon(profile.avatar)}<h3>${safe(profile.nickname)}</h3>${profile.members?.length?`<p>${profile.members.map(safe).join(', ')}</p>`:''}<small>${profile.score||0} lights found</small></div>
   ${unique.size?`<div class="moments-stickers"><small>Notable discoveries</small><div>${[...unique.values()].map(sticker).join('')}</div></div>`:''}${selected.map(postMarkup).join('')||'<p>No moments yet.</p>'}`;
 }
 function emptyFeed(){
  return `<section class="moments-first"><img src="./peppermint-art/calendar-and-cocoa.webp" alt=""><div><h3>Start the Christmas scrapbook</h3><p>Shared photos, recent finds and team recaps will appear here. Share a favorite moment or cheer for another team when they post.</p>${data.closed?'':'<button class="btn primary" type="button" data-mom-compose>Share the first moment</button>'}</div></section>`;
 }
 const views=new Map(),postState=new Map(),pendingReactions=new Set();
 let renderedView='',profileOrigin=null;
 const viewKey=()=>[tab,tab==='albums'?albumTab:teamId].join(':');
 function remember(){
  if(!renderedView)return;
  views.set(renderedView,window.scrollY);
  for(const node of host.querySelectorAll('[data-mom-post]')){
   const id=node.dataset.momPost,comments=node.querySelector('.moments-comments');
   if(comments?.open)expanded.add(id);else expanded.delete(id);
   postState.set(id,{draft:comments?.querySelector('input')?.value||'',slide:node.querySelector('.moments-rail')?.scrollLeft||0});
  }
 }
 function restorePost(node){
  const saved=postState.get(node.dataset.momPost);
  if(!saved)return;
  const input=node.querySelector('.moments-comment input'),rail=node.querySelector('.moments-rail');
  if(input)input.value=saved.draft;
  if(rail)rail.scrollLeft=saved.slide;
 }
 function updateVisiblePosts(){
  const posts=feed();
  const notice=$('momentsNewActivity');
  if(!notice)return;
  const rendered=new Map([...host.querySelectorAll('[data-mom-post]')].map(node=>[node.dataset.momPost,node]));
  const first=[...rendered.values()].find(node=>!node.hidden);
  const anchor=first?.getBoundingClientRect().top<0
   ?[...rendered.values()].find(node=>!node.hidden&&node.getBoundingClientRect().bottom>0):null;
  const anchorTop=anchor?.getBoundingClientRect().top;
  for(const post of posts){
   if(post.team!==state.playerId)continue;
   const acknowledged=[post.id,...post.photos.map(photo=>photo.id)].filter(id=>ownShares.has(id));
   if(!acknowledged.length)continue;
   for(const id of acknowledged)ownShares.delete(id);
   if(rendered.has(post.id))continue;
   const node=document.createRange().createContextualFragment(postMarkup(post)).firstElementChild;
   const next=posts.slice(posts.indexOf(post)+1).map(row=>rendered.get(row.id)).find(Boolean);
   if(next)next.before(node);
   else if(rendered.size)[...rendered.values()].at(-1).after(node);
   else notice.after(node);
   host.querySelector('.moments-first')?.remove();
   rendered.set(post.id,node);
   observe(node);
  }
  const current=new Map(posts.map(post=>[post.id,post]));
  for(const node of [...host.querySelectorAll('[data-mom-post]'),...dialog.querySelectorAll('[data-mom-post]')]){
   const post=current.get(node.dataset.momPost);
   if(!post){node.hidden=true;continue}
   node.hidden=false;
   const fresh=document.createElement('template');fresh.innerHTML=postMarkup(post);
   for(const selector of ['header','.moments-caption','.moments-carousel','.moments-social','.moments-peek','.moments-comments ul','.moments-comments summary','.moments-stickers']){
    const before=node.querySelector(selector),after=fresh.content.querySelector(selector);
    if(before?.outerHTML===after?.outerHTML||before?.contains(document.activeElement))continue;
    if(selector==='.moments-social'&&[...pendingReactions].some(key=>key.startsWith(post.id+':')))continue;
    if(selector==='.moments-carousel'&&before&&after){
     const keys=el=>[...el.querySelectorAll('[data-mom-image]')].map(img=>img.dataset.momImage).join(',');
     if(keys(before)===keys(after))continue;
    }
    const slide=before?.querySelector('.moments-rail')?.scrollLeft||0;
    if(before&&after){before.replaceWith(after);if(selector==='.moments-carousel')after.querySelector('.moments-rail').scrollLeft=slide;observe(after)}
    else if(before)before.remove();
    else if(after&&selector==='.moments-carousel'){
     node.querySelector('header').after(after);observe(after);
    }else if(after&&selector==='.moments-peek')node.querySelector('.moments-social')?.after(after);
   }
  }
  watchActivity(posts);updateEntry();
  notice.hidden=!posts.slice(0,visibleCount).some(post=>!rendered.has(post.id));
  if(anchor&&anchor.isConnected)window.scrollBy({top:anchor.getBoundingClientRect().top-anchorTop,behavior:'instant'});

 }
 function draw(){
  awards.innerHTML=state.finale?window.MegaAwards.entry(state.finale,state.hunt.ended,'',true):'';
  if(!active())return;
  const oldView=renderedView;remember();
  renderedView=viewKey();
  if(!data){host.innerHTML='<h2>Friends &amp; Photos</h2><p role="status">Opening your competition feed…</p>';return}
  const posts=feed();
  if(tab==='feed')for(const post of posts.slice(0,visibleCount))if(post.team===state.playerId){
   ownShares.delete(post.id);for(const photo of post.photos)ownShares.delete(photo.id);
  }
  host.innerHTML=`<header class="moments-heading"><img src="./peppermint-art/peppermint-pinwheel.webp" alt=""><h2>Friends &amp; Photos</h2>${['mega','standalone'].includes(state.hunt.mode)?'<button type="button" class="moments-text" data-mom-hunt>‹ Hunt</button>':''}</header>
   <p class="moments-purpose">See what your friends are finding, share photos and cheer each other on. Only photos shared with this hunt appear here.</p>
   <nav aria-label="Browse Friends &amp; Photos">${[['feed','Activity'],['albums','Albums'],['teams','Teams']].map(([id,title])=>`<button type="button" data-mom-tab="${id}" aria-current="${tab===id?'page':'false'}">${title}</button>`).join('')}</nav>
   ${tab==='feed'?`${data.closed?'':`<div class="moments-compose">${teamIcon(team(state.playerId).avatar)}<button type="button" data-mom-compose>${icon('camera')} Share a Christmas moment</button></div>`}
    ${state.photoMode&&!data.closed&&!state.hunt.ended?`<button class="btn secondary moments-find-action" type="button" data-mom-find-photo>${icon('camera')} Use Snap to share a find</button>`:''}<div class="moments-activity" aria-label="Team scrapbooks">${latestTeams(posts).map(id=>`<button type="button" data-mom-team="${safe(id)}">${teamIcon(team(id).avatar)||'<img src="./kid-art/star.webp" alt="">'}<span>${safe(team(id).nickname)}</span></button>`).join('')}</div>
    <button id="momentsNewActivity" class="btn secondary moments-new" type="button" data-mom-new hidden>See new activity</button>${posts.slice(0,visibleCount).map(postMarkup).join('')||emptyFeed()}${posts.length>visibleCount?'<button type="button" class="btn secondary" data-mom-more>More memories</button>':''}`:tab==='albums'?albums(posts):scrapbook(posts)}<p role="status" id="momentsStatus"></p>`;
  observe(host);
  watchActivity(posts);
  host.querySelectorAll('[data-mom-post]').forEach(restorePost);
  if(oldView!==renderedView)window.scrollTo(0,views.get(renderedView)??Math.max(0,panel.getBoundingClientRect().top+window.scrollY-12));
  previous=JSON.stringify([data,state.photos.map(p=>p.id+':'+p.shared),state.leaders]);
 }
 const observer=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting){observer.unobserve(entry.target);loadImage(entry.target)}
 },{rootMargin:'150px'});
 function observe(root){for(const node of root.querySelectorAll('[data-mom-image]'))observer.observe(node)}
 async function loadImage(node){
  const key=node.dataset.momImage;
  if(mediaCache.has(key)){node.src=mediaCache.get(key);return}
  if(!inflight.has(key)){
   const token=state.token;
   const promise=(async()=>{
    const [type,id]=key.split(':');
    const url=type==='hunt'?photoUrl(id):apiPath()+'/media/'+id;
    const response=await fetch(url,{headers:photoAuth(),cache:'no-store'});
    if(!response.ok)return '';
    const blob=await response.blob();
    if(token!==state.token||type==='hunt'&&!state.photos.some(photo=>photo.id===id&&photo.shared))return '';
    const src=URL.createObjectURL(blob);mediaCache.set(key,src);return src;
   })().catch(()=> '').finally(()=>{if(inflight.get(key)===promise)inflight.delete(key)});
   inflight.set(key,promise);
  }
  const src=await inflight.get(key);if(src&&node.isConnected)node.src=src;
 }
 async function request(action,body){
  const multipart=body instanceof FormData,headers=photoAuth();
  if(body&&!multipart)headers['Content-Type']='application/json';
  const response=await fetch(apiPath()+(action?'/'+action:''),{headers,cache:'no-store',method:body?'POST':'GET',body:body?(multipart?body:JSON.stringify(body)):undefined});
  const payload=await response.json();if(!response.ok)throw Error(payload.error||'Christmas Moments unavailable.');
  return payload;
 }
 async function refresh(force=false){
  if(!active()){void refreshRecent();return}
  if(loading){if(force)reloadQueued=true;return}
  if(!force&&Date.now()-lastLoad<25000)return;
  loading=true;lastLoad=Date.now();const token=state.token;
  try{
   const [next]=await Promise.all([request(),state.photoMode?loadGallery():Promise.resolve()]);
   if(token!==state.token)return;
   data=next;
   if(await window.MegaAwards.syncFeed()){draw();return}

   const fingerprint=JSON.stringify([localDay.format(Date.now()),data,state.photos.map(p=>p.id+':'+p.shared),state.leaders]);
   if(!previous)draw();
   else if((fingerprint!==previous||ownShares.size)&&tab==='feed'){updateVisiblePosts();previous=fingerprint;}
  }catch(e){if(token===state.token&&!data){host.innerHTML='<h2>Friends &amp; Photos</h2><p role="status">'+safe(e.message)+'</p><button class="btn secondary" data-mom-retry type="button">Try again</button>'}}
  finally{loading=false;if(reloadQueued){reloadQueued=false;void refresh(true)}}
 }
 function show(title,body){
  dialog.innerHTML=`<header><h2 id="momentsDialogTitle">${safe(title)}</h2><form method="dialog"><button class="btn secondary" aria-label="Close">×</button></form></header>${body}`;
  if(!dialog.open)dialog.showModal();observe(dialog);
 }
 function openLight(ref){
  const i=ref.lastIndexOf(':'),source=ref.slice(0,i),index=Number(ref.slice(i+1)),find=clueRef(source,index);
  const photos=sharedPictures().filter(p=>(p.finds||[p.find]).some(find=>find?.ref===ref));
  const rows=source?(state.nightLeaders[source]||[]):state.leaders;
  const teams=new Set(rows.filter(t=>t.finds?.includes(index)).map(t=>t.id).concat(photos.map(p=>p.team)));
  show(find.name==="Peace Sign"&&photos.some(p=>p.find?.name==="Lights in a spiral")?"Peace Sign · formerly Lights in a spiral":photos.some(p=>p.find?.name==="Christmas Ball Cluster")&&find.name==="Giant Christmas Light Bulbs"?"Giant Christmas Light Bulbs · formerly Christmas Ball Cluster":find.name,`<p>${teams.size?'Found by '+[...teams].map(id=>safe(team(id).nickname)).join(', '):'No team has marked this light found yet.'}</p>${rail(photos)||'<p>No shared photos for this light yet.</p>'}`);
 }
 function compose(post){
  show(post?'Edit caption':'Share a Christmas moment',`${post?'':`<p>Share baking, decorating or another memory with teams in this competition. To score a light, use ${state.photoMode?'Capture in the hunt':'Find in the hunt'}.</p>`}<form id="momentsForm" data-id="${safe(post?.id||'')}"><label>Caption (optional)<textarea name="caption" maxlength="300">${safe(post?.caption||'')}</textarea></label>${post?'':'<label>Add up to four photos<input type="file" accept="image/*" name="photos" multiple></label><div class="moments-upload-preview" id="momentsUploadPreview"></div><label hidden id="momentsMemoryChoice"><input type="checkbox" name="saveToMemories"> Save to Christmas Memories</label>'}<button class="btn primary" type="submit">${post?'Save caption':'Share with this competition'}</button><p role="status" id="momentsFormStatus"></p></form>`);
  const choice=$('momentsMemoryChoice');
  if(!post&&choice&&window.SantaMemoryCapture)void SantaMemoryCapture.permission().then(scope=>{
   if(choice.isConnected){choice.dataset.scope=scope;choice.hidden=false;}
  }).catch(()=>{});
 }
 async function update(action,body){
  try{await request(action,body);await refresh(true)}
  catch(e){const status=$('momentsStatus');if(status)status.textContent=e.message}
 }
 async function react(button,post){
  const reaction=button.dataset.momReact,key=post+':'+reaction;
  if(pendingReactions.has(key))return;
  const active=button.getAttribute('aria-pressed')!=='true',old=button.innerHTML,oldLabel=button.getAttribute('aria-label');
  const count=Number(button.textContent.trim())+(active?1:-1);
  pendingReactions.add(key);
  button.setAttribute('aria-pressed',String(active));
  button.setAttribute('aria-label',(reaction==='heart'?'Love':'Sparkle')+' · '+count);
  button.innerHTML=icon(reaction)+' '+count;
  try{await request('react',{post,reaction,active})}
  catch(e){
   button.innerHTML=old;button.setAttribute('aria-pressed',String(!active));button.setAttribute('aria-label',oldLabel);
   const status=$('momentsStatus');if(status)status.textContent='Reaction wasn’t saved. Tap to try again.';
  }finally{pendingReactions.delete(key)}
  await refresh(true);
 }
 function handleClick(event){
  const b=event.target.closest('button');if(!b)return;
  const post=b.closest('[data-mom-post]')?.dataset.momPost;
  if(b.hasAttribute('data-mom-hunt'))setMegaView('play');
  if(b.dataset.momTab){tab=b.dataset.momTab;teamId='';draw()}
  if(b.dataset.momAlbum){albumTab=b.dataset.momAlbum;draw()}
  if(b.dataset.momTeam){if(dialog.open)dialog.close();if(tab!=='teams'||!teamId)profileOrigin={tab,albumTab};teamId=b.dataset.momTeam;tab='teams';draw()}
  if(b.hasAttribute('data-mom-team-back')){tab=profileOrigin?.tab||'teams';albumTab=profileOrigin?.albumTab||albumTab;teamId='';draw()}
  if(b.hasAttribute('data-mom-more')){visibleCount+=15;draw()}
  if(b.hasAttribute('data-mom-new')){draw();panel.scrollIntoView({block:'start'})}
  if(b.hasAttribute('data-mom-compose'))compose();
  if(b.hasAttribute('data-mom-retry'))void refresh(true);
  if(b.hasAttribute('data-mom-find-photo'))openPhotoCapture();
  if(b.dataset.momLight)openLight(b.dataset.momLight);
  if(b.dataset.momNight)show('Night of '+b.dataset.momNight,feed().filter(p=>p.finds&&localDay.format(p.at)===b.dataset.momNight).map(postMarkup).join(''));
  if(b.dataset.momAlbumPost){const p=getPost(b.dataset.momAlbumPost);if(p)show('Christmas moment',postMarkup(p))}
  if(b.dataset.momDot!==undefined){
   const rail=b.closest('.moments-carousel').querySelector('.moments-rail');
   rail.children[Number(b.dataset.momDot)]?.scrollIntoView({behavior:'smooth',block:'nearest',inline:'start'});
  }
  if(b.dataset.momGallery){
   const items=b.dataset.momGallery.split(',').map(key=>({key}));
   gallery.innerHTML='<form method="dialog"><button class="btn secondary">Close photos</button></form>'+rail(items).replaceAll('data-mom-gallery','data-mom-gallery-open');
   gallery.showModal();observe(gallery);
   gallery.querySelectorAll('figure')[Number(b.dataset.momIndex)]?.scrollIntoView({block:'nearest',inline:'start'});
  }
  if(b.hasAttribute('data-mom-edit'))compose(getPost(post));
  if(b.hasAttribute('data-mom-remove')){
   if(post?.startsWith('legacy:'))void changePhoto(post.slice(7),'delete');
   else if(confirm('Remove this Christmas moment?'))void update('delete',{post});
  }
  if(b.dataset.momDeleteComment&&confirm('Remove this comment?'))void update('delete-comment',{id:b.dataset.momDeleteComment});
  if(b.dataset.momReact)void react(b,post);
  if(b.hasAttribute('data-mom-comments')){
   const comments=b.closest('article').querySelector('.moments-comments');comments.open=!comments.open;
   if(comments.open){expanded.add(post);comments.querySelector('input')?.focus()}else expanded.delete(post);
  }
 }
 function scrolling(event){
  const rail=event.target;if(!rail.matches?.('.moments-rail'))return;
  if(!rail.firstElementChild)return;
  const count=rail.children.length;
  const index=Math.min(count-1,Math.round(rail.scrollLeft/(rail.children[0].offsetWidth+8)));
  rail.parentElement.querySelectorAll('[data-mom-dot]').forEach((dot,i)=>dot.setAttribute('aria-current',String(i===index)));
  const badge=rail.parentElement.querySelector('.moments-photo-count');
  if(badge){badge.hidden=count<2;badge.textContent=(index+1)+' / '+count}
 }
 async function submit(event){
  const form=event.target;
  if(form.id!=='momentsForm'&&!form.matches('.moments-comment'))return;
  event.preventDefault();
  const submit=form.querySelector('button[type=submit],button:not([type])');
  submit.disabled=true;
  try{
   if(form.matches('.moments-comment')){
    const post=form.closest('[data-mom-post]').dataset.momPost,text=form.querySelector('input').value.trim();
    if(text){await request('comment',{post,text});form.querySelector('input').value='';expanded.add(post);await refresh(true)}
    return;
   }
   const token=state.token,fields=new FormData(form),caption=fields.get('caption').trim();
   let albumFeedback='';
   if(form.dataset.id)await request('edit',{post:form.dataset.id,caption});
   else{
    const originals=fields.getAll('photos').filter(file=>file.size);
    if(originals.length>4)throw Error('Choose up to four photos.');
    if(!caption&&!originals.length)throw Error('Add a caption or a photo.');
    const status=$('momentsFormStatus');status.textContent='Preparing your moment…';
    const body=new FormData();body.append('caption',caption);
    body.append('uploadId',form.dataset.uploadId||=crypto.randomUUID().replaceAll('-',''));
    const pictures=[];for(const file of originals){const picture=await resizeForHunt(file);pictures.push(picture);body.append('photos',picture,'moment.jpg');}
    const saved=await sendHuntPhoto(apiPath()+'/create',body,percent=>status.textContent=percent===100?'Saving your moment…':'Uploading · '+percent+'%');
    if(token!==state.token)return;
    if(saved?.id)ownShares.add(saved.id);
    const scope=form.querySelector('#momentsMemoryChoice')?.dataset.scope;
    if(fields.has('saveToMemories')&&scope&&pictures.length){
     try{
      const keys=form.dataset.memoryIds?JSON.parse(form.dataset.memoryIds):pictures.map(()=>crypto.randomUUID());
      form.dataset.memoryIds=JSON.stringify(keys);
      const date=SantaMemoryCapture.today();
      const results=[];
      for(const [i,file] of pictures.entries())results.push(await SantaMemoryCapture.save(file,{source:'Christmas Moments',prompt:'A Christmas moment',note:caption,date},scope,keys[i]));
      albumFeedback=results.some(result=>result.pending)?' Album photos will sync when you reconnect.':' Added to Christmas Memories.';
     }catch{albumFeedback=' Moment shared. Your Christmas Memories album could not be reached.';}
    }
   }
   if(token!==state.token)return;
   dialog.close();
   if(tab!=='feed'){tab='feed';draw()}
   await refresh(true);
   $('momentsStatus').textContent=form.dataset.id?'Caption saved.':'Christmas moment shared.'+albumFeedback;
  }catch(e){const status=$('momentsFormStatus')||$('momentsStatus');if(status)status.textContent=e.message}
  finally{submit.disabled=false}
 }
 const previews=new Set();
 function clearPreviews(){for(const url of previews)URL.revokeObjectURL(url);previews.clear()}
 dialog.addEventListener('close',clearPreviews);
 dialog.addEventListener('change',event=>{
  if(!event.target.matches('#momentsForm input[type=file]'))return;
  clearPreviews();
  delete event.target.form.dataset.uploadId;
  $('momentsUploadPreview').replaceChildren(...[...event.target.files].slice(0,4).map((file,index)=>{
   const url=URL.createObjectURL(file);previews.add(url);return Object.assign(document.createElement('img'),{src:url,alt:'Selected photo '+(index+1)});
  }));
 });
 dialog.addEventListener('input',event=>{if(event.target.name==='caption')delete event.target.form.dataset.uploadId});
 for(const root of [host,dialog,gallery]){
  root.addEventListener('click',handleClick);
  root.addEventListener('scroll',scrolling,true);
  root.addEventListener('submit',submit);
 }
 window.huntMoments={
  active,refresh,updateEntry,redrawAwards:()=>{if(data&&active())draw()},
  shared:id=>{if(id){ownShares.add(id);void refresh(true)}},
  photosChanged:()=>{
   const allowed=new Set(state.photos.filter(photo=>photo.shared).map(photo=>'hunt:'+photo.id));
   for(const [key,url] of mediaCache)if(key.startsWith('hunt:')&&!allowed.has(key)){URL.revokeObjectURL(url);mediaCache.delete(key)}
   updateEntry();
   for(const node of [...gallery.querySelectorAll('[data-mom-image]'),...dialog.querySelectorAll('[data-mom-image]')]){
    if(node.dataset.momImage.startsWith('hunt:')&&!allowed.has(node.dataset.momImage))node.closest('figure')?.remove();
   }
   if(gallery.open&&!gallery.querySelector('figure'))gallery.close();
   if(active()&&data&&!loading&&tab==='feed')updateVisiblePosts();
  },
  visibilityChanged:()=>{updateEntry();if(active()&&!host.hasChildNodes())draw();if(active()){if(data)watchActivity(feed());void refresh()}},
  reset:()=>{
   data=null;ownShares.clear();previous='';lastLoad=0;recentRefreshAt=0;if(recent){recent.hidden=true;delete recent.dataset.photos;recent.replaceChildren();}renderedView='';views.clear();postState.clear();tab='feed';teamId='';expanded.clear();host.replaceChildren();
   observer.disconnect();seenObserver.disconnect();
   for(const url of mediaCache.values())URL.revokeObjectURL(url);
   mediaCache.clear();inflight.clear();
   if(dialog.open)dialog.close();if(gallery.open)gallery.close();
  }
 };
 window.huntMoments.visibilityChanged();
};
