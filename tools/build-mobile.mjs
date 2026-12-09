import { cp, mkdir, rm } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const out = resolve(root, 'www');

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
for (const name of ['index.html', 'assets', 'content', 'LICENSE', 'manifest.webmanifest', 'sw.js', 'robots.txt', 'sitemap.xml']) {
  await cp(resolve(root, name), resolve(out, name), { recursive: true });
}
console.log(`mobile web assets ready: ${out}`);
