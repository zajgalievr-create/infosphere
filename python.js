/* Infosphere: Python бөлігі. Кодты іске қосу (Pyodide), қателерді қазақша түсіндіру, кодты бояу. */
(() => {
'use strict';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- Python ---------- */
const Py = {
  w: null, ready: false, failed: false, waits: [], jobs: new Map(), n: 0,
  start() {
    if (this.w) return;
    this.ready = false; this.failed = false;
    try { this.w = new Worker('py-worker.js', { type: 'module' }); }
    catch (e) { this.failed = true; this.note(); return; }
    this.w.onmessage = e => {
      const d = e.data;
      if (d.type === 'ready') { this.ready = true; this.waits.splice(0).forEach(f => f()); this.note(); return; }
      if (d.type === 'fail') { this.failed = true; this.waits.splice(0).forEach(f => f()); this.note(); console.error(d.err); return; }
      const j = this.jobs.get(d.id); if (!j) return;
      this.jobs.delete(d.id); clearTimeout(j.t); j.res(d);
    };
    this.w.onerror = e => { console.error(e); this.failed = true; this.waits.splice(0).forEach(f => f()); this.note(); };
  },
  note() { document.querySelectorAll('.pyst').forEach(el => el.textContent = this.status()); },
  status() { return this.failed ? 'Python іске қосылмады. Бетті қайта ашып көр.' : this.ready ? 'Python дайын' : 'Python жүктелуде…'; },
  whenReady() { this.start(); return this.ready || this.failed ? Promise.resolve() : new Promise(r => this.waits.push(r)); },
  async run(code, stdin = [], ms = 6000) {
    if (this.failed) { this.w && this.w.terminate(); this.w = null; this.start(); }
    await this.whenReady();
    if (this.failed) return { ok: false, out: '', fail: true };
    const id = ++this.n;
    return new Promise(res => {
      const t = setTimeout(() => {
        this.jobs.delete(id); this.w.terminate(); this.w = null; this.ready = false; this.start();
        res({ ok: false, out: '', timeout: true, err: 'Уақыт бітті' });
      }, ms);
      this.jobs.set(id, { res, t });
      this.w.postMessage({ id, code, stdin });
    });
  }
};
const HINTS = {
  NameError: 'Мұндай атау жоқ. Айнымалы мен функцияның атын тексер: үлкен-кіші әріп маңызды.',
  SyntaxError: 'Жазылу қатесі. Жақша, тырнақша немесе қос нүкте (:) ұмытылған болуы мүмкін.',
  IndentationError: 'Шегініс дұрыс емес. Бір блоктағы жолдар бірдей шегіністе тұруы керек.',
  TabError: 'Шегіністе бос орын мен Tab араласып кеткен.',
  TypeError: 'Типтер сәйкес емес. Мысалы, мәтінге санды қосуға болмайды: int() немесе str() қолдан.',
  ValueError: 'Мән дұрыс емес. Мысалы, int("сәлем") санға айналмайды.',
  ZeroDivisionError: 'Нөлге бөлуге болмайды.',
  IndexError: 'Индекс шектен шықты. Тізім мен жолдың индексі 0-ден басталады.',
  KeyError: 'Сөздікте мұндай кілт жоқ.',
  AttributeError: 'Бұл типте мұндай әдіс жоқ.',
  EOFError: 'Бағдарлама берілгеннен көп input() оқып тұр.',
  FileNotFoundError: 'Мұндай файл жоқ. Атын тексер, немесе алдымен "w" режимінде жазып ал.',
  UnboundLocalError: 'Айнымалы функция ішінде мән алмай тұрып қолданылды. Параметр не global керек шығар.',
  RecursionError: 'Рекурсия тым тереңдеп кетті. Тоқтау шартын тексер.'
};
function pyErr(r) {
  if (r.fail) return { head: 'Python бұл құрылғыда іске қосылмады', hint: 'Интернетті тексеріп, бетті қайта ашып көр. Мәселе қайталанса, бізге хабарла.' };
  if (r.timeout) return { head: 'Код тым ұзақ орындалды', hint: 'Шексіз цикл болуы мүмкін. while шартын тексер.' };
  const t = String(r.err || '');
  const lines = t.split('\n').filter(s => s.trim());
  let ln = null; lines.forEach(s => { const m = s.match(/File "<code>", line (\d+)/); if (m) ln = +m[1]; });
  const last = lines[lines.length - 1] || t;
  const type = (last.match(/^(\w+(?:Error|Exception)?)\b/) || [])[1] || '';
  return { head: (ln ? ln + '-жолда: ' : '') + last, hint: HINTS[type] || '' };
}
const norm = s => String(s).replace(/\r/g, '').split('\n').map(x => x.replace(/\s+$/, '')).join('\n').replace(/\n+$/, '');
/* ---------- кодты бояу ---------- */
const KW = new Set('False None True and as assert break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield'.split(' '));
const BI = new Set('print input int float str len range list dict set tuple sum min max abs round sorted reversed enumerate zip map open bool type ord chr append split join'.split(' '));
function hl(code) {
  let o = '', i = 0; const s = code;
  while (i < s.length) {
    const c = s[i];
    if (c === '#') { let j = s.indexOf('\n', i); if (j < 0) j = s.length; o += `<span class="cm">${esc(s.slice(i, j))}</span>`; i = j; continue; }
    if (c === '"' || c === "'") { let j = i + 1; while (j < s.length && s[j] !== c && s[j] !== '\n') { if (s[j] === '\\') j++; j++; } j = Math.min(j + 1, s.length); o += `<span class="st">${esc(s.slice(i, j))}</span>`; i = j; continue; }
    if (/[0-9]/.test(c) && !/[\wа-яәғқңөұүһі]/i.test(s[i - 1] || '')) { let j = i; while (j < s.length && /[0-9.]/.test(s[j])) j++; o += `<span class="nu">${s.slice(i, j)}</span>`; i = j; continue; }
    if (/[A-Za-z_\u0400-\u04FF]/.test(c)) { let j = i; while (j < s.length && /[\w\u0400-\u04FF]/.test(s[j])) j++; const w = s.slice(i, j); o += KW.has(w) ? `<span class="kw">${w}</span>` : BI.has(w) ? `<span class="bi">${w}</span>` : esc(w); i = j; continue; }
    o += esc(c); i++;
  }
  return o;
}

/* Пернетақта үстіндегі ұсыныстар: Python сөздері және кодта бар атаулар */
const WORD = /[A-Za-z_\u0400-\u04FF][\w\u0400-\u04FF]*/g;
function suggest(code, caret) {
  const m = code.slice(0, caret).match(/[A-Za-z_\u0400-\u04FF][\w\u0400-\u04FF]*$/);
  if (!m) return { pre: '', list: [] };
  const pre = m[0], own = (code.slice(0, caret - pre.length) + ' ' + code.slice(caret)).match(WORD) || [];
  const all = [...new Set([...own, ...BI, ...KW])];
  return { pre, list: all.filter(w => w !== pre && w.startsWith(pre)).slice(0, 4) };
}

window.IPy = { Py, pyErr, norm, hl, suggest, esc };
})();
