// 轻量代码编辑器增强：行号、Tab 批量缩进、括号自动配对、回车继承缩进、Ctrl+/ 注释、运行耗时。
// 刻意不引入 CodeMirror 一类的完整编辑器，离线包和首屏体积都要为此让步。
const PAIRS = { '(': ')', '[': ']', '{': '}', '"': '"', "'": "'" };
const CLOSERS = new Set([')', ']', '}', '"', "'"]);
const COMMENT = '# ';

function lineStartOf(v, pos) { return v.lastIndexOf('\n', pos - 1) + 1; }
function lineEndOf(v, pos) {
  const i = v.indexOf('\n', pos);
  return i === -1 ? v.length : i;
}

function indentOf(line) {
  const m = line.match(/^[ \t]*/);
  return m ? m[0] : '';
}

export function renderGutter(gutter, value, caret) {
  if (!gutter) return;
  const lines = value.split('\n').length;
  const active = value.slice(0, caret).split('\n').length;
  let html = '';
  for (let i = 1; i <= lines; i++) {
    html += `<span class="${i === active ? 'is-active' : ''}">${i}</span>`;
  }
  if (gutter.dataset.count !== String(lines) || gutter.dataset.active !== String(active)) {
    gutter.innerHTML = html;
    gutter.dataset.count = String(lines);
    gutter.dataset.active = String(active);
  }
}

function setValue(ta, next, selStart, selEnd) {
  ta.value = next;
  ta.selectionStart = selStart;
  ta.selectionEnd = selEnd === undefined ? selStart : selEnd;
}

// Tab / Shift+Tab：选中多行时整体缩进或反缩进，单行时插入 4 个空格
function handleTab(ta, shift) {
  const v = ta.value;
  const s0 = ta.selectionStart;
  const s1 = ta.selectionEnd;
  const selMulti = v.slice(s0, s1).includes('\n');
  if (!selMulti && !shift) {
    setValue(ta, v.slice(0, s0) + '    ' + v.slice(s1), s0 + 4);
    return true;
  }
  const from = lineStartOf(v, s0);
  const to = lineEndOf(v, s1);
  const block = v.slice(from, to);
  const lines = block.split('\n');
  let removedFirst = 0;
  let removedTotal = 0;
  const nextLines = lines.map((l, idx) => {
    if (shift) {
      const m = l.match(/^[ \t]{1,4}/);
      if (!m) return l;
      if (idx === 0) removedFirst = m[0].length;
      removedTotal += m[0].length;
      return l.slice(m[0].length);
    }
    return '    ' + l;
  });
  const nextBlock = nextLines.join('\n');
  setValue(ta, v.slice(0, from) + nextBlock + v.slice(to),
    shift ? Math.max(from, s0 - removedFirst) : s0 + 4,
    shift ? Math.max(from, s1 - removedTotal) : s1 + (nextBlock.length - block.length));
  return true;
}

// 回车：继承当前行缩进；行尾是冒号时多缩进一级（Python 的常见写法）
function handleEnter(ta) {
  const v = ta.value;
  const s0 = ta.selectionStart;
  const s1 = ta.selectionEnd;
  const from = lineStartOf(v, s0);
  const line = v.slice(from, s0);
  const indent = indentOf(line);
  const trimmed = line.trimEnd();
  const extra = trimmed.endsWith(':') ? '    ' : '';
  const insert = '\n' + indent + extra;
  setValue(ta, v.slice(0, s0) + insert + v.slice(s1), s0 + insert.length);
  return true;
}

// 外部程序化改值（恢复草稿、重置代码）后刷新行号与字数
export function refreshGutter(ta, wrap) {
  const gutter = wrap && wrap.querySelector('.ed-gutter');
  const pos = wrap && wrap.querySelector('.ed-pos');
  renderGutter(gutter, ta.value, ta.selectionStart);
  if (pos) pos.textContent = `${ta.value.split('\n').length} 行 · ${ta.value.length} 字符`;
}

