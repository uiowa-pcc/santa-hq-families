import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import vm from 'node:vm';
import * as data from './spring-data.js';
class Element{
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
test('Bunny HQ, nature discovery, parent basket, custom clue, letter and prints',async()=>{
 const els=new Map(),get=id=>{if(!els.has(id))els.set(id,new Element(id));return els.get(id)};
 for(const panel of ['bunny','journal','parents']){const b=new Element('button');b.dataset.panel=panel;get('spring-nav').append(b)}
 for(const tool of ['basket','trail','letter']){const b=new Element('button');b.dataset.tool=tool;get('spring-parent-tabs').append(b)}
 const map=new Map(),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};let prints=0;
 const context=vm.createContext({...data,document:{getElementById:get,createElement:tag=>new Element(tag)},window:{localStorage:storage,print:()=>prints++,confirm:()=>true,addEventListener(){}},Intl,Date,Math});
 vm.runInContext((await readFile('spring.js','utf8')).replace(/^import .*\n/gm,''),context);
 const yr=data.springYear();
 for(const id of ['bunny-hq','egg-garden','basket','bunny-letter',...data.springNature.map(n=>n.id)])await access('wonder-art/spring-stamp-'+id+'.webp');
 assert.equal(get('spring-egg-grid').children.length,4);assert.equal(get('spring-egg-count').textContent,'0 / 4');
 get('spring-egg-grid').children.find(b=>b.dataset.area==='robin').handlers.click();assert.match(get('spring-egg-feedback').textContent,/try another/);
 for(const e of data.springEggs)get('spring-egg-grid').children.find(b=>b.dataset.area===e.id).handlers.click();
 assert.equal(get('spring-egg-count').textContent,'4 / 4');assert.equal(get('spring-replay').hidden,false);
 get('spring-replay').handlers.click();assert.equal(get('spring-egg-count').textContent,'0 / 4');
 get('spring-nav').handlers.click({target:get('spring-nav').children[1]});assert.equal(get('spring-journal').hidden,false);
 const natureCard=get('spring-nature-grid').children[0];natureCard.children[1].children[2].handlers.click();assert.equal(get('spring-nature-count').textContent,'1 / 4');
 get('spring-print-journal').handlers.click();assert.equal(get('spring-print-sheet').dataset.kind,'journal');assert.equal(prints,1);
 get('spring-nav').handlers.click({target:get('spring-nav').children[2]});assert.equal(get('spring-parent-dialog').open,true);assert.equal(get('spring-parents').hidden,true);
 get('spring-parent-confirm').handlers.click();assert.equal(get('spring-parents').hidden,false);
 get('spring-basket-name').value='Riley';get('spring-add-basket').handlers.submit({preventDefault(){}});
 let basket=get('spring-baskets').children[0],form=basket.children.at(-1);form.children[0].value='Stickers';form.handlers.submit({preventDefault(){}});
 basket=get('spring-baskets').children[0];basket.children[1].children[0].children[0].handlers.change();assert.equal(get('spring-basket-total').textContent,'1 / 1 ready');
 get('spring-parent-tabs').handlers.click({target:get('spring-parent-tabs').children[1]});assert.equal(get('spring-trail').hidden,false);
 get('spring-clue-spot').value='Custom hide';get('spring-clue-text').value='A little surprise awaits!';get('spring-add-clue').handlers.submit({preventDefault(){}});assert.equal(get('spring-trail-count').textContent,'6 clues');
 let card=get('spring-trail-list').children[5];card.children[2].children[0].handlers.click();assert.equal(get('spring-trail-list').children[4].children[1].children[0].textContent,'Custom hide');
 card=get('spring-trail-list').children[4];card.children[2].children[2].handlers.click();get('spring-edit-text').value='A revised clue';get('spring-edit-form').handlers.submit({preventDefault(){}});assert.equal(get('spring-trail-list').children[4].children[1].children[1].textContent,'A revised clue');
 get('spring-print-trail').handlers.click();assert.equal(prints,2);assert.equal(get('spring-print-sheet').dataset.kind,'trail');assert.equal(get('spring-print-sheet').children[1].children.length,6);assert.equal(get('spring-print-sheet').children[1].children[4].children[2].textContent,'A revised clue');
 get('spring-parent-tabs').handlers.click({target:get('spring-parent-tabs').children[2]});get('spring-letter-to').value='Riley & Quinn';get('spring-letter-to').handlers.input();assert.equal(get('spring-letter-dear').textContent,'Dear Riley & Quinn,');
 get('spring-letter-text').value='Happy spring!';get('spring-letter-text').handlers.input();assert.equal(get('spring-letter-message').textContent,'Happy spring!');get('spring-letter-form').handlers.submit({preventDefault(){}});assert.equal(prints,3);
 get('spring-year').value=String(yr+1);get('spring-year').handlers.change();assert.equal(get('spring-nature-count').textContent,'0 / 4');assert.equal(get('spring-basket-total').textContent,'0 / 0 ready');
 get('spring-year').value=String(yr);get('spring-year').handlers.change();assert.equal(get('spring-nature-count').textContent,'1 / 4');assert.equal(get('spring-basket-total').textContent,'1 / 1 ready');
});
