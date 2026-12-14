#!/usr/bin/env node
/* i18n 一致性门禁：
   1) tools/i18n-catalog.json 里的每个源串，都必须在五个语言包中有条目；
   2) 四种译文语言（en/fr/es/yue）的键集合必须完全一致，避免某一语言静默漏译。
   任何一条不通过即退出码 1，用于 CI 阻断合并。 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const LANGS = ['en', 'fr', 'es', 'yue'];

async function loadDict(lang) {
  const mod = await import(path.join(root, 'assets/i18n', `${lang}.js`));
  return mod.default || mod;
}

const catalog = new Set(JSON.parse(readFileSync(path.join(root, 'tools/i18n-catalog.json'), 'utf8')));
const dicts = {};
for (const lang of LANGS) dicts[lang] = await loadDict(lang);

let failed = 0;

for (const lang of LANGS) {
  const keys = new Set(Object.keys(dicts[lang]));
  const missing = [...catalog].filter((k) => !keys.has(k));
  if (missing.length) {
    failed++;
    console.error(`✗ ${lang}: 缺少 ${missing.length} 个源串 → ${JSON.stringify(missing.slice(0, 20))}`);
  }
  const empty = [...keys].filter((k) => typeof dicts[lang][k] === 'string' && dicts[lang][k].trim() === '');
  if (empty.length) {
    failed++;
    console.error(`✗ ${lang}: ${empty.length} 个条目译文为空 → ${JSON.stringify(empty.slice(0, 20))}`);
  }
}

const base = new Set(Object.keys(dicts.en));
for (const lang of LANGS.slice(1)) {
  const keys = new Set(Object.keys(dicts[lang]));
  const onlyHere = [...keys].filter((k) => !base.has(k));
  const onlyEn = [...base].filter((k) => !keys.has(k));
  if (onlyHere.length || onlyEn.length) {
    failed++;
    console.error(`✗ en ↔ ${lang} 键集合不一致：多出 ${JSON.stringify(onlyHere.slice(0, 10))}，缺少 ${JSON.stringify(onlyEn.slice(0, 10))}`);
  }
}

if (failed) {
  console.error(`\ni18n 一致性检查失败：${failed} 项`);
  process.exit(1);
}

for (const lang of LANGS) console.log(`${lang}: ${Object.keys(dicts[lang]).length} keys`);
console.log(`i18n 一致性检查通过：${LANGS.length} 种语言、catalog ${catalog.size} 条源串`);