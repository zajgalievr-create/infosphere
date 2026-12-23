/* Infosphere: ҰБТ Python. Негізгі қолданба: жол, сабақ, жаттығу, профиль. */
(() => {
'use strict';
const { Py, pyErr, norm, hl, suggest, esc } = window.IPy;
const $ = s => document.querySelector(s);
const app = $('#app');
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.floor(Math.random() * a.length)];
const PL = window.PLANETS;
const VER = '0.4.3';

/* ---------- белгішелер ---------- */
const line = (d, w = 2.2) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const fill = d => `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${d}</svg>`;
const HEART = '<path d="M12 20.5 4.2 13a5 5 0 0 1 0-7.2 5.2 5.2 0 0 1 7.3 0l.5.5.5-.5a5.2 5.2 0 0 1 7.3 0 5 5 0 0 1 0 7.2z"/>';
const I = {
  heart: fill(HEART),
  coin: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#ffd43b"/><circle cx="12" cy="12" r="7.6" fill="#e9b91c"/><path d="m9.6 8.8-3 3.2 3 3.2M14.4 8.8l3 3.2-3 3.2" fill="none" stroke="#fff3bf" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  fire: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#ff8a3d" d="M12.3 1.8s6.7 5.3 6.7 12a7 7 0 0 1-14 0c0-3.3 2-5.4 2-5.4s.3 2.4 2.2 2.8c-.4-3.8.6-7 3.1-9.4z"/><path fill="#ffd43b" d="M12.2 12s3 2 3 4.7a3.1 3.1 0 0 1-6.2 0c0-2.2 3.2-4.7 3.2-4.7z"/></svg>',
  learn: fill('<path d="M12 3 1.5 8.5 12 14l8.5-4.4V16h2V8.5zM5.5 12.6V17c0 1.6 3 3.2 6.5 3.2s6.5-1.6 6.5-3.2v-4.4L12 16z"/>'),
  bolt: fill('<path d="M13.6 1.8 4 13.4c-.4.5 0 1.2.6 1.2h5.6L8.9 21.7c-.2.9.9 1.4 1.5.7L20 10.8c.4-.5 0-1.2-.6-1.2h-5.6l1.3-7.1c.2-.9-.9-1.4-1.5-.7z"/>'),
  user: line('<circle cx="12" cy="8" r="4.2"/><path d="M4 21c.6-4 3.8-6 8-6s7.4 2 8 6"/>'),
  x: line('<path d="M5.5 5.5l13 13M18.5 5.5l-13 13"/>', 2.4),
  back: line('<path d="M15 5l-7 7 7 7"/>', 2.6),
  check: line('<path d="m5 12.8 4.6 4.6L19.2 7"/>', 3.2),
  lock: fill('<path d="M7 10V7.5a5 5 0 0 1 10 0V10h.5A2.5 2.5 0 0 1 20 12.5v6a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 18.5v-6A2.5 2.5 0 0 1 6.5 10zm2.5 0h5V7.5a2.5 2.5 0 0 0-5 0z"/>'),
  play: fill('<path d="M7 4.2v15.6c0 .9 1 1.5 1.8 1l12-7.8a1.2 1.2 0 0 0 0-2l-12-7.8C8 2.7 7 3.3 7 4.2z"/>'),
  list: line('<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6h.01M4 12h.01M4 18h.01" stroke-width="3"/>'),
  book: line('<path d="M5 4.5A2.5 2.5 0 0 1 7.5 2H19v16H7.5A2.5 2.5 0 0 0 5 20.5zM5 20.5A1.5 1.5 0 0 0 6.5 22H19v-4"/><path d="m9.3 14 2.7-7 2.7 7M10.2 11.7h3.6" stroke-width="1.8"/>', 2),
  gear: line('<circle cx="12" cy="12" r="3.2"/><path d="M10.3 2.5h3.4l.6 2.7 1.9 1.1 2.6-.8 1.7 2.9-2 1.9v2.3l2 1.9-1.7 2.9-2.6-.8-1.9 1.1-.6 2.7h-3.4l-.6-2.7-1.9-1.1-2.6.8-1.7-2.9 2-1.9v-2.3l-2-1.9 1.7-2.9 2.6.8 1.9-1.1z"/>', 2),
  info: line('<circle cx="12" cy="12" r="9.5"/><path d="M12 11v5.5M12 7.5h.01"/>', 2),
  redo: line('<path d="M4 12a8 8 0 1 1 2.5 5.8M4 12V6.5M4 12h5.5"/>'),
  code: line('<path d="m8 7-5 5 5 5M16 7l5 5-5 5M13.5 4l-3 16"/>')
};
const ic = (k, cls = '') => `<span class="ic ${cls}">${I[k]}</span>`;
const logo = () => `<svg viewBox="0 0 120 120" aria-hidden="true"><rect width="120" height="120" rx="28" fill="#1c2048"/><path d="M26 40l22 20-22 20" fill="none" stroke="#4b8bf5" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(78 58) rotate(45)"><path d="M0-30c9 8 12 20 9 34H-9c-3-14 0-26 9-34z" fill="#eef0ff"/><circle cy="-10" r="4.5" fill="#4b8bf5"/><path d="M-9 0l-8 10 9-2zM9 0l8 10-9-2z" fill="#ff6b4a"/><path d="M-5 6h10l-5 14z" fill="#ffd43b"/></g><rect x="52" y="82" width="22" height="9" rx="4.5" fill="#ffd43b"/></svg>`;
const pito = s => `<div class="pp">${PITO[s] || PITO.idle}</div>`;
(() => { const st = document.createElement('style'); st.textContent = PITO_CSS; document.head.appendChild(st); })();
/* қозғалмалы станция: жүктелгенше орнында қозғалмайтын суреті тұрады */
const stim = (p, cls = '') => `<img class="${cls}" src="img/st/${p.id}_a.webp" style="--still:url(img/st/${p.id}.webp)" onload="this.style.background='none'" alt="">`;
const ring = (pct, inner, size = 54) => {
  const r = 20, c = 2 * Math.PI * r;
  return `<span class="ring" style="width:${size}px;height:${size}px"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="${r}" class="r0"/>${pct > 0 ? `<circle cx="24" cy="24" r="${r}" class="r1" stroke-dasharray="${c * Math.min(1, pct)} ${c}" transform="rotate(-90 24 24)"/>` : ''}</svg><b>${inner}</b></span>`;
};
/* мәтіндегі `код` және print() сияқты атауларды код түрінде көрсету */
const rich = s => esc(s).split('`').map((t, i) => i % 2 ? `<code>${t}</code>` : t.replace(/\*\*([^*\s](?:[^*]*[^*\s])?)\*\*/g, '<b>$1</b>').replace(/(^|[^\w.])([A-Za-z_][\w.]*\(\))/g, '$1<code>$2</code>')).join('');

/* ---------- күй ---------- */
const KEY = 'infosphere.py.v1';
const MAXH = 5, REGEN = 20 * 60e3, REFILL = 50, BOSS_LIVES = 3;
const dayKey = d => d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
const today = (o = 0) => { const d = new Date(); d.setDate(d.getDate() - o); return dayKey(d); };
const FRESH = () => ({
  v: 2, seen: false, xp: 0, coins: 0, streak: 0, last: null, days: [], hearts: MAXH, hts: Date.now(),
  done: {}, resume: {}, jump: [], miss: [], sec: null, lessons: 0,
  sound: true, author: false, openAll: false, draft: '', play: 'print("Сәлем, Infosphere!")\n', playIn: ''
});
let S = load();
function load() {
  let o = null;
  try { o = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  if (o && o.v === 1) { // 0.3 нұсқасының прогресі сақталады
    const { fuel, fts, ...rest } = o;
    o = { ...rest, v: 2, hearts: fuel, hts: fts, coins: o.xp, author: !!(o.openAll || o.draft) };
    if (o.last) { const [y, m, d] = o.last.split('-').map(Number); o.days = Array.from({ length: Math.min(o.streak, 60) }, (_, i) => dayKey(new Date(y, m - 1, d - i))); }
  }
  return Object.assign(FRESH(), o || {});
}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
function regen() {
  if (S.hearts >= MAXH) { S.hts = Date.now(); return; }
  const n = Math.floor((Date.now() - S.hts) / REGEN);
  if (n > 0) { S.hearts = Math.min(MAXH, S.hearts + n); S.hts += n * REGEN; save(); }
}
const nextHeartMin = () => Math.max(1, Math.ceil((REGEN - (Date.now() - S.hts)) / 60e3));
const streakNow = () => S.last === today() || S.last === today(1) ? S.streak : 0;
const doneSet = id => S.done[id] || (S.done[id] = []);

/* ---------- мазмұн ---------- */
const CONTENT = {};
const hash = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36); };
const BYKEY = new Map();
async function loadPlanet(id) {
  CONTENT[id] = null;
  if (!(window.CONTENT_READY || []).includes(id)) return;
  try {
    const r = await fetch('content/' + id + '.txt', { cache: 'no-cache' });
    if (!r.ok) throw new Error(r.status);
    const res = IFormat.parse(await r.text(), id + '.txt');
    if (res.errors.length) { console.warn(id, res.errors); return; }
    CONTENT[id] = res.planet;
    res.planet.lessons.forEach(l => l.items.forEach(it => { it.key = id + '|' + hash(it.t + it.q + (it.code || '')); if (it.t !== 'brief') BYKEY.set(it.key, it); }));
  } catch (e) { console.warn(id, e); }
}
const lessonsOf = i => { const c = CONTENT[PL[i].id]; return c ? c.lessons : []; };
const secDone = i => { const ls = lessonsOf(i); return ls.length > 0 && ls.every((_, k) => doneSet(PL[i].id).includes(k)); };
const secPct = i => { const ls = lessonsOf(i); return ls.length ? ls.filter((_, k) => doneSet(PL[i].id).includes(k)).length / ls.length : 0; };
const secOpen = i => S.openAll || i === 0 || S.jump.includes(PL[i].id) || doneSet(PL[i].id).length > 0 || secDone(i - 1);
const curSec = () => { if (S.sec !== null && PL[S.sec] && secOpen(S.sec)) return S.sec; const i = PL.findIndex((_, k) => !secDone(k)); return i < 0 ? PL.length - 1 : i; };
const nextLesson = i => lessonsOf(i).findIndex((_, k) => !doneSet(PL[i].id).includes(k));
const resumeOf = (pid, k) => { const r = S.resume[pid + '/' + k], c = CONTENT[pid]; return r && c && r.p > 0 && r.p < c.lessons[k].items.length ? r : null; };

