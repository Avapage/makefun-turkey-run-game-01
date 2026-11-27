// Bundle the game's modules into one classic script for a file://
// screenshot: headless Chrome in this sandbox cannot reach localhost,
// and file:// pages refuse ES-module imports, so the nine modules are
// concatenated (dependency order, import/export lines stripped) and
// inlined into a copy of index.html. The shipped game keeps its modules.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const ORDER = [
  'config.js', 'rng.js', 'input.js', 'audio.js', 'art.js',
  'world.js', 'render.js', 'shots.js', 'main.js',
];

export async function bundleGame(gameDir, outHtml) {
  let bundle = '';
  for (const name of ORDER) {
    let src = await readFile(join(gameDir, 'src', name), 'utf8');
    src = src.replace(/^import\s+[^;]+;/gms, '');
    src = src.replace(/^export\s+/gm, '');
    bundle += `\n// ---- ${name} ----\n${src}`;
  }
  const index = await readFile(join(gameDir, 'index.html'), 'utf8');
  const html = index.replace(
    /<script[^>]*src="\.\/src\/main\.js"[^>]*><\/script>/,
    () => `<script>\n${bundle}\n</script>`,
  );
  if (html === index) throw new Error('main.js script tag not found in index.html');
  await mkdir(dirname(outHtml), { recursive: true });
  await writeFile(outHtml, html);
  return bundle;
}
