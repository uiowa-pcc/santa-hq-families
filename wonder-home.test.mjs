import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import * as data from './wonder-planner.js';
import {writePassport,readPassport,updatePassport,progress} from './winter-passport.js';
class Element{
 constructor(tag){this.tag=tag;this.children=[];this.dataset={};this.attrs={};this.handlers={};this.value='';this.hidden=false}
 append(...children){this.children.push(...children)}
 replaceChildren(...children){this.children=children}
 setAttribute(n,v){this.attrs[n]=v}
 removeAttribute(n){delete this.attrs[n]}
 addEventListener(n,cb){this.handlers[n]=cb}
 querySelectorAll(){return this.children}
 showModal(){this.open=true}
 close(){this.open=false}
}
test('home dashboard and calendar CRUD, yearly option, seasonal source completion and editing',async()=>{
 const els=new Map(),get=id=>{if(!els.has(id))els.set(id,new Element(id));return els.get(id)};
 const map=new Map(),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};
 const state=updatePassport({},2027,'cocoa-cafe','plan','2027-01-10');writePassport(storage,2027,state);
 const location={hash:''},events={};
 const context=vm.createContext({...data,document:{getElementById:get,createElement:tag=>new Element(tag)},window:{localStorage:storage,confirm:()=>true,addEventListener:(name,cb)=>events[name]=cb,location},Date,Intl,Math});
 vm.runInContext((await readFile('wonder-home.js','utf8')).replace(/^import .*\n/gm,''),context);
 assert.equal(get('home-week').children.length,7);assert.equal(get('calendar-grid').children.length,42);
 const tomorrow=get('home-week').children[1].dataset.date;get('home-week').children[1].handlers.click();
 assert.equal(get('home-view').hidden,false);assert.equal(get('home-week').children[1].attrs['aria-pressed'],'true');assert.equal(get('home-week').children[0].attrs['aria-pressed'],'false');
 get('home-add-today').handlers.click();assert.equal(get('home-plan-date').value,tomorrow);get('home-plan-dialog').close();
 get('home-week').children[0].handlers.click();assert.equal(get('home-week').children[0].attrs['aria-pressed'],'true');
 get('home-add-today').handlers.click();assert.equal(get('home-plan-dialog').open,true);
 get('home-plan-idea').value='movie';get('home-plan-idea').handlers.change();assert.equal(get('home-plan-title').value,'Family movie night');
 get('home-plan-title').value='Family birthday';get('home-plan-time').value='10:15';get('home-plan-type').value='Birthday';get('home-plan-repeat').checked=true;
 get('home-plan-date').value='2027-01-10';get('home-plan-form').handlers.submit({preventDefault(){}});
 assert.equal(data.readHomePlans(storage).length,1);assert.equal(data.readHomePlans(storage)[0].repeat,'yearly');assert.equal(data.readHomePlans(storage)[0].time,'10:15');
 vm.runInContext('openHomeCalendar("2027-01-10")',context);assert.equal(get('calendar-view').hidden,false);assert.equal(get('home-view').hidden,true);
 const plans=get('calendar-day-list').children;assert.equal(plans.length,2);assert.equal(plans.find(row=>row.dataset.source==='winter').dataset.icon,'cocoa');assert.equal(plans.find(row=>row.dataset.source==='home').dataset.icon,'gift');const timed=plans.find(row=>row.dataset.source==='home');assert.equal(timed.dataset.timed,'true');assert.equal(timed.children[0].children.at(-1).textContent,'10:15 AM');
 const seasonal=plans.find(row=>row.dataset.source==='winter');seasonal.children.at(-1).handlers.click();assert.equal(progress(readPassport(storage,2027)),1);
 get('calendar-day-list').children.find(row=>row.dataset.source==='winter').children.at(-1).handlers.click();assert.equal(progress(readPassport(storage,2027)),0);
 const currentSeason=get('calendar-day-list').children.find(row=>row.dataset.source==='winter');currentSeason.children[0].handlers.click();assert.equal(get('home-plan-home-fields').hidden,true);assert.equal(get('home-plan-time').disabled,true);get('home-plan-date').value='2027-01-11';get('home-plan-form').handlers.submit({preventDefault(){}});assert.equal(readPassport(storage,2027)['cocoa-cafe'].planDate,'2027-01-11');
 vm.runInContext('openHomeCalendar("2027-01-10")',context);assert.equal(get('calendar-day-list').children.length,1);
 const custom=get('calendar-day-list').children[0];custom.children.at(-1).handlers.click();assert.equal(data.readHomePlans(storage)[0].done[0],'2027-01-10');
 get('calendar-day-list').children[0].children[0].handlers.click();assert.equal(get('home-series-note').hidden,false);assert.equal(get('home-plan-time').value,'10:15');assert.equal(get('home-plan-time').disabled,false);get('home-plan-time').value='';get('home-plan-title').value='Birthday celebration';get('home-plan-form').handlers.submit({preventDefault(){}});assert.equal(data.readHomePlans(storage)[0].title,'Birthday celebration');assert.equal(data.readHomePlans(storage)[0].time,'');
 get('calendar-day-list').children[0].children[0].handlers.click();get('home-delete-plan').handlers.click();assert.equal(data.readHomePlans(storage).length,0);
 get('calendar-filter').value='seasonal';get('calendar-filter').handlers.change();assert.match(get('calendar-upcoming-list').children[0].children[1].children[0].textContent,/café/);
 get('calendar-next').handlers.click();assert.match(get('calendar-month').textContent,/February 2027/);
 location.hash='#worlds';events.hashchange();assert.equal(get('seasons-view').hidden,false);assert.equal(get('home-view').hidden,true);assert.equal(get('calendar-view').hidden,true);assert.equal(get('seasons-nav').attrs['aria-current'],'page');
 location.hash='#calendar';events.hashchange();assert.equal(get('seasons-view').hidden,true);assert.equal(get('calendar-view').hidden,false);assert.equal(get('calendar-nav').attrs['aria-current'],'page');
 location.hash='#home';events.hashchange();assert.equal(get('home-view').hidden,false);assert.equal(get('seasons-view').hidden,true);assert.equal(get('home-nav').attrs['aria-current'],'page');
});
