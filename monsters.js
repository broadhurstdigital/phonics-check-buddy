/* =========================================================
   Phonics Check Buddy: monsters.js
   Every alien word in the papers has its own monster. The
   word seeds the drawing, so "splace" always looks the same
   on every device. Inline SVG, no image files.
   Exposes window.PCB_MONSTERS.
   ========================================================= */
(function () {
  'use strict';

  var INK = '#22254B', PAPER = '#FFF7EC', BLUSH = '#FF8F7A';
  var COLOURS = [
    ['#FF6B4A', '#FFC53D', '#D94A2B'], ['#2BB7C4', '#FFE08A', '#178592'], ['#FFC53D', '#FF6B4A', '#E09A12'],
    ['#33B87F', '#FFE08A', '#1C8D5C'], ['#FF8AC2', '#7C6BFF', '#DE5C9C'], ['#7C6BFF', '#FFC53D', '#5A48DB'],
    ['#5B8DEF', '#FF8AC2', '#3867C8'], ['#FF9F5C', '#2BB7C4', '#DB7632'], ['#C7B3FF', '#FF6B4A', '#9B80E8'],
    ['#8BD450', '#7C6BFF', '#5FA82B'], ['#F2645A', '#8FE3E8', '#C23F38'], ['#4FD0C0', '#FF6B4A', '#26A091']
  ];

  function hash(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function rng(seed) {
    var t = seed;
    return function () {
      t = (t + 0x6D2B79F5) | 0;
      var r = Math.imul(t ^ (t >>> 15), 1 | t);
      r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Bodies sit on y=172 in a 200x200 box. top = y of the crown, w = half width at the crown.
  var BODIES = [
    { d: 'M100 48C52 48 36 88 36 124C36 158 62 174 100 174C138 174 164 158 164 124C164 88 148 48 100 48Z', top: 50, face: 100 },
    { d: 'M100 34C70 34 62 62 58 92C52 128 44 174 100 174C156 174 148 128 142 92C138 62 130 34 100 34Z', top: 36, face: 88 },
    { d: 'M58 60Q100 44 142 60Q158 66 158 88V148Q158 174 132 174H68Q42 174 42 148V88Q42 66 58 60Z', top: 54, face: 98 },
    { d: 'M100 46C60 46 46 76 46 112V168Q55 178 64 168T82 168T100 168T118 168T136 168Q147 178 154 168V112C154 76 140 46 100 46Z', top: 48, face: 96 },
    { d: 'M100 72C44 72 24 102 24 132C24 160 52 174 100 174C148 174 176 160 176 132C176 102 156 72 100 72Z', top: 74, face: 114 },
    { d: 'M100 44C84 44 80 54 68 56C52 58 46 72 48 86C36 94 34 112 42 122C34 138 44 156 60 160C70 174 88 176 100 170C112 176 130 174 140 160C156 156 166 138 158 122C166 112 164 94 152 86C154 72 148 58 132 56C120 54 116 44 100 44Z', top: 47, face: 98 },
    { d: 'M100 30C78 30 68 48 68 70V140Q68 174 100 174T132 140V70C132 48 122 30 100 30Z', top: 32, face: 78 },
    { d: 'M100 52L122 60L144 62L148 84L162 102L152 122L152 146L130 156L112 174H88L70 156L48 146L48 122L38 102L52 84L56 62L78 60Z', top: 55, face: 102 }
  ];

  function st(w) { return ' stroke="' + INK + '" stroke-width="' + (w || 5) + '" stroke-linecap="round" stroke-linejoin="round"'; }
  function pick(r, a) { return a[Math.floor(r() * a.length)]; }

  function topper(kind, y, c) {
    switch (kind) {
      case 0: return '<path d="M112 ' + (y + 4) + 'Q118 ' + (y - 20) + ' 134 ' + (y - 26) + '" fill="none"' + st() + '/><circle cx="136" cy="' + (y - 28) + '" r="8" fill="' + c[1] + '"' + st(4) + '/>';
      case 1: return '<path d="M84 ' + (y + 4) + 'Q78 ' + (y - 16) + ' 64 ' + (y - 20) + 'M116 ' + (y + 4) + 'Q120 ' + (y - 20) + ' 134 ' + (y - 28) + '" fill="none"' + st() + '/><circle cx="62" cy="' + (y - 21) + '" r="6" fill="' + c[1] + '"' + st(4) + '/><circle cx="136" cy="' + (y - 29) + '" r="8" fill="' + c[1] + '"' + st(4) + '/>';
      case 2: return '<path d="M72 ' + (y + 14) + 'L62 ' + (y - 18) + 'L90 ' + (y + 4) + 'ZM128 ' + (y + 14) + 'L142 ' + (y - 22) + 'L110 ' + (y + 4) + 'Z" fill="' + c[1] + '"' + st() + '/>';
      case 3: return '<circle cx="66" cy="' + (y + 10) + '" r="17" fill="' + c[0] + '"' + st() + '/><circle cx="134" cy="' + (y + 10) + '" r="17" fill="' + c[0] + '"' + st() + '/><circle cx="66" cy="' + (y + 10) + '" r="7" fill="' + c[1] + '"/><circle cx="134" cy="' + (y + 10) + '" r="7" fill="' + c[1] + '"/>';
      case 4: return '<path d="M82 ' + (y + 8) + 'C66 ' + (y - 10) + ' 68 ' + (y - 36) + ' 78 ' + (y - 34) + 'S96 ' + (y - 12) + ' 94 ' + (y + 6) + 'ZM118 ' + (y + 8) + 'C134 ' + (y - 6) + ' 142 ' + (y - 26) + ' 130 ' + (y - 30) + 'S106 ' + (y - 12) + ' 106 ' + (y + 6) + 'Z" fill="' + c[0] + '"' + st() + '/>';
      case 5: return '<path d="M80 ' + (y + 8) + 'L74 ' + (y - 14) + 'L90 ' + (y - 4) + 'L98 ' + (y - 28) + 'L110 ' + (y - 6) + 'L126 ' + (y - 18) + 'L122 ' + (y + 8) + 'Z" fill="' + c[1] + '"' + st() + '/>';
      case 6: return '<path d="M100 ' + (y + 4) + 'V' + (y - 12) + '" fill="none"' + st() + '/><path d="M100 ' + (y - 10) + 'C78 ' + (y - 10) + ' 74 ' + (y - 28) + ' 76 ' + (y - 32) + 'C92 ' + (y - 34) + ' 100 ' + (y - 24) + ' 100 ' + (y - 10) + 'ZC122 ' + (y - 8) + ' 128 ' + (y - 24) + ' 126 ' + (y - 30) + 'C110 ' + (y - 32) + ' 102 ' + (y - 22) + ' 100 ' + (y - 10) + 'Z" fill="' + c[1] + '"' + st(4) + '/>';
      default: return '<path d="M88 ' + (y + 4) + 'Q80 ' + (y - 16) + ' 90 ' + (y - 24) + 'M100 ' + (y + 2) + 'Q98 ' + (y - 20) + ' 108 ' + (y - 30) + 'M112 ' + (y + 4) + 'Q114 ' + (y - 12) + ' 126 ' + (y - 16) + '" fill="none"' + st(6) + '/>';
    }
  }

  function limbs(kind, c, thin) {
    var x = thin ? 14 : 0;
    var feet = '<ellipse cx="' + (76 + x / 2) + '" cy="178" rx="17" ry="10" fill="' + c[2] + '"' + st() + '/><ellipse cx="' + (124 - x / 2) + '" cy="178" rx="17" ry="10" fill="' + c[2] + '"' + st() + '/>';
    var L = 44 + x * 1.7, R = 156 - x * 1.7;
    if (kind === 0) return feet;
    if (kind === 1) return feet + '<path d="M' + L + ' 124Q' + (L - 24) + ' 118 ' + (L - 26) + ' 96M' + R + ' 128Q' + (R + 20) + ' 134 ' + (R + 24) + ' 152" fill="none"' + st(9) + '/>';
    if (kind === 2) return feet + '<path class="mon-wave" d="M' + R + ' 124Q' + (R + 24) + ' 116 ' + (R + 24) + ' 90" fill="none"' + st(9) + '/><path d="M' + L + ' 128Q' + (L - 18) + ' 136 ' + (L - 20) + ' 154" fill="none"' + st(9) + '/>';
    return '<path d="M80 168V188M120 168V188M70 190H84M116 190H130" fill="none"' + st(7) + '/>';
  }

  function eyeball(x, y, r, lid) {
    return '<g class="mon-eye"><circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#fff"' + st(4) + '/>' +
      '<circle cx="' + (x + r * .14) + '" cy="' + (y + r * .12) + '" r="' + Math.max(4, r * .5) + '" fill="' + INK + '"/>' +
      '<circle cx="' + (x + r * .32) + '" cy="' + (y - r * .16) + '" r="' + Math.max(1.4, r * .16) + '" fill="#fff"/>' +
      (lid ? '<path d="M' + (x - r) + ' ' + (y - r * .2) + 'A' + r + ' ' + r + ' 0 0 1 ' + (x + r) + ' ' + (y - r * .2) + 'Z" fill="' + lid + '"' + st(4) + '/>' : '') + '</g>';
  }

  function face(r, y, c, thin) {
    var k = thin ? .74 : 1, e = Math.floor(r() * 6), lid = r() < .25 ? c[2] : '', s = '';
    if (e === 0) s = eyeball(100, y, 25 * k, lid);
    else if (e === 1) s = eyeball(74 + 26 * (1 - k), y + 2, 12 * k) + eyeball(101, y - 8, 17 * k, lid) + eyeball(129 - 28 * (1 - k), y + 1, 10 * k);
    else if (e === 2) s = eyeball(100 - 21 * k, y, 14 * k, lid) + eyeball(100 + 21 * k, y - 8, 20 * k, lid);
    else if (e === 3) s = eyeball(100 - 19 * k, y - 4, 17 * k, lid) + eyeball(100 + 21 * k, y + 1, 15 * k, lid);
    else s = eyeball(100 - 20 * k, y - 4, 21 * k, lid) + eyeball(100 + 24 * k, y + 2, 12 * k);
    var m = y + (e === 0 ? 38 : 33) * (thin ? .9 : 1), M = Math.floor(r() * 7), mouth;
    if (M === 0) mouth = '<path d="M84 ' + m + 'Q100 ' + (m + 14) + ' 116 ' + m + '" fill="none"' + st() + '/>';
    else if (M === 1) mouth = '<path d="M80 ' + (m - 3) + 'H120Q118 ' + (m + 20) + ' 100 ' + (m + 20) + 'T80 ' + (m - 3) + 'Z" fill="' + INK + '"' + st() + '/><path d="M88 ' + (m + 13) + 'Q100 ' + (m + 5) + ' 112 ' + (m + 13) + 'Q106 ' + (m + 18) + ' 100 ' + (m + 18) + 'T88 ' + (m + 13) + 'Z" fill="#FF7B7B"/><path d="M88 ' + (m - 1) + 'H99V' + (m + 6) + 'H88Z" fill="#fff"/>';
    else if (M === 2) mouth = '<path d="M82 ' + m + 'Q100 ' + (m + 12) + ' 118 ' + m + '" fill="none"' + st() + '/><path d="M88 ' + (m + 4) + 'L92 ' + (m + 14) + 'L97 ' + (m + 6) + 'ZM104 ' + (m + 6) + 'L109 ' + (m + 14) + 'L112 ' + (m + 4) + 'Z" fill="#fff"' + st(3) + '/>';
    else if (M === 3) mouth = '<ellipse cx="100" cy="' + (m + 4) + '" rx="8" ry="10" fill="' + INK + '"/><ellipse cx="100" cy="' + (m + 9) + '" rx="5" ry="4" fill="#FF7B7B"/>';
    else if (M === 4) mouth = '<path d="M82 ' + (m + 3) + 'Q88 ' + (m - 4) + ' 94 ' + (m + 3) + 'T106 ' + (m + 3) + 'T118 ' + (m + 3) + '" fill="none"' + st() + '/>';
    else if (M === 5) mouth = '<path d="M84 ' + m + 'Q100 ' + (m + 12) + ' 116 ' + m + '" fill="none"' + st() + '/><path d="M101 ' + (m + 7) + 'Q102 ' + (m + 20) + ' 110 ' + (m + 18) + 'T113 ' + (m + 3) + '" fill="#FF7B7B"' + st(4) + '/>';
    else mouth = '<path d="M80 ' + (m - 2) + 'Q100 ' + (m + 26) + ' 120 ' + (m - 2) + 'Z" fill="#fff"' + st() + '/><path d="M93 ' + m + 'V' + (m + 9) + 'M107 ' + m + 'V' + (m + 9) + '"' + st(3) + '/>';
    var bx = thin ? 22 : 40;
    var cheeks = '<circle cx="' + (100 - bx) + '" cy="' + (m - 2) + '" r="7" fill="' + BLUSH + '" opacity=".7"/><circle cx="' + (100 + bx) + '" cy="' + (m - 2) + '" r="7" fill="' + BLUSH + '" opacity=".7"/>';
    return cheeks + s + mouth;
  }

  function pattern(kind, c) {
    if (kind === 0) return '<ellipse cx="100" cy="168" rx="38" ry="34" fill="' + PAPER + '" opacity=".75"/>';
    if (kind === 1) return '<g fill="' + c[2] + '" opacity=".55"><circle cx="52" cy="136" r="9"/><circle cx="66" cy="158" r="6"/><circle cx="148" cy="140" r="8"/><circle cx="136" cy="162" r="7"/><circle cx="62" cy="74" r="6"/><circle cx="140" cy="72" r="8"/></g>';
    if (kind === 2) return '<g stroke="' + c[2] + '" stroke-width="9" opacity=".5" fill="none"><path d="M20 152Q100 172 180 152M20 172Q100 192 180 172M40 62Q100 40 160 62"/></g>';
    if (kind === 3) return '<path d="M20 150Q34 138 48 150T76 150T104 150T132 150T160 150T188 150V200H20Z" fill="' + c[1] + '" opacity=".85"/>';
    return '<path d="M116 30C170 50 176 130 128 180H190V30Z" fill="' + c[2] + '" opacity=".28"/>';
  }

  var uid = 0;
  // seed: any string (an alien word). opts.cls adds a class, opts.title an accessible name.
  function svg(seed, opts) {
    opts = opts || {};
    var r = rng(hash('pcb:' + seed)); r();
    var c = COLOURS[Math.floor(r() * COLOURS.length)];
    var bi = Math.floor(r() * BODIES.length), b = BODIES[bi], thin = bi === 6;
    var id = 'm' + (++uid);
    var top = topper(Math.floor(r() * 8), b.top, c), L = limbs(Math.floor(r() * 4), c, thin), p = pattern(Math.floor(r() * 5), c);
    var a11y = opts.title ? ' role="img" aria-label="' + opts.title + '"' : ' aria-hidden="true"';
    return '<svg viewBox="0 0 200 200" class="mon ' + (opts.cls || '') + '"' + a11y + '><g class="mon-body">' + L + top +
      '<clipPath id="' + id + '"><path d="' + b.d + '"/></clipPath><path d="' + b.d + '" fill="' + c[0] + '"/><g clip-path="url(#' + id + ')">' + p + '</g>' +
      '<path d="' + b.d + '" fill="none"' + st(5.5) + '/>' + face(r, b.face, c, thin) + '</g></svg>';
  }
  function colour(seed) { var r = rng(hash('pcb:' + seed)); r(); return COLOURS[Math.floor(r() * COLOURS.length)][0]; }

  /* ---- First friends: the ten stickers the first version gave out.
     Kept so nobody loses a monster they already collected. ---- */
  function eye(cx, cy, r) {
    var pr = Math.max(3.4, r * 0.44);
    return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#fff" stroke="' + INK + '" stroke-width="3.5"/>' +
           '<circle cx="' + (cx + r * 0.16) + '" cy="' + (cy + r * 0.14) + '" r="' + pr + '" fill="' + INK + '"/>';
  }
  var BLUSH1 = '#FFB4A2';
  var MONSTER_PALETTES = [
    ['#FF6B4A', '#FFC53D'], // coral  · yellow bud
    ['#2BB7C4', '#FF6B4A'], // teal   · coral bud
    ['#FFC53D', '#12B886'], // yellow · green bud
    ['#12B886', '#FFC53D'], // green  · yellow bud
    ['#FF8AC2', '#7C6BFF'], // pink   · purple bud
    ['#7C6BFF', '#FF6B4A'], // purple · coral bud
    ['#5B8DEF', '#FFC53D'], // blue   · yellow bud
    ['#FF9F5C', '#2BB7C4'], // orange · teal bud
    ['#C7B3FF', '#FF6B4A'], // lilac  · coral bud
    ['#3FD0E0', '#FFC53D']  // cyan   · yellow bud
  ];

  // The Asymmetry Law: every Wobbler has one large + one small eye set at
  // DIFFERENT heights. eye() draws a white eye with the ink outline and an
  // off-centre pupil; builders call it with mismatched r + cy.
  function eye(cx, cy, r) {
    var pr = Math.max(3.4, r * 0.44);
    return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#fff" stroke="' + INK + '" stroke-width="3.5"/>' +
           '<circle cx="' + (cx + r * 0.16) + '" cy="' + (cy + r * 0.14) + '" r="' + pr + '" fill="' + INK + '"/>';
  }

  // Each builder returns an SVG string (150x150 viewBox). Signature is
  // (f, bud): body fill + antenna-bud accent. Outline is always ink.
  var MONSTER_BUILDERS = [
    // 0: round
    function (f, bud) {
      return '<ellipse cx="75" cy="90" rx="52" ry="47" fill="' + f + '" stroke="' + INK + '" stroke-width="5"/>' +
        '<path d="M90 46 Q99 24 111 18" stroke="' + INK + '" stroke-width="5" fill="none" stroke-linecap="round"/>' +
        '<circle cx="113" cy="16" r="7" fill="' + bud + '" stroke="' + INK + '" stroke-width="3"/>' +
        '<ellipse cx="75" cy="104" rx="27" ry="20" fill="' + PAPER + '" opacity=".92"/>' +
        eye(60, 84, 18) + eye(99, 74, 9) +
        '<circle cx="45" cy="102" r="7" fill="' + BLUSH1 + '" opacity=".85"/>' +
        '<path d="M62 108 Q78 122 92 106" stroke="' + INK + '" stroke-width="5" fill="none" stroke-linecap="round"/>';
    },
    // 1: horned/spiky
    function (f, bud) {
      return '<circle cx="75" cy="84" r="48" fill="' + f + '" stroke="' + INK + '" stroke-width="5"/>' +
        '<path d="M45 52 L37 30 L60 48 Z" fill="' + f + '" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/>' +
        '<path d="M74 44 L70 20 L90 42 Z" fill="' + f + '" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/>' +
        '<path d="M100 48 Q110 30 120 26" stroke="' + INK + '" stroke-width="5" fill="none" stroke-linecap="round"/>' +
        '<circle cx="122" cy="24" r="6.5" fill="' + bud + '" stroke="' + INK + '" stroke-width="3"/>' +
        '<ellipse cx="75" cy="99" rx="24" ry="17" fill="' + PAPER + '" opacity=".9"/>' +
        eye(62, 80, 16) + eye(96, 72, 8.5) +
        '<circle cx="48" cy="96" r="6.5" fill="' + BLUSH1 + '" opacity=".85"/>' +
        '<path d="M60 102 Q75 116 90 102" stroke="' + INK + '" stroke-width="5" fill="none" stroke-linecap="round"/>';
    },
    // 2: blob with legs
    function (f, bud) {
      return '<path d="M75 24 C42 24 30 58 32 84 C34 112 54 130 75 130 C96 130 116 112 118 84 C120 58 108 24 75 24Z" fill="' + f + '" stroke="' + INK + '" stroke-width="5"/>' +
        '<rect x="56" y="126" width="11" height="16" rx="5" fill="' + f + '" stroke="' + INK + '" stroke-width="4"/>' +
        '<rect x="84" y="126" width="11" height="16" rx="5" fill="' + f + '" stroke="' + INK + '" stroke-width="4"/>' +
        '<path d="M58 44 Q50 24 40 20" stroke="' + INK + '" stroke-width="5" fill="none" stroke-linecap="round"/>' +
        '<circle cx="38" cy="18" r="6.5" fill="' + bud + '" stroke="' + INK + '" stroke-width="3"/>' +
        '<ellipse cx="75" cy="100" rx="26" ry="19" fill="' + PAPER + '" opacity=".9"/>' +
        eye(61, 74, 17) + eye(96, 82, 9) +
        '<circle cx="47" cy="98" r="7" fill="' + BLUSH1 + '" opacity=".85"/>' +
        '<path d="M60 104 Q76 118 92 104" stroke="' + INK + '" stroke-width="5" fill="none" stroke-linecap="round"/>';
    },
    // 3: fluffy/furry
    function (f, bud) {
      var spikes = '';
      for (var i = 0; i < 18; i++) {
        var ang = (i / 18) * Math.PI * 2;
        var x1 = 75 + Math.cos(ang) * 44, y1 = 80 + Math.sin(ang) * 44;
        var x2 = 75 + Math.cos(ang) * 57, y2 = 80 + Math.sin(ang) * 57;
        spikes += '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>';
      }
      return spikes +
        '<circle cx="75" cy="80" r="45" fill="' + f + '" stroke="' + INK + '" stroke-width="4"/>' +
        '<path d="M90 44 Q99 26 110 22" stroke="' + INK + '" stroke-width="5" fill="none" stroke-linecap="round"/>' +
        '<circle cx="112" cy="20" r="6" fill="' + bud + '" stroke="' + INK + '" stroke-width="3"/>' +
        '<ellipse cx="75" cy="98" rx="23" ry="16" fill="' + PAPER + '" opacity=".9"/>' +
        eye(61, 76, 16) + eye(95, 68, 8.5) +
        '<circle cx="48" cy="94" r="6.5" fill="' + BLUSH1 + '" opacity=".85"/>' +
        '<path d="M60 100 Q75 113 90 100" stroke="' + INK + '" stroke-width="5" fill="none" stroke-linecap="round"/>';
    },
    // 4: tall alien
    function (f, bud) {
      return '<rect x="42" y="34" width="66" height="94" rx="30" fill="' + f + '" stroke="' + INK + '" stroke-width="5"/>' +
        '<path d="M60 36 Q52 16 40 12" stroke="' + INK + '" stroke-width="5" fill="none" stroke-linecap="round"/>' +
        '<circle cx="38" cy="10" r="6.5" fill="' + bud + '" stroke="' + INK + '" stroke-width="3"/>' +
        '<rect x="54" y="98" width="42" height="26" rx="12" fill="' + PAPER + '" opacity=".9"/>' +
        eye(62, 72, 17) + eye(94, 80, 8.5) +
        '<circle cx="50" cy="98" r="6.5" fill="' + BLUSH1 + '" opacity=".85"/>' +
        '<path d="M60 106 Q75 118 90 106" stroke="' + INK + '" stroke-width="5" fill="none" stroke-linecap="round"/>';
    },
    // 5: square friendly
    function (f, bud) {
      return '<rect x="30" y="36" width="90" height="86" rx="26" fill="' + f + '" stroke="' + INK + '" stroke-width="5"/>' +
        '<path d="M58 38 Q52 18 42 14" stroke="' + INK + '" stroke-width="5" fill="none" stroke-linecap="round"/>' +
        '<circle cx="40" cy="12" r="6.5" fill="' + bud + '" stroke="' + INK + '" stroke-width="3"/>' +
        '<rect x="52" y="96" width="46" height="24" rx="11" fill="' + PAPER + '" opacity=".9"/>' +
        eye(58, 72, 17) + eye(94, 64, 9) +
        '<circle cx="46" cy="94" r="6.5" fill="' + BLUSH1 + '" opacity=".85"/>' +
        '<path d="M56 98 Q75 118 96 98" stroke="' + INK + '" stroke-width="5" fill="none" stroke-linecap="round"/>';
    },
    // 6: wide chomper
    function (f, bud) {
      return '<path d="M28 68 Q28 24 75 24 Q122 24 122 68 Q122 112 94 114 L56 114 Q28 112 28 68Z" fill="' + f + '" stroke="' + INK + '" stroke-width="5"/>' +
        '<path d="M92 40 Q102 22 114 18" stroke="' + INK + '" stroke-width="5" fill="none" stroke-linecap="round"/>' +
        '<circle cx="116" cy="16" r="6.5" fill="' + bud + '" stroke="' + INK + '" stroke-width="3"/>' +
        '<ellipse cx="75" cy="96" rx="26" ry="17" fill="' + PAPER + '" opacity=".9"/>' +
        eye(58, 60, 16) + eye(94, 52, 8.5) +
        '<circle cx="44" cy="80" r="6.5" fill="' + BLUSH1 + '" opacity=".85"/>' +
        '<path d="M58 96 Q75 112 92 96" stroke="' + INK + '" stroke-width="5" fill="none" stroke-linecap="round"/>';
    },
    // 7: tentacle waver
    function (f, bud) {
      return '<path d="M34 108 Q22 86 36 74 M116 108 Q128 86 114 74" stroke="' + INK + '" stroke-width="6" fill="none" stroke-linecap="round"/>' +
        '<ellipse cx="75" cy="82" rx="46" ry="40" fill="' + f + '" stroke="' + INK + '" stroke-width="5"/>' +
        '<path d="M90 46 Q99 28 110 24" stroke="' + INK + '" stroke-width="5" fill="none" stroke-linecap="round"/>' +
        '<circle cx="112" cy="22" r="6.5" fill="' + bud + '" stroke="' + INK + '" stroke-width="3"/>' +
        '<ellipse cx="75" cy="98" rx="23" ry="16" fill="' + PAPER + '" opacity=".9"/>' +
        eye(61, 78, 16) + eye(95, 70, 8.5) +
        '<circle cx="48" cy="94" r="6.5" fill="' + BLUSH1 + '" opacity=".85"/>' +
        '<path d="M60 100 Q75 113 90 100" stroke="' + INK + '" stroke-width="5" fill="none" stroke-linecap="round"/>';
    },
    // 8: dotted giant
    function (f, bud) {
      return '<path d="M75 22 C42 22 32 56 34 90 C37 118 55 132 75 132 C95 132 113 118 116 90 C120 56 108 22 75 22Z" fill="' + f + '" stroke="' + INK + '" stroke-width="5"/>' +
        '<path d="M58 42 Q50 22 38 18" stroke="' + INK + '" stroke-width="5" fill="none" stroke-linecap="round"/>' +
        '<circle cx="36" cy="16" r="6.5" fill="' + bud + '" stroke="' + INK + '" stroke-width="3"/>' +
        '<circle cx="52" cy="60" r="5" fill="' + PAPER + '" opacity=".5"/><circle cx="100" cy="52" r="4" fill="' + PAPER + '" opacity=".5"/><circle cx="102" cy="96" r="5" fill="' + PAPER + '" opacity=".5"/>' +
        '<ellipse cx="75" cy="102" rx="26" ry="19" fill="' + PAPER + '" opacity=".9"/>' +
        eye(62, 76, 17) + eye(96, 68, 9) +
        '<circle cx="48" cy="98" r="7" fill="' + BLUSH1 + '" opacity=".85"/>' +
        '<path d="M60 104 Q76 118 92 104" stroke="' + INK + '" stroke-width="5" fill="none" stroke-linecap="round"/>';
    },
    // 9: ear-flap cheerful
    function (f, bud) {
      return '<ellipse cx="32" cy="74" rx="14" ry="20" fill="' + f + '" stroke="' + INK + '" stroke-width="4"/>' +
        '<ellipse cx="118" cy="74" rx="14" ry="20" fill="' + f + '" stroke="' + INK + '" stroke-width="4"/>' +
        '<circle cx="75" cy="78" r="48" fill="' + f + '" stroke="' + INK + '" stroke-width="5"/>' +
        '<path d="M90 40 Q100 20 112 16" stroke="' + INK + '" stroke-width="5" fill="none" stroke-linecap="round"/>' +
        '<circle cx="114" cy="14" r="6.5" fill="' + bud + '" stroke="' + INK + '" stroke-width="3"/>' +
        '<ellipse cx="75" cy="96" rx="25" ry="17" fill="' + PAPER + '" opacity=".9"/>' +
        eye(60, 72, 17) + eye(94, 64, 9) +
        '<circle cx="47" cy="92" r="6.5" fill="' + BLUSH1 + '" opacity=".85"/>' +
        '<path d="M58 98 Q75 112 92 98" stroke="' + INK + '" stroke-width="5" fill="none" stroke-linecap="round"/>';
    }
  ];

  function buildMonsterSVG(builderIndex, paletteIndex, extraClass) {
    var pal = MONSTER_PALETTES[paletteIndex % MONSTER_PALETTES.length];
    var inner = MONSTER_BUILDERS[builderIndex % MONSTER_BUILDERS.length](pal[0], pal[1]);
    return '<svg viewBox="0 0 150 150" xmlns="http://www.w3.org/2000/svg" class="' + (extraClass || '') + '">' + inner + '</svg>';
  }
  window.PCB_MONSTERS = { svg: svg, colour: colour, first: buildMonsterSVG };
})();
