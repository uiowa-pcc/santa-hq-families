// Minimal DOM contract check, independent of a browser installation.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import {worlds,seasonalSpotlight,winterIdeas} from './wonder-worlds.js';
import {styleOptions,validStyle,getStyle,saveStyle,styleStorageKey} from './wonder-themes.js';
class Element{
 constructor(tag){this.tag=tag;this.children=[];this.dataset={};this.attrs={};this.handlers={};this.style={setProperty(){}}}
 append(...children){this.children.push(...children)}
 replaceChildren(...children){this.children=children}
 setAttribute(name,value){this.attrs[name]=value}
 addEventListener(name,callback){this.handlers[name]=callback}
 querySelectorAll(){return this.children}
 closest(){return this}
 showModal(){this.open=true}
 close(){this.open=false}
}
test('season rendering, real links, personalized style and winter destination',async()=>{
 const ids=new Map(),byId=id=>{if(!ids.has(id))ids.set(id,new Element(id));return ids.get(id)};
 const values=new Map();
 const storage={getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)};
 const root=new Element('html');
 const context=vm.createContext({worlds,seasonalSpotlight,winterIdeas,styleOptions,validStyle,getStyle,saveStyle,document:{documentElement:root,getElementById:byId,createElement:tag=>new Element(tag)},window:{localStorage:storage},Date,Intl});
 const source=(await readFile('wonder.js','utf8')).replace(/^import .*\n/gm,'');
 vm.runInContext(source,context);
 assert.equal(root.dataset.style,'cozy');
 assert.equal(byId('style-grid').children.length,7);
 assert.equal(styleOptions[0].name,'Wonder Original');
 assert.equal(styleOptions[0].primary,'#173397');
 for(let i=0;i<styleOptions.length;i++){
  byId('style-grid').children[i].handlers.click();
  assert.equal(root.dataset.style,styleOptions[i].id);assert.equal(storage.getItem(styleStorageKey),styleOptions[i].id);
  assert.equal(byId('style-grid').children.filter(el=>el.attrs['aria-pressed']==='true').length,1);
  assert.equal(byId('style-grid').children[i].children[0].children.at(-1).children.length,4);
 }
 
 byId('style-grid').children[3].handlers.click();
 assert.equal(root.dataset.style,'daydream');
 assert.equal(storage.getItem(styleStorageKey),'daydream');
 assert.equal(byId('style-grid').children[3].attrs['aria-pressed'],'true');
 byId('open-style').handlers.click();
 assert.equal(byId('style-dialog').open,true);
 byId('done-style').handlers.click();
 assert.equal(byId('style-dialog').open,false);
 for(const [month,title,next] of [[11,'Santa HQ','Winter Wonders'],[0,'Winter Wonders','Love & Kindness'],[1,'Love & Kindness','Spring Magic']]){
   vm.runInContext('renderSeason(new Date(2027,'+month+',15))',context);
   assert.equal(byId('spotlight-title').textContent,title);
   assert.equal(byId('home-season-title').textContent,title);
   assert.equal(byId('home-season-action').href,byId('spotlight-action').href);
   assert.equal(byId('next-title').textContent,next);
   assert.equal(byId('world-grid').children.length,8);
   assert.equal(byId('world-grid').children.filter(el=>el.tag==='button').length,8);
   assert.equal(new Set(byId('world-grid').children.map(card=>card.dataset.art)).size,8);
   const santa=byId('world-grid').children.find(el=>el.dataset.art==='santa');santa.handlers.click();
   assert.equal(byId('detail-title').textContent,'Santa HQ');
   assert.equal(byId('season-detail').hidden,false);
   assert.equal(byId('detail-action').href,'./index.html');
   assert.equal(byId('detail-action').hidden,false);
   const halloween=byId('world-grid').children.find(el=>el.dataset.art==='halloween');halloween.handlers.click();
   assert.equal(byId('detail-title').textContent,'Pumpkin Hollow');
   assert.equal(byId('detail-action').hidden,true);
   assert.equal(byId('detail-planned').hidden,false);
   assert.equal(halloween.attrs['aria-pressed'],'true');
   assert.equal(halloween.dataset.ready,'false');
   assert.equal(halloween.children[1].textContent,'Pumpkin Hollow');
   byId('back-today').handlers.click();
   assert.equal(byId('detail-title').textContent,title);
   assert.equal(byId('season-detail').hidden,true);
   assert.equal(root.dataset.style,'daydream');
 }
 assert.equal(byId('spotlight-action').href,'./love.html');
 assert.equal(byId('next-action').href,'./spring.html');
 vm.runInContext('renderSeason(new Date(2027,0,15))',context);
 assert.equal(byId('spotlight-action').href,'./winter.html');
 assert.equal(byId('next-action').href,'./love.html');
 vm.runInContext('renderSeason(new Date(2026,11,25))',context);
 assert.equal(byId('next-action').href,'./winter.html');
 vm.runInContext('renderSeason(new Date(2026,11,26))',context);
 assert.equal(byId('home-season-title').textContent,'Winter Wonders');
 assert.match(byId('home-season-label').textContent,/New Year/);
 assert.equal(byId('spotlight-fallback').hidden,false);
 byId('world-grid').children.find(el=>el.dataset.art==='winter').handlers.click();
 assert.equal(byId('detail-action').href,'./winter.html');
});
test('appearance handles invalid preference and blocked storage',()=>{
 assert.equal(validStyle('not-real'),'cozy');
 const blocked={getItem(){throw Error()},setItem(){throw Error()}};
 assert.equal(getStyle(blocked),'cozy');
 assert.equal(saveStyle(blocked,'daydream'),false);
});
