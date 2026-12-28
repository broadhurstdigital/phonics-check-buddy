// Checks grapheme splits against the official phonemic transcriptions.
// Run: node tests/sounds.test.js
global.window = {};
require('../data.js'); require('../sounds.js');
const D = window.PCB_DATA, S = window.PCB_SOUNDS;
const words = {};
for (const y of D.years) for (const k of ['practice', 'section1', 'section2'])
  for (const w of D.papers[y][k]) words[w.w] = { type: w.type, hint: D.papers[y].hints[w.w] || '' };
const phon = ipa => ipa.replace(/\//g, '').match(/tʃ|dʒ|eɪ|aɪ|ɔɪ|əʊ|aʊ|ɛə|ː|./gu).filter(x => x !== 'ː');
let bad = 0, checked = 0;
const fail = m => { bad++; console.log('FAIL', m); };
for (const [w, { type, hint }] of Object.entries(words)) {
  const parts = S.split(w);
  const cover = parts.flatMap(p => p.at).sort((a, b) => a - b).join();
  if (cover !== [...w].map((_, i) => i).join()) fail(w + ' letters not covered: ' + JSON.stringify(parts));
  for (const p of parts) if (!S.ALL.includes(p.g) && p.g !== 'rr') fail(w + ' unknown sound ' + p.g);
  if (type === 'real') continue;
  const ipas = hint.match(/\/[^/]+\//g); if (!ipas) { continue; }
  checked++;
  const want = parts.reduce((n, p) => n + (p.g === 'qu' || p.g === 'x' ? 2 : 1), 0);
  // Some transcriptions add a rhotic r, so accept that as one extra.
  if (!ipas.some(i => { const n = phon(i).length; return n === want || (/r/.test(w) && n === want + 1 && /[ɑɔɜɛə]ː?r/.test(i)); }))
    fail(w + ' ' + parts.map(p => p.g).join('·') + ' vs ' + ipas.join(' '));
}
for (const g of S.ALL) {
  const ex = S.EXAMPLE[g];
  if (!ex) fail('no example for ' + g);
  else if (!S.evidence(ex).includes(g)) fail(`example ${ex} does not show ${g}`);
  else if (!words[ex]) fail(`example ${ex} is not in any paper`);
  const n = Object.keys(words).filter(w => S.evidence(w).includes(g)).length;
  if (n < 3) console.log('few words for', g, n);
}
if (process.argv[2] === '-v') console.log(Object.entries(words).filter(([, v]) => v.type === 'real').map(([w]) => S.split(w).map(p => p.g).join('·')).sort().join('  '));
console.log(`${Object.keys(words).length} words, ${checked} checked against transcriptions, ${bad} failures`);
process.exit(bad ? 1 : 0);
