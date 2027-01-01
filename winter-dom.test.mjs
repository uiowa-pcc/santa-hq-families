import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import vm from 'node:vm';
import * as data from './winter-passport.js';
class Element{
 constructor(tag){this.tag=tag;this.children=[];this.dataset={};this.attrs={};this.handlers={};this.style={};this.value='all'}
 append(...children){this.children.push(...children)}
 replaceChildren(...children){this.children=children}
 setAttribute(name,value){this.attrs[name]=value}
 addEventListener(name,callback){this.handlers[name]=callback}
 querySelectorAll(){return this.children}
 closest(){return this}
 showModal(){this.open=true}
 close(){this.open=false}
}
test('working passport: plan, collect, undo, filter, surprise, print, year isolation',async()=>{
 const els=new Map(), byId=id=>{if(!els.has(id))els.set(id,new Element(id));return els.get(id)};
 for(const state of ['all','needed','collected']){const b=new Element('button');b.dataset.state=state;byId('winter-status-filter').append(b)}
 for(const topic of ['all','winter','new-year']){const b=new Element('button');b.dataset.topic=topic;byId('winter-topic-filter').append(b)}
 const map=new Map();let printed=0;
 const storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};
 const context=vm.createContext({...data,document:{getElementById:byId,createElement:tag=>new Element(tag)},window:{localStorage:storage,print:()=>printed++,addEventListener(){}},Date,Intl,Math});
 vm.runInContext((await readFile('winter.js','utf8')).replace(/^import .*\n/gm,''),context);
 const year=data.defaultWinterYear(); 
 assert.equal(byId('winter-stamps').children.length,data.adventures.length);
 assert.equal(byId('winter-print-gallery').children.length,data.adventures.length);
 for(const a of data.adventures)await access('wonder-art/'+(a.art||'winter-stamp-'+a.id)+'.webp');
 byId('winter-stamps').children[0].handlers.click();
 assert.equal(byId('winter-dialog').open,true);
 assert.equal(byId('winter-dialog-title').textContent,'Snow-day café');
 byId('winter-plan-date').value=year+'-01-10';byId('winter-plan-form').handlers.submit({preventDefault(){}});
 assert.equal(byId('winter-planned-list').children.length,1);
 assert.equal(data.readPassport(storage,year)['cocoa-cafe'].planDate,year+'-01-10');
 byId('winter-collect').handlers.click();
 assert.equal(byId('winter-count').textContent,'1 / '+data.adventures.length);
 assert.equal(byId('winter-planned-list').children.length,0);
 byId('winter-close').handlers.click();
 const filter=byId('winter-status-filter'); filter.handlers.click({target:filter.children[2]});
 assert.equal(byId('winter-stamps').children.length,1);
 byId('winter-stamps').children[0].handlers.click();byId('winter-collect').handlers.click();
 assert.equal(byId('winter-count').textContent,'0 / '+data.adventures.length);
 assert.equal(byId('winter-planned-list').children.length,1);
 byId('winter-unplan').handlers.click();byId('winter-close').handlers.click();
 assert.equal(byId('winter-planned-list').children.length,0);
 filter.handlers.click({target:filter.children[0]});
 byId('winter-kind').value='Outdoors';byId('winter-kind').handlers.change();
 assert.equal(byId('winter-stamps').children.length,data.adventures.filter(a=>a.kind==='Outdoors').length);
 byId('winter-surprise').handlers.click();
 assert.equal(byId('winter-dialog').open,true);
 byId('winter-collect').handlers.click();byId('winter-close').handlers.click();
 assert.equal(byId('winter-count').textContent,'1 / '+data.adventures.length);
 byId('winter-year').value=String(year+1);byId('winter-year').handlers.change();assert.equal(byId('winter-count').textContent,'0 / '+data.adventures.length);
 byId('winter-year').value=String(year);byId('winter-year').handlers.change();assert.equal(byId('winter-count').textContent,'1 / '+data.adventures.length);
 const topics=byId('winter-topic-filter');topics.handlers.click({target:topics.children[2]});
 assert.equal(byId('winter-stamps').children.length,5);
 byId('winter-stamps').children[0].handlers.click();assert.equal(byId('winter-dialog-title').textContent,'Noon Year’s Eve');
 byId('winter-plan-date').value=(year-1)+'-12-31';byId('winter-plan-form').handlers.submit({preventDefault(){}});
 assert.equal(data.readPassport(storage,year)['new-year-countdown'].planDate,(year-1)+'-12-31');
 byId('winter-close').handlers.click();
 byId('winter-print').handlers.click();assert.equal(printed,1);
});
