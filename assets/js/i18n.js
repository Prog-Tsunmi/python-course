/* 静态多语言层：语言包在构建时固化，运行时不访问翻译接口。 */
export const LANGS = {
  zh: { label: '中文', html: 'zh-CN', locale: 'zh_CN' },
  en: { label: 'English', html: 'en', locale: 'en_US' },
  fr: { label: 'Français', html: 'fr', locale: 'fr_FR' },
  es: { label: 'Español', html: 'es', locale: 'es_ES' },
  yue: { label: '粵語', html: 'yue-HK', locale: 'zh_HK' },
};

const CJK = /[\u3400-\u9fff]/;
const SKIP_TAGS = new Set(['PRE', 'CODE', 'SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'KBD', 'SAMP']);
const SKIP_CLASSES = new Set(['cb-out', 'ed-out', 'ed-area']);
const ATTRS = ['title', 'aria-label', 'placeholder', 'alt'];

let current = 'zh';
let dict = null;
let observer = null;

function pickLang() {
  const q = new URLSearchParams(location.search).get('lang');
  if (q && LANGS[q]) return q;
  try {
    const saved = localStorage.getItem('pycourse.lang');
    if (saved && LANGS[saved]) return saved;
  } catch (_) {}
  return 'zh';
}


const DYNAMIC = {
  en: {
    brand: 'Python from Zero',
    locked: (t) => `「${t}」 is locked`,
    tasks: (t, n) => `Complete the ${n} exercises in 《${t}》 to unlock this lesson automatically.`,
    read: (t) => `Read 《${t}》 and mark it completed to unlock this lesson.`,
    first: () => 'Complete the previous lesson to unlock this one.',
    exam: (t, n) => `Pass all ${n} lessons in 《${t}》 to unlock this exam automatically. You can also switch to Free or Review mode to try it early.`,
    examAll: (n) => `Pass all ${n} lessons to unlock this exam automatically. You can also switch to Free or Review mode to try it early.`,
    examBadge: (t, n) => `🔒 ${t}: pass all ${n} lessons`,
    examBadgeAll: (n) => `🔒 Pass all ${n} lessons`, 
  },
  fr: {
    brand: 'Python pour débutants',
    locked: (t) => `« ${t} » est verrouillé`,
    tasks: (t, n) => `Terminez les ${n} exercices de « ${t} » pour débloquer cette leçon automatiquement.`,
    read: (t) => `Lisez « ${t} » et marquez-la comme terminée pour débloquer cette leçon.`,
    first: () => 'Terminez la leçon précédente pour débloquer celle-ci.',
    exam: (t, n) => `Terminez les ${n} leçons de « ${t} » pour débloquer cet examen. Vous pouvez aussi passer en mode Libre ou Révision pour l’essayer plus tôt.`,
    examAll: (n) => `Terminez les ${n} leçons pour débloquer cet examen. Vous pouvez aussi passer en mode Libre ou Révision pour l’essayer plus tôt.`,
    examBadge: (t, n) => `🔒 ${t} : réussir les ${n} leçons`,
    examBadgeAll: (n) => `🔒 Réussir les ${n} leçons`,
  },
  es: {
    brand: 'Python desde cero',
    locked: (t) => `«${t}» está bloqueado`,
    tasks: (t, n) => `Completa los ${n} ejercicios de «${t}» para desbloquear esta lección automáticamente.`,
    read: (t) => `Lee «${t}» y márcala como completada para desbloquear esta lección.`,
    first: () => 'Completa la lección anterior para desbloquear esta.',
    exam: (t, n) => `Completa las ${n} lecciones de «${t}» para desbloquear este examen. También puedes cambiar al modo Libre o Repaso para probarlo antes.`,
    examAll: (n) => `Completa las ${n} lecciones para desbloquear este examen. También puedes cambiar al modo Libre o Repaso para probarlo antes.`,
    examBadge: (t, n) => `🔒 ${t}: supera las ${n} lecciones`,
    examBadgeAll: (n) => `🔒 Supera las ${n} lecciones`,
  },
  yue: {
    brand: '由零開始學 Python',
    locked: (t) => `《${t}》未解鎖`,
    tasks: (t, n) => `做埋《${t}》嘅 ${n} 道練習，就會自動解鎖呢一節。`,
    read: (t) => `讀完《${t}》並撳「標記本節已完成」，就會解鎖呢一節。`,
    first: () => '完成上一節就可以解鎖。',
    exam: (t, n) => `《${t}》全部 ${n} 節通關後自動解鎖；亦可以切去自由版／複習版提早體驗。`,
    examAll: (n) => `全部 ${n} 節通關後自動解鎖；亦可以切去自由版／複習版提早體驗。`,
    examBadge: (t, n) => `🔒 ${t}：全部 ${n} 節通關後解鎖`,
    examBadgeAll: (n) => `🔒 全部 ${n} 節通關後解鎖`,
  },
};

function dynamicText(s) {
  const rules = DYNAMIC[current];
  if (!rules) return null;
  let m;
  if ((m = s.match(/^《(.+)》还没解锁$/))) return rules.locked(t(m[1]));
  if ((m = s.match(/^先把《(.+)》的 (\d+) 道练习做完，就会自动解锁这一节。$/))) return rules.tasks(t(m[1]), m[2]);
  if ((m = s.match(/^先读完《(.+)》并点「标记本节已完成」，就会解锁这一节。$/))) return rules.read(t(m[1]));
  if (s === '完成上一节即可解锁。') return rules.first();
  if ((m = s.match(/^《(.+)》全部 (\d+) 节通关后自动解锁；也可以切到自由版\/复习版提前体验。$/))) return rules.exam(t(m[1]), m[2]);
  if ((m = s.match(/^全部 (\d+) 节通关后自动解锁；也可以切到自由版\/复习版提前体验。$/))) return rules.examAll(m[1]);
  if ((m = s.match(/^(.+) · 小白学 Python · (.+)$/))) return `${t(m[1])} · ${rules.brand} · ${t(m[2])}`;
  if ((m = s.match(/^(.+) · 小白学 Python$/))) return `${t(m[1])} · ${rules.brand}`;
  if ((m = s.match(/^🔒 (.+) 全部 (\d+) 节通关后解锁$/))) return rules.examBadge(t(m[1]), m[2]);
  if ((m = s.match(/^🔒 全部 (\d+) 节通关后解锁$/))) return rules.examBadgeAll(m[1]);
  return null;
}

function plain(s) {
  return String(s || '').replace(/\s+/g, ' ').trim();
}

export function t(text) {
  if (!dict || !text) return text;
  const key = plain(text);
  const dyn = dynamicText(key);
  if (dyn) return dyn;
  if (!key || !CJK.test(key)) return text;
  return dict[key] || text;
}

function localizeNode(node) {
  if (!dict || !node || node.nodeType !== 3) return false;
  const raw = node.nodeValue;
  if (!raw || !CJK.test(raw)) return false;
  const lead = raw.match(/^\s*/)[0];
  const trail = raw.match(/\s*$/)[0];
  const core = raw.slice(lead.length, raw.length - trail.length);
  const dyn = dynamicText(plain(core));
  if (dyn) {
    node.nodeValue = lead + dyn + trail;
    return true;
  }
  const next = dict[plain(core)];
  if (!next) {
    if (!window.__i18nMissing) window.__i18nMissing = new Set();
    if (plain(core).length < 400) window.__i18nMissing.add(plain(core));
    return false;
  }
  if (next === core) return false;
  let val = lead + next + trail;
  if (current !== 'zh' && current !== 'yue') {
    const prev = node.previousSibling;
    const isLatinStart = /^[A-Za-zÀ-ÿ0-9‘“¿¡]/u.test(next);
    if (prev && prev.nodeType === 1 && isLatinStart && !lead) val = ' ' + val;
    const nxt = node.nextSibling;
    const isLatinEnd = /[A-Za-zÀ-ÿ0-9.,;:!?…»”’]$/u.test(next);
    if (nxt && nxt.nodeType === 1 && isLatinEnd && !trail) val = val + ' ';
  }
  node.nodeValue = val;
  return true;
}

function localizeAttrs(el) {
  if (!dict) return;
  for (const name of ATTRS) {
    const val = el.getAttribute && el.getAttribute(name);
    if (!val || !CJK.test(val)) continue;
    const next = dict[plain(val)];
    if (next) el.setAttribute(name, next);
  }
}

function skipped(el) {
  if (!el || el.nodeType !== 1) return true;
  if (SKIP_TAGS.has(el.tagName)) return true;
  for (const c of SKIP_CLASSES) if (el.classList && el.classList.contains(c)) return true;
  return false;
}

export function localizeDOM(root) {
  if (!dict || !root) return;
  if (root.nodeType === 1 && skipped(root)) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {
    acceptNode(node) {
      if (node.nodeType === 1) {
        if (skipped(node)) return NodeFilter.FILTER_REJECT;
        localizeAttrs(node);
        return NodeFilter.FILTER_SKIP;
      }
      return NodeFilter.FILTER_ACCEPT;
    },
  });
  while (walker.nextNode()) localizeNode(walker.currentNode);
}

function localizeTitle() {
  if (!dict) return;
  const key = plain(document.title);
  const dyn = dynamicText(key);
  if (dyn) { document.title = dyn; return; }
  const next = dict[key];
  if (next) document.title = next;
}

let pending = new Set();
let scheduled = false;
function schedule(root) {
  pending.add(root || document.body);
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(() => {
    scheduled = false;
    const roots = [...pending];
    pending.clear();
    roots.forEach(r => localizeDOM(r));
    localizeTitle();
  });
}

export function setupLocalizer() {
  localizeDOM(document.body);
  localizeTitle();
  const mo = new MutationObserver(muts => {
    for (const m of muts) {
      if (m.type === 'characterData') {
        if (!skipped(m.target.parentElement)) schedule(m.target.parentElement || document.body);
      } else {
        for (const n of m.addedNodes) {
          if (n.nodeType === 1 && !skipped(n)) schedule(n);
          else if (n.nodeType === 3) schedule(n.parentElement || document.body);
        }
      }
    }
  });
  mo.observe(document.body, { childList: true, subtree: true, characterData: true });
  observer = mo;
}

export function applyMeta() {
  const cfg = LANGS[current];
  document.documentElement.lang = cfg.html;
  document.documentElement.dataset.lang = current;
  const og = document.querySelector('meta[property="og:locale"]');
  if (og) og.setAttribute('content', cfg.locale);
  const desc = document.querySelector('meta[name="description"]');
  if (desc) {
    const next = dict && dict[plain(desc.getAttribute('content'))];
    if (next) desc.setAttribute('content', next);
  }
  const ogTitle = document.querySelector('meta[property="og:title"]');
  if (ogTitle) {
    const next = dict && dict[plain(ogTitle.getAttribute('content'))];
    if (next) ogTitle.setAttribute('content', next);
  }
  const ogDesc = document.querySelector('meta[property="og:description"]');
  if (ogDesc) {
    const next = dict && dict[plain(ogDesc.getAttribute('content'))];
    if (next) ogDesc.setAttribute('content', next);
  }
  const apple = document.querySelector('meta[name="apple-mobile-web-app-title"]');
  if (apple) {
    const next = dict && dict[plain(apple.getAttribute('content'))];
    if (next) apple.setAttribute('content', next);
  }
}

export function languageHref(lang) {
  const u = new URL(location.href);
  if (lang === 'zh') u.searchParams.delete('lang');
  else u.searchParams.set('lang', lang);
  return u.pathname + u.search + u.hash;
}

export function bindLanguageSelect(el) {
  if (!el) return;
  el.value = current;
  el.addEventListener('change', () => {
    const lang = el.value;
    try { localStorage.setItem('pycourse.lang', lang); } catch (_) {}
    location.href = languageHref(lang);
  });
}

export async function initI18n() {
  current = pickLang();
  if (current !== 'zh') {
    const mod = await import(`../i18n/${current}.js`);
    dict = mod.default || mod;
  }
  applyMeta();
  bindLanguageSelect(document.getElementById('lang-select'));
  return current;
}

export function getLang() { return current; }