/* ---------- жаттығу сұрақтары ---------- */
const isTask = it => it.t !== 'brief';
const missPool = () => S.miss.map(k => BYKEY.get(k)).filter(Boolean);
const mixPool = () => PL.flatMap((p, i) => lessonsOf(i).flatMap((l, k) => doneSet(p.id).includes(k) ? l.items.filter(isTask) : []));
function practice(kind, sec, upto) {
  let pool, title;
  if (kind === 'miss') { pool = missPool(); title = 'Қателермен жұмыс'; }
  else if (kind === 'sec') { pool = lessonsOf(sec).slice(0, upto).flatMap(l => l.items.filter(isTask)); title = PL[sec].name + ': жаттығу'; }
  else { pool = mixPool(); title = 'Аралас жаттығу'; }
  if (pool.length) begin({ mode: 'practice', title, items: shuffle(pool).slice(0, kind === 'sec' ? 6 : 8) });
}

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

/* ---------- навигация ---------- */
let view = 'path', sheet = null, L = null, modal = null;
function go(v) { view = v; sheet = null; modal = null; render(); window.scrollTo(0, 0); }
const HOME = [['path', 'Үйрену', 'learn'], ['practice', 'Жаттығу', 'bolt'], ['profile', 'Профиль', 'user']];
const tabs = () => `<nav class="tabs"><div><div class="brand">${logo()}<span>Info<b>sphere</b></span></div>${HOME.map(([v, t, k]) =>
  `<button data-go="${v}" class="${view === v ? 'on' : ''}" ${view === v ? 'aria-current="page"' : ''}>${ic(k)}${t}</button>`).join('')}</div></nav>`;
const chips = () => { regen(); return `<div class="chips3"><button class="chip" data-act="hearts" aria-label="Жүрек: ${S.hearts}">${ic('heart', 'red')}${S.hearts}</button>
  <div class="chip" role="img" aria-label="Тиын: ${S.coins}">${ic('coin')}${S.coins}</div><div class="chip" role="img" aria-label="Күн сериясы: ${streakNow()}">${ic('fire', streakNow() ? '' : 'off')}${streakNow()}</div></div>`; };
const head = (title, left, right = '') => `<header class="head">${left ? `<button class="ib" data-act="${left}" aria-label="${left === 'back' ? 'Артқа' : 'Жабу'}">${ic(left === 'back' ? 'back' : 'x')}</button>` : '<span class="ib"></span>'}<h1>${title}</h1>${right || '<span class="ib"></span>'}</header>`;

/* ---------- бастапқы экран ---------- */
const obView = () => `<div class="center ob"><div class="grow"><div class="obp">${pito('happy')}</div><h1>Python-ды нөлден үйрен</h1>
  <p>ҰБТ-ға керек Python: қысқа түсіндірме, сосын кодты өзің жазып, бірден іске қосасың.</p></div>
  <div class="btns"><button class="btn" data-act="ob">Бастау</button></div></div>`;

