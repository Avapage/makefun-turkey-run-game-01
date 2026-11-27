// Retake the screenshots in screenshots/ from the game itself: bundle
// the game's modules into one classic script (headless Chrome in this
// sandbox cannot reach localhost, and file:// pages refuse ES-module
// imports), open each ?shot= scene from that bundle as a file:// URL,
// wait for window.__shotReady, and save a JPEG. The shots are real
// renders of the game's own code, staged by its autopilot (game/src/shots.js).
// Run: node take-shots.mjs
import { readFile, stat } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from '/home/hatch/workspace/ava-terminal/tools/node_modules/puppeteer/lib/puppeteer/puppeteer.js';
import { bundleGame } from './bundle-for-shots.mjs';

const here = fileURLToPath(new URL('.', import.meta.url));
const gameDir = resolve(here, 'game');
const shotsDir = resolve(here, 'screenshots');
const shotHtml = resolve(here, '.shot', 'index.html');
const shots = JSON.parse(await readFile(join(here, 'shots.json'), 'utf8'));

await bundleGame(gameDir, shotHtml);

const browser = await puppeteer.launch({
  pipe: true,
  headless: true,
  args: ['--no-sandbox', '--disable-gpu', '--ignore-certificate-errors', '--allow-file-access-from-files'],
});
const page = await browser.newPage();
await page.setViewport({ width: 960, height: 540, deviceScaleFactor: 1 });
page.on('pageerror', (err) => console.error('page error:', err.message));
page.on('console', (msg) => { if (msg.type() === 'error') console.error('console:', msg.text()); });

for (const shot of shots) {
  await page.goto(`file://${shotHtml}#${shot.query.slice(1)}`, { waitUntil: 'domcontentloaded' });
  // A same-file hash change is a fragment navigation, not a reload, so
  // force one: the shot scene is picked when the script boots.
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForFunction('window.__shotReady === true', { timeout: 30000 });
  const out = join(shotsDir, shot.name);
  await page.screenshot({ path: out, type: 'jpeg', quality: 85 });
  const size = (await stat(out)).size;
  console.log(`${shot.name} (${shot.query}): ${size} bytes${size > 262144 ? '  OVER 256 KiB!' : ''}`);
}
await browser.close();
console.log('done');
