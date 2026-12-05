import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';

const bundle = new URL('./www/', import.meta.url);
const asset = path => new URL(path, bundle);
const fromRepo = path => new URL('../' + path, import.meta.url);
const fromNative = path => new URL(path, import.meta.url);

await rm(bundle, { recursive: true, force: true });
await mkdir(asset('peppermint-art/'), { recursive: true });
await mkdir(asset('village-art/'), { recursive: true });

await Promise.all([
  cp(fromNative('index.html'), asset('index.html')),
  cp(fromNative('print-bridge.js'), asset('print-bridge.js')),
  cp(fromRepo('public/hunt-photos.webp'), asset('hunt-photos.webp')),
  cp(fromRepo('public/hunt-images/'), asset('hunt-images/'), { recursive: true }),
  ...['santa-hq-wordmark', 'christmas-lantern'].map(name =>
    cp(fromRepo('public/peppermint-art/' + name + '.webp'), asset('peppermint-art/' + name + '.webp'))),
  cp(fromRepo('public/village-art/'), asset('village-art/'), {
    recursive: true,
    filter: source => source.endsWith('village-art') || /\/find-[a-z0-9-]+\.webp$/.test(source)
  })
]);

const printPage = await readFile(fromRepo('public/hunt-print.html'), 'utf8');
if (!printPage.includes('</nav>') || !printPage.includes('</body>')) {
  throw new Error('The printable hunt markup changed. Check the iOS print integration.');
}
await writeFile(asset('hunt-print.html'), printPage
  .replace('</nav>', '</nav><p id="nativePrintStatus" role="status"></p>')
  .replace('</body>', '<script src="./print-bridge.js"></script></body>'));
