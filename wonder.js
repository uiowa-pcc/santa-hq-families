import {worlds, seasonalSpotlight, winterIdeas} from './wonder-worlds.js?v=1';
const byId=id=>document.getElementById(id);
const make=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e};
function renderSeason(date=new Date()){
const active=seasonalSpotlight(date);
const spotlight=byId('spotlight');
spotlight.dataset.theme=active.theme;
byId('spotlight-season').textContent=active.season+' · '+(active.ready?'In season':'Coming to Wonder HQ');
byId('spotlight-title').textContent=active.title;
byId('spotlight-description').textContent=active.description;
byId('spotlight-mark').textContent=active.mark;
const action=byId('spotlight-action');
action.href=active.ready?active.href:'#worlds';
action.textContent=active.ready?active.cta+' →':'Explore available worlds →';
byId('spotlight-fallback').hidden=active.id==='santa';
byId('world-grid').replaceChildren();
const ordered=[...worlds.filter(w=>w.id===active.id),...worlds.filter(w=>w.id!==active.id&&w.ready),...worlds.filter(w=>w.id!==active.id&&!w.ready)];
for(const world of ordered){
 const card=make(world.ready?'a':'article','world-card');
 card.dataset.theme=world.theme;
 if(world.ready)card.href=world.href;
 const icon=make('span','world-mark',world.mark);icon.setAttribute('aria-hidden','true');
 const content=make('div','world-copy');
 const season=make('p','world-season',world.season);
 const title=make('h3','',world.title);
 const desc=make('p','world-description',world.description);
 const status=make('span','world-status',world.ready?(world.id===active.id?'In season':'Explore now →'):'Planned');
 content.append(season,title,desc,status);card.append(icon,content);byId('world-grid').append(card);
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
