// Downloads the demo photos once. Run with: npm run photos (also runs before npm run seed)
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SAMPLE_PHOTOS, SITE_PHOTOS } from './sample-photos.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const SAMPLES_DIR = path.resolve(here, '../../uploads/amostras');
const SITE_DIR = path.resolve(here, '../../../client/public/images');

async function download(url, target) {
  try {
    await fs.access(target);
    return 'skip';
  } catch {
    // not downloaded yet
  }
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  await fs.writeFile(target, Buffer.from(await res.arrayBuffer()));
  return 'ok';
}

async function run(list, dir) {
  await fs.mkdir(dir, { recursive: true });
  let failed = 0;
  for (const [file, url] of Object.entries(list)) {
    try {
      const status = await download(url, path.join(dir, file));
      if (status === 'ok') console.log(`[photos] ${path.relative(process.cwd(), path.join(dir, file))}`);
    } catch (err) {
      failed += 1;
      console.warn(`[photos] could not download ${file}: ${err.message}`);
    }
  }
  return failed;
}

const failed = (await run(SAMPLE_PHOTOS, SAMPLES_DIR)) + (await run(SITE_PHOTOS, SITE_DIR));
if (failed) console.warn(`[photos] ${failed} photo(s) missing. Listings will show "Sem foto" until you run npm run photos again.`);
else console.log('[photos] all demo photos are in place');
