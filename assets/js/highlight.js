// 极简 Python 语法高亮（自包含，无第三方依赖）
const KEYWORDS = new Set([
  'False','None','True','and','as','assert','async','await','break','class','continue',
  'def','del','elif','else','except','finally','for','from','global','if','import','in',
  'is','lambda','nonlocal','not','or','pass','raise','return','try','while','with','yield',
  'match','case'
]);
const BUILTINS = new Set([
  'abs','all','any','bool','bytes','callable','chr','dict','dir','divmod','enumerate','eval',
  'filter','float','format','frozenset','getattr','hasattr','hash','help','hex','id','input',
  'int','isinstance','issubclass','iter','len','list','map','max','min','next','object','oct',
  'open','ord','pow','range','repr','reversed','round','set','setattr','slice','sorted','str',
  'sum','super','tuple','type','vars','zip','Exception','ValueError','TypeError','KeyError',
  'IndexError','StopIteration','AttributeError','AssertionError','RuntimeError','self','cls'
]);

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function highlightPython(src) {
  let out = '';
  let i = 0;
  const n = src.length;

  while (i < n) {
    const ch = src[i];

    // 注释
    if (ch === '#') {
      const end = src.indexOf('\n', i);
      const stop = end === -1 ? n : end;
      out += `<span class="tok-cm">${esc(src.slice(i, stop))}</span>`;
      i = stop;
      continue;
    }

    // 字符串（含前缀与三引号）
    if (ch === '"' || ch === "'") {
      const r = readString(src, i);
      out += `<span class="tok-st">${esc(r.text)}</span>`;
      i = r.end;
      continue;
    }

    // 标识符（可能带字符串前缀 r/b/f/u）
    if (/[A-Za-z_]/.test(ch)) {
      let j = i;
      while (j < n && /[A-Za-z0-9_]/.test(src[j])) j++;
      const word = src.slice(i, j);

      if (/^(r|b|f|u|rb|br|fr|rf)$/i.test(word) && j < n && (src[j] === '"' || src[j] === "'")) {
        const r = readString(src, i);
        out += `<span class="tok-st">${esc(r.text)}</span>`;
        i = r.end;
        continue;
      }

      // 装饰器
      if (word === 'def' || word === 'class') {
        out += `<span class="tok-kw">${word}</span>`;
        i = j;
        // 紧跟的函数名/类名
        let k = j;
        while (k < n && /\s/.test(src[k])) k++;
        if (src[k] === '@') { // 正常不会出现，跳过
          continue;
        }
        let m = k;
        while (m < n && /[A-Za-z0-9_]/.test(src[m])) m++;
        if (m > k) {
          out += `<span class="tok-fn">${esc(src.slice(k, m))}</span>`;
          i = m;
        }
        continue;
      }

      if (KEYWORDS.has(word)) {
        out += `<span class="tok-kw">${word}</span>`;
        i = j;
        continue;
      }
      if (word === 'True' || word === 'False' || word === 'None') {
        out += `<span class="tok-kw">${word}</span>`;
        i = j;
        continue;
      }
      if (BUILTINS.has(word)) {
        out += `<span class="tok-bi">${word}</span>`;
        i = j;
        continue;
      }
      // 函数调用
      let k = j;
      while (k < n && (src[k] === ' ' || src[k] === '\t')) k++;
      if (src[k] === '(') out += `<span class="tok-fn">${esc(word)}</span>`;
      else out += esc(word);
      i = j;
      continue;
    }

    // 数字
    if (/[0-9]/.test(ch) || (ch === '.' && /[0-9]/.test(src[i + 1] || ''))) {
      let j = i;
      while (j < n && /[0-9a-fA-FxXbBoO_j.]/.test(src[j])) {
        if (src[j] === '.' && !/[0-9]/.test(src[j + 1] || '')) break;
        j++;
      }
      out += `<span class="tok-nu">${esc(src.slice(i, j))}</span>`;
      i = j;
      continue;
    }

    // 运算符
    if (/[+\-*/%=<>!&|^~@]/.test(ch)) {
      out += `<span class="tok-op">${esc(ch)}</span>`;
      i++;
      continue;
    }

    out += esc(ch);
    i++;
  }
  return out;
}

function readString(src, start) {
  let i = start;
  // 跳过前缀
  while (i < src.length && /[A-Za-z]/.test(src[i])) i++;
  const quote = src[i];
  const triple = src.slice(i, i + 3) === quote.repeat(3);
  const q = triple ? quote.repeat(3) : quote;
  i += q.length;
  while (i < src.length) {
    if (src[i] === '\\') { i += 2; continue; }
    if (src.slice(i, i + q.length) === q) { i += q.length; break; }
    i++;
  }
  return { text: src.slice(start, i), end: i };
}
