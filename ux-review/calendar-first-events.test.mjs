import assert from 'node:assert/strict';
import {handleNearEvents} from '../near-events.js';

const today = new Date().toISOString().slice(0, 10);
const requested = new Date(Date.parse(today) + 25 * 86400000).toISOString().slice(0, 10);
const calls = [];
globalThis.fetch = async input => {
 const url = new URL(input);
 if (url.hostname !== 'downtowniowacity.com') return new Response('', {status: 503});
 const from = url.searchParams.get('start_date');
 const to = url.searchParams.get('end_date');
 calls.push({from,to});
 return Response.json({
  total_pages: 1,
  events: from <= requested && requested < to ? [{
   id: 101, title: 'Sample holiday lantern walk',
   start_date: requested + ' 17:00:00', end_date: requested + ' 19:00:00',
   venue: {venue: 'Sample town square', geo_lat: 41.66, geo_lng: -91.53},
   url: 'https://downtowniowacity.com/sample'
  }] : []
 });
};
const search = date => handleNearEvents(new Request('https://example.test/api/near/events', {
 method: 'POST',
 headers: {'content-type': 'application/json'},
 body: JSON.stringify({zip: '52240', radius: 25, date})
}));
const defaultResults = await (await search()).json();
assert.equal(defaultResults.events.some(e => e.id === 'iowa:101'), false);
const selectedResults = await (await search(requested)).json();
assert.equal(selectedResults.events.find(e => e.id === 'iowa:101')?.date, requested);
assert.ok(calls[1].from <= requested && requested < calls[1].to);
assert.equal((await search('2026-02-31')).status, 400);
assert.equal((await search('bad date')).status, 400);
assert.equal(calls.length, 2);
console.log('PASS selected day outside the default listings window and invalid date validation');
