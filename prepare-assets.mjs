/**
 * Santa HQ Families — Cloudflare Workers build helper.
 * Supports the GitHub upload layout where all files are at the repository root.
 * Copies ONLY public website assets into public/; worker.js and private source
 * files must never be exposed as static files.
 */
import { readFile, access, copyFile, mkdir, writeFile, readdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';

if (['lights-hunt-play-preview', 'santa-hq-usability-fixes', 'memories-stables-voice-preview', 'reindeer-care-preview', 'hunt-worksheet-review','hunt-print-friends-preview','plans-device-review','smart-import-release','family-reliability-review','calendar-release','calendar-production-candidate','simplicity-final-review','calendar-first-review','day-and-other-gifts-review','planning-gifts-device-review','welcoming-onboarding-review','adult-gift-recipients-review','mega-finale-review','wonder-hq-foundation-review','wonder-account-sync-review','wonder-home-day-review'].includes(process.env.WORKERS_CI_BRANCH)) {
  throw new Error('Review branches are intentionally excluded from Worker deployment.');
}

const websiteFiles = ['home-day-core.js','home-day-ui.js','home-day.css','wonder-sync-core.js','wonder-sync-client.js','wonder-sync-bootstrap.js','wonder-sync.css',...['book','cocoa','calendar','gift','adventure','task'].map(name=>'wonder-art/agenda-'+name+'.webp'),'wonder-art/editorial-winter.webp','wonder-art/editorial-santa.webp','wonder-appearance.js','wonder-chrome.css',...['notebook','postcards','envelope','activity'].map(name=>'wonder-art/daybook-'+name+'.webp'),'wonder-home.css','wonder-home.js','wonder-planner.js','wonder-art/home-desk.webp','spring.html','spring.css','spring.js','spring-data.js',...['bunny-hq','egg-garden','basket','bunny-letter','blossoms','robin','puddle','seedlings'].map(name=>'wonder-art/spring-stamp-'+name+'.webp'),'love.html','love.css','love.js','love-club.js',...['secret-note','doorstep-surprise','heart-cookies','family-date','kindness-mail','thankful-hearts'].map(name=>'wonder-art/love-stamp-'+name+'.webp'),'winter.html','winter.css','winter.js','winter-passport.js',...['cocoa-cafe','color-hunt','reading-nook','library-surprise','winter-postcard','snowball-toss','winter-ride','game-night'].map(name=>'wonder-art/winter-stamp-'+name+'.webp'),'wonder.html','wonder.css','wonder.js','wonder-worlds.js','wonder-themes.js','guide-fonts/wonder-serif-regular.woff','guide-fonts/wonder-serif-italic.woff','guide-fonts/wonder-serif-bold.woff','guide-fonts/wonder-display-bold.woff','guide-fonts/oswald-LICENSE.txt','guide-fonts/fraunces-LICENSE.txt',...['winter','love','spring','summer','autumn','halloween','gratitude','santa'].flatMap(name=>['wonder-art/'+name+'.webp','wonder-art/hero-'+name+'.webp']),'scan-list.js','calendar-core.js','calendar-ui.js',
  'index.html', 'parent-finish.css', 'santa-hq-design.css', 'santa-hq-details.css', 'gift-studio.css', 'hunt-stickers.css', 'sticker-art/mega-album.webp', 'sticker-art/neighborhood.webp', 'sticker-art/animals.webp',
  'peppermint-art/cartoon-shop-windows.webp',
  ...['calendar-and-cocoa', 'christmas-lantern', 'north-pole-doorway', 'peppermint-and-candy-canes', 'peppermint-pinwheel', 'santa-hq-wordmark', 'santa-with-peppermint-cocoa', 'shopping-bag', 'snowy-north-pole-landscape', 'wrapped-gifts'].map(name => `peppermint-art/${name}.webp`), 'santa-home.webp', 'kid-santa-new.webp', 'kid-view-recording-fix.js', 'north-pole-adventure.js', 'family.html', 'family-hq.js', 'family-sync.js', 'sw.js', 'hunt.html', 'hunt.js', 'hunt-photos.webp', 'elf-avatars.webp'
];
const artworkFiles = [
  'manifest.webmanifest', 'icon-192.png', 'icon-512.png',
  'art/crayons.svg', 'art/elf.svg', 'art/letter.svg', 'art/mailbox.svg',
  'art/microphone.svg', 'art/ornament.svg', 'art/present.svg',
  'art/santa-full.svg', 'art/santa-peek.svg', 'art/stocking.svg', 'art/tree.svg'
];
const originalRepository = 'https://raw.githubusercontent.com/uiowa-pcc/santa-hq/main/';
const exists = async path => { try { await access(path); return true; } catch { return false; } };

await mkdir('public', { recursive: true });
websiteFiles.push('kid-view-recording-fix.js', 'north-pole-adventure.js');
websiteFiles.push('hunt-village.css', ...((await readdir('village-art')).filter(name => /^[a-z0-9-]+\.webp$/.test(name)).map(name => 'village-art/' + name)));
websiteFiles.push('santa-seasonal-tools.js','santa-seasonal-tools.css','guide-fonts/caveat-regular.woff','guide-fonts/caveat-OFL.txt');
websiteFiles.push('christmas-planner.css','hybrid-home.css','hybrid-home.js','other-gifts.js', ...['gingerbread','lights','skates','eve','morning','present'].map(name => 'planner-art/' + name + '.webp'));
websiteFiles.push('item-thumbnails.js', ...(await readdir('thumbnail-art')).filter(name => /^[a-z-]+\.webp$/.test(name)).map(name => 'thumbnail-art/' + name));
websiteFiles.push('family-guide-data.js', 'family-guide-view.js', 'family-guide.css', 'guide-fonts/outfit-latin-wght-normal.woff2', 'guide-fonts/dm-sans-latin-wght-normal.woff2');
websiteFiles.push('kids.html','kid-playsets.js','kid-village.js','family-media-drafts.js','christmas-memory-capture.js','christmas-memory-exports.js','christmas-memories.js','christmas-memories.css','kid-village.css','kid-tracker.js','tracker-destinations.js','kid-tracker.css',...(await readdir('kid-art')).filter(name=>/^[a-z-]+\.(?:webp|svg)$/.test(name)).map(name=>'kid-art/'+name));
websiteFiles.push('surprise-workshop.css', 'hunt-capture.css','hunt-capture-drafts.js','hunt-play.css');
websiteFiles.push('mega-ui.js','mega-finale.css','hunt-print.html', 'hunt-print.js','hunt-worksheet.js','hunt-moments.css','hunt-moments.js');
websiteFiles.push('mega-hunt-picker-upgrade.js','christmas-plans.js','christmas-plans.css','near-planner.js','tradition-tools.js','tradition-catalog.js','tradition-planners.js',...(await readdir('christmas-plans-art')).filter(name=>/^activity-\d+\.webp$/.test(name)).map(name=>'christmas-plans-art/'+name));
for (const file of websiteFiles) {
  const destination = join('public', file);
  if (await exists(file)) {
    await mkdir(dirname(destination), { recursive: true });
    await copyFile(file, destination);
    console.log(`Website: ${file} → public/${file}`);
  } else if (await exists(destination)) {
    console.log(`Website already in public/: ${file}`);
  } else {
    throw Error(`Missing ${file}. Upload it to the main GitHub repository folder.`);
  }
}

// Bundle pure award rules with the classic deferred script for both pages.
const rules=(await readFile('mega-rules.js','utf8')).replace(/^export /gm,'');
await writeFile('public/mega-ui.js','(()=>{\n'+rules+'\n'+await readFile('mega-ui.js','utf8')+'\n})();');
// The SQL file was uploaded to the root; put a copy where Wrangler expects it.
for (const migration of ['0001_multifamily.sql', '0002_account_security.sql', '0003_shared_hunts.sql', '0004_hunt_photos.sql', '0005_hunt_hq.sql', '0006_hunt_collections.sql', '0007_kid_sessions.sql','0008_christmas_moments.sql','0009_hunt_captures.sql','0010_family_access.sql','0011_hunt_capture_captions.sql','0012_hunt_legacy_photo_social.sql','0013_calendar_links.sql','0014_mega_finales.sql','0015_wonder_family_sync.sql']) {
  if (await exists(migration)) {
    await mkdir('migrations', { recursive: true });
    await copyFile(migration, join('migrations', migration));
    console.log(`Database migration copied: ${migration}`);
  }
}

for (const file of artworkFiles) {
  const destination = join('public', file);
  if (await exists(destination)) continue;
  if (await exists(file)) {
    await mkdir(dirname(destination), { recursive: true });
    await copyFile(file, destination);
    console.log(`Artwork: ${file} → public/${file}`);
    continue;
  }
  const response = await fetch(originalRepository + file).catch(error => {
    throw Error(`Could not download artwork ${file}: ${error.message}`);
  });
  if (!response.ok) throw Error(`Cannot download artwork ${file} (HTTP ${response.status}).`);
  await mkdir(dirname(destination), { recursive: true });
  await writeFile(destination, new Uint8Array(await response.arrayBuffer()));
  console.log(`Downloaded artwork: ${file}`);
}
// Optional family-chosen Christmas lights hunt photos. Upload JPG/PNG/WebP
// directly to hunt-images/ in GitHub. Every deployment picks up new files,
// without hard-coding individual image names into the application.
await mkdir('public/hunt-images', { recursive: true });
const imageMap = {};
if (await exists('hunt-images')) {
  const names = (await readdir('hunt-images')).sort();
  for (const name of names) {
    const match = name.match(/^(.+)\.(webp|png|jpe?g)$/i);
    if (!match) continue; // Ignore notes, hidden files, and unsupported formats.
    // GitHub photo filenames may have spaces and capital letters. Normalize
    // their published names so the app still matches the clue automatically.
    const key = match[1].toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    if (!key || key.length > 100) continue;
    const publishedName = `${key}.${match[2].toLowerCase()}`;
    if (imageMap[key]) {
      console.warn(`Hunt image ${name} skipped: ${key} already has a photo. Remove the old extension first.`);
      continue;
    }
    await copyFile(join('hunt-images', name), join('public/hunt-images', publishedName));
    imageMap[key] = `./hunt-images/${publishedName}`;
    console.log(`Hunt photo: ${name} → public/hunt-images/${publishedName}`);
  }
}
await writeFile('public/hunt-images/manifest.json', JSON.stringify(imageMap, null, 2));
console.log(`Santa HQ hunt photos ready: ${Object.keys(imageMap).length} optional images.`);

console.log('Santa HQ website assets prepared. Ready for Wrangler deployment.');

// Serve the OCR engine locally, never a remote worker or language model.
await mkdir('public/scan',{recursive:true});
for(const source of ['tesseract.js/dist/tesseract.min.js','tesseract.js/dist/worker.min.js',
 'tesseract.js/dist/tesseract.min.js.LICENSE.txt','tesseract.js/dist/worker.min.js.LICENSE.txt',
 'tesseract.js/LICENSE.md','tesseract.js-core/LICENSE','tesseract.js-core/tesseract-core-lstm.wasm.js',
 '@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz']){
 await copyFile(join(process.env.HQ_REVIEW_MODULES||'node_modules',source),'public/scan/'+source.split('/').pop());
}

