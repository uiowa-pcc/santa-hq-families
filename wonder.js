import {worlds, seasonalSpotlight, winterIdeas} from './wonder-worlds.js?v=1';
import {styleOptions,validStyle,getStyle,saveStyle} from './wonder-themes.js?v=2';
const byId=id=>document.getElementById(id);
const make=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e};
const artFor=world=>({santa:'santa',winter:'winter',love:'love',spring:'spring',summer:'summer',autumn:'autumn',halloween:'halloween',gratitude:'gratitude'}[world.id]||'winter');
let selected='cozy';
try{selected=getStyle(window.localStorage)}catch{}
function applyStyle(id,persist=false){
 selected=validStyle(id);
 document.documentElement.dataset.style=selected;
 let stored=true;
 if(persist){try{stored=saveStyle(window.localStorage,selected)}catch{stored=false}}
 for(const b of byId('style-grid').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.styleId===selected));
 if(persist)byId('style-status').textContent=stored?'Your style is saved on this device.':'Your style is set for this visit.';
}
function renderStyleOptions(){
 const host=byId('style-grid');
 for(const style of styleOptions){
  const choice=make('button','style-choice');
  choice.type='button';choice.dataset.styleId=style.id;choice.setAttribute('aria-pressed',String(selected===style.id));
  const sample=make('span','style-sample');
  sample.style.setProperty('--sample-primary',style.primary);sample.style.setProperty('--sample-accent',style.accent);sample.style.setProperty('--sample-soft',style.soft);
  const mini=make('span','sample-icon','✳');mini.setAttribute('aria-hidden','true');
  sample.append(mini,make('span','sample-line'),make('span','sample-tile'),make('span','sample-tile'));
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
function renderSeason(date=new Date()){
 const active=seasonalSpotlight(date),next=worlds[(worlds.indexOf(active)+1)%worlds.length];
 document.documentElement.dataset.season=active.theme;
 byId('current-month').textContent=new Intl.DateTimeFormat('en-US',{month:'long',year:'numeric'}).format(date);
 const spotlight=byId('spotlight');
 spotlight.dataset.theme=active.theme;spotlight.dataset.art=artFor(active);
 byId('spotlight-season').textContent=active.season+' · '+(active.ready?'In season':'Coming to Wonder HQ');
 byId('spotlight-title').textContent=active.title;
 byId('spotlight-description').textContent=active.description;
 byId('spotlight-mark').textContent=active.mark;
 const action=byId('spotlight-action');
 action.href=active.ready?active.href:'#worlds';
 action.textContent=active.ready?active.cta+' →':'Explore available worlds →';
 byId('spotlight-fallback').hidden=active.id==='santa';
 const nextCard=byId('next-card');nextCard.dataset.art=artFor(next);nextCard.dataset.theme=next.theme;
 byId('next-title').textContent=next.title;
 byId('next-description').textContent=next.description;
 const nextAction=byId('next-action');
 nextAction.hidden=!next.ready;
 if(next.ready){nextAction.href=next.href;nextAction.textContent=next.cta+' →'}
 byId('next-planned').hidden=next.ready;
 byId('world-grid').replaceChildren();
 const ordered=[...worlds.slice(worlds.indexOf(active)),...worlds.slice(0,worlds.indexOf(active))];
 for(const world of ordered){
  const card=make(world.ready?'a':'article','world-card');
  card.dataset.theme=world.theme;card.dataset.art=artFor(world);
  if(world.ready)card.href=world.href;
  const art=make('div','world-art season-art');art.setAttribute('aria-hidden','true');
  const content=make('div','world-copy');
  const season=make('p','world-season',world.season);
  const title=make('h3','',world.title);
  const desc=make('p','world-description',world.description);
  const status=make('span','world-status',world.ready?(world.id===active.id?'Open now →':'Explore now →'):'Planned');
  content.append(season,title,desc,status);card.append(art,content);byId('world-grid').append(card);
 }
}
renderSeason();
function drawIdeas(filter='All'){
 const entries=winterIdeas.filter(i=>filter==='All'||i.kind===filter);
 const cards=entries.map(idea=>{
  const card=make('article','idea');
  card.append(make('p','idea-meta',idea.kind+' · '+idea.time),make('h3','',idea.name),make('p','',idea.description));
  return card;
 });
 byId('winter-ideas').replaceChildren(...cards);
}
byId('winter-filters').addEventListener('click',event=>{
 const filter=event.target.closest('button[data-filter]');
 if(!filter)return;
 for(const b of byId('winter-filters').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b===filter));
 drawIdeas(filter.dataset.filter);
});
drawIdeas();
