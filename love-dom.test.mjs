import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import vm from 'node:vm';
import * as data from './love-club.js';
class Element {
 constructor(tag){this.tag=tag;this.children=[];this.dataset={};this.attrs={};this.handlers={};this.value='';this.hidden=false}
 append(...children){this.children.push(...children)}
 replaceChildren(...children){this.children=children}
 setAttribute(n,v){this.attrs[n]=v}
 removeAttribute(n){delete this.attrs[n]}
 addEventListener(n,cb){this.handlers[n]=cb}
 querySelectorAll(){return this.children}
 closest(){return this}
 showModal(){this.open=true}
 close(){this.open=false}
 cloneNode(){return new Element(this.tag)}
}
test('mission planning and completion, filtering, surprise, yearly isolation, live note and print',async()=>{
 const els=new Map(),get=id=>{if(!els.has(id))els.set(id,new Element(id));return els.get(id)};
 for(const kind of ['all','Kindness','Family fun']){const b=new Element('button');b.dataset.kind=kind;get('love-filter').append(b)}
 for(const style of ['classic','pink','cherry']){const b=new Element('button');b.dataset.style=style;get('love-note-styles').append(b)}
 const map=new Map(),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};let printed=0;
 const context=vm.createContext({...data,document:{getElementById:get,createElement:tag=>new Element(tag)},window:{localStorage:storage,print:()=>printed++,addEventListener(){}},Intl,Date,Math});
 vm.runInContext((await readFile('love.js','utf8')).replace(/^import .*\n/gm,''),context);
 const yr=data.loveYear();
 assert.equal(get('love-cards').children.length,6);assert.equal(get('love-hearts').children.length,6);
 for(const m of data.loveMissions)await access('wonder-art/love-stamp-'+m.id+'.webp');
 get('love-feature-open').handlers.click();assert.equal(get('love-dialog').open,true);assert.equal(get('love-dialog-title').textContent,'A secret love note');
 get('love-plan-date').value=yr+'-02-10';get('love-plan-form').handlers.submit({preventDefault(){}});assert.equal(get('love-planned-list').children.length,1);
 get('love-complete').handlers.click();assert.equal(get('love-count').textContent,'1 / 6');assert.equal(get('love-planned-list').children.length,0);
 get('love-close').handlers.click();
 get('love-status').value='done';get('love-status').handlers.change();assert.equal(get('love-cards').children.length,1);
 get('love-cards').children[0].handlers.click();get('love-complete').handlers.click();assert.equal(get('love-count').textContent,'0 / 6');assert.equal(get('love-planned-list').children.length,1);
 get('love-unplan').handlers.click();get('love-close').handlers.click();assert.equal(get('love-planned-list').children.length,0);
 get('love-status').value='all';get('love-status').handlers.change();get('love-filter').handlers.click({target:get('love-filter').children[2]});assert.equal(get('love-cards').children.length,2);
 const old=get('love-feature-title').textContent;get('love-random').handlers.click();assert.notEqual(get('love-feature-title').textContent,old);
 get('love-feature-open').handlers.click();get('love-complete').handlers.click();get('love-close').handlers.click();
 get('love-year').value=String(yr+1);get('love-year').handlers.change();assert.equal(get('love-count').textContent,'0 / 6');
 get('love-year').value=String(yr);get('love-year').handlers.change();assert.equal(get('love-count').textContent,'1 / 6');
 get('love-template').value='proud';get('love-template').handlers.change();assert.match(get('love-note-message').textContent,/proud/);
 get('love-to').value='Riley';get('love-to').handlers.input();assert.equal(get('love-note-dear').textContent,'Dear Riley,');
 get('love-from').value='Mom';get('love-from').handlers.input();assert.equal(get('love-note-from').textContent,'With love, Mom');
 get('love-message').value='Have a lovely day!';get('love-message').handlers.input();assert.equal(get('love-note-message').textContent,'Have a lovely day!');
 get('love-note-styles').handlers.click({target:get('love-note-styles').children[1]});assert.equal(get('love-note-preview').dataset.noteStyle,'pink');
 get('love-note-form').handlers.submit({preventDefault(){}});assert.equal(printed,1);assert.equal(get('love-print-sheet').children.length,1);
});
