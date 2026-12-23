/* Infosphere: ҰБТ Python. Негізгі қолданба. */
(() => {
'use strict';
const $ = s => document.querySelector(s);
const app = $('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const PL = window.PLANETS;
const VER = '0.3.0';

/* ---------- белгішелер ---------- */
const I = {
  fire: '<svg viewBox="0 0 24 24"><path fill="#ff8a3d" d="M12 2s5.5 5 5.5 10.5a5.5 5.5 0 0 1-11 0C6.5 10 8 8.5 8 8.5s0 3 2.2 3.3C10 7 12 5 12 2z"/><path fill="#ffc23c" d="M12 13s2.2 1.6 2.2 3.8a2.2 2.2 0 0 1-4.4 0c0-1.6 2.2-3.8 2.2-3.8z"/></svg>',
  fireOff: '<svg viewBox="0 0 24 24"><path fill="#4a4f86" d="M12 2s5.5 5 5.5 10.5a5.5 5.5 0 0 1-11 0C6.5 10 8 8.5 8 8.5s0 3 2.2 3.3C10 7 12 5 12 2z"/></svg>',
  fuel: '<svg viewBox="0 0 24 24"><rect x="4" y="5" width="12" height="16" rx="3" fill="#ff5b7f"/><rect x="6.5" y="8" width="7" height="4" rx="1.2" fill="#ffd0dc"/><path d="M16 9h2.2a1.8 1.8 0 0 1 1.8 1.8V17a1.5 1.5 0 0 1-3 0v-3" stroke="#ff5b7f" stroke-width="2" fill="none" stroke-linecap="round"/><rect x="7" y="2.5" width="6" height="3" rx="1" fill="#ff5b7f"/></svg>',
  xp: '<svg viewBox="0 0 24 24"><path fill="#ffd43b" d="m12 2 2.6 6.3 6.8.6-5.2 4.5 1.6 6.6L12 16.5 6.2 20l1.6-6.6L2.6 8.9l6.8-.6z"/></svg>',
  map: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><path d="M3.5 15.5c-1.5 2.6 4 3.4 9.2 1.7S22 11 20.5 8.5"/></svg>',
  code: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m8 7-5 5 5 5M16 7l5 5-5 5M13.5 4l-3 16"/></svg>',
  user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4.5 4-6.5 8-6.5s7 2 8 6.5"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="#06301d" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
  lock: '<svg viewBox="0 0 24 24" fill="none" stroke="#9aa1d6" stroke-width="2.4" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M7 4.5v15a1 1 0 0 0 1.5.9l12-7.5a1 1 0 0 0 0-1.8l-12-7.5A1 1 0 0 0 7 4.5z"/></svg>'
};
const ic = (k, cls = 'ic') => `<span class="${cls}">${I[k]}</span>`;
const logo = () => `<svg viewBox="0 0 120 120" aria-hidden="true"><rect width="120" height="120" rx="28" fill="#151838"/><path d="M26 40l22 20-22 20" fill="none" stroke="#4b8bf5" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(78 58) rotate(45)"><path d="M0-30c9 8 12 20 9 34H-9c-3-14 0-26 9-34z" fill="#eef0ff"/><circle cy="-10" r="4.5" fill="#4b8bf5"/><path d="M-9 0l-8 10 9-2zM9 0l8 10-9-2z" fill="#ff6b4a"/><path d="M-5 6h10l-5 14z" fill="#ffd43b"/></g><rect x="52" y="82" width="22" height="9" rx="4.5" fill="#ffd43b"/></svg>`;
const pito = s => `<div class="pp">${PITO[s] || PITO.idle}</div>`;
(() => { const st = document.createElement('style'); st.textContent = PITO_CSS; document.head.appendChild(st); })();

/* ---------- күй ---------- */
const KEY = 'infosphere.py.v1';
const MAXF = 5, REGEN = 20 * 60e3;
const today = (o = 0) => { const d = new Date(); d.setDate(d.getDate() - o); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
let S;
try { S = JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { S = null; }
S = Object.assign({ v: 1, seen: false, xp: 0, streak: 0, last: null, fuel: MAXF, fts: Date.now(), done: {}, sound: true, openAll: false, lessons: 0, perfect: 0, draft: '', play: 'print("Сәлем, Infosphere!")\n', playIn: '' }, S || {});
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
function regen() {
  if (S.fuel >= MAXF) { S.fts = Date.now(); return; }
  const n = Math.floor((Date.now() - S.fts) / REGEN);
  if (n > 0) { S.fuel = Math.min(MAXF, S.fuel + n); S.fts += n * REGEN; if (S.fuel >= MAXF) S.fts = Date.now(); save(); }
}
const nextFuelMin = () => Math.max(1, Math.ceil((REGEN - (Date.now() - S.fts)) / 60e3));
const streakAlive = () => S.last === today() || S.last === today(1);
const doneSet = id => S.done[id] || (S.done[id] = []);

/* ---------- мазмұн ---------- */
const CONTENT = {};
async function loadPlanet(id) {
  if (id in CONTENT) return CONTENT[id];
  if (!(window.CONTENT_READY || []).includes(id)) return (CONTENT[id] = null);
  try {
    const r = await fetch('content/' + id + '.txt', { cache: 'no-cache' });
    if (!r.ok) throw 0;
    const res = IFormat.parse(await r.text(), id + '.txt');
    if (res.errors.length) console.warn(id, res.errors);
    CONTENT[id] = res.errors.length ? null : res.planet;
  } catch (e) { CONTENT[id] = null; }
  return CONTENT[id];
}
const planetDone = id => { const p = CONTENT[id]; return !!p && doneSet(id).length >= p.lessons.length; };
function unlocked(i) { if (S.openAll || i === 0) return true; return planetDone(PL[i - 1].id); }
const curIndex = () => { for (let i = 0; i < PL.length; i++) if (!planetDone(PL[i].id)) return i; return PL.length - 1; };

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
function consoleHtml(r, label) {
  if (!r) return '';
  if (r.pending) return `<div class="console"><span class="lab">${label || 'Нәтиже'}</span>${esc(Py.ready ? 'Орындалуда…' : 'Python іске қосылуда… (бірінші рет 10–20 секунд)')}</div>`;
  if (r.ok) return `<div class="console"><span class="lab">${label || 'Нәтиже'}</span>${r.out ? esc(r.out.replace(/\n$/, '')) : '<i style="color:#6b7299">(ештеңе шықпады)</i>'}</div>`;
  const e = pyErr(r);
  return `<div class="console err"><span class="lab">${label || 'Нәтиже'}</span>${r.out ? esc(r.out) : ''}${esc(e.head)}${e.hint ? `<span class="hint">${esc(e.hint)}</span>` : ''}</div>`;
}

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
const codeBlock = c => `<pre class="code">${hl(c)}</pre>`;

/* ---------- дыбыс ---------- */
let AC;
function beep(kind) {
  if (!S.sound) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const notes = kind === 'ok' ? [660, 880] : kind === 'win' ? [523, 659, 784, 1046] : [220, 180];
    notes.forEach((f, k) => {
      const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + k * 0.09;
      o.type = kind === 'bad' ? 'sawtooth' : 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.12, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
      o.connect(g).connect(AC.destination); o.start(t); o.stop(t + 0.2);
    });
  } catch (e) {}
}
function toast(t) { const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2200); }

/* ---------- навигация ---------- */
let view = 'map', sheet = null, L = null, modal = null;
function go(v) { view = v; sheet = null; render(); window.scrollTo(0, 0); }

const topBar = () => {
  regen();
  return `<div class="top"><div class="brand">${logo()}<span>Info<b>sphere</b></span></div>
  <div class="chip" title="Күн сериясы">${ic(streakAlive() && S.streak ? 'fire' : 'fireOff')}${streakAlive() ? S.streak : 0}</div>
  <div class="chip" title="Жанармай">${ic('fuel')}${S.fuel}</div>
  <div class="chip" title="Тәжірибе ұпайы">${ic('xp')}${S.xp}</div></div>`;
};
const tabs = () => `<nav class="tabs"><div>${[['map', 'Карта', 'map'], ['play', 'Код алаңы', 'code'], ['profile', 'Профиль', 'user']].map(([v, t, k]) =>
  `<button data-go="${v}" class="${view === v ? 'on' : ''}">${ic(k)}${t}</button>`).join('')}</div></nav>`;

/* ---------- экрандар ---------- */
function obView() {
  return `<div class="ob"><div class="logo">${logo()}</div><h1>Info<b>sphere</b></h1>
  <p>ҰБТ-ның Python бөлімін нөлден үйренеміз. Қысқа түсіндірме, сосын бірден код жазып, іске қосасың.</p>
  ${pito('happy')}
  <p style="font-size:15px">Мен Питомын, жолда саған көмектесемін. 13 станция, әрқайсысы бір тақырып.</p>
  <div style="width:100%;max-width:360px;margin-top:10px"><button class="btn y" data-act="ob">Бастайық</button></div></div>`;
}

function mapView() {
  const ci = curIndex();
  const nodes = PL.map((p, i) => {
    const un = unlocked(i), done = planetDone(p.id), cur = i === ci;
    const dx = Math.round(Math.sin(i * 1.15) * 70);
    const c = CONTENT[p.id], tot = c ? c.lessons.length : 0, dn = doneSet(p.id).length;
    return `<div class="node ${un ? '' : 'lock'} ${cur ? 'cur' : ''}" style="--dx:${dx}px;--pc:${p.c}" data-i="${i}">
      ${cur ? `<div class="bub">${dn ? 'Жалғастыр' : 'Бастау'}</div>` : ''}
      <button class="st" data-planet="${i}" aria-label="${esc(p.name)}"><img src="img/st/${p.id}${cur ? '_a' : ''}.webp" alt="" loading="${i < 4 ? 'eager' : 'lazy'}">
      <span class="num">${i + 1}</span>${done ? `<span class="done">${I.check}</span>` : un ? '' : `<span class="lk">${I.lock}</span>`}</button>
      <div class="nm">${esc(p.name)}</div><div class="tp">${esc(p.topic)}</div>
      ${cur && tot ? `<div class="prog"><i style="width:${Math.round(dn / tot * 100)}%"></i></div>` : ''}
      ${cur ? `<div class="mpito" style="${dx > 0 ? 'left:-70px' : 'right:-70px'}">${PITO.idle}</div>` : ''}
    </div>`;
  }).join('');
  return topBar() + `<div class="map"><svg class="path" aria-hidden="true"></svg>${nodes}
    <div class="finale">Соңында «Үлкен ҰБТ» сынағы күтіп тұр</div></div>` + tabs() + (sheet ? sheetView() : '');
}
function drawPath() {
  const svg = $('.map svg.path'); if (!svg) return;
  const box = $('.map').getBoundingClientRect();
  const pts = [...document.querySelectorAll('.node button.st')].map(b => { const r = b.getBoundingClientRect(); return [r.left + r.width / 2 - box.left, r.top + r.height / 2 - box.top]; });
  const ci = curIndex();
  let d1 = '', d2 = '';
  pts.forEach((p, i) => { if (!i) return; const q = pts[i - 1], my = (q[1] + p[1]) / 2; const seg = `M${q[0]},${q[1]} C${q[0]},${my} ${p[0]},${my} ${p[0]},${p[1]}`; if (i <= ci) d1 += seg; else d2 += seg; });
  svg.innerHTML = `<path d="${d2}" stroke="#2b3170" stroke-width="6" fill="none" stroke-dasharray="2 14" stroke-linecap="round"/><path d="${d1}" stroke="#ffd43b" stroke-width="6" fill="none" stroke-dasharray="2 14" stroke-linecap="round" opacity=".8"/>`;
}

function sheetView() {
  const i = sheet.i, p = PL[i], c = CONTENT[p.id], un = unlocked(i);
  let body;
  if (!un) body = `<div class="soon">Бұл станция әзірге жабық. Алдыңғы станцияның босс сынағынан өт.</div>`;
  else if (!c) body = `<div class="soon">Бұл станцияның сабақтары дайындалып жатыр. Жақында ашылады.</div>`;
  else {
    const ds = doneSet(p.id);
    const next = c.lessons.findIndex((_, k) => !ds.includes(k));
    body = `<div class="lessons">${c.lessons.map((l, k) => {
      const d = ds.includes(k), cur = k === next, lock = !S.openAll && !d && !cur;
      return `<button class="les ${d ? 'done' : ''} ${cur ? 'cur' : ''} ${lock ? 'lock' : ''} ${l.boss ? 'boss' : ''}" ${lock ? 'disabled' : `data-les="${k}"`}>
        <span class="k">${d ? I.check : l.boss ? 'Б' : k + 1}</span><span>${esc(l.title)}<small>${l.boss ? 'Босс сынағы · 2 қатеге дейін болады' : l.items.length + ' тапсырма'}</small></span>
        ${cur ? '<span class="go">БАСТАУ</span>' : d ? '<span class="go" style="color:var(--mut)">Қайталау</span>' : ''}</button>`;
    }).join('')}</div>`;
  }
  return `<div class="scrim" data-act="closesheet"><div class="sheet" data-stop>
    <div class="sh-head"><img src="img/st/${p.id}_a.webp" alt=""><div><h2>${i + 1}. ${esc(p.name)}</h2><p>${esc(p.topic)}</p></div></div>${body}</div></div>`;
}

/* ---------- сабақ ---------- */
function startLesson(pid, k, custom) {
  regen();
  const planet = custom || CONTENT[pid]; const les = planet.lessons[k];
  if (S.fuel <= 0 && !custom) { go('nofuel'); return; }
  L = { pid, k, custom: !!custom, title: les.title, boss: les.boss, queue: les.items.map(it => ({ it, first: true })), pos: 0, total: les.items.filter(x => x.t !== 'brief').length || 1, okFirst: 0, mistakes: 0, st: null, fb: null };
  prepItem(); view = 'lesson'; sheet = null; render(); window.scrollTo(0, 0);
}
function prepItem() {
  const { it } = L.queue[L.pos];
  const st = { sel: [], val: '', fills: [], ord: [], runs: {}, code: it.code || '', stdin: '' };
  if (it.t === 'mc') st.opts = shuffle([...it.ok.map(t => ({ t, ok: true })), ...it.bad.map(t => ({ t, ok: false }))]);
  if (it.t === 'fill') { st.chips = shuffle([...it.ok, ...it.bad].map((t, n) => ({ t, n }))); st.fills = it.ok.map(() => null); }
  if (it.t === 'ord') { let sh; do sh = shuffle(it.lines.map((t, n) => ({ t, n }))); while (sh.length > 1 && sh.every((x, n) => x.n === n)); st.pool = sh; }
  if (it.t === 'code' && it.tests[0]) st.stdin = it.tests[0].in.join('\n');
  L.st = st; L.fb = null;
}
const KIND = { brief: 'Түсіндірме', mc: 'Дұрыс жауапты таңда', in: 'Жауапты жаз', fill: 'Бос орынды толтыр', ord: 'Ретін құрастыр', code: 'Код жаз', bug: 'Қатені тап' };

function lessonView() {
  const { it } = L.queue[L.pos], st = L.st;
  const done = L.pos, pct = Math.round(done / L.queue.length * 100);
  let b = `<div class="kind">${L.boss ? 'БОСС · ' : ''}${KIND[it.t]}${it.t === 'mc' && it.ok.length > 1 ? ' (бірнешеуі)' : ''}</div>`;
  const fin = !!L.fb;
  if (it.t === 'brief') {
    b += `<div class="brief"><div class="bp">${pito('think')}<div class="kind" style="margin:0 0 6px">Пито түсіндіреді</div></div>` + it.parts.map((p, n) => p.text !== undefined ? `<p>${esc(p.text)}</p>` :
      codeBlock(p.code) + (/input\s*\(/.test(p.code) ? `<div class="label">Енгізетін деректер (әр жолға бір мән)</div><textarea class="stdin" data-stdin="${n}" rows="2">${esc(st.runs['in' + n] ?? 'Әлия')}</textarea>` : '') +
      `<div class="runrow"><button class="btn sm g" data-run="${n}">${ic('play')} Іске қос</button></div>${consoleHtml(st.runs[n])}`).join('') + `</div>`;
  } else {
    if (it.q) b += `<p class="q">${esc(it.q)}</p>`;
    if (it.t === 'mc') {
      if (it.code) b += codeBlock(it.code);
      const mono = st.opts.some(o => /[()"=+*\/]|^\d/.test(o.t));
      b += `<div class="opts">${st.opts.map((o, n) => {
        const sel = st.sel.includes(n); let cls = sel ? 'sel' : '';
        if (fin) cls = o.ok ? 'right' : sel ? 'wrong' : '';
        return `<button class="opt ${mono ? 'mono' : ''} ${cls}" data-opt="${n}" ${fin ? 'disabled' : ''}><span class="key">${n + 1}</span><span>${esc(o.t)}</span></button>`;
      }).join('')}</div>`;
    }
    if (it.t === 'in') {
      if (it.code) b += codeBlock(it.code);
      b += `<input class="ans" id="ans" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Жауабың" value="${esc(st.val)}" ${fin ? 'disabled' : ''}>`;
    }
    if (it.t === 'fill') {
      let k = 0; const nx = st.fills.indexOf(null);
      const html = hl(it.code).replace(/_{3,}/g, () => {
        const n = k++, f = st.fills[n];
        let cls = f !== null ? 'f' : n === nx ? 'nx' : '';
        if (fin) cls = f !== null && st.chips[f].t === it.ok[n] ? 'right' : 'wrong';
        return `<span class="slot ${cls}" data-slot="${n}">${f !== null ? esc(st.chips[f].t) : '&nbsp;'}</span>`;
      });
      b += `<pre class="code fillc">${html}</pre><div class="chips">${st.chips.map((c, n) => `<button class="chipb ${st.fills.includes(n) ? 'used' : ''}" data-chip="${n}" ${fin ? 'disabled' : ''}>${esc(c.t)}</button>`).join('')}</div>`;
    }
    if (it.t === 'ord') {
      b += `<div class="ordbox">${st.ord.map((pi, n) => { const x = st.pool[pi]; const cls = fin ? (x.n === n ? 'right' : 'wrong') : ''; return `<button class="ln ${cls}" data-unord="${n}" ${fin ? 'disabled' : ''}>${hl(x.t)}</button>`; }).join('')}</div>
      <div class="pool">${st.pool.map((x, n) => `<button class="ln ${st.ord.includes(n) ? 'used' : ''}" data-ord="${n}" ${fin ? 'disabled' : ''}>${hl(x.t)}</button>`).join('')}</div>`;
    }
    if (it.t === 'bug') {
      b += `<div class="buglines">${it.code.split('\n').map((s, n) => {
        let cls = st.sel[0] === n + 1 ? 'sel' : ''; if (fin) cls = n + 1 === it.bugLine ? 'right' : st.sel[0] === n + 1 ? 'wrong' : '';
        return `<button class="bl ${cls}" data-bl="${n + 1}" ${fin ? 'disabled' : ''}><b>${n + 1}</b><span>${hl(s) || ' '}</span></button>`;
      }).join('')}</div>`;
    }
    if (it.t === 'code') {
      b += editorHtml(st.code, 'code', fin);
      const needIn = it.tests.some(t => t.in.length);
      if (needIn) b += `<div class="label">Енгізетін деректер (1-тесттен алынды, өзгертуге болады)</div><textarea class="stdin" id="stdin" rows="2">${esc(st.stdin)}</textarea>`;
      b += `<div class="runrow" style="margin-top:10px"><button class="btn sm ghost" data-act="runcode">${ic('play')} Іске қос</button><span class="pyst">${Py.status()}</span></div>${consoleHtml(st.runs.main)}`;
    }
  }
  let foot;
  if (it.t === 'brief') foot = `<button class="btn" data-act="next">Түсіндім</button>`;
  else foot = `<button class="btn g" data-act="check" ${canCheck(it, st) ? '' : 'disabled'}>${it.t === 'code' ? 'Тексеру' : 'Тексеру'}</button>`;
  return `<div class="lesson ${L.boss ? 'boss' : ''}"><div class="lbar ${L.boss ? 'boss' : ''}"><button class="x" data-act="quit" aria-label="Шығу">${I.x}</button><div class="bar"><i style="width:${pct}%"></i></div>
    <div class="chip">${ic('fuel')}${L.custom ? '∞' : S.fuel}</div></div><div class="body">${b}</div>${fin ? '' : `<div class="foot">${foot}<p class="kbd">${it.t === 'mc' || it.t === 'fill' ? '<kbd>1</kbd>–<kbd>9</kbd> таңдау · ' : ''}${it.t === 'code' || it.t === 'bug' ? '<kbd>Ctrl</kbd>+<kbd>Enter</kbd> тексеру · ' : '<kbd>Enter</kbd> тексеру · '}<kbd>Esc</kbd> шығу</p></div>`}</div>${L.fb ? fbView() : ''}`;
}
function editorHtml(code, id, dis) {
  const n = Math.max(code.split('\n').length, 6);
  return `<div class="editor"><div class="gut" id="gut-${id}">${Array.from({ length: n }, (_, k) => k + 1).join('\n')}</div><textarea id="ed-${id}" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" ${dis ? 'disabled' : ''}>${esc(code)}</textarea></div>
  <div class="keys">${['⇥', '(', ')', '"', ':', '=', '+', '-', '*', '/', '%', '[', ']', ',', "'", '<', '>', '#', '_'].map(k => `<button data-key="${esc(k)}" data-ed="${id}">${esc(k)}</button>`).join('')}</div>`;
}
function canCheck(it, st) {
  switch (it.t) {
    case 'mc': return st.sel.length > 0;
    case 'in': return st.val.trim().length > 0;
    case 'fill': return !st.fills.includes(null);
    case 'ord': return st.ord.length === st.pool.length;
    case 'bug': return st.sel.length === 1;
    case 'code': return st.code.trim().length > 0;
  }
  return true;
}
const normAns = s => s.trim().toLowerCase().replace(/\s+/g, ' ').replace(/[«»“”]/g, '"');
async function check() {
  const { it } = L.queue[L.pos], st = L.st;
  let ok = false, extra = '';
  if (it.t === 'mc') { const right = st.opts.map((o, n) => o.ok ? n : -1).filter(n => n >= 0); ok = right.length === st.sel.length && right.every(n => st.sel.includes(n)); if (!ok) extra = 'Дұрыс жауап: ' + it.ok.join(', '); }
  if (it.t === 'in') { ok = it.ok.some(a => normAns(a) === normAns(st.val)); if (!ok) extra = 'Дұрыс жауап: ' + it.ok[0]; }
  if (it.t === 'fill') { ok = st.fills.every((f, n) => st.chips[f].t === it.ok[n]); if (!ok) extra = 'Дұрыс: ' + it.ok.join(', '); }
  if (it.t === 'ord') ok = st.ord.every((pi, n) => st.pool[pi].n === n);
  if (it.t === 'bug') { ok = st.sel[0] === it.bugLine; if (!ok) extra = 'Қате ' + it.bugLine + '-жолда.'; }
  if (it.t === 'code') {
    st.checking = true; L.fb = null; render();
    const btn = document.querySelector('[data-act="check"]'); if (btn) { btn.disabled = true; btn.textContent = Py.ready ? 'Тексерілуде…' : 'Python іске қосылуда…'; }
    ok = true;
    for (let n = 0; n < it.tests.length; n++) {
      const t = it.tests[n], r = await Py.run(st.code, t.in);
      if (r.fail) { st.checking = false; st.runs.main = r; render(); return; }
      if (!r.ok) { ok = false; const e = pyErr(r); extra = { test: t, r, msg: e.head + (e.hint ? '\n' + e.hint : '') }; break; }
      if (norm(r.out) !== norm(t.out.join('\n'))) { ok = false; extra = { test: t, r }; break; }
    }
    st.checking = false;
  }
  const first = L.queue[L.pos].first;
  if (ok) { if (first) L.okFirst++; beep('ok'); }
  else {
    beep('bad'); L.mistakes++;
    if (!L.custom) { regen(); if (S.fuel >= MAXF) S.fts = Date.now(); S.fuel = Math.max(0, S.fuel - 1); save(); }
    if (!L.boss) L.queue.push({ it, first: false });
  }
  L.fb = { ok, extra };
  render();
}
function fbView() {
  const { it } = L.queue[L.pos], f = L.fb;
  const okT = ['Керемет!', 'Дұрыс!', 'Жарайсың!', 'Тамаша!'][Math.floor(Math.random() * 4)];
  let det = '';
  if (!f.ok && f.extra && typeof f.extra === 'object') {
    const t = f.extra.test, r = f.extra.r;
    det = `<div class="cmp">${t.in.length ? `<div class="console"><span class="lab">Енгізу</span>${esc(t.in.join('\n'))}</div>` : ''}
      <div class="console"><span class="lab">Күтілген нәтиже</span>${esc(t.out.join('\n'))}</div>
      ${f.extra.msg ? `<div class="console err"><span class="lab">Сенің кодың</span>${esc(f.extra.msg)}</div>` : `<div class="console err"><span class="lab">Сенің нәтижең</span>${r.out ? esc(norm(r.out)) : '(ештеңе шықпады)'}</div>`}</div>`;
  } else if (!f.ok && f.extra) det = `<p><b>${esc(f.extra)}</b></p>`;
  const outOfFuel = !f.ok && !L.custom && S.fuel <= 0;
  const bossFail = !f.ok && L.boss && L.mistakes > 2;
  return `<div class="fb ${f.ok ? 'ok' : 'bad'}"><div><div class="row">${pito(f.ok ? 'happy' : 'oops')}<div><h3>${f.ok ? okT : 'Қате кетті'}</h3>${it.ex && (!f.ok || it.t === 'code') ? `<p>${esc(it.ex)}</p>` : ''}</div></div>${det}
    <button class="btn ${f.ok ? 'g' : 'r'}" data-act="${outOfFuel ? 'nofuel' : bossFail ? 'bossfail' : 'next'}">Жалғастыру</button></div></div>`;
}
function next() {
  L.pos++;
  if (L.pos >= L.queue.length) return finish();
  prepItem(); render(); window.scrollTo(0, 0);
}
function finish() {
  const perfect = L.mistakes === 0;
  let xp = 0, newPlanet = false;
  if (!L.custom) {
    const ds = doneSet(L.pid), first = !ds.includes(L.k);
    xp = L.boss ? 30 : first ? 10 : 5; if (perfect) xp += 5;
    if (first) ds.push(L.k);
    S.xp += xp; S.lessons++; if (perfect) S.perfect++;
    if (S.last !== today()) { S.streak = S.last === today(1) ? S.streak + 1 : 1; S.last = today(); }
    newPlanet = L.boss && first;
    save();
  }
  beep('win');
  L.result = { xp, perfect, acc: Math.round(L.okFirst / L.total * 100), newPlanet };
  view = 'result'; render(); window.scrollTo(0, 0);
}
function resultView() {
  const r = L.result, p = PL.find(x => x.id === L.pid);
  if (r.newPlanet) {
    const ni = PL.indexOf(p) + 1, np = PL[ni];
    return `<div class="center"><img class="stim" src="img/st/${p.id}_a.webp" alt=""><h1>${esc(p.name)} станциясы бағындырылды!</h1>
      <p>${np ? `Келесі станция ашылды: ${esc(np.name)}` : 'Барлық станциялар бағындырылды!'}</p>
      <div class="stats"><div class="stat y"><b>+${r.xp}</b><span>ұпай</span></div><div class="stat g"><b>${r.acc}%</b><span>дәлдік</span></div><div class="stat o"><b>${S.streak}</b><span>күн сериясы</span></div></div>
      <div class="btns"><button class="btn y" data-go="map">Картаға</button></div></div>`;
  }
  return `<div class="center">${pito('happy')}<h1>${L.custom ? 'Сабақ аяқталды' : r.perfect ? 'Мінсіз өттің!' : 'Сабақ аяқталды!'}</h1><p>${esc(L.title)}</p>
    <div class="stats"><div class="stat y"><b>+${r.xp}</b><span>ұпай</span></div><div class="stat g"><b>${r.acc}%</b><span>дәлдік</span></div><div class="stat o"><b>${S.streak}</b><span>күн сериясы</span></div></div>
    <div class="btns"><button class="btn y" data-act="${L.custom ? 'backcheck' : 'aftermap'}">Жалғастыру</button></div></div>`;
}
function bossFailView() {
  return `<div class="center">${pito('oops')}<h1>Сәл қалды!</h1><p>Боссты жеңу үшін 2-ден көп қате жібермеу керек. Сабақтарды қайталап, қайта келіп көр.</p>
    <div class="btns"><button class="btn y" data-act="retryboss">Қайта көру</button><button class="btn ghost" data-go="map">Картаға</button></div></div>`;
}
function nofuelView() {
  regen();
  return `<div class="center">${pito('oops')}<h1>Жанармай таусылды</h1><p>Әр ${REGEN / 60e3} минут сайын 1 жанармай толады. Келесісіне ${nextFuelMin()} минут қалды. Бұл уақытта код алаңында жаттығып тұр.</p>
    <div class="stats"><div class="stat"><b>${S.fuel}/${MAXF}</b><span>жанармай</span></div></div>
    <div class="btns"><button class="btn y" data-go="play">Код алаңы</button><button class="btn ghost" data-go="map">Картаға</button></div></div>`;
}

/* ---------- код алаңы ---------- */
let playRun = null;
function playView() {
  return topBar() + `<div class="page"><h1>Код алаңы</h1>
    <div class="card" style="padding:12px">${editorHtml(S.play, 'play')}
    <div class="label">Енгізетін деректер (input() үшін, әр жолға бір мән)</div><textarea class="stdin" id="playin" rows="2">${esc(S.playIn)}</textarea>
    <div class="runrow" style="margin-top:12px"><button class="btn sm g" data-act="runplay">${ic('play')} Іске қос</button><span class="pyst">${Py.status()}</span></div>${consoleHtml(playRun)}</div>
    <div class="card"><h3>Кеңес</h3><p>Мұнда кез келген Python кодын жазып көре аласың. Жанармай жұмсалмайды.</p></div></div>` + tabs();
}

/* ---------- профиль және тексергіш ---------- */
function profileView() {
  const pd = PL.filter(p => planetDone(p.id)).length;
  return topBar() + `<div class="page"><h1>Профиль</h1>
    <div class="grid2" style="margin-bottom:12px"><div class="stat y"><b>${S.xp}</b><span>ұпай</span></div><div class="stat o"><b>${streakAlive() ? S.streak : 0}</b><span>күн сериясы</span></div>
    <div class="stat g"><b>${S.lessons}</b><span>сабақ өтілді</span></div><div class="stat"><b>${pd}/13</b><span>станция</span></div></div>
    <div class="card"><div class="toggle">Дыбыс<button class="sw ${S.sound ? 'on' : ''}" data-act="sound" aria-label="Дыбыс"></button></div>
    <div class="toggle">Барлық станция мен сабақты ашу (сынау үшін)<button class="sw ${S.openAll ? 'on' : ''}" data-act="openall" aria-label="Барлығын ашу"></button></div></div>
    ${installCard()}
    <div class="card"><h3>Сұрақ тексергіш</h3><p>Жазған сұрақтарыңды осында қойып, қатесін тексеріп, бірден ойнап көре аласың.</p><button class="btn sm y" data-go="checker">Тексергішті ашу</button></div>
    <div class="card"><h3>Прогресті өшіру</h3><p>Барлық ұпай мен ашылған станциялар өшеді.</p><button class="btn sm r" data-act="askreset">Өшіру</button></div>
    <p class="pyst" style="text-align:center">Infosphere ${VER} · ${Py.status()}</p></div>` + tabs();
}
/* ---------- орнату (PWA) ---------- */
let instEvt = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); instEvt = e; if (view === 'profile') render(); });
window.addEventListener('appinstalled', () => { instEvt = null; if (view === 'profile') render(); });
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true || /Infosphere-Android/.test(navigator.userAgent) || location.hostname === '127.0.0.1';
function installCard() {
  if (standalone()) return '';
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (instEvt) return `<div class="card"><h3>Қолданба ретінде орнату</h3><p>Infosphere басты экранда немесе компьютерде жеке терезеде ашылады, интернетсіз де жұмыс істейді.</p><button class="btn sm y" data-act="install">Орнату</button></div>`;
  if (ios) return `<div class="card"><h3>Басты экранға қосу</h3><p>Safari-де төмендегі «Бөлісу» батырмасын (жоғары қараған көрсеткісі бар шаршы) басып, «Басты экранға қосу» (На экран «Домой») таңдаңыз.</p></div>`;
  return `<div class="card"><h3>Қолданба ретінде орнату</h3><p>Браузер мәзірінен «Қолданбаны орнату» немесе «Басты экранға қосу» таңдаңыз. Компьютерде мекенжай жолағының оң жағындағы орнату белгішесін басыңыз.</p></div>`;
}
let chk = null;
function checkerView() {
  let res = '';
  if (chk) {
    const n = chk.planet.lessons.reduce((a, l) => a + l.items.length, 0);
    res = `<div class="msgs">${chk.errors.length ? '' : `<div class="msg okm">Қате жоқ: ${chk.planet.lessons.length} сабақ, ${n} тапсырма.</div>`}
      ${chk.errors.map(e => `<div class="msg">${e.line}-жол: ${esc(e.msg)}</div>`).join('')}
      ${chk.sol ? chk.sol.pending ? '<div class="msg w">Шешімдер Python-да тексерілуде…</div>' : chk.sol.fail ? '<div class="msg">Python іске қосылмады, шешімдер тексерілмеді.</div>' :
        chk.sol.bad.length ? chk.sol.bad.map(b => `<div class="msg">${b.line}-жол: шешім ${b.k}-тесттен өтпеді. Күтілген: ${esc(b.want)} · Шықты: ${esc(b.got)}</div>`).join('') : `<div class="msg okm">Барлық шешім тесттерден өтті (${chk.sol.n} тест).</div>` : ''}${chk.warns.map(e => `<div class="msg w">${e.line}-жол: ${esc(e.msg)}</div>`).join('')}</div>
      ${!chk.errors.length ? `<div class="lessons">${chk.planet.lessons.map((l, k) => `<button class="les ${l.boss ? 'boss' : ''}" data-try="${k}"><span class="k">${l.boss ? 'Б' : k + 1}</span><span>${esc(l.title)}<small>${l.items.length} тапсырма · ойнап көру</small></span></button>`).join('')}</div>` : ''}`;
  }
  return topBar() + `<div class="page"><h1>Сұрақ тексергіш</h1>
    <div class="card"><p>Мәтінді FORMAT.md ережесімен жаз да, осында қой.</p><textarea class="stdin" id="draft" rows="12" spellcheck="false" placeholder="=== ПЛАНЕТА start&#10;=== САБАҚ Сәлем, Python!&#10;&#10;@таңдау&#10;...">${esc(S.draft)}</textarea>
    <div class="runrow" style="margin-top:12px"><button class="btn sm y" data-act="parse">Тексеру</button><button class="btn sm ghost" data-act="sample">Үлгіні қою</button></div>${res}</div></div>` + tabs();
}

/* ---------- сурет салу ---------- */
function render() {
  const html = !S.seen ? obView() : view === 'lesson' ? lessonView() : view === 'result' ? resultView() : view === 'bossfail' ? bossFailView() : view === 'nofuel' ? nofuelView()
    : view === 'play' ? playView() : view === 'profile' ? profileView() : view === 'checker' ? checkerView() : mapView();
  app.innerHTML = html + (modal || '');
  document.body.dataset.view = !S.seen ? 'ob' : view;
  document.body.classList.toggle('wt', !!app.querySelector('.tabs'));
  if (view === 'map' && S.seen) requestAnimationFrame(drawPath);
  document.querySelectorAll('.editor textarea').forEach(fit);
}
function fit(ta) { ta.style.height = 'auto'; ta.style.height = Math.max(150, ta.scrollHeight + 4) + 'px'; const g = ta.previousElementSibling; const n = Math.max(ta.value.split('\n').length, 6); g.textContent = Array.from({ length: n }, (_, k) => k + 1).join('\n'); }

/* ---------- оқиғалар ---------- */
app.addEventListener('click', async e => {
  const t = e.target.closest('button,[data-act]'); if (!t) return;
  if (t.dataset.act === 'closesheet' && e.target.closest('[data-stop]')) return;
  const d = t.dataset;
  if (d.go) { if (d.go === 'checker') chk = null; return go(d.go); }
  if (d.planet !== undefined) {
    const i = +d.planet; await loadPlanet(PL[i].id); sheet = { i }; render(); return;
  }
  if (d.les !== undefined) return startLesson(PL[sheet.i].id, +d.les);
  if (d.try !== undefined) { L = null; startLesson('custom', +d.try, chk.planet); return; }
  if (d.run !== undefined) { // түсіндірмедегі код
    const n = +d.run, { it } = L.queue[L.pos], code = it.parts[n].code;
    const ta = document.querySelector(`[data-stdin="${n}"]`); if (ta) L.st.runs['in' + n] = ta.value;
    L.st.runs[n] = { pending: true }; render();
    L.st.runs[n] = await Py.run(code, ta ? ta.value.split('\n') : []); if (view === 'lesson') render(); return;
  }
  if (d.opt !== undefined && L) {
    const { it } = L.queue[L.pos], n = +d.opt, st = L.st;
    if (it.ok.length > 1) st.sel = st.sel.includes(n) ? st.sel.filter(x => x !== n) : [...st.sel, n]; else st.sel = [n];
    return render();
  }
  if (d.chip !== undefined) { const st = L.st, n = +d.chip, k = st.fills.indexOf(null); if (k >= 0 && !st.fills.includes(n)) st.fills[k] = n; return render(); }
  if (d.slot !== undefined && !L.fb) { L.st.fills[+d.slot] = null; return render(); }
  if (d.ord !== undefined) { const st = L.st, n = +d.ord; if (!st.ord.includes(n)) st.ord.push(n); return render(); }
  if (d.unord !== undefined) { L.st.ord.splice(+d.unord, 1); return render(); }
  if (d.bl !== undefined) { L.st.sel = [+d.bl]; return render(); }
  if (d.key !== undefined) { const ta = $('#ed-' + d.ed); if (ta) { insertAt(ta, d.key === '⇥' ? '    ' : d.key); } return; }
  switch (d.act) {
    case 'ob': S.seen = true; save(); render(); Py.start(); break;
    case 'closesheet': sheet = null; render(); break;
    case 'quit': modal = `<div class="modal"><div><h3>Сабақтан шығасың ба?</h3><p>Осы сабақтағы прогресс сақталмайды.</p><div class="grid2"><button class="btn ghost" data-act="mstay">Қалу</button><button class="btn r" data-act="mquit">Шығу</button></div></div></div>`; render(); break;
    case 'mstay': modal = null; render(); break;
    case 'mquit': modal = null; { const c = L && L.custom; L = null; go(c ? 'checker' : 'map'); } break;
    case 'check': if (!t.disabled) await check(); break;
    case 'next': next(); break;
    case 'nofuel': L = null; go('nofuel'); break;
    case 'bossfail': view = 'bossfail'; render(); break;
    case 'retryboss': startLesson(L.pid, L.k); break;
    case 'aftermap': { const pid = L.pid; L = null; view = 'map'; const i = PL.findIndex(p => p.id === pid); const c = CONTENT[pid]; sheet = c && !planetDone(pid) ? { i } : null; render(); window.scrollTo(0, 0); } break;
    case 'backcheck': L = null; go('checker'); break;
    case 'runcode': {
      const st = L.st, ta = $('#stdin'); if (ta) st.stdin = ta.value;
      st.runs.main = { pending: true }; render();
      st.runs.main = await Py.run(st.code, st.stdin ? st.stdin.split('\n') : []); if (view === 'lesson') render();
    } break;
    case 'install': { if (instEvt) { instEvt.prompt(); try { await instEvt.userChoice; } catch (e) {} instEvt = null; render(); } } break;
    case 'runplay': {
      S.playIn = $('#playin').value; save(); playRun = { pending: true }; render();
      playRun = await Py.run(S.play, S.playIn ? S.playIn.split('\n') : [], 8000); if (view === 'play') render();
    } break;
    case 'sound': S.sound = !S.sound; save(); render(); break;
    case 'openall': S.openAll = !S.openAll; save(); render(); break;
    case 'askreset': modal = `<div class="modal"><div><h3>Прогресті өшіру керек пе?</h3><p>Бұл әрекетті қайтару мүмкін емес.</p><div class="grid2"><button class="btn ghost" data-act="mstay">Жоқ</button><button class="btn r" data-act="doreset">Өшіру</button></div></div></div>`; render(); break;
    case 'doreset': { const keep = { seen: true, sound: S.sound, draft: S.draft }; localStorage.removeItem(KEY); S = Object.assign({ v: 1, xp: 0, streak: 0, last: null, fuel: MAXF, fts: Date.now(), done: {}, openAll: false, lessons: 0, perfect: 0, play: 'print("Сәлем, Infosphere!")\n', playIn: '' }, keep); save(); modal = null; go('map'); } break;
    case 'parse': {
      S.draft = $('#draft').value; save(); chk = IFormat.parse(S.draft, 'draft'); render();
      if (chk.errors.length) break;
      const codes = []; chk.planet.lessons.forEach(l => l.items.forEach(it => { if (it.t === 'code' && it.solution !== undefined) codes.push(it); }));
      if (!codes.length) break;
      chk.sol = { pending: true }; render();
      const bad = []; let n = 0;
      for (const it of codes) for (let k = 0; k < it.tests.length; k++) {
        const t = it.tests[k], r = await Py.run(it.solution, t.in); n++;
        if (r.fail) { chk.sol = { fail: true }; render(); return; }
        if (!r.ok || norm(r.out) !== norm(t.out.join('\n'))) bad.push({ line: t.line, k: k + 1, got: r.ok ? norm(r.out) : pyErr(r).head, want: t.out.join('\n') });
      }
      chk.sol = { n, bad }; render();
    } break;
    case 'sample': { try { const r = await fetch('content/start.txt'); S.draft = await r.text(); } catch (e) {} save(); chk = null; render(); } break;
  }
});
app.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'ans' && L) { L.st.val = t.value; const b = $('[data-act="check"]'); if (b) b.disabled = !canCheck(L.queue[L.pos].it, L.st); }
  if (t.id === 'ed-code' && L) { L.st.code = t.value; fit(t); const b = $('[data-act="check"]'); if (b) b.disabled = !canCheck(L.queue[L.pos].it, L.st); }
  if (t.id === 'ed-play') { S.play = t.value; save(); fit(t); }
  if (t.id === 'stdin' && L) L.st.stdin = t.value;
  if (t.dataset.stdin !== undefined && L) L.st.runs['in' + t.dataset.stdin] = t.value;
});
app.addEventListener('keydown', e => {
  const t = e.target;
  if (t.id === 'ans' && e.key === 'Enter') { const b = $('[data-act="check"]'); if (b && !b.disabled) b.click(); return; }
  if (!t.matches('.editor textarea')) return;
  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); const b = $('[data-act="check"]:not(:disabled)') || $('[data-act="runplay"]'); if (b) b.click(); return; }
  if (e.key === 'Tab') { e.preventDefault(); insertAt(t, '    '); }
  if (e.key === 'Enter') {
    e.preventDefault();
    const v = t.value, p = t.selectionStart, ls = v.lastIndexOf('\n', p - 1) + 1, line = v.slice(ls, p);
    let ind = (line.match(/^ */) || [''])[0]; if (/:\s*$/.test(line)) ind += '    ';
    insertAt(t, '\n' + ind);
  }
});
function insertAt(ta, s) {
  ta.focus(); const a = ta.selectionStart, b = ta.selectionEnd;
  ta.setRangeText(s, a, b, 'end'); ta.dispatchEvent(new Event('input', { bubbles: true }));
}
// Компьютер пернетақтасы: 1–9 жауап таңдау, Enter тексеру/жалғастыру, Esc артқа
document.addEventListener('keydown', e => {
  if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
  const t = e.target, typing = t.matches && t.matches('input,textarea,select,[contenteditable]');
  if (e.key === 'Escape') { if (typing) t.blur(); if (window.__back()) e.preventDefault(); return; }
  if (typing || view !== 'lesson' || !S.seen) return;
  if (/^[1-9]$/.test(e.key)) { const b = app.querySelector(`[data-opt="${+e.key - 1}"]:not(:disabled), [data-chip="${+e.key - 1}"]:not(:disabled):not(.used)`); if (b) { e.preventDefault(); b.click(); } return; }
  if (e.key === 'Enter' && !(t.matches && t.matches('button'))) {
    const b = app.querySelector('.fb [data-act]') || app.querySelector('[data-act="next"]') || app.querySelector('[data-act="check"]:not(:disabled)');
    if (b) { e.preventDefault(); b.click(); }
  }
});
// Android «артқа» батырмасы
window.__back = () => {
  if (modal) { modal = null; render(); return true; }
  if (sheet) { sheet = null; render(); return true; }
  if (view === 'lesson') { const q = app.querySelector('[data-act="quit"]'); if (q) q.click(); return true; }
  if (view === 'checker') { go('profile'); return true; }
  if (S.seen && view !== 'map') { L = null; go('map'); return true; }
  return false;
};
window.addEventListener('resize', () => { if (view === 'map') drawPath(); });

/* ---------- іске қосу ---------- */
(async () => {
  await loadPlanet('start');
  await Promise.all(PL.slice(1).map(p => loadPlanet(p.id)));
  render();
  if (S.seen) setTimeout(() => Py.start(), 1200);
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost') && !/claude|anthropic/.test(location.host)) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
})();
