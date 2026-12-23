/* Infosphere сұрақ форматы: мәтінді сабақтарға айналдырады.
   Толық сипаттама: FORMAT.md */
(function (root) {
  const TYPES = {
    'түсіндірме': 'brief', 'таңдау': 'mc', 'жаз': 'in', 'толтыр': 'fill',
    'рет': 'ord', 'код': 'code', 'қате': 'bug'
  };
  const NAMES = { brief: 'түсіндірме', mc: 'таңдау', in: 'жаз', fill: 'толтыр', ord: 'рет', code: 'код', bug: 'қате' };
  const BLANK = /_{3,}/g;

  function parse(text, file) {
    const lines = String(text).replace(/\r/g, '').replace(/\t/g, '    ').split('\n');
    const planet = { id: null, lessons: [] };
    const errors = [], warns = [];
    let lesson = null, item = null, code = null, codeStart = 0;
    const err = (ln, msg) => errors.push({ line: ln, msg, file });
    const warn = (ln, msg) => warns.push({ line: ln, msg, file });

    for (let i = 0; i < lines.length; i++) {
      const raw = lines[i], l = raw.trim(), ln = i + 1;
      if (code) {
        if (l.startsWith('```')) { addCode(code.join('\n')); code = null; }
        else code.push(raw.replace(/\s+$/, ''));
        continue;
      }
      if (l.startsWith('%%')) continue;
      if (l.startsWith('```')) {
        if (!item) err(ln, 'Код блогы ешбір тапсырманың ішінде емес. Алдымен @түр жолын жазыңыз.');
        code = []; codeStart = ln; continue;
      }
      let m;
      if ((m = l.match(/^===\s*ПЛАНЕТА\s*(.*)$/i))) { planet.id = m[1].trim(); item = null; continue; }
      if ((m = l.match(/^===\s*(САБАҚ|БОСС)\s*(.*)$/i))) {
        lesson = { title: m[2].trim() || 'Атаусыз сабақ', boss: /БОСС/i.test(m[1]), items: [], line: ln };
        if (!m[2].trim()) warn(ln, 'Сабақтың атауы жоқ.');
        planet.lessons.push(lesson); item = null; continue;
      }
      if (l.startsWith('===')) { err(ln, 'Түсініксіз жол. «=== САБАҚ атауы», «=== БОСС атауы» немесе «=== ПЛАНЕТА id» болуы керек.'); continue; }
      if (l.startsWith('@')) {
        const k = l.slice(1).trim().toLowerCase(), t = TYPES[k];
        if (!t) { err(ln, `Белгісіз тапсырма түрі: @${k}. Болатын түрлер: ${Object.keys(TYPES).map(x => '@' + x).join(', ')}`); item = null; continue; }
        if (!lesson) { err(ln, 'Тапсырма сабақтан бұрын тұр. Алдымен «=== САБАҚ атауы» жазыңыз.'); item = null; continue; }
        item = { t, q: [], parts: [], code: null, ok: [], bad: [], ex: [], tests: [], line: ln };
        lesson.items.push(item); continue;
      }
      if (!item) { if (l) err(ln, 'Бұл жол ешбір тапсырмаға жатпайды.'); continue; }
      if (item.t === 'brief') {
        if (l.startsWith('! ')) { item.ex.push(l.slice(2)); continue; }
        item.parts.push({ text: raw.trim() }); continue;
      }
      if ((m = raw.match(/^\s*\*\s?(.*)$/))) { item.ok.push(m[1].replace(/\s+$/, '')); continue; }
      if ((m = raw.match(/^\s*-\s(.*)$/)) || l === '-') { item.bad.push(m ? m[1].replace(/\s+$/, '') : ''); continue; }
      if (l.startsWith('!')) { item.ex.push(l.replace(/^!\s?/, '')); continue; }
      if ((m = raw.match(/^\s*>\s?(.*)$/))) {
        let t = item.tests[item.tests.length - 1];
        if (!t || t.out.length) { t = { in: [], out: [], line: ln }; item.tests.push(t); }
        t.in.push(m[1].replace(/\s+$/, '')); continue;
      }
      if ((m = raw.match(/^\s*<\s?(.*)$/))) {
        let t = item.tests[item.tests.length - 1];
        if (!t) { t = { in: [], out: [], line: ln }; item.tests.push(t); }
        t.out.push(m[1].replace(/\s+$/, '')); t.hasOut = true; continue;
      }
      if (item.ok.length || item.bad.length || item.tests.length) { if (l) err(ln, 'Сұрақ мәтіні жауаптардан кейін тұр. Мәтінді жауаптардың алдына жазыңыз.'); continue; }
      item.q.push(raw.trim());
    }
    if (code) err(codeStart, 'Код блогы жабылмаған. Соңына ``` қосыңыз.');

    function addCode(c) {
      if (!item) return;
      if (item.t === 'brief') { item.parts.push({ code: c }); return; }
      if (item.t === 'code' && item.tests.length && item.solution === undefined) { item.solution = c; return; }
      if (item.code !== null) {
        if (item.t === 'code' && item.solution === undefined) { item.solution = c; return; }
        err(codeStart, item.t === 'code' ? '@код тапсырмасында ең көбі екі код блогы болады: бастапқы код және шешім.' : 'Бұл тапсырмада екі код блогы бар. Біреуі ғана болуы керек.'); return;
      }
      item.code = c;
    }

    // тексеру
    if (!planet.id) err(1, 'Планета көрсетілмеген. Файлдың басына «=== ПЛАНЕТА start» сияқты жол жазыңыз.');
    if (!planet.lessons.length) err(1, 'Бірде-бір сабақ жоқ.');
    planet.lessons.forEach(L => {
      if (!L.items.length) err(L.line, `«${L.title}» сабағында тапсырма жоқ.`);
      L.items.forEach(it => {
        it.q = trimLines(it.q).join('\n');
        it.ex = it.ex.join('\n');
        const at = it.line, nm = '@' + NAMES[it.t];
        const needQ = () => { if (!it.q) err(at, `${nm}: сұрақ мәтіні жоқ.`); };
        const needEx = () => { if (!it.ex) warn(at, `${nm}: түсініктеме (! жолы) жоқ. Оқушы қате жібергенде көмектеседі.`); };
        switch (it.t) {
          case 'brief':
            it.parts = mergeText(it.parts);
            if (!it.parts.length) err(at, '@түсіндірме бос.');
            break;
          case 'mc':
            needQ(); needEx();
            if (!it.ok.length) err(at, '@таңдау: дұрыс жауап (* жолы) жоқ.');
            if (!it.bad.length) err(at, '@таңдау: қате нұсқа (- жолы) жоқ. Кемінде біреу керек.');
            if (it.ok.length + it.bad.length > 6) warn(at, '@таңдау: нұсқа тым көп, 6-дан аспағаны жақсы.');
            break;
          case 'in':
            needQ(); needEx();
            if (!it.ok.length) err(at, '@жаз: дұрыс жауап (* жолы) жоқ.');
            break;
          case 'fill': {
            needQ(); needEx();
            if (it.code === null) { err(at, '@толтыр: бос орны бар код блогы жоқ.'); break; }
            const n = (it.code.match(BLANK) || []).length;
            if (!n) err(at, '@толтыр: кодта бос орын (___) жоқ.');
            if (n !== it.ok.length) err(at, `@толтыр: кодта ${n} бос орын, ал дұрыс жауап (* жолы) ${it.ok.length}. Саны бірдей болуы керек.`);
            break;
          }
          case 'ord': {
            needQ(); needEx();
            if (it.code === null) { err(at, '@рет: дұрыс ретпен жазылған код блогы жоқ.'); break; }
            const ls = it.code.split('\n').filter(s => s.trim());
            if (ls.length < 2) err(at, '@рет: кемінде 2 жол керек.');
            if (ls.length > 8) warn(at, '@рет: жол тым көп, телефонда ыңғайсыз болады.');
            it.lines = ls;
            break;
          }
          case 'code':
            needQ(); needEx();
            if (!it.tests.length) err(at, '@код: тест жоқ. Күтілетін нәтижені < жолымен жазыңыз.');
            it.tests.forEach(t => { if (!t.hasOut) err(t.line, '@код: бұл тестте күтілетін нәтиже (< жолы) жоқ.'); });
            if (it.code === null) it.code = '';
            break;
          case 'bug': {
            needQ(); needEx();
            if (it.code === null) { err(at, '@қате: код блогы жоқ.'); break; }
            const n = it.code.split('\n').length, k = parseInt(it.ok[0], 10);
            if (it.ok.length !== 1 || !(k >= 1 && k <= n)) err(at, `@қате: қате жолдың нөмірін * жолымен жазыңыз (1-ден ${n}-ге дейін).`);
            else it.bugLine = k;
            break;
          }
        }
      });
    });
    return { planet, errors, warns };
  }
  function trimLines(a) { let s = 0, e = a.length; while (s < e && !a[s]) s++; while (e > s && !a[e - 1]) e--; return a.slice(s, e); }
  function mergeText(parts) {
    const out = [];
    parts.forEach(p => {
      if (p.text !== undefined) {
        const last = out[out.length - 1];
        if (last && last.text !== undefined) last.text += '\n' + p.text; else out.push({ text: p.text });
      } else out.push(p);
    });
    return out.map(p => p.text !== undefined ? { text: trimLines(p.text.split('\n')).join('\n') } : p).filter(p => p.code !== undefined || p.text);
  }
  const api = { parse, TYPES, NAMES, BLANK };
  if (typeof module !== 'undefined') module.exports = api; else root.IFormat = api;
})(typeof window !== 'undefined' ? window : globalThis);