/* ---------- жол ---------- */
const CELL = 100, TILE = 76, COLX = [50, 150, 250], SNAKE = [1, 2, 1, 0];
function pathView() {
  const i = curSec(), p = PL[i], ls = lessonsOf(i), ds = doneSet(p.id), nx = nextLesson(i);
  const boss = ls.findIndex(l => l.boss), tiles = ls.map((l, k) => ({ l, k })).filter(x => !x.l.boss);
  const y = r => r * CELL + CELL / 2, col = r => COLX[SNAKE[r % 4]];
  const isDone = k => ds.includes(k), locked = k => !S.openAll && !isDone(k) && k !== nx;
  let on = '', off = '', html = '';
  tiles.forEach(({ l, k }, r) => {
    const last = r === tiles.length - 1, x = col(r);
    let d = '';
    if (!last) {
      const x2 = col(r + 1), s = Math.sign(x2 - x), R = 22;
      d = SNAKE[r % 4] === 1 ? `M${x},${y(r)}H${x2 - s * R}Q${x2},${y(r)} ${x2},${y(r) + R}V${y(r + 1)}` : `M${x},${y(r)}V${y(r + 1) - R}Q${x},${y(r + 1)} ${x + s * R},${y(r + 1)}H${x2}`;
    } else if (boss >= 0) d = `M${x},${y(r)}V${y(r) + CELL}`;
    if (isDone(k)) on += d; else off += d;
    const cur = k === nx, rs = resumeOf(p.id, k);
    const inner = isDone(k) ? ic('check') : locked(k) ? ic('lock') : rs ? ring(rs.p / l.items.length, `${rs.p}/${l.items.length}`, 56) : ic('play');
    html += `<button class="tile ${isDone(k) ? 'done' : locked(k) ? 'lock' : 'open'} ${cur ? 'cur' : ''}" style="left:${x - TILE / 2}px;top:${y(r) - TILE / 2}px" data-tile="${k}" aria-label="${k + 1}-сабақ: ${esc(l.title)}${isDone(k) ? ', өтілді' : locked(k) ? ', жабық' : ''}">${inner}</button>`;
    if (SNAKE[r % 4] === 0) { // бүйірдегі міндетті емес жаттығу
      const ok = S.openAll || isDone(k);
      html += `<button class="tile ${ok ? 'open' : 'lock'}" style="left:${COLX[1] - TILE / 2}px;top:${y(r) - TILE / 2}px" ${ok ? `data-secpr="${k + 1}"` : 'data-act="prlock"'} aria-label="Жаттығу${ok ? '' : ', жабық'}">${ic('bolt')}</button>`;
    }
  });
  const H = tiles.length * CELL;
  const bossHtml = boss >= 0 ? `<button class="wide ${isDone(boss) ? 'done' : locked(boss) ? 'lock' : 'open'} ${boss === nx ? 'cur' : ''}" data-tile="${boss}"><span><b>Бөлім сынағы</b><small>${ls[boss].items.length} тапсырма, ${BOSS_LIVES} жүрек</small></span>${ic(isDone(boss) ? 'check' : locked(boss) ? 'lock' : 'play')}</button>` : '';
  const n = PL[i + 1], nOpen = n && secOpen(i + 1);
  return `<div class="ptop">${chips()}<button class="course" data-go="sections">${ic('list')}<span>ҰБТ Python</span></button></div>
    <main class="path"><div class="sec">${stim(p)}<div><h2>${esc(p.name)}</h2><p>${esc(p.topic)}</p></div>${ring(secPct(i), Math.round(secPct(i) * 100) + '%')}</div>
    ${ls.length ? `<div class="grid" style="height:${H}px"><svg width="300" height="${H + 40}" aria-hidden="true"><path class="off" d="${off}"/><path class="on" d="${on}"/></svg>${html}</div>${bossHtml}` : '<p class="empty">Бұл бөлімнің сабақтары дайындалып жатыр.</p>'}
    ${n ? `<div class="nextsec ${nOpen ? 'open' : ''}"><div><small>Келесі бөлім</small><h3>${esc(n.name)}</h3><p>${esc(n.topic)}</p></div><img src="img/st/${n.id}.webp" alt="">${nOpen ? `<button class="btn" data-sec="${i + 1}">Келесі бөлімге өту</button>` : ''}</div>` : ''}</main>
    <button class="fab" data-go="glossary" aria-label="Анықтама">${ic('book')}</button>` + tabs() + sheetView();
}
function sheetView() {
  if (!sheet) return '';
  const i = curSec(), p = PL[i], l = lessonsOf(i)[sheet.k], done = doneSet(p.id).includes(sheet.k), nx = nextLesson(i);
  const locked = !S.openAll && !done && sheet.k !== nx, rs = resumeOf(p.id, sheet.k);
  return `<div class="scrim" data-act="closesheet"><div class="sheet" data-stop><small>${l.boss ? 'Бөлім сынағы' : `${sheet.k + 1}-сабақ`}</small><h2>${esc(l.title)}</h2>
    <p>${locked ? 'Бұл сабақ әлі жабық. Алдымен алдыңғы сабақты аяқта.' : l.boss ? `${l.items.length} тапсырма. ${BOSS_LIVES} рет қателессең, сынақ басынан басталады.` : rs ? `${rs.p}/${l.items.length} қадам өтілді.` : `${l.items.length} қадам${done ? ', бұрын өткенсің' : ''}.`}</p>
    ${locked ? '<button class="btn ghost" data-act="closesheet2">Түсінікті</button>' : `<button class="btn" data-les="${sheet.k}">${rs ? 'Жалғастыру' : done ? 'Қайталау' : 'Бастау'}</button>`}</div></div>`;
}
function sectionsView() {
  const c = curSec();
  return head('Бөлімдер', 'close') + `<main class="page secs">${PL.map((p, i) => {
    const d = secDone(i), o = secOpen(i);
    return `<button class="secb ${d ? 'done' : o ? 'open' : 'lock'} ${i === c ? 'cur' : ''}" data-sec="${i}"><img src="img/st/${p.id}.webp" alt="" loading="lazy"><span><b>${i + 1}. ${esc(p.name)}</b><small>${esc(p.topic)}</small></span>${d ? ic('check') : o ? ring(secPct(i), Math.round(secPct(i) * 100) + '%', 46) : ic('lock')}</button>`;
  }).join('')}</main>`;
}
function glossaryView() {
  const out = PL.map((p, i) => {
    const ls = lessonsOf(i).filter((l, k) => (S.openAll || doneSet(p.id).includes(k) || resumeOf(p.id, k)) && l.items.some(x => x.t === 'brief'));
    return ls.length ? `<h2>${esc(p.name)}</h2>` + ls.map(l => `<details><summary>${esc(l.title)}</summary>${l.items.filter(x => x.t === 'brief').map(b => b.parts.map(q => q.text !== undefined ? `<p>${rich(q.text)}</p>` : `<pre class="cb">${hl(q.code)}</pre>`).join('')).join('')}</details>`).join('') : '';
  }).join('');
  return head('Анықтама', 'close') + `<main class="page gloss">${out || `<div class="empty">${pito('think')}<p>Сабақ өткен сайын оның ережелері мен мысалдары осында жиналады.</p></div>`}</main>`;
}

/* ---------- жаттығу ---------- */
function practiceView() {
  const m = missPool().length, x = mixPool().length;
  const card = (act, icon, t, d, on) => `<button class="pcard" ${on ? `data-act="${act}"` : 'disabled'}><i>${ic(icon)}</i><span><b>${t}</b><small>${d}</small></span></button>`;
  return `<div class="ptop">${chips()}</div><main class="page"><h2>Қайталау</h2>
    ${card('prmiss', 'redo', 'Қателермен жұмыс', m ? `${m} тапсырма қайталауды күтіп тұр` : 'Қателескен тапсырмаларың осында жиналады', m)}
    ${card('prmix', 'bolt', 'Аралас жаттығу', x ? 'Өткен сабақтардан 8 тапсырмаға дейін' : 'Алдымен бір сабақ өт', x)}
    <p class="note">${ic('heart', 'red')}Әр жаттығу бір жүрек қайтарады.</p>
    <h2>Еркін код</h2>${card('play', 'code', 'Код алаңы', 'Өз кодыңды жазып, іске қос', true)}</main>` + tabs();
}

/* ---------- профиль ---------- */
function week() {
  const d = new Date(), mon = (d.getDay() + 6) % 7;
  return `<div class="week">${['Дс', 'Сс', 'Ср', 'Бс', 'Жм', 'Сб', 'Жс'].map((n, k) => { const on = k <= mon && S.days.includes(today(mon - k)); return `<span class="${on ? 'on' : ''} ${k === mon ? 'now' : ''}"><i>${on ? I.fire : ''}</i>${n}</span>`; }).join('')}</div>`;
}
function profileView() {
  const n = PL.filter((_, i) => secDone(i)).length;
  return head('Профиль', '', `<button class="ib" data-go="settings" aria-label="Баптау">${ic('gear')}</button>`) + `<main class="page">
    <div class="card streak"><div><b>${streakNow()}</b><span>күн қатарынан</span></div>${week()}</div>
    <div class="stats"><div><b>${S.lessons}</b><span>сабақ</span></div><div><b>${S.xp}</b><span>жиналған тиын</span></div></div>
    <h2>Станциялар<small>${n}/${PL.length}</small></h2><div class="badges">${PL.map((p, i) => `<span class="${secDone(i) ? 'on' : ''}"><img src="img/st/${p.id}.webp" alt="" loading="lazy">${esc(p.name)}</span>`).join('')}</div></main>` + tabs();
}
let verTaps = 0;
const toggle = (act, t, on) => `<button class="row" role="switch" aria-checked="${on}" data-act="${act}">${t}<span class="sw ${on ? 'on' : ''}"></span></button>`;
function settingsView() {
  return head('Баптау', 'back') + `<main class="page"><div class="card rows">${toggle('sound', 'Дыбыс', S.sound)}<button class="row red" data-act="askreset">Прогресті өшіру</button></div>${installCard()}
    ${S.author ? `<h2>Автор құралдары</h2><div class="card rows">${toggle('openall', 'Барлық бөлім мен сабақты ашу', S.openAll)}<button class="row" data-go="checker">Сұрақ тексергіш${ic('code')}</button></div>` : ''}
    <button class="ver" data-act="ver">Infosphere ${VER}</button></main>`;
}
/* орнату (PWA) */
let instEvt = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); instEvt = e; if (view === 'settings') render(); });
window.addEventListener('appinstalled', () => { instEvt = null; if (view === 'settings') render(); });
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true || /Infosphere-Android/.test(navigator.userAgent) || location.hostname === '127.0.0.1';
function installCard() {
  if (standalone()) return '';
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const how = instEvt ? 'Infosphere жеке қолданба болып ашылады, интернетсіз де жұмыс істейді.' : ios ? 'Safari-де «Бөлісу» батырмасын (жоғары қараған көрсеткісі бар шаршы) басып, «Басты экранға қосу» (На экран «Домой») таңда.' : 'Браузер мәзірінен «Қолданбаны орнату» немесе «Басты экранға қосу» таңда.';
  return `<div class="card"><h3>Қолданба ретінде орнату</h3><p>${how}</p>${instEvt ? '<button class="btn sm" data-act="install">Орнату</button>' : ''}</div>`;
}

