// Minimal DOM contract check, independent of a browser installation.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import {worlds,seasonalSpotlight,winterIdeas} from './wonder-worlds.js';
class Element{
 constructor(tag){this.tag=tag;this.children=[];this.dataset={};this.attrs={};this.handlers={}}
 append(...children){this.children.push(...children)}
 replaceChildren(...children){this.children=children}
 setAttribute(name,value){this.attrs[name]=value}
 addEventListener(name,callback){this.handlers[name]=callback}
 querySelectorAll(){return this.children}
 closest(){return this}
}
test('season rendering, available links and winter filters',async()=>{
 const ids=new Map(),byId=id=>{if(!ids.has(id))ids.set(id,new Element(id));return ids.get(id)};
 const filter=byId('winter-filters');
 for(const name of ['All','At home','Outdoors','Going out']){const b=new Element('button');b.dataset.filter=name;filter.append(b)}
 const context=vm.createContext({worlds,seasonalSpotlight,winterIdeas,document:{getElementById:byId,createElement:tag=>new Element(tag)},Date});
 const source=(await readFile('wonder.js','utf8')).replace(/^import .*\n/,'');
 vm.runInContext(source,context);
 for(const [month,title] of [[11,'Santa HQ'],[0,'Winter Wonders'],[1,'Love & Kindness']]){
   vm.runInContext('renderSeason(new Date(2027,'+month+',15))',context);
   assert.equal(byId('spotlight-title').textContent,title);
   assert.equal(byId('world-grid').children.length,8);
   assert.equal(byId('world-grid').children.filter(el=>el.tag==='a').length,2);
   assert.ok(byId('world-grid').children.some(el=>el.href==='./index.html'));
 }
 assert.equal(byId('spotlight-action').href,'#worlds');
 assert.equal(byId('winter-ideas').children.length,5);
 filter.handlers.click({target:filter.children[2]});
 assert.equal(byId('winter-ideas').children.length,1);
 assert.equal(filter.children[2].attrs['aria-pressed'],'true');
 assert.equal(filter.children[0].attrs['aria-pressed'],'false');
 filter.handlers.click({target:filter.children[0]});
 assert.equal(byId('winter-ideas').children.length,5);
});
