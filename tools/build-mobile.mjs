import { cp, mkdir, rm, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const out = resolve(root, 'www');
const channel = process.env.BUILD_CHANNEL === 'beta' ? 'beta' : 'stable';

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
for (const name of ['index.html', 'assets', 'content', 'LICENSE', 'manifest.webmanifest', 'sw.js', 'robots.txt', 'sitemap.xml']) {
  await cp(resolve(root, name), resolve(out, name), { recursive: true });
}
await writeFile(resolve(out, 'assets/js/build-channel.js'), `window.__APP_CHANNEL__ = ${JSON.stringify(channel)};\n`);

const indexPath = resolve(out, 'index.html');
const marker = '<script type="module" src="assets/js/app.js"></script>';
const html = await readFile(indexPath, 'utf8');
if (!html.includes(marker)) throw new Error('index.html 缺少 app.js 入口');
await writeFile(indexPath, html.replace(marker, `<script src="assets/js/build-channel.js"></script>\n${marker}`));
console.log(`mobile web assets ready: ${out} (channel=${channel})`);