/* ---------- сабақ ---------- */
function startLesson(k) {
  const i = curSec(), pid = PL[i].id, les = lessonsOf(i)[k], done = doneSet(pid).includes(k);
  regen();
  if (S.hearts <= 0 && !les.boss && !done) { sheet = null; modal = 'hearts'; render(); return; }
  begin({ mode: 'lesson', sec: i, pid, k, title: les.title, boss: les.boss, free: done, items: les.items }, les.boss ? null : resumeOf(pid, k));
}
function begin(o, rs) {
  L = { pos: 0, okFirst: 0, mistakes: 0, tries: 0, free: o.mode !== 'lesson', ...o, tasks: o.items.filter(isTask).length || 1 };
  if (rs) { L.pos = rs.p; L.okFirst = rs.ok; L.mistakes = rs.bad; }
  view = 'lesson'; sheet = null; modal = null; prepItem(); render(); Py.start();
}
const cur = () => L.items[L.pos];
function prepItem() {
  const it = cur();
  const st = { sel: [], val: '', fills: [], ord: [], runs: {}, tab: {}, stdin: {}, code: it.code || '' };
  if (it.t === 'mc') st.opts = shuffle([...it.ok.map(t => ({ t, ok: true })), ...it.bad.map(t => ({ t, ok: false }))]);
  if (it.t === 'fill') { st.chips = shuffle([...it.ok, ...it.bad]); st.fills = it.ok.map(() => null); }
  if (it.t === 'ord') { do st.pool = shuffle(it.lines.map((t, n) => ({ t, n }))); while (st.pool.every((x, n) => x.t === it.lines[n]) && new Set(it.lines).size > 1); }
  if (it.t === 'code' && it.tests[0]) st.stdin.main = it.tests[0].in.join('\n');
  L.st = st; L.fb = null; L.tries = 0;
}
const HINT = { fill: 'Төмендегі сөздерді бас', ord: 'Жолдарды дұрыс ретпен бас', bug: 'Қате жолды бас', in: 'Жауабыңды жаз', code: 'Кодты жазып, іске қосып көр' };
/* түсіндірмедегі input() үшін дайын мәндер: әр оқуға біреуден */
function sampleInput(code) {
  const nums = ['5', '3', '8', '2'], words = ['Әлия', 'Алматы', 'Python', 'кітап'];
  let a = 0, b = 0;
  const calls = code.match(/(?:int\s*\(\s*|float\s*\(\s*)?\binput\s*\(/g) || [];
  /* input() цикл ішінде тұрса, бір мән жетпейді: бірнеше айналымға жететіндей етіп қайталаймыз */
  const all = calls.length && /^\s*(for|while)\b/m.test(code) ? [].concat(calls, calls, calls, calls) : calls;
  return all.map(m => m.startsWith('input') ? words[b++ % 4] : nums[a++ % 4]).join('\n');
}
const needsInput = c => /\binput\s*\(/.test(c);

/* код терезесі: main.py және Консоль қойындылары */
function consoleHtml(r) {
  if (!r) return '<div class="con mut">Кодты іске қоссаң, нәтижесі осында шығады.</div>';
  if (r.pending) return `<div class="con mut">${Py.ready ? 'Орындалуда…' : 'Python іске қосылуда. Бірінші рет 10–20 секунд кетеді.'}</div>`;
  if (r.ok) return `<div class="con">${r.out ? esc(r.out.replace(/\n$/, '')) : '<span class="mut">Код орындалды, бірақ экранға ештеңе шықпады.</span>'}</div>`;
  const e = pyErr(r);
  return `<div class="con">${r.out ? esc(r.out) : ''}<span class="err">${esc(e.head)}</span>${e.hint ? `<span class="hint">${esc(e.hint)}</span>` : ''}</div>`;
}
function ide(id, o) {
  const st = view === 'play' ? P : L.st, tab = st.tab[id] || 'code', r = st.runs[id], showOut = o.run || r;
  return `<div class="ide" data-ide="${id}"><div class="itabs" role="tablist"><button role="tab" aria-selected="${tab === 'code'}" data-itab="code">main.py</button>${showOut ? `<button role="tab" aria-selected="${tab === 'out'}" data-itab="out">Консоль</button>` : ''}
    ${o.run ? `<button class="run" data-run="${id}" ${r && r.pending ? 'disabled' : ''}>${ic('play')}Іске қос</button>` : ''}</div>
    <div class="iarea ${tab === 'out' ? 'out' : ''}">${tab === 'out' ? consoleHtml(r) : o.body}</div>
    ${o.input && tab === 'code' ? `<label class="stdin"><span>input() мәндері, әр жолға біреуі</span><textarea data-stdin="${id}" rows="${Math.min(4, Math.max(1, (st.stdin[id] || '').split('\n').length))}" spellcheck="false" autocapitalize="off">${esc(st.stdin[id] || '')}</textarea></label>` : ''}</div>`;
}
const IDES = {}; // терезені бөлек қайта салу үшін
const putIde = (id, f) => { IDES[id] = f; return f(); };
function paintIde(id) { const el = app.querySelector(`[data-ide="${id}"]`); if (el && IDES[id]) { el.outerHTML = IDES[id](); syncEditors(); } }
const numbered = rows => `<div class="nl">${rows.map((h, n) => `<div class="cl"><i>${n + 1}</i><span>${h || ' '}</span></div>`).join('')}</div>`;
const staticCode = c => numbered(hl(c).split('\n'));
function editor(code, id, dis) {
  return `<div class="ed" data-ed="${id}"><pre class="gut" aria-hidden="true"></pre><div class="edw"><div class="edin"><div class="caret"></div><pre class="edhl" aria-hidden="true"></pre><textarea id="ed-${id}" aria-label="Код" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" ${dis ? 'disabled' : ''}>${esc(code)}</textarea></div></div></div>`;
}
const KEYS = ['⇥', '(', ')', '"', ':', '=', '+', '-', '*', '/', '%', '[', ']', ',', '<', '>', "'", '#', '_', '.'];
const keysHtml = (pre = [], n = 0) => pre.map(w => `<button class="sug" data-sug="${esc(w)}" data-n="${n}">${esc(w)}</button>`).join('') + KEYS.map(k => `<button data-key="${esc(k)}" ${k === '⇥' ? 'aria-label="Шегініс"' : ''}>${esc(k)}</button>`).join('');

function lessonView() {
  const it = cur(), st = L.st, fin = !!L.fb, show = fin && (L.fb.ok || L.fb.reveal);
  const multi = it.t === 'mc' && it.ok.length > 1, hint = multi ? 'Дұрыс жауап біреу емес, бәрін белгіле' : HINT[it.t];
  let b = '', foot = '';
  if (it.t !== 'brief') b += `<section class="inst"><p>${rich(it.q)}</p>${hint ? `<div class="hintl">${ic('info')}${hint}</div>` : ''}</section>`;
  if (it.t === 'brief') {
    b += it.parts.map((p, n) => p.text !== undefined ? `<section class="inst"><p>${rich(p.text)}</p></section>` : putIde('b' + n, () => {
      if (st.stdin['b' + n] === undefined && needsInput(p.code)) st.stdin['b' + n] = sampleInput(p.code);
      return ide('b' + n, { body: staticCode(p.code), run: true, input: needsInput(p.code) });
    })).join('');
  }
  if (it.t === 'mc') {
    if (it.code) b += putIde('main', () => ide('main', { body: staticCode(it.code) }));
    const mono = st.opts.some(o => /[()"=+*\/<>]|^-?\d/.test(o.t));
    b += `<div class="opts">${st.opts.map((o, n) => {
      const sel = st.sel.includes(n), cls = show && o.ok ? 'right' : fin && sel ? (o.ok ? 'sel' : 'wrong') : sel ? 'sel' : '';
      return `<button class="opt ${mono ? 'mono' : ''} ${cls}" data-opt="${n}" aria-pressed="${sel}" ${fin ? 'disabled' : ''}>${esc(o.t)}</button>`;
    }).join('')}</div>`;
  }
  if (it.t === 'in') {
    if (it.code) b += putIde('main', () => ide('main', { body: staticCode(it.code) }));
    b += `<div class="ansb"><input id="ans" class="${fin ? L.fb.ok ? 'right' : 'wrong' : ''}" aria-label="Жауап" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Жауап" value="${esc(st.val)}" ${fin ? 'disabled' : ''}></div>`;
  }
  if (it.t === 'fill') {
    b += putIde('main', () => {
      let k = 0; const nx = st.fills.indexOf(null);
      return ide('main', { body: numbered(hl(it.code).replace(/_{3,}/g, () => {
        const n = k++, f = st.fills[n];
        const cls = f === null ? n === nx ? 'nx' : '' : !fin ? 'f' : st.chips[f] === it.ok[n] ? 'right' : 'wrong';
        return `<button class="slot ${cls}" data-slot="${n}" ${fin ? 'disabled' : ''} aria-label="${n + 1}-бос орын">${f !== null ? esc(st.chips[f]) : '&nbsp;'}</button>`;
      }).split('\n')) });
    });
    foot = `<div class="snips">${st.chips.map((c, n) => `<button class="snip ${st.fills.includes(n) ? 'used' : ''}" data-chip="${n}" ${fin || st.fills.includes(n) ? 'disabled' : ''}>${esc(c)}</button>`).join('')}</div>`;
  }
  if (it.t === 'ord') {
    b += putIde('main', () => ide('main', { body: `<div class="nl ord">${st.pool.map((_, n) => {
      const x = st.pool[st.ord[n]];
      return `<div class="cl"><i>${n + 1}</i>${x ? `<button class="ln ${fin ? x.t === it.lines[n] ? 'right' : 'wrong' : ''}" data-unord="${n}" ${fin ? 'disabled' : ''}>${hl(x.t)}</button>` : '<span class="gap"></span>'}</div>`;
    }).join('')}</div>` }));
    b += `<div class="pool">${st.pool.map((x, n) => `<button class="snip ${st.ord.includes(n) ? 'used' : ''}" data-ord="${n}" ${fin || st.ord.includes(n) ? 'disabled' : ''}>${hl(x.t)}</button>`).join('')}</div>`;
  }
  if (it.t === 'bug') b += putIde('main', () => ide('main', { body: `<div class="nl bug">${hl(it.code).split('\n').map((h, n) => {
    const sel = st.sel[0] === n + 1, cls = show && n + 1 === it.bugLine ? 'right' : fin && sel ? 'wrong' : sel ? 'sel' : '';
    return `<button class="cl ${cls}" data-bl="${n + 1}" aria-pressed="${sel}" ${fin ? 'disabled' : ''}><i>${n + 1}</i><span>${h || ' '}</span></button>`;
  }).join('')}</div>` }));
  if (it.t === 'code') {
    b += putIde('main', () => ide('main', { body: editor(st.code, 'code', fin), run: !fin, input: it.tests.some(t => t.in.length) }));
    foot = `<div class="keys">${keysHtml()}</div>`;
  }
  foot = it.t === 'brief' ? '<button class="btn" data-act="next">Жалғастыру</button>'
    : `${foot}<button class="btn chk" data-act="check" aria-label="Тексеру" ${canCheck() ? '' : 'disabled'}>${ic('check')}<span>Тексеру</span></button>`;
  const total = L.boss ? BOSS_LIVES : MAXH, left = L.boss ? BOSS_LIVES - L.mistakes : S.hearts;
  const hearts = L.free && !L.boss ? `<span class="hearts" role="img" aria-label="Жүрек жұмсалмайды">${ic('heart', 'red')}<b>∞</b></span>` : `<span class="hearts" role="img" aria-label="Жүрек: ${left}">${Array.from({ length: total }, (_, n) => ic('heart', n < left ? 'red' : 'off')).join('')}</span>`;
  return `<div class="lesson"><header class="lhead"><button class="ib" data-act="quit" aria-label="Шығу">${ic('x')}</button>${hearts}<span class="ib"></span></header>
    <div class="lprog" role="progressbar" aria-label="Сабақ барысы" aria-valuenow="${L.pos}" aria-valuemin="0" aria-valuemax="${L.items.length}"><i style="width:${(L.pos + (show ? 1 : 0)) / L.items.length * 100}%"></i></div>
    <div class="lbody ${it.t}">${b}</div>${fin ? fbView() : `<footer class="foot ${it.t}">${foot}</footer>`}</div>`;
}
function canCheck() {
  const it = cur(), st = L.st;
  switch (it.t) {
    case 'mc': case 'bug': return st.sel.length > 0;
    case 'in': return st.val.trim().length > 0;
    case 'fill': return !st.fills.includes(null);
    case 'ord': return st.ord.length === st.pool.length;
    case 'code': return st.code.trim().length > 0;
  }
  return true;
}
const normAns = s => s.trim().toLowerCase().replace(/\s+/g, ' ').replace(/[«»“”]/g, '"');
async function check() {
  const it = cur(), st = L.st, me = L;
  let ok = false, extra = null;
  if (it.t === 'mc') ok = st.opts.every((o, n) => o.ok === st.sel.includes(n));
  if (it.t === 'in') ok = it.ok.some(a => normAns(a) === normAns(st.val));
  if (it.t === 'fill') ok = st.fills.every((f, n) => st.chips[f] === it.ok[n]);
  if (it.t === 'ord') ok = st.ord.every((p, n) => st.pool[p].t === it.lines[n]);
  if (it.t === 'bug') ok = st.sel[0] === it.bugLine;
  if (it.t === 'code') {
    if (st.checking) return;
    st.checking = true; st.runs.main = { pending: true }; st.tab.main = 'out'; render();
    const b = $('.chk'); if (b) b.disabled = true;
    ok = true;
    for (const t of it.tests) {
      const r = await Py.run(st.code, t.in);
      if (L !== me || L.st !== st) return;
      if (st.runs.main.pending || !r.ok) st.runs.main = r;
      if (r.fail) { st.checking = false; render(); return; }
      if (!r.ok || norm(r.out) !== norm(t.out.join('\n'))) { ok = false; extra = { t, r }; st.runs.main = r; break; }
    }
    st.checking = false;
  }
  const firstTry = L.tries++ === 0;
  if (ok) {
    beep('ok');
    if (firstTry) { L.okFirst++; if (L.mode === 'practice') S.miss = S.miss.filter(k => k !== it.key); }
  } else {
    beep('bad'); L.mistakes++;
    if (it.key && L.mode !== 'custom' && !S.miss.includes(it.key)) S.miss = [...S.miss, it.key].slice(-60);
    if (!L.free && !L.boss) { regen(); S.hearts = Math.max(0, S.hearts - 1); }
  }
  save();
  L.fb = { ok, extra, reveal: !ok && L.boss, word: pick(['Керемет!', 'Дұрыс!', 'Жарайсың!', 'Тамаша!']) };
  render();
  if (ok || L.fb.reveal) showOutput();
}
/* дұрыс жауаптан кейін кодтың нағыз нәтижесін консольде көрсету */
async function showOutput() {
  const it = cur(), st = L.st;
  let c = null;
  if (it.t === 'mc') c = it.code;
  if (it.t === 'ord') c = it.lines.join('\n');
  if (it.t === 'fill') { let k = 0; c = it.code.replace(/_{3,}/g, () => it.ok[k++]); }
  if (!c || !Py.ready || /\b(input|open)\s*\(/.test(c)) return;
  const r = await Py.run(c);
  if (!L || L.st !== st || !L.fb || !r.ok || !r.out) return;
  st.runs.main = r; st.tab.main = 'out'; paintIde('main');
}
const NUDGE = {
  mc: 'Кодты жолма-жол оқып, қайта ойланып көр.', in: 'Кодты жолма-жол орындап шық.', fill: 'Қызыл орындарды қайта қара.',
  ord: 'Қызыл жолдардың орны басқа.', bug: 'Жақша, тырнақша, қос нүкте мен әріптерді тексер.', code: 'Күтілген нәтижемен салыстыр.'
};
function answerText(it) {
  if (it.t === 'mc') return it.ok.join(', ');
  if (it.t === 'in') return it.ok[0];
  if (it.t === 'fill') return it.ok.join(', ');
  if (it.t === 'bug') return `${it.bugLine}-жол`;
  return null;
}
function fbView() {
  const it = cur(), f = L.fb, x = f.extra;
  let more = '', say;
  if (f.ok) say = it.ex ? rich(it.ex) : 'Әрі қарай жүрейік.';
  else if (f.reveal) {
    say = it.ex ? rich(it.ex) : 'Келесі жолы міндетті түрде шығады.';
    const a = answerText(it), c = it.t === 'ord' ? it.lines.join('\n') : it.t === 'code' ? it.solution : null;
    more = a ? `<div class="ansl">Дұрыс жауап: <code>${esc(a)}</code></div>` : c ? `<pre class="cb">${hl(c)}</pre>` : '';
  } else {
    say = NUDGE[it.t];
    if (x && !x.r.ok) { const e = pyErr(x.r); say = esc(e.hint || e.head); }
  }
  if (x && x.r.ok && !f.reveal) more = `<dl class="cmp">${x.t.in.length ? `<div><dt>Енгізу</dt><dd>${esc(x.t.in.join('\n'))}</dd></div>` : ''}<div><dt>Күтілген</dt><dd>${esc(x.t.out.join('\n'))}</dd></div><div class="bad"><dt>Сенікі</dt><dd>${esc(norm(x.r.out)) || 'бос'}</dd></div></dl>`;
  const btn = f.ok || f.reveal ? `<button class="btn" data-act="${L.boss && L.mistakes >= BOSS_LIVES ? 'bossfail' : 'next'}">Жалғастыру</button>`
    : '<button class="btn" data-act="retry">Қайта көру</button><button class="link" data-act="reveal">Жауабын көру</button>';
  return `<div class="fb ${f.ok ? 'ok' : 'bad'} ${f.still ? 'still' : ''}" role="status"><div class="say">${pito(f.ok ? 'happy' : 'oops')}<div><b>${f.ok ? f.word : f.reveal ? 'Жауабы мынау' : 'Дәл емес'}</b><span>${say}</span></div></div>${more}${btn}</div>`;
}
const outOfHearts = () => !L.free && !L.boss && S.hearts <= 0;
function retry() {
  if (outOfHearts()) { modal = 'hearts'; return render(); }
  const st = L.st, it = cur();
  if (it.t === 'fill') st.fills = st.fills.map((f, n) => f !== null && st.chips[f] === it.ok[n] ? f : null);
  if (it.t === 'mc' || it.t === 'bug') st.sel = [];
  st.tab.main = 'code'; L.fb = null; render();
}
function next() {
  L.pos++;
  if (L.pos >= L.items.length) return finish();
  if (L.mode === 'lesson' && !L.boss && !L.free) { S.resume[L.pid + '/' + L.k] = { p: L.pos, ok: L.okFirst, bad: L.mistakes }; save(); }
  prepItem();
  if (outOfHearts()) modal = 'hearts';
  render();
}
function finish() {
  const perfect = L.mistakes === 0;
  let coins = 0, newSec = false, newDay = false, heart = false;
  if (L.mode !== 'custom') {
    if (L.mode === 'lesson') {
      const ds = doneSet(L.pid), first = !ds.includes(L.k);
      coins = first ? (L.boss ? 30 : 10) + (perfect ? 5 : 0) : 5;
      if (first) { ds.push(L.k); S.lessons++; }
      delete S.resume[L.pid + '/' + L.k];
      newSec = first && secDone(L.sec);
    } else {
      coins = 5; regen();
      if (S.hearts < MAXH) { S.hearts++; heart = true; }
    }
    S.xp += coins; S.coins += coins;
    if (S.last !== today()) { newDay = true; S.streak = S.last === today(1) ? S.streak + 1 : 1; S.last = today(); S.days = [...S.days, today()].slice(-60); }
    save();
  }
  beep('win');
  L.result = { coins, perfect, heart, acc: Math.round(L.okFirst / L.tasks * 100), newSec, newDay };
  view = 'result'; render(); window.scrollTo(0, 0);
}
function resultView() {
  const r = L.result, p = r.newSec ? PL[L.sec] : null;
  return `<div class="center"><div class="grow">${p ? stim(p, 'stim') : pito('happy')}
    <h1>${p ? `${esc(p.name)} бөлімі аяқталды!` : L.mode === 'practice' ? 'Жаттығу аяқталды!' : r.perfect ? 'Мінсіз өттің!' : 'Сабақ аяқталды!'}</h1><p>${esc(L.title)}</p>
    ${L.mode === 'custom' ? '' : `<div class="stats"><div>${ic('coin')}<b>+${r.coins}</b><span>тиын</span></div>${r.heart ? `<div>${ic('heart', 'red')}<b>+1</b><span>жүрек</span></div>` : ''}<div>${ic('check', 'grn')}<b>${r.acc}%</b><span>бірден дұрыс</span></div></div>
    ${r.newDay ? `<div class="card streak"><div><b>${S.streak}</b><span>күн қатарынан</span></div>${week()}</div>` : ''}`}</div>
    <div class="btns"><button class="btn" data-act="after">Жалғастыру</button></div></div>`;
}
const bossFailView = () => `<div class="center"><div class="grow">${pito('oops')}<h1>Сәл қалды!</h1><p>${BOSS_LIVES} рет қателестің. Қателескен тапсырмаларың Жаттығу бөлімінде тұр, соларды қайталап, қайта кел.</p></div>
  <div class="btns"><button class="btn" data-act="retryboss">Сынақты қайта бастау</button><button class="link" data-act="after">Кейінірек</button></div></div>`;

/* ---------- код алаңы ---------- */
const P = { tab: {}, runs: {}, stdin: {} };
function playView() {
  P.stdin.play = S.playIn;
  return `<div class="lesson">${head('Код алаңы', 'close')}<div class="lbody code">${putIde('play', () => ide('play', { body: editor(S.play, 'play'), run: true, input: needsInput(S.play) }))}</div>
    <footer class="foot only"><div class="keys">${keysHtml()}</div></footer></div>`;
}

/* ---------- автор құралы: сұрақ тексергіш ---------- */
let chk = null;
function checkerView() {
  let res = '';
  if (chk) {
    const n = chk.planet.lessons.reduce((a, l) => a + l.items.length, 0), sol = chk.sol;
    const msgs = [
      ...(chk.errors.length ? [] : [['ok', `Қате жоқ: ${chk.planet.lessons.length} сабақ, ${n} тапсырма.`]]),
      ...chk.errors.map(e => ['', `${e.line}-жол: ${e.msg}`]),
      ...(!sol ? [] : sol.pending ? [['w', 'Шешімдер Python-да тексерілуде…']] : sol.fail ? [['', 'Python іске қосылмады, шешімдер тексерілмеді.']] : sol.bad.length ? sol.bad.map(b => ['', `${b.line}-жол: шешім ${b.k}-тесттен өтпеді. Күтілген: ${b.want} · Шықты: ${b.got}`]) : [['ok', `Барлық шешім тесттерден өтті (${sol.n} тест).`]]),
      ...chk.warns.map(e => ['w', `${e.line}-жол: ${e.msg}`])
    ];
    res = `<div class="msgs">${msgs.map(([c, t]) => `<div class="msg ${c}">${esc(t)}</div>`).join('')}</div>
      ${chk.errors.length ? '' : `<h2>Ойнап көру</h2><div class="card rows">${chk.planet.lessons.map((l, k) => `<button class="row" data-try="${k}">${l.boss ? 'Сынақ: ' : `${k + 1}. `}${esc(l.title)}${ic('play')}</button>`).join('')}</div>`}`;
  }
  return head('Сұрақ тексергіш', 'back') + `<main class="page"><p class="note">Мәтінді FORMAT.md ережесімен жазып, осында қой.</p><textarea class="draft" id="draft" rows="12" spellcheck="false" aria-label="Сұрақтар мәтіні" placeholder="=== ПЛАНЕТА start&#10;=== САБАҚ Сәлем, Python!&#10;&#10;@таңдау&#10;...">${esc(S.draft)}</textarea>
    <div class="btnrow"><button class="btn" data-act="parse">Тексеру</button><button class="btn ghost" data-act="sample">Үлгіні қою</button></div>${res}</main>`;
}
async function parseDraft() {
  S.draft = $('#draft').value; save(); const c = chk = IFormat.parse(S.draft, 'draft'); render();
  const codes = c.errors.length ? [] : c.planet.lessons.flatMap(l => l.items.filter(it => it.t === 'code' && it.solution !== undefined));
  if (!codes.length) return;
  c.sol = { pending: true }; render();
  const bad = []; let n = 0;
  for (const it of codes) for (let k = 0; k < it.tests.length; k++) {
    const t = it.tests[k], r = await Py.run(it.solution, t.in); n++;
    if (r.fail) { c.sol = { fail: true }; if (view === 'checker') render(); return; }
    if (!r.ok || norm(r.out) !== norm(t.out.join('\n'))) bad.push({ line: t.line, k: k + 1, got: r.ok ? norm(r.out) : pyErr(r).head, want: t.out.join('\n') });
  }
  c.sol = { n, bad }; if (view === 'checker') render();
}

/* ---------- терезелер ---------- */
function modalView() {
  if (!modal) return '';
  const wrap = h => `<div class="scrim mid"><div class="sheet dlg" role="dialog" aria-modal="true">${h}</div></div>`;
  if (modal === 'hearts') {
    regen();
    const full = S.hearts >= MAXH, m = missPool().length || mixPool().length, inL = view === 'lesson', can = !full && S.coins >= REFILL;
    return wrap(`<div class="hearts big">${Array.from({ length: MAXH }, (_, n) => ic('heart', n < S.hearts ? 'red' : 'off')).join('')}</div><h2>${full ? 'Жүрегің толы' : S.hearts ? `${S.hearts} жүрек қалды` : 'Жүрек таусылды'}</h2>
      <p>${full ? 'Сабақта қателескенде бір жүрек кетеді.' : `Келесі жүрек ${nextHeartMin()} минуттан кейін қосылады.${inL ? ' Сабақ тоқтаған жерінен жалғасады.' : ''}`}</p>
      ${!full && m ? '<button class="btn" data-act="prheart">Жаттығып, жүрек алу</button>' : ''}
      ${can ? `<button class="btn ${m ? 'ghost' : ''}" data-act="refill">Толық толтыру ${ic('coin')}${REFILL}</button>` : ''}
      <button class="link" data-act="${inL && S.hearts <= 0 ? 'mquit' : 'mclose'}">${full ? 'Түсінікті' : inL && S.hearts <= 0 ? 'Сабақтан шығу' : 'Жабу'}</button>`);
  }
  if (modal === 'quit') return wrap(`<h2>Сабақтан шығасың ба?</h2><p>${L.boss ? 'Сынақ келесі жолы басынан басталады.' : L.mode === 'lesson' && !L.free ? 'Келесі жолы осы жерден жалғастырасың.' : 'Бұл жаттығудың нәтижесі сақталмайды.'}</p><button class="btn" data-act="mclose">Қалу</button><button class="link" data-act="mquit">Шығу</button>`);
  if (modal === 'reset') return wrap('<h2>Прогресті өшіру керек пе?</h2><p>Барлық сабақ, тиын мен күн сериясы өшеді. Мұны қайтару мүмкін емес.</p><button class="btn" data-act="mclose">Жоқ, қалсын</button><button class="link red" data-act="doreset">Өшіру</button>');
  if (modal.jump !== undefined) { const p = PL[modal.jump]; return wrap(`<img class="dimg" src="img/st/${p.id}.webp" alt=""><h2>${esc(p.name)}</h2><p>Бұл бөлім әлі жабық. Алдыңғы тақырыптарды білсең, осы жерден бастай аласың.</p><button class="btn" data-jump="${modal.jump}">Осы жерден бастау</button><button class="link" data-act="mclose">Жоқ</button>`); }
  return '';
}

/* ---------- сурет салу ---------- */
const VIEWS = { path: pathView, sections: sectionsView, glossary: glossaryView, practice: practiceView, profile: profileView, settings: settingsView, lesson: lessonView, result: resultView, bossfail: bossFailView, play: playView, checker: checkerView };
let drawn = null;
function render() {
  const v = S.seen ? view : 'ob', same = drawn === (L && view === 'lesson' ? L.st : v), y = same && $('.lbody') ? $('.lbody').scrollTop : 0;
  app.innerHTML = (S.seen ? VIEWS[view]() : obView()) + modalView();
  document.body.dataset.view = v;
  document.body.classList.toggle('wt', !!$('.tabs'));
  syncEditors();
  const lb = $('.lbody'); if (lb && y) lb.scrollTop = y;
  drawn = L && view === 'lesson' ? L.st : v;
}
function syncEditors() {
  app.querySelectorAll('.ed').forEach(e => {
    const ta = e.querySelector('textarea'), n = ta.value.split('\n').length;
    e.querySelector('.gut').textContent = Array.from({ length: n }, (_, k) => k + 1).join('\n');
    e.querySelector('.edhl').innerHTML = hl(ta.value) + ' ';
    const on = document.activeElement === ta, ln = ta.value.slice(0, ta.selectionStart).split('\n').length - 1;
    const c = e.querySelector('.caret'); c.style.display = on ? '' : 'none'; c.style.setProperty('--ln', ln);
  });
}
function syncKeys(ta) {
  const box = $('.keys'); if (!box) return;
  const s = suggest(ta.value, ta.selectionStart), id = s.pre + '|' + s.list.join();
  if (box.dataset.s === id) return;
  box.dataset.s = id; box.innerHTML = keysHtml(s.list, s.pre.length); box.scrollLeft = 0;
}
/* пернетақта ашылғанда сабақ көрінетін аймаққа сыяды */
const vv = window.visualViewport;
function fitView() { const r = document.documentElement.style; r.setProperty('--vh', (vv ? vv.height : innerHeight) + 'px'); r.setProperty('--vt', (vv ? vv.offsetTop : 0) + 'px'); }
if (vv) { vv.addEventListener('resize', fitView); vv.addEventListener('scroll', fitView); }
window.addEventListener('resize', fitView); fitView();

/* ---------- іске қосу ---------- */
async function runIde(id) {
  const st = view === 'play' ? P : L.st, me = L, code = id === 'play' ? S.play : id === 'main' ? st.code : cur().parts[+id.slice(1)].code;
  if (document.activeElement) document.activeElement.blur();
  st.runs[id] = { pending: true }; st.tab[id] = 'out'; paintIde(id);
  const inp = st.stdin[id];
  const r = await Py.run(code, inp ? inp.split('\n') : [], id === 'play' ? 8000 : 6000);
  if (st !== P && (L !== me || L.st !== st)) return;
  if (st.checking) return;
  st.runs[id] = r; paintIde(id);
}

const ACT = {
  ob() { S.seen = true; save(); S.sec = 0; if (lessonsOf(0).length) startLesson(0); else go('path'); },
  hearts() { modal = 'hearts'; render(); },
  prlock() { sheet = { k: nextLesson(curSec()) }; render(); },
  closesheet() { sheet = null; render(); }, closesheet2() { sheet = null; render(); },
  close() { go(view === 'play' ? 'practice' : 'path'); },
  back() { go(view === 'checker' ? 'settings' : 'profile'); },
  prmiss() { practice('miss'); }, prmix() { practice('mix'); }, play() { go('play'); Py.start(); },
  prheart() { practice(missPool().length ? 'miss' : 'mix'); },
  refill() { if (S.coins < REFILL) return; S.coins -= REFILL; S.hearts = MAXH; save(); modal = null; render(); },
  quit() { modal = 'quit'; render(); },
  mclose() { modal = null; render(); },
  mquit() { const c = L && L.mode; L = null; go(c === 'custom' ? 'checker' : c === 'practice' ? 'practice' : 'path'); },
  check() { if (document.activeElement) document.activeElement.blur(); return check(); },
  next, retry,
  reveal() { L.fb = { ...L.fb, reveal: true, still: true }; render(); showOutput(); },
  bossfail() { view = 'bossfail'; render(); },
  retryboss() { startLesson(L.k); },
  after() { const { mode, result, sec } = L; if (result && result.newSec && PL[sec + 1]) { S.sec = sec + 1; save(); } L = null; go(mode === 'custom' ? 'checker' : mode === 'practice' ? 'practice' : 'path'); },
  async install() { if (!instEvt) return; instEvt.prompt(); try { await instEvt.userChoice; } catch (e) {} instEvt = null; render(); },
  sound() { S.sound = !S.sound; save(); render(); },
  openall() { S.openAll = !S.openAll; save(); render(); },
  ver() { if (++verTaps >= 5) { verTaps = 0; S.author = !S.author; if (!S.author) S.openAll = false; save(); render(); } },
  askreset() { modal = 'reset'; render(); },
  doreset() { S = Object.assign(FRESH(), { seen: true, sound: S.sound, author: S.author, draft: S.draft }); save(); go('path'); },
  parse: parseDraft,
  async sample() { try { S.draft = await (await fetch('content/start.txt')).text(); } catch (e) {} save(); chk = null; render(); }
};

/* ---------- оқиғалар ---------- */
// пернетақта жабылып қалмауы үшін
app.addEventListener('mousedown', e => { if (e.target.closest('[data-key],[data-sug],.chk,.run')) e.preventDefault(); });
app.addEventListener('click', e => {
  const t = e.target.closest('button,[data-act]'); if (!t || t.disabled) return;
  if (t.dataset.act === 'closesheet' && e.target.closest('[data-stop]')) return;
  const d = t.dataset, st = L && L.st;
  if (d.go) return go(d.go);
  if (d.act) return ACT[d.act]();
  if (d.tile !== undefined) { sheet = { k: +d.tile }; return render(); }
  if (d.les !== undefined) return startLesson(+d.les);
  if (d.secpr !== undefined) return practice('sec', curSec(), +d.secpr);
  if (d.sec !== undefined) { const i = +d.sec; if (!secOpen(i)) { modal = { jump: i }; return render(); } S.sec = i; save(); return go('path'); }
  if (d.jump !== undefined) { S.jump.push(PL[+d.jump].id); S.sec = +d.jump; save(); return go('path'); }
  if (d.try !== undefined) { const l = chk.planet.lessons[+d.try]; return begin({ mode: 'custom', title: l.title, items: l.items }); }
  if (d.itab) { const id = t.closest('.ide').dataset.ide; (view === 'play' ? P : st).tab[id] = d.itab; return paintIde(id); }
  if (d.run !== undefined) return runIde(d.run);
  if (d.key !== undefined || d.sug !== undefined) {
    const ta = $('.ed textarea'); if (!ta) return;
    if (d.sug !== undefined) { ta.focus(); ta.setSelectionRange(ta.selectionStart - +d.n, ta.selectionStart); }
    return insertAt(ta, d.sug !== undefined ? d.sug : d.key === '⇥' ? '    ' : d.key);
  }
  if (!L || L.fb) return;
  if (d.opt !== undefined) { const n = +d.opt; st.sel = cur().ok.length > 1 ? st.sel.includes(n) ? st.sel.filter(x => x !== n) : [...st.sel, n] : [n]; return render(); }
  if (d.chip !== undefined) { const k = st.fills.indexOf(null); if (k >= 0) st.fills[k] = +d.chip; return render(); }
  if (d.slot !== undefined) { st.fills[+d.slot] = null; return render(); }
  if (d.ord !== undefined) { st.ord.push(+d.ord); return render(); }
  if (d.unord !== undefined) { st.ord.splice(+d.unord, 1); return render(); }
  if (d.bl !== undefined) { st.sel = [+d.bl]; return render(); }
});
app.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'ans') L.st.val = t.value;
  if (t.id === 'ed-code') L.st.code = t.value;
  if (t.id === 'ed-play') { S.play = t.value; save(); }
  if (t.dataset.stdin) { if (view === 'play') { S.playIn = P.stdin.play = t.value; save(); } else L.st.stdin[t.dataset.stdin] = t.value; }
  if (t.closest('.ed')) { syncEditors(); syncKeys(t); }
  const b = $('.chk'); if (b && L) b.disabled = !canCheck();
});
document.addEventListener('selectionchange', () => { const a = document.activeElement; if (a && a.closest && a.closest('.ed')) { syncEditors(); syncKeys(a); } });
const touch = () => matchMedia('(pointer:coarse)').matches;
app.addEventListener('focusin', e => { if (e.target.matches('textarea,input')) document.body.classList.toggle('kb', touch()); });
app.addEventListener('focusout', () => { document.body.classList.remove('kb'); syncEditors(); });
function insertAt(ta, s) { ta.focus(); ta.setRangeText(s, ta.selectionStart, ta.selectionEnd, 'end'); ta.dispatchEvent(new Event('input', { bubbles: true })); }
app.addEventListener('keydown', e => {
  const t = e.target;
  if (t.id === 'ans' && e.key === 'Enter') { e.preventDefault(); const b = $('.chk:not(:disabled)'); if (b) b.click(); return; }
  if (!t.closest('.ed')) return;
  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); const b = $('.chk:not(:disabled)') || $('.run'); if (b) b.click(); return; }
  if (e.key === 'Tab') { e.preventDefault(); insertAt(t, '    '); }
  if (e.key === 'Enter') {
    e.preventDefault();
    const v = t.value, p = t.selectionStart, row = v.slice(v.lastIndexOf('\n', p - 1) + 1, p);
    insertAt(t, '\n' + row.match(/^ */)[0] + (/:\s*$/.test(row) ? '    ' : ''));
  }
});
// Компьютер пернетақтасы: 1–9 жауап таңдау, Enter тексеру не жалғастыру, Esc артқа
document.addEventListener('keydown', e => {
  if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
  const t = e.target, typing = t.matches && t.matches('input,textarea');
  if (e.key === 'Escape') { if (typing) t.blur(); if (window.__back()) e.preventDefault(); return; }
  if (typing || modal || view !== 'lesson') return;
  if (/^[1-9]$/.test(e.key)) { const n = +e.key, b = app.querySelector(`[data-opt="${n - 1}"]:not(:disabled),[data-chip="${n - 1}"]:not(:disabled),[data-ord="${n - 1}"]:not(:disabled),[data-bl="${n}"]:not(:disabled)`); if (b) { e.preventDefault(); b.click(); } return; }
  if (e.key === 'Enter' && !(t.matches && t.matches('button'))) { const b = $('.fb .btn') || $('.foot .btn:not(:disabled)'); if (b) { e.preventDefault(); b.click(); } }
});
// Android «артқа» батырмасы
window.__back = () => {
  if (!S.seen) return false;
  if (modal === 'hearts' && view === 'lesson' && S.hearts <= 0) { ACT.mquit(); return true; }
  if (modal) { modal = null; render(); return true; }
  if (sheet) { sheet = null; render(); return true; }
  if (view === 'lesson') { ACT.quit(); return true; }
  if (view === 'result' || view === 'bossfail') { ACT.after(); return true; }
  if (view === 'checker' || view === 'settings') { ACT.back(); return true; }
  if (view === 'play') { ACT.close(); return true; }
  if (view !== 'path') { go('path'); return true; }
  return false;
};

/* ---------- бастау ---------- */
(async () => {
  if (location.hash === '#author') { S.author = true; save(); }
  await Promise.all(PL.map(p => loadPlanet(p.id)));
  render();
  setTimeout(() => Py.start(), 1200);
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost') && !/claude|anthropic/.test(location.host)) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
})();
