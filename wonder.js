import {worlds, seasonalSpotlight} from './wonder-worlds.js?v=5';
import {styleOptions,validStyle,getStyle,saveStyle} from './wonder-themes.js?v=4';
const byId=id=>document.getElementById(id);
const make=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e};
const artFor=world=>world.id;
const shortMonths={winter:'Dec–Jan',love:'Feb',spring:'Mar–Apr',summer:'May–Aug',autumn:'Sep',halloween:'Oct',gratitude:'Nov',santa:'Dec'};
let selected='cozy', activeWorld=seasonalSpotlight();
try{selected=getStyle(window.localStorage)}catch{}
function applyStyle(id,persist=false){
 selected=validStyle(id);
 document.documentElement.dataset.style=selected;
 let stored=true;
 if(persist){try{stored=saveStyle(window.localStorage,selected)}catch{stored=false}}
 for(const b of byId('style-grid').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.styleId===selected));
 if(persist)byId('style-status').textContent=stored?styleOptions.find(s=>s.id===selected).name+' · Saved on this device.':'Your style is set for this visit.';
}
function renderStyleOptions(){
 const host=byId('style-grid');
 for(const style of styleOptions){
  const choice=make('button','style-choice');choice.type='button';choice.dataset.styleId=style.id;choice.setAttribute('aria-pressed',String(selected===style.id));
  const sample=make('span','style-sample');
  sample.style.setProperty('--sample-primary',style.primary);sample.style.setProperty('--sample-accent',style.accent);sample.style.setProperty('--sample-soft',style.soft);sample.style.setProperty('--sample-pop',style.pop);
  const mini=make('span','sample-wordmark','wonder');mini.setAttribute('aria-hidden','true');
  const ribbon=make('span','sample-ribbon');ribbon.setAttribute('aria-hidden','true');
  const colors=make('span','sample-colors');colors.setAttribute('aria-hidden','true');for(let i=0;i<4;i++)colors.append(make('i'));
  sample.append(mini,ribbon,make('span','sample-stamp','✳'),make('span','sample-line'),colors);
  choice.append(sample,make('strong','',style.name),make('small','',style.description));
  choice.addEventListener('click',()=>applyStyle(style.id,true));host.append(choice);
 }
}
renderStyleOptions();applyStyle(selected);
const dialog=byId('style-dialog');
byId('open-style').addEventListener('click',()=>dialog.showModal());
byId('close-style').addEventListener('click',()=>dialog.close());
byId('done-style').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
function showWorld(world,reveal=true){
 const detail=byId('season-detail');
 detail.dataset.theme=world.theme;detail.dataset.art=artFor(world);detail.hidden=!reveal;
 byId('detail-season').textContent=world.season+' · '+(world.ready?'Available':'Planned');
 byId('detail-title').textContent=world.title;
 byId('detail-description').textContent=world.description;
 const action=byId('detail-action');action.hidden=!world.ready;
 if(world.ready){action.href=world.href;action.textContent=world.cta+' →'}
 byId('detail-planned').hidden=world.ready;
 for(const b of byId('world-grid').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.art===world.id));
}
function renderSeason(date=new Date()){
 activeWorld=seasonalSpotlight(date);
 const active=activeWorld,next=worlds[(worlds.indexOf(active)+1)%worlds.length];
 document.documentElement.dataset.season=active.theme;
 const homeFeature=byId('home-season-feature');homeFeature.dataset.theme=active.theme;homeFeature.dataset.art=active.id;
 byId('home-season-label').textContent=active.id==='winter'?'Winter fun · New Year':active.ready?'In season':active.season+' · Coming later';
 byId('home-season-title').textContent=active.title;byId('home-season-description').textContent=active.description;
 const homeAction=byId('home-season-action');homeAction.href=active.ready?active.href:'#worlds';homeAction.textContent=(active.ready?'Explore':'Explore seasons')+' →';homeAction.setAttribute('aria-label',active.ready?'Explore '+active.title:'Explore all seasons');
 byId('current-month').textContent=new Intl.DateTimeFormat('en-US',{month:'long',year:'numeric'}).format(date);
 const spotlight=byId('spotlight');spotlight.dataset.theme=active.theme;spotlight.dataset.art=artFor(active);
 byId('spotlight-season').textContent=active.season+' · '+(active.ready?'In season':'Planned world');
 spotlight.dataset.titleSize=active.title.length<=9?'short':active.title.length<=15?'medium':'long';
 byId('spotlight-title').textContent=active.title;byId('spotlight-description').textContent=active.description;
 const action=byId('spotlight-action');action.href=active.ready?active.href:'#worlds';
 action.textContent=active.ready?active.cta+' →':'Explore the seasons →';
 byId('spotlight-fallback').hidden=active.id==='santa';
 const nextCard=byId('next-card');nextCard.dataset.art=artFor(next);nextCard.dataset.theme=next.theme;
 byId('next-title').textContent=next.title;byId('next-description').textContent=next.description;
 const nextAction=byId('next-action');nextAction.hidden=!next.ready;
 if(next.ready){nextAction.href=next.href;nextAction.textContent=next.cta+' →'}
 byId('next-planned').hidden=next.ready;
 byId('world-grid').replaceChildren();
 const ordered=[...worlds.slice(worlds.indexOf(active)),...worlds.slice(0,worlds.indexOf(active))];
 for(const world of ordered){
  const card=make('button','world-stamp');card.type='button';card.dataset.theme=world.theme;card.dataset.art=artFor(world);
  card.setAttribute('aria-label',world.season+': '+world.title+(world.ready?'':' (planned)'));
  if(world.id===active.id)card.dataset.current='true';
  const stamp=make('span','stamp-frame');
  const art=make('span','stamp-art season-art');art.setAttribute('aria-hidden','true');
  stamp.append(art,make('span','stamp-month',shortMonths[world.id]));
  card.append(stamp,make('span','world-stamp-name',world.title));card.dataset.ready=String(world.ready);
  card.addEventListener('click',()=>{showWorld(world);byId('season-detail').scrollIntoView?.({block:'nearest'})});byId('world-grid').append(card);
 }
 showWorld(active,false);
}
byId('back-today').addEventListener('click',()=>showWorld(activeWorld,false));
renderSeason();