export function enhanceEditor(ta, wrap, opts = {}) {
  if (!ta || ta.dataset.enhanced === '1') return;
  ta.dataset.enhanced = '1';
  const gutter = wrap.querySelector('.ed-gutter');
  const tip = wrap.querySelector('.ed-tip');
  const pos = wrap.querySelector('.ed-pos');

  const sync = () => {
    renderGutter(gutter, ta.value, ta.selectionStart);
    if (pos) pos.textContent = `${ta.value.split('\n').length} 行 · ${ta.value.length} 字符`;
  };

  ta.addEventListener('input', sync);
  ta.addEventListener('click', sync);
  ta.addEventListener('keyup', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) sync();
  });
  ta.addEventListener('scroll', () => {
    if (gutter) gutter.scrollTop = ta.scrollTop;
  });

  ta.addEventListener('keydown', (e) => {
    if (e.isComposing) return; // 中文输入法组合中不拦截
    const v = ta.value;
    const s0 = ta.selectionStart;
    const s1 = ta.selectionEnd;

    if (e.key === 'Tab') {
      e.preventDefault();
      if (handleTab(ta, e.shiftKey)) { sync(); opts.onChange && opts.onChange(); }
      return;
    }

    if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      if (handleEnter(ta)) { sync(); opts.onChange && opts.onChange(); }
      return;
    }

    // Ctrl/Cmd + / ：整行注释切换
    if ((e.ctrlKey || e.metaKey) && (e.key === '/' || e.key === '?')) {
      e.preventDefault();
      const from = lineStartOf(v, s0);
      const to = lineEndOf(v, s1);
      const lines = v.slice(from, to).split('\n');
      const allCommented = lines.every(l => !l.trim() || l.trimStart().startsWith('#'));
      const nextLines = lines.map(l => {
        if (!l.trim()) return l;
        if (allCommented) return l.replace(/^(\s*)#\s?/, '$1');
        return l.replace(/^(\s*)/, `$1${COMMENT}`);
      });
      const nextBlock = nextLines.join('\n');
      setValue(ta, v.slice(0, from) + nextBlock + v.slice(to), from, from + nextBlock.length);
      sync();
      opts.onChange && opts.onChange();
      return;
    }

    // 自动配对：只在有选中内容或光标后为空/空白时补右半边，避免破坏已有代码
    if (PAIRS[e.key] && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const before = v[s0 - 1];
      if (e.key === '"' || e.key === "'") {
        if (before === '\\') return; // 转义场景不插手
        if (s0 !== s1) return;       // 选中替换交给原生行为
        if (before && /[\w\u4e00-\u9fa5]/.test(before)) return; // 标识符后不加引号
      }
      e.preventDefault();
      const inner = v.slice(s0, s1);
      const insert = e.key + inner + PAIRS[e.key];
      setValue(ta, v.slice(0, s0) + insert + v.slice(s1), s0 + 1, s0 + 1 + inner.length);
      sync();
      opts.onChange && opts.onChange();
      return;
    }

    // 输入右括号/引号时，如果后面正好是同一个字符，直接跳过而不是再插一个
    if (CLOSERS.has(e.key) && s0 === s1 && v[s0] === e.key) {
      e.preventDefault();
      setValue(ta, v, s0 + 1);
      sync();
      return;
    }

    // 退格：成对括号中间按退格一次删两个
    if (e.key === 'Backspace' && s0 === s1 && s0 > 0) {
      const left = v[s0 - 1];
      const right = v[s0];
      if (PAIRS[left] && PAIRS[left] === right) {
        e.preventDefault();
        setValue(ta, v.slice(0, s0 - 1) + v.slice(s0 + 1), s0 - 1);
        sync();
        opts.onChange && opts.onChange();
      }
      return;
    }

    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      if (opts.onSubmit) opts.onSubmit();
    }
  });

  sync();
}

// 运行耗时提示：超过 3 秒说明可能在等输入或卡住
export function showRunTime(wrap, ms) {
  let el = wrap.querySelector('.run-time');
  if (!el) {
    el = document.createElement('span');
    el.className = 'run-time';
    const foot = wrap.querySelector('.task-foot');
    if (foot) foot.appendChild(el);
  }
  const sec = (ms / 1000).toFixed(2);
  el.textContent = `⏱ ${sec}s`;
  const tip = wrap.querySelector('.ed-tip');
  if (tip) {
    tip.classList.toggle('is-slow', ms > 3000);
    tip.textContent = ms > 3000
      ? `执行用时 ${sec}s：超过 3 秒，可能在等待输入（input()）或循环过大`
      : '';
  }
}