/* =========================================================
   Phonics Check Buddy: sounds.js
   Splits every word in data.js into graphemes (the letters
   that make one sound) so the app can draw sound buttons,
   track which sounds are secure and pick practice words.
   Exposes window.PCB_SOUNDS.

   A split digraph (a-e, i-e ...) is written 'a-e' and covers
   two letter positions. split(word) returns
     [{ g: 'ph', at: [0, 1] }, { g: 'i-e', at: [2, 4] }, ...]
   tests/sounds.test.js checks the result against the official
   phonemic transcriptions for the alien words.
   ========================================================= */
(function (root) {
  'use strict';

  var THREE = ['igh', 'air'];
  var TWO = ['qu', 'sh', 'ch', 'th', 'ng', 'wh', 'ph', 'ck', 'ff', 'll', 'ss', 'zz', 'rr',
    'ai', 'ay', 'ee', 'ea', 'ie', 'oa', 'oo', 'ow', 'ou', 'oi', 'oy', 'ar', 'or', 'ur', 'ir', 'er',
    'ue', 'ew', 'aw', 'au'];
  var VOWELS = 'aeiou';

  // Words the general rule would cut in the wrong place.
  var FIXED = {
    arrow: 'a rr ow', beehive: 'b ee h i-e v', giving: 'g i v i ng', diving: 'd i v i ng',
    trapeze: 't r a p e-e z', concrete: 'c o n c r e-e t', reptiles: 'r e p t i-e l s',
    eaten: 'ea t e n', saucers: 's au c er s', grateful: 'g r a-e t f u l'
  };

  function fromList(word, list) {
    var out = [], pos = 0, splits = [];
    list.forEach(function (g) {
      if (g.indexOf('-') > 0) { out.push({ g: g, at: [pos] }); splits.push(out[out.length - 1]); pos += 1; return; }
      if (splits.length && word[pos] === 'e' && word.substr(pos, g.length) !== g) { splits.pop().at.push(pos); pos += 1; }
      var at = [];
      for (var i = 0; i < g.length; i++) at.push(pos + i);
      out.push({ g: g, at: at });
      pos += g.length;
    });
    if (splits.length && word[pos] === 'e') splits.pop().at.push(pos);
    return out;
  }

  function split(word) {
    if (FIXED[word]) return fromList(word, FIXED[word].split(' '));
    var out = [], i = 0, magicE = -1;
    while (i < word.length) {
      if (i === magicE) { i += 1; continue; }
      var three = word.substr(i, 3), two = word.substr(i, 2);
      if (THREE.indexOf(three) >= 0) { out.push({ g: three, at: [i, i + 1, i + 2] }); i += 3; continue; }
      // vowel + one consonant sound + final e (allowing a plural s)
      var m = /^([aeiou])(ph|th|ch|sh|[bcdfgklmnpstvz])e(s?)$/.exec(word.slice(i));
      if (m) {
        magicE = i + 1 + m[2].length;
        out.push({ g: m[1] + '-e', at: [i, magicE] });
        i += 1; continue;
      }
      if (TWO.indexOf(two) >= 0) { out.push({ g: two, at: [i, i + 1] }); i += 2; continue; }
      out.push({ g: word[i], at: [i] }); i += 1;
    }
    return out;
  }

  function isVowel(g) { return VOWELS.indexOf(g[0]) >= 0; }

  // Reading skills that sit on top of single sounds.
  function skills(word) {
    var parts = split(word), out = [], v = [];
    parts.forEach(function (p, i) { if (isVowel(p.g)) v.push(i); });
    if (v.length > 1) return ['two-syllable'];
    var before = v.length ? v[0] : 0, after = v.length ? parts.length - v[0] - 1 : 0;
    if (before === 2) out.push('blend-start');
    if (before >= 3) out.push('blend-three');
    if (after >= 2) out.push('blend-end');
    return out;
  }

  // The map, in roughly the order schools teach them.
  var GROUPS = [
    { id: 'letters', name: 'Letter meadow', plain: 'Single letters', sounds: 's a t p i n m d g o c k e u r h b f l j v w x y z qu'.split(' ') },
    { id: 'pairs', name: 'Pebble beach', plain: 'Two letters, one sound', sounds: 'ck ff ll ss zz sh ch th ng wh ph'.split(' ') },
    { id: 'vowels', name: 'Vowel woods', plain: 'Vowel teams', sounds: 'ai ee igh oa oo ar or ur ow oi air er'.split(' ') },
    { id: 'twins', name: 'Lookalike lagoon', plain: 'More ways to spell a sound', sounds: 'ay ea ie oy ir ue aw ew ou au'.split(' ') },
    { id: 'split', name: 'Split-e peaks', plain: 'Split digraphs', sounds: 'a-e e-e i-e o-e u-e'.split(' ') },
    { id: 'skills', name: 'Blending bridge', plain: 'Blending', sounds: ['blend-start', 'blend-end', 'blend-three', 'two-syllable'] }
  ];
  var LABEL = { 'blend-start': 'two at the start', 'blend-end': 'two at the end', 'blend-three': 'three at the start', 'two-syllable': 'two syllables' };
  var EXAMPLE = {
    s: 'self', a: 'at', t: 'turn', p: 'plug', i: 'in', n: 'name', m: 'milk', d: 'deck', g: 'gift', o: 'chop', c: 'clip', k: 'kick', e: 'beg', u: 'sum', r: 'ramp',
    h: 'hill', b: 'back', f: 'fang', l: 'lock', j: 'jump', v: 'vest', w: 'wink', x: 'index', y: 'yell', z: 'quiz', qu: 'quilt', ck: 'lock', ff: 'vaff', ll: 'shell', ss: 'chess',
    zz: 'jazz', sh: 'shed', ch: 'chin', th: 'thin', ng: 'hang', wh: 'white', ph: 'dolphin', ai: 'grains', ee: 'queen', igh: 'high', oa: 'goat', oo: 'zoom', ar: 'shark',
    or: 'horn', ur: 'turn', ow: 'low', oi: 'coin', air: 'stair', er: 'river', ay: 'spray', ea: 'clean', ie: 'pie', oy: 'toy', ir: 'dirt', ue: 'glued', aw: 'straw',
    ew: 'few', ou: 'clouds', au: 'haunt', 'a-e': 'shape', 'e-e': 'theme', 'i-e': 'white', 'o-e': 'globe', 'u-e': 'cute',
    'blend-start': 'clip', 'blend-end': 'junk', 'blend-three': 'splits', 'two-syllable': 'kicking'
  };

  var ALL = [];
  GROUPS.forEach(function (g) { g.sounds.forEach(function (s) { ALL.push(s); }); });
  function label(g) { return LABEL[g] || g.replace('-', '‑'); }
  // Everything a word gives evidence about: its sounds and its skills.
  function evidence(word) {
    var seen = {};
    split(word).forEach(function (p) { if (ALL.indexOf(p.g) >= 0) seen[p.g] = 1; });
    skills(word).forEach(function (s) { seen[s] = 1; });
    return Object.keys(seen);
  }

  // The word with a dot under single letters, a line under teams and a
  // bow joining split digraphs, as teachers draw them.
  function html(word) {
    var parts = split(word), out = '', owner = [];
    parts.forEach(function (p, n) { p.at.forEach(function (i) { owner[i] = n; }); });
    word.split('').forEach(function (ch, i) { out += '<span class="sb-l" data-p="' + owner[i] + '" style="grid-column:' + (i + 1) + '">' + ch + '</span>'; });
    parts.forEach(function (p, n) {
      var a = p.at[0] + 1, z = p.at[p.at.length - 1] + 2, kind = p.g.indexOf('-') > 0 ? 'bow' : p.at.length > 1 ? 'line' : 'dot';
      out += '<span class="sb-m sb-' + kind + '" data-p="' + n + '" style="grid-column:' + a + '/' + z + '"></span>';
    });
    return '<span class="sb" role="img" aria-label="' + word + ', sounds: ' + parts.map(function (p) { return p.g; }).join(', ') + '">' + out + '</span>';
  }

  root.PCB_SOUNDS = { html: html, split: split, skills: skills, evidence: evidence, GROUPS: GROUPS, ALL: ALL, label: label, EXAMPLE: EXAMPLE };
})(typeof window !== 'undefined' ? window : globalThis);
