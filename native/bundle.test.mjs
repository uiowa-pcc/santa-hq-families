import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import test from 'node:test';

const bundle = new URL('./www/', import.meta.url);
const asset = name => readFile(new URL(name, bundle), 'utf8');

test('native bundle has offline printable hunts and approved art', async () => {
  const home = await asset('index.html');
  assert.match(home, /href="\.\/hunt-print\.html"/);
  const production = await readFile(new URL('../public/hunt-print.html', import.meta.url), 'utf8');
  const packaged = await asset('hunt-print.html');
  assert.equal(packaged
    .replace('<p id="nativePrintStatus" role="status"></p>', '')
    .replace('<script src="./print-bridge.js"></script>', ''), production);
  for (const name of [...home.matchAll(/src="\.\/([^"]+)"/g)].map(match => match[1])) {
    assert.ok((await readFile(new URL(name, bundle))).length > 0);
  }
  assert.ok(Object.keys(JSON.parse(await asset('hunt-images/manifest.json'))).length > 0);
});

test('native shell has no production sign-in, API, service worker or live web server override', async () => {
  const config = JSON.parse(await readFile(new URL('./capacitor.config.json', import.meta.url)));
  assert.equal(config.server, undefined);
  assert.deepEqual((await readdir(bundle)).sort(), [
    'hunt-images', 'hunt-photos.webp', 'hunt-print.html', 'index.html',
    'peppermint-art', 'print-bridge.js', 'village-art'
  ]);
});
