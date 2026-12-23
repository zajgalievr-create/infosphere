// Қолдануы: node tools/check.js content/start.txt
const fs = require('fs'), F = require('../format.js');
let bad = 0;
for (const f of process.argv.slice(2)) {
  const r = F.parse(fs.readFileSync(f, 'utf8'), f);
  const n = r.planet.lessons.reduce((a, l) => a + l.items.length, 0);
  console.log(`${f}: планета ${r.planet.id}, ${r.planet.lessons.length} сабақ, ${n} тапсырма`);
  r.errors.forEach(e => { bad++; console.log(`  ҚАТЕ ${e.line}-жол: ${e.msg}`); });
  r.warns.forEach(e => console.log(`  ескерту ${e.line}-жол: ${e.msg}`));
  // @код шешімдерін нағыз Python-да тексеру
  const { spawnSync } = require('child_process');
  /* әр тест бос бумада: файл есептері бір-біріне әсер етпесін */
  const tmp = () => require('fs').mkdtempSync(require('path').join(require('os').tmpdir(), 'infosphere-'));
  const norm = s => String(s).replace(/\r/g, '').split('\n').map(x => x.replace(/\s+$/, '')).join('\n').replace(/\n+$/, '');
  r.planet.lessons.forEach(L => L.items.forEach(it => {
    if (it.t !== 'code') return;
    if (it.solution === undefined) { console.log(`  шешімсіз @код ${it.line}-жол`); return; }
    it.tests.forEach((t, k) => {
      const p = spawnSync('python3', ['-c', it.solution], { cwd: tmp(), input: t.in.join('\n') + '\n', encoding: 'utf8', timeout: 5000 });
      if (norm(p.stdout) !== norm(t.out.join('\n'))) { bad++; console.log(`  ҚАТЕ ${t.line}-жол: шешім ${k + 1}-тесттен өтпеді. Күтілген: ${JSON.stringify(t.out.join('\n'))}, шықты: ${JSON.stringify(norm(p.stdout))} ${p.stderr ? p.stderr.trim().split('\n').pop() : ''}`); }
    });
  }));
}
process.exit(bad ? 1 : 0);
