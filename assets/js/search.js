/* 全站搜索：索引在构建期生成，这里只做本地匹配与面板交互，不访问网络接口。 */
import { t } from './i18n.js';

const INDEX_URL = './assets/search-index.json';
const MAX_RESULTS = 12;
const TYPE_LABEL = { c: '章节', s: '小节', q: '练习' };

let indexPromise = null;
let items = null;
let mounted = false;
let active = -1;
let results = [];

const els = {};

function loadIndex() {
  if (indexPromise) return indexPromise;
  indexPromise = fetch(INDEX_URL, { cache: 'force-cache' })
    .then(r => {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    })
    .then(data => {
      items = (data && data.items) || [];
      return items;
    })
    .catch(err => {
      indexPromise = null;
      throw err;
    });
  return indexPromise;
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// 命中片段高亮：在原文上定位，再分段转义，避免 & < 这类字符被转义后位置错位
function mark(text, q) {
  const src = String(text);
  if (!q) return esc(src);
  const idx = src.toLowerCase().indexOf(q.toLowerCase());
  if (idx < 0) return esc(src);
  return esc(src.slice(0, idx))
    + '<mark>' + esc(src.slice(idx, idx + q.length)) + '</mark>'
    + esc(src.slice(idx + q.length));
}

function score(item, q) {
  const title = item.title.toLowerCase();
  const text = (item.text || '').toLowerCase();
  const inTitle = title.indexOf(q);
  const inText = text.indexOf(q);
  if (inTitle < 0 && inText < 0) return 0;
  let s = 0;
  if (title === q) s = 100;
  else if (inTitle === 0) s = 80;
  else if (inTitle > 0) s = 60;
  if (inText >= 0) s += 25;
  if (s === 0) return 0;
  // 同分时练习比章节更贴近“想找某道题”的意图，给一点点权重
  if (item.t === 'q') s += 3;
  else if (item.t === 's') s += 2;
  return s;
}

function run(q) {
  const key = q.trim().toLowerCase();
  if (!key || !items) return [];
  const out = [];
  for (const item of items) {
    const s = score(item, key);
    if (s > 0) out.push({ item, s });
  }
  out.sort((a, b) => b.s - a.s);
  return out.slice(0, MAX_RESULTS).map(x => x.item);
}

function render(q) {
  results = run(q);
  active = results.length ? 0 : -1;
  if (!q.trim()) {
    els.list.innerHTML = `<p class="search-hint">${esc(t('输入关键词，搜索章节、小节或练习题'))}</p>`;
    return;
  }
  if (!results.length) {
    els.list.innerHTML = `<p class="search-empty">${esc(t('没有找到匹配内容'))}</p>`;
    return;
  }
  els.list.innerHTML = results.map((item, i) => {
    const meta = [t(TYPE_LABEL[item.t]), t(item.bn || '')].filter(Boolean).join(' · ');
    return `<button type="button" class="search-item${i === 0 ? ' is-active' : ''}" data-idx="${i}">
      <span class="search-item-main">
        <span class="search-item-title">${mark(item.title, q.trim())}</span>
        ${item.text ? `<span class="search-item-text">${mark(item.text, q.trim())}</span>` : ''}
      </span>
      <span class="search-item-meta">${esc(meta)}</span>
    </button>`;
  }).join('');
}

function highlight(i) {
  if (!els.list.children.length) return;
  const nodes = els.list.querySelectorAll('.search-item');
  nodes.forEach((n, k) => n.classList.toggle('is-active', k === i));
  active = i;
  const cur = nodes[i];
  if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: 'nearest' });
}

function jump(item) {
  if (!item) return;
  close();
  let hash;
  if (item.t === 'q') hash = `#/lesson/${item.ch}?task=${encodeURIComponent(item.id)}`;
  else if (item.t === 's') hash = `#/lesson/${item.ch}?sec=${encodeURIComponent(item.id)}`;
  else hash = `#/lesson/${item.id}`;
  if (location.hash === hash) window.dispatchEvent(new HashChangeEvent('hashchange'));
  else location.hash = hash;
}

function open() {
  if (!els.mask) build();
  els.mask.hidden = false;
  document.body.classList.add('search-open');
  els.input.value = '';
  els.input.focus();
  els.list.innerHTML = `<p class="search-hint">${esc(t('输入关键词，搜索章节、小节或练习题'))}</p>`;
  results = [];
  active = -1;
  loadIndex()
    .then(() => { if (els.mask && !els.mask.hidden && els.input.value.trim()) render(els.input.value); })
    .catch(() => {
      els.list.innerHTML = `<p class="search-empty">${esc(t('搜索索引加载失败，请刷新页面重试'))}</p>`;
    });
}

function close() {
  if (!els.mask) return;
  els.mask.hidden = true;
  document.body.classList.remove('search-open');
}

function build() {
  const mask = document.createElement('div');
  mask.className = 'search-mask';
  mask.hidden = true;
  mask.innerHTML = `<div class="search-box" role="dialog" aria-modal="true" aria-label="${esc(t('全站搜索'))}">
    <div class="search-bar">
      <span class="search-icon" aria-hidden="true">🔍</span>
      <input class="search-input" type="search" autocomplete="off" spellcheck="false"
        placeholder="${esc(t('搜索章节、小节或练习题'))}" aria-label="${esc(t('全站搜索'))}">
      <button type="button" class="search-close" data-search-close aria-label="${esc(t('关闭'))}">Esc</button>
    </div>
    <div class="search-list" role="listbox"></div>
    <div class="search-foot"><span>↑↓ 选择 · Enter 打开 · Esc 关闭</span><span class="search-count"></span></div>
  </div>`;
  document.body.appendChild(mask);

  els.mask = mask;
  els.input = mask.querySelector('.search-input');
  els.list = mask.querySelector('.search-list');
  els.count = mask.querySelector('.search-count');

  mask.addEventListener('click', e => {
    if (e.target === mask || e.target.closest('[data-search-close]')) close();
    const item = e.target.closest('.search-item');
    if (item) jump(results[Number(item.dataset.idx)]);
  });

  els.input.addEventListener('input', () => {
    render(els.input.value);
    if (els.count) els.count.textContent = results.length ? `${results.length}` : '';
  });

  els.input.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); if (results.length) highlight((active + 1) % results.length); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); if (results.length) highlight((active - 1 + results.length) % results.length); }
    else if (e.key === 'Enter') { e.preventDefault(); jump(results[active]); }
  });

  mask.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); close(); } });

  document.addEventListener('keydown', e => {
    const cmdK = (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k';
    if (!cmdK) return;
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target && e.target.isContentEditable)) return;
    e.preventDefault();
    if (els.mask && !els.mask.hidden) close(); else open();
  });

  const trigger = document.getElementById('search-trigger');
  if (trigger) {
    trigger.addEventListener('click', open);
    trigger.hidden = false;
  }

  mounted = true;
}

export function initSearch() {
  if (mounted) return;
  build();
  // 空闲时预热索引，第一次按 ⌘K 就不用等网络
  if ('requestIdleCallback' in window) requestIdleCallback(() => loadIndex().catch(() => {}), { timeout: 4000 });
  else setTimeout(() => loadIndex().catch(() => {}), 2500);
}