/* =========================================================
   Phonics Check Buddy — app.js
   Vanilla JS, no build step, no dependencies.
   ========================================================= */
(function () {
  'use strict';

  /* ---------------------------------------------------------
     1. CONTENT DATA (from data.js — window.PCB_DATA)
     Word lists and hints live in data.js, keyed by paper year,
     transcribed verbatim from the official DfE materials.
     --------------------------------------------------------- */

  var DATA = window.PCB_DATA || { years: [], papers: {} };
  var YEAR_KEY = 'pcb_year_v1';
  var MIX_YEAR = 'mix';   // special "Mix-up paper" — randomised across all years
  var DEFAULT_YEAR = (DATA.years && DATA.years[0]) || '2026';

  function paperFor(year) {
    return (DATA.papers && DATA.papers[year]) || DATA.papers[DEFAULT_YEAR] || { practice: [], section1: [], section2: [], hints: {} };
  }

  function loadYear() {
    try {
      var y = localStorage.getItem(YEAR_KEY);
      if (y && (y === MIX_YEAR || (DATA.papers && DATA.papers[y]))) return y;
    } catch (e) {}
    return DEFAULT_YEAR;
  }
  function saveYear(y) {
    try { localStorage.setItem(YEAR_KEY, y); } catch (e) {}
  }

  // Accessors for the currently-selected paper year (App.year).
  function currentPaper() { return paperFor(App.year); }
  function practiceWords() { return currentPaper().practice; }
  function section1Words() { return currentPaper().section1; }
  function section2Words() { return currentPaper().section2; }
  function currentHints() { return currentPaper().hints || {}; }

  var REAL_WORD_NOTE = "Must be read as the real word (correct vowel/sound choice).";

  var PASS_MARK_NOTE = 'The pass mark is usually around 32 out of 40 — every child moves at their own pace.';

  /* ---------------------------------------------------------
     2. MONSTER SVGs — 10 cute, varied, inline, no assets
     --------------------------------------------------------- */

  // Wonderword ink + shared face colours. Every Wobbler is drawn with a
  // single fixed navy ink outline; pal[0] is the body fill and pal[1] is
  // the antenna-bud accent. (pal[1] no longer sets the outline.)
  var INK = '#22254B';
  var PAPER = '#FFF7EC';
  var BLUSH = '#FFB4A2';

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
        '<circle cx="45" cy="102" r="7" fill="' + BLUSH + '" opacity=".85"/>' +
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
        '<circle cx="48" cy="96" r="6.5" fill="' + BLUSH + '" opacity=".85"/>' +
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
        '<circle cx="47" cy="98" r="7" fill="' + BLUSH + '" opacity=".85"/>' +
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
        '<circle cx="48" cy="94" r="6.5" fill="' + BLUSH + '" opacity=".85"/>' +
        '<path d="M60 100 Q75 113 90 100" stroke="' + INK + '" stroke-width="5" fill="none" stroke-linecap="round"/>';
    },
    // 4: tall alien
    function (f, bud) {
      return '<rect x="42" y="34" width="66" height="94" rx="30" fill="' + f + '" stroke="' + INK + '" stroke-width="5"/>' +
        '<path d="M60 36 Q52 16 40 12" stroke="' + INK + '" stroke-width="5" fill="none" stroke-linecap="round"/>' +
        '<circle cx="38" cy="10" r="6.5" fill="' + bud + '" stroke="' + INK + '" stroke-width="3"/>' +
        '<rect x="54" y="98" width="42" height="26" rx="12" fill="' + PAPER + '" opacity=".9"/>' +
        eye(62, 72, 17) + eye(94, 80, 8.5) +
        '<circle cx="50" cy="98" r="6.5" fill="' + BLUSH + '" opacity=".85"/>' +
        '<path d="M60 106 Q75 118 90 106" stroke="' + INK + '" stroke-width="5" fill="none" stroke-linecap="round"/>';
    },
    // 5: square friendly
    function (f, bud) {
      return '<rect x="30" y="36" width="90" height="86" rx="26" fill="' + f + '" stroke="' + INK + '" stroke-width="5"/>' +
        '<path d="M58 38 Q52 18 42 14" stroke="' + INK + '" stroke-width="5" fill="none" stroke-linecap="round"/>' +
        '<circle cx="40" cy="12" r="6.5" fill="' + bud + '" stroke="' + INK + '" stroke-width="3"/>' +
        '<rect x="52" y="96" width="46" height="24" rx="11" fill="' + PAPER + '" opacity=".9"/>' +
        eye(58, 72, 17) + eye(94, 64, 9) +
        '<circle cx="46" cy="94" r="6.5" fill="' + BLUSH + '" opacity=".85"/>' +
        '<path d="M56 98 Q75 118 96 98" stroke="' + INK + '" stroke-width="5" fill="none" stroke-linecap="round"/>';
    },
    // 6: wide chomper
    function (f, bud) {
      return '<path d="M28 68 Q28 24 75 24 Q122 24 122 68 Q122 112 94 114 L56 114 Q28 112 28 68Z" fill="' + f + '" stroke="' + INK + '" stroke-width="5"/>' +
        '<path d="M92 40 Q102 22 114 18" stroke="' + INK + '" stroke-width="5" fill="none" stroke-linecap="round"/>' +
        '<circle cx="116" cy="16" r="6.5" fill="' + bud + '" stroke="' + INK + '" stroke-width="3"/>' +
        '<ellipse cx="75" cy="96" rx="26" ry="17" fill="' + PAPER + '" opacity=".9"/>' +
        eye(58, 60, 16) + eye(94, 52, 8.5) +
        '<circle cx="44" cy="80" r="6.5" fill="' + BLUSH + '" opacity=".85"/>' +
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
        '<circle cx="48" cy="94" r="6.5" fill="' + BLUSH + '" opacity=".85"/>' +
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
        '<circle cx="48" cy="98" r="7" fill="' + BLUSH + '" opacity=".85"/>' +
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
        '<circle cx="47" cy="92" r="6.5" fill="' + BLUSH + '" opacity=".85"/>' +
        '<path d="M58 98 Q75 112 92 98" stroke="' + INK + '" stroke-width="5" fill="none" stroke-linecap="round"/>';
    }
  ];

  function buildMonsterSVG(builderIndex, paletteIndex, extraClass) {
    var pal = MONSTER_PALETTES[paletteIndex % MONSTER_PALETTES.length];
    var inner = MONSTER_BUILDERS[builderIndex % MONSTER_BUILDERS.length](pal[0], pal[1]);
    return '<svg viewBox="0 0 150 150" xmlns="http://www.w3.org/2000/svg" class="' + (extraClass || '') + '">' + inner + '</svg>';
  }

  function randomMonsterVariant() {
    return {
      builder: Math.floor(Math.random() * MONSTER_BUILDERS.length),
      palette: Math.floor(Math.random() * MONSTER_PALETTES.length)
    };
  }

  /* ---------------------------------------------------------
     2b. Inline UI icons (no emoji in controls / results)
     --------------------------------------------------------- */

  // Yellow star with ink outline — reward / praise / burst.
  var ICON_STAR =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.5 5.5L20 9l-4 4 1 6-5-3-5 3 1-6-4-4 5.5-.5z" fill="#FFC53D" stroke="#22254B" stroke-width="2" stroke-linejoin="round"/></svg>';
  // Ink star glyph — for the teal history lead-chip.
  var ICON_STAR_INK =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.5 5.5L20 9l-4 4 1 6-5-3-5 3 1-6-4-4 5.5-.5z" fill="#22254B"/></svg>';
  // Ink sun glyph — for the yellow practice lead-chip.
  var ICON_SUN_INK =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.5" fill="#22254B"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M5 19l2-2" stroke="#22254B" stroke-width="2.4" stroke-linecap="round"/></svg>';
  // Shuffle glyph — the Mix-up (randomised paper) chip.
  var ICON_SHUFFLE =
    '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#22254B" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M16 3h5v5"/><path d="M4 20 21 3"/><path d="M21 16v5h-5"/><path d="M15 15l6 6"/><path d="M4 4l5 5"/></svg>';
  // Line clock — empty-history state.
  var ICON_CLOCK =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="#22254B" stroke-width="2.4"/><path d="M12 7v5l3 2" fill="none" stroke="#22254B" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  // Silhouette shapes for the sticker zero-state shelf.
  var EMPTY_SILHOUETTES = [
    '<svg viewBox="0 0 150 150"><circle cx="75" cy="80" r="46" fill="#22254B"/></svg>',
    '<svg viewBox="0 0 150 150"><rect x="30" y="40" width="90" height="84" rx="28" fill="#22254B"/></svg>',
    '<svg viewBox="0 0 150 150"><ellipse cx="75" cy="82" rx="50" ry="46" fill="#22254B"/></svg>',
    '<svg viewBox="0 0 150 150"><path d="M75 30C40 30 32 62 34 92 36 118 54 130 75 130s39-12 41-38C118 62 110 30 75 30Z" fill="#22254B"/></svg>',
    '<svg viewBox="0 0 150 150"><circle cx="75" cy="80" r="46" fill="#22254B"/></svg>'
  ];

  /* ---------------------------------------------------------
     3. Small helpers
     --------------------------------------------------------- */

  function $(sel) { return document.querySelector(sel); }
  function $all(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }
  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  var STORAGE_KEY = 'pcb_history_v1';
  var MUTE_KEY = 'pcb_muted_v1';
  var STICKER_KEY = 'pcb_stickers_v1';

  function loadHistory() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function saveHistoryEntry(entry) {
    try {
      var hist = loadHistory();
      hist.unshift(entry);
      if (hist.length > 40) hist = hist.slice(0, 40);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(hist));
    } catch (e) { /* localStorage unavailable — fail silently */ }
  }

  function clearHistory() {
    // Only clears history — stickers are kept separate on purpose (a kid's
    // collection is sacred and must survive "Clear history").
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
  }

  function loadStickers() {
    try {
      var raw = localStorage.getItem(STICKER_KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function saveStickers(list) {
    try { localStorage.setItem(STICKER_KEY, JSON.stringify(list)); } catch (e) { /* unavailable — fail silently */ }
  }

  function addStickers(newOnes) {
    // Persist and return the full collection. Safe when localStorage throws.
    var list = loadStickers();
    for (var i = 0; i < newOnes.length; i++) list.push(newOnes[i]);
    saveStickers(list);
    return list;
  }

  function loadMuted() {
    try { return localStorage.getItem(MUTE_KEY) === '1'; } catch (e) { return false; }
  }
  function saveMuted(v) {
    try { localStorage.setItem(MUTE_KEY, v ? '1' : '0'); } catch (e) {}
  }

  function formatDate(iso) {
    try {
      var d = new Date(iso);
      return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) + ' ' +
        d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
    } catch (e) { return ''; }
  }

  /* ---------------------------------------------------------
     4. Sound (WebAudio synth chimes — no assets)
     --------------------------------------------------------- */

  var audioCtx = null;
  function getAudioCtx() {
    if (!window.AudioContext && !window.webkitAudioContext) return null;
    if (!audioCtx) {
      try {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      } catch (e) { audioCtx = null; }
    }
    return audioCtx;
  }

  function playChime(kind) {
    if (App.muted) return;
    var ctx = getAudioCtx();
    if (!ctx) return;
    if (ctx.state === 'suspended') { ctx.resume().catch(function(){}); }

    var now = ctx.currentTime;
    var notes;
    if (kind === 'correct') notes = [523.25, 659.25, 783.99];
    else if (kind === 'wrong') notes = [392.0, 349.23];
    else if (kind === 'celebrate') notes = [523.25, 659.25, 783.99, 1046.5];
    else notes = [440];

    notes.forEach(function (freq, i) {
      try {
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        var start = now + i * 0.11;
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(0.12, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.32);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.35);
      } catch (e) { /* ignore synth errors */ }
    });
  }

  /* ---------------------------------------------------------
     5. App state + navigation
     --------------------------------------------------------- */

  var App = {
    muted: loadMuted(),
    year: loadYear(),    // selected paper year (key into PCB_DATA.papers)
    newStickers: [],     // stickers earned in the just-finished Big Check
    mode: null,          // 'practice' | 'test'
    sections: [],        // array of arrays of {w,type}
    sectionIndex: 0,
    words: [],           // flattened current session words
    index: 0,            // pointer within `words`
    marks: [],           // { word, type, correct }
    monsterMap: {},      // word -> {builder, palette}
    hintOpen: false,
    marking: false,      // true while a mark is being processed / transition pending
    pendingAdvanceTimer: null
  };

  function assignMonsters(words) {
    words.forEach(function (item) {
      if (item.type === 'pseudo' && !App.monsterMap[item.w]) {
        App.monsterMap[item.w] = randomMonsterVariant();
      }
    });
  }

  function showScreen(id) {
    $all('[data-screen]').forEach(function (el) {
      el.hidden = (el.id !== id);
    });
    // Grain is switched OFF on the play screen so nothing competes with the
    // reading word (body.playing::before { display:none }).
    document.body.classList.toggle('playing', id === 'screen-card');
    // Keep the floating Ko-fi widget out of the way of a child mid-check —
    // hide it on the section-intro and card/play screens, show it everywhere else.
    if (id === 'screen-card' || id === 'screen-intro') {
      if (window.PCB_kofiHide) window.PCB_kofiHide();
    } else {
      if (window.PCB_kofiShow) window.PCB_kofiShow();
    }
    window.scrollTo(0, 0);
  }

  function track(name, params) {
    if (window.PCB_track) window.PCB_track(name, params || {});
  }

  /* ---------------------------------------------------------
     6. Home screen
     --------------------------------------------------------- */

  // Papers from this year onward are treated as "recent" and get the
  // full-size chip treatment; anything older renders smaller/muted under
  // a subtle "Older papers" divider so 13 chips still read as kid-simple
  // on a 375px phone. Bump this if/when older papers get added again.
  var RECENT_YEAR_CUTOFF = 2022;

  function renderYearChips() {
    var host = $('#yearChips');
    if (!host) return;
    host.innerHTML = '';

    var years = DATA.years || [];
    var recent = years.filter(function (y) { return parseInt(y, 10) >= RECENT_YEAR_CUTOFF; });
    var older = years.filter(function (y) { return parseInt(y, 10) < RECENT_YEAR_CUTOFF; });

    function makeChip(year, older) {
      var chip = document.createElement('button');
      var selected = (year === App.year);
      chip.className = 'year-chip' + (older ? ' year-chip--older' : '') + (selected ? ' year-chip--selected' : '');
      chip.type = 'button';
      chip.textContent = year;
      chip.setAttribute('aria-pressed', String(selected));
      chip.addEventListener('click', function () {
        if (App.year === year) return;
        App.year = year;
        saveYear(year);
        renderYearChips();
        updateTestSubLabel();
      });
      return chip;
    }

    function makeMixChip() {
      var chip = document.createElement('button');
      var selected = (App.year === MIX_YEAR);
      chip.className = 'year-chip year-chip--mix' + (selected ? ' year-chip--selected' : '');
      chip.type = 'button';
      chip.innerHTML = ICON_SHUFFLE + '<span>Mix-up</span>';
      chip.setAttribute('aria-pressed', String(selected));
      chip.addEventListener('click', function () {
        if (App.year === MIX_YEAR) return;
        App.year = MIX_YEAR;
        saveYear(MIX_YEAR);
        renderYearChips();
        updateTestSubLabel();
      });
      return chip;
    }

    // The Mix-up chip renders first, ahead of the newest year.
    host.appendChild(makeMixChip());

    recent.forEach(function (year) { host.appendChild(makeChip(year, false)); });

    if (older.length) {
      var divider = document.createElement('span');
      divider.className = 'year-chips-divider';
      divider.textContent = 'Older papers';
      divider.setAttribute('role', 'separator');
      host.appendChild(divider);
      older.forEach(function (year) { host.appendChild(makeChip(year, true)); });
    }
  }

  function updateTestSubLabel() {
    var el = $('#testSubLabel');
    if (!el) return;
    el.textContent = App.year === MIX_YEAR ? '40 words · mix-up paper' : ('40 words · ' + App.year + ' paper');
  }

  function renderStickers() {
    var grid = $('#stickerGrid');
    var countEl = $('#stickerCount');
    if (!grid) return;
    var stickers = loadStickers();
    grid.innerHTML = '';
    // Drop any zero-state block from a previous render before deciding.
    var prevEmpty = grid.parentNode.querySelector('.sticker-empty');
    if (prevEmpty) prevEmpty.remove();

    if (!stickers.length) {
      if (countEl) countEl.textContent = '';
      // Zero-state: a full-width dashed block with locked silhouettes +
      // copy — rendered as a sibling of the grid so it never becomes a
      // one-word-per-line grid item (the old wrap bug).
      var empty = document.createElement('div');
      empty.className = 'sticker-empty empty';
      var silrow = '<div class="empty__silrow">';
      for (var si = 0; si < EMPTY_SILHOUETTES.length; si++) {
        silrow += '<div class="empty__sil">' + EMPTY_SILHOUETTES[si] + '</div>';
      }
      silrow += '</div>';
      empty.innerHTML = silrow +
        '<p class="empty__title">No monster friends yet</p>' +
        '<p class="empty__sub">Finish The Big Check to meet your first monster friend. They’ll live here on your shelf.</p>';
      grid.parentNode.insertBefore(empty, grid.nextSibling);
      return;
    }

    if (countEl) {
      countEl.textContent = stickers.length + ' monster friend' + (stickers.length === 1 ? '' : 's') + ' collected';
    }

    stickers.forEach(function (s) {
      var cell = document.createElement('div');
      cell.className = 'sticker-cell';
      cell.innerHTML = buildMonsterSVG(s.b, s.p);
      if (s.year) cell.title = 'The Big Check · ' + (s.year === MIX_YEAR ? 'Mix-up' : s.year);
      // Simple wobble on tap — nothing fancy.
      cell.addEventListener('click', function () {
        cell.classList.remove('sticker-cell--wobble');
        void cell.offsetWidth;
        cell.classList.add('sticker-cell--wobble');
      });
      grid.appendChild(cell);
    });
  }

  function renderHome() {
    var mascotHost = $('#homeMascot');
    mascotHost.innerHTML = buildMonsterSVG(2, 2);

    renderYearChips();
    updateTestSubLabel();
    renderStickers();

    var listEl = $('#historyList');
    var hist = loadHistory();
    listEl.innerHTML = '';

    var existingClear = $('.history-clear');
    if (existingClear) existingClear.remove();

    if (!hist.length) {
      var empty = document.createElement('div');
      empty.className = 'history-empty empty';
      empty.innerHTML =
        '<div class="empty__icon">' + ICON_CLOCK + '</div>' +
        '<p class="empty__title">No runs yet</p>' +
        '<p class="empty__sub">No attempts yet — try Practice to get started!</p>';
      listEl.appendChild(empty);
      return;
    }

    hist.forEach(function (h) {
      var isTest = (h.mode === 'test');
      var row = document.createElement('div');
      row.className = 'history-item';

      var lead = document.createElement('span');
      lead.className = 'history-item__lead ' + (isTest ? 'history-item__lead--test' : 'history-item__lead--practice');
      lead.setAttribute('aria-hidden', 'true');
      lead.innerHTML = isTest ? ICON_STAR_INK : ICON_SUN_INK;
      row.appendChild(lead);

      var left = document.createElement('div');
      left.className = 'history-item__main';
      var modeLabel = (isTest ? 'The Big Check' : 'Practice');
      // Older entries have no `year` — render them fine without it.
      if (h.year) modeLabel += ' · ' + (h.year === MIX_YEAR ? 'Mix-up' : h.year);
      left.innerHTML = '<div class="history-item__mode">' + modeLabel +
        '</div><div class="history-item__date">' + formatDate(h.date) + '</div>';
      row.appendChild(left);
      var score = document.createElement('div');
      score.className = 'history-item__score' + (h.mode === 'practice' ? ' history-item__score--practice' : '');
      score.textContent = isTest ? (h.score + ' / ' + h.total) : 'Done';
      row.appendChild(score);
      listEl.appendChild(row);
    });

    var clearBtn = document.createElement('button');
    clearBtn.className = 'history-clear';
    clearBtn.textContent = 'Clear history';
    clearBtn.addEventListener('click', function () {
      clearHistory();
      renderHome();
    });
    listEl.parentElement.appendChild(clearBtn);
  }

  /* ---------------------------------------------------------
     7. Starting sessions
     --------------------------------------------------------- */

  function resetSessionState() {
    App.index = 0;
    App.marks = [];
    App.hintOpen = false;
  }

  /* ---------------------------------------------------------
     Mix-up paper — a fresh randomised paper drawn from ALL
     years' word banks. Pure runtime helper: reads DATA.papers
     read-only, never mutates it. Returns a paper-shaped object
     { practice, section1, section2, hints } where every pseudo
     word carries its own `hint` (captured from its source
     year), so hint lookups work without knowing the origin year.
     --------------------------------------------------------- */

  function shuffleInPlace(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  // Composition of a list: how many pseudo / real entries it has.
  function composition(list) {
    var pseudo = 0, real = 0;
    (list || []).forEach(function (it) {
      if (it.type === 'pseudo') pseudo++; else real++;
    });
    return { pseudo: pseudo, real: real };
  }

  // Union of one list (e.g. 'section1') across all years, deduped by word
  // string. Pseudo entries carry their source year's hint text inline.
  function unionPool(listKey) {
    var seen = {};
    var pseudo = [], real = [];
    (DATA.years || []).forEach(function (y) {
      var paper = DATA.papers && DATA.papers[y];
      if (!paper) return;
      var hints = paper.hints || {};
      (paper[listKey] || []).forEach(function (it) {
        if (seen[it.w]) return;
        seen[it.w] = true;
        if (it.type === 'pseudo') {
          pseudo.push({ w: it.w, type: 'pseudo', hint: hints[it.w] || 'Sound it out phoneme by phoneme.' });
        } else {
          real.push({ w: it.w, type: 'real' });
        }
      });
    });
    return { pseudo: pseudo, real: real };
  }

  // Draw `n` items from `pool` that haven't been used elsewhere in this run.
  function drawUnique(pool, n, used) {
    var out = [];
    var order = shuffleInPlace(pool.slice());
    for (var i = 0; i < order.length && out.length < n; i++) {
      var item = order[i];
      if (used[item.w]) continue;
      used[item.w] = true;
      out.push(item);
    }
    return out;
  }

  function buildMixPaper() {
    var fallback = paperFor(DATA.years && DATA.years[0]);

    // Target composition mirrors the LATEST real paper (derived, not
    // hardcoded) so the mix follows the source data if it ever changes.
    var pC = composition(fallback.practice);
    var s1C = composition(fallback.section1);
    var s2C = composition(fallback.section2);

    var practicePool = unionPool('practice');
    var s1Pool = unionPool('section1');
    var s2Pool = unionPool('section2');

    // Defensive: if any pool can't supply its required sample (shouldn't
    // happen with real data), fall back to the latest real paper intact.
    if (practicePool.pseudo.length < pC.pseudo || practicePool.real.length < pC.real ||
        s1Pool.pseudo.length < s1C.pseudo || s1Pool.real.length < s1C.real ||
        s2Pool.pseudo.length < s2C.pseudo || s2Pool.real.length < s2C.real) {
      return {
        practice: fallback.practice.slice(),
        section1: fallback.section1.slice(),
        section2: fallback.section2.slice(),
        hints: fallback.hints || {}
      };
    }

    var used = {}; // no duplicate word strings across the whole run

    // Practice mirrors the official practice sheet order: real block, then
    // pseudo block (see 2026 practice: in/at/beg/sum, then ot/vap/osk/ect).
    var practice = drawUnique(practicePool.real, pC.real, used)
      .concat(drawUnique(practicePool.pseudo, pC.pseudo, used));

    // Sections mirror official paper order: pseudo block first, then real.
    var section1 = drawUnique(s1Pool.pseudo, s1C.pseudo, used)
      .concat(drawUnique(s1Pool.real, s1C.real, used));
    var section2 = drawUnique(s2Pool.pseudo, s2C.pseudo, used)
      .concat(drawUnique(s2Pool.real, s2C.real, used));

    return { practice: practice, section1: section1, section2: section2, hints: fallback.hints || {} };
  }

  function startPractice() {
    App.mode = 'practice';
    track('practice_started', { paper_year: String(App.year) });
    var practice = App.year === MIX_YEAR ? buildMixPaper().practice : practiceWords();
    App.sections = [practice.slice()];
    App.sectionIndex = 0;
    App.words = practice.slice();
    resetSessionState();
    assignMonsters(App.words);
    renderCard();
    showScreen('screen-card');
  }

  function startTest() {
    App.mode = 'test';
    track('check_started', { paper_year: String(App.year) });
    var s1, s2;
    if (App.year === MIX_YEAR) {
      var mix = buildMixPaper();
      s1 = mix.section1;
      s2 = mix.section2;
    } else {
      s1 = section1Words();
      s2 = section2Words();
    }
    App.sections = [s1.slice(), s2.slice()];
    App.sectionIndex = 0;
    App.words = s1.slice();
    resetSessionState();
    assignMonsters(s1);
    assignMonsters(s2);
    showSectionIntro(0);
  }

  function showSectionIntro(sectionNum) {
    var host = $('#introMonsters');
    host.innerHTML = '';
    for (var i = 0; i < 3; i++) {
      var v = randomMonsterVariant();
      var span = document.createElement('span');
      span.innerHTML = buildMonsterSVG(v.builder, v.palette);
      host.appendChild(span.firstChild);
    }
    $('#introTitle').textContent = 'Section ' + (sectionNum + 1);
    $('#introSubtitle').textContent = sectionNum === 0 ?
      "Here we go! Read each word out loud. Some are real words, some are made up monster words." :
      "Great work so far! Here comes Section 2 — a few more real words and monster words.";
    showScreen('screen-intro');
  }

  $('#introGoBtn').addEventListener('click', function () {
    if (App.mode === 'test') {
      App.words = App.sections[App.sectionIndex].slice();
      App.index = 0;
    }
    renderCard();
    showScreen('screen-card');
  });

  /* ---------------------------------------------------------
     8. Progress dots
     --------------------------------------------------------- */

  function renderProgress() {
    var track = $('#progressTrack');
    track.innerHTML = '';
    var total = App.words.length;
    for (var i = 0; i < total; i++) {
      var dot = document.createElement('span');
      dot.className = 'progress-dot' + (i < App.index ? ' filled' : (i === App.index ? ' current' : ''));
      track.appendChild(dot);
    }
  }

  /* ---------------------------------------------------------
     9. Card rendering + marking flow
     --------------------------------------------------------- */

  function currentItem() {
    return App.words[App.index];
  }

  function renderCard() {
    var item = currentItem();
    if (!item) { finishSession(); return; }

    renderProgress();
    $('#encourageMsg').textContent = '';
    $('#hintPopover').hidden = true;
    App.hintOpen = false;

    var card = $('#wordCard');
    card.classList.remove('wobble-correct', 'wobble-wrong');
    // force reflow so animation can restart
    void card.offsetWidth;

    $('#wordText').textContent = item.w;

    var monsterHost = $('#cardMonster');
    var hintBtn = $('#hintBtn');
    if (item.type === 'pseudo') {
      var variant = App.monsterMap[item.w] || randomMonsterVariant();
      monsterHost.hidden = false;
      monsterHost.innerHTML = buildMonsterSVG(variant.builder, variant.palette);
      $('#wordKind').textContent = 'monster word';
      hintBtn.hidden = false;
    } else {
      monsterHost.hidden = true;
      monsterHost.innerHTML = '';
      $('#wordKind').textContent = 'real word';
      hintBtn.hidden = true;
    }

    $('#undoBtn').hidden = App.marks.length === 0 || App.index === 0;

    App.marking = false;
    $('#markCorrectBtn').disabled = false;
    $('#markWrongBtn').disabled = false;
  }

  function hintTextFor(item) {
    if (item.type !== 'pseudo') return REAL_WORD_NOTE;
    // Mix-up words carry their hint inline (item.hint); single-year words
    // fall back to the current paper's hints map keyed by word string.
    return item.hint || currentHints()[item.w] || 'Sound it out phoneme by phoneme.';
  }

  $('#hintBtn').addEventListener('click', function () {
    var item = currentItem();
    if (!item) return;
    $('#hintText').textContent = hintTextFor(item);
    $('#hintPopover').hidden = false;
    App.hintOpen = true;
  });
  $('#hintCloseBtn').addEventListener('click', function () {
    $('#hintPopover').hidden = true;
    App.hintOpen = false;
  });

  function spawnBurst(correct) {
    if (prefersReducedMotion()) return;
    var stage = $('.stage');
    var burst = document.createElement('div');
    burst.className = 'burst';
    var count = correct ? 10 : 0;
    for (var i = 0; i < count; i++) {
      var el = document.createElement('span');
      el.className = 'burst-star';
      el.innerHTML = ICON_STAR;
      var angle = Math.random() * Math.PI * 2;
      var dist = 60 + Math.random() * 70;
      el.style.left = '50%';
      el.style.top = '40%';
      el.style.setProperty('--tx', (Math.cos(angle) * dist) + 'px');
      el.style.setProperty('--ty', (Math.sin(angle) * dist) + 'px');
      burst.appendChild(el);
    }
    stage.appendChild(burst);
    setTimeout(function () { burst.remove(); }, 750);
  }

  var ENCOURAGEMENTS = ['Nice reading!', 'Great effort!', 'Keep going, superstar!', 'Awesome job!', "You're doing brilliantly!"];

  function mark(isCorrect) {
    if (App.marking) return; // guard against rapid double-taps during the transition
    var item = currentItem();
    if (!item) return;
    App.marking = true;
    $('#markCorrectBtn').disabled = true;
    $('#markWrongBtn').disabled = true;

    App.marks.push({ word: item.w, type: item.type, correct: isCorrect, section: App.sectionIndex, hint: item.hint });

    var card = $('#wordCard');
    if (isCorrect) {
      card.classList.add('wobble-correct');
      spawnBurst(true);
      playChime('correct');
    } else {
      card.classList.add('wobble-wrong');
      playChime('wrong');
    }

    if (App.mode === 'practice') {
      $('#encourageMsg').textContent = ENCOURAGEMENTS[Math.floor(Math.random() * ENCOURAGEMENTS.length)];
    }

    var delay = prefersReducedMotion() ? 120 : 550;
    App.pendingAdvanceTimer = setTimeout(advance, delay);
  }

  function advance() {
    // The scheduled timer has now fired; clear the handle so the undo
    // handler correctly distinguishes "mark not yet advanced" (Case A)
    // from "already advanced — step back a word" (Case B).
    App.pendingAdvanceTimer = null;
    App.index += 1;

    if (App.index >= App.words.length) {
      if (App.mode === 'test' && App.sectionIndex < App.sections.length - 1) {
        App.sectionIndex += 1;
        showSectionIntro(App.sectionIndex);
        return;
      }
      finishSession();
      return;
    }
    renderCard();
  }

  $('#markCorrectBtn').addEventListener('click', function () { mark(true); });
  $('#markWrongBtn').addEventListener('click', function () { mark(false); });

  // Desktop keyboard nicety: right/"c" = correct, left/"x" = wrong,
  // "u" = undo. Only active on the card screen, and never fires while a
  // typing field is focused, so it can't interfere with mobile use.
  document.addEventListener('keydown', function (e) {
    var cardScreen = document.getElementById('screen-card');
    if (!cardScreen || cardScreen.hidden) return;
    var quitModal = document.getElementById('quitModal');
    if (quitModal && !quitModal.hidden) return; // don't mark while confirming quit
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    var k = e.key;
    if (k === 'ArrowRight' || k === 'c' || k === 'C') { e.preventDefault(); mark(true); }
    else if (k === 'ArrowLeft' || k === 'x' || k === 'X') { e.preventDefault(); mark(false); }
    else if (k === 'u' || k === 'U') {
      e.preventDefault();
      var undoBtn = $('#undoBtn');
      if (undoBtn && !undoBtn.hidden) undoBtn.click();
    }
  });

  $('#undoBtn').addEventListener('click', function () {
    if (!App.marks.length) return;
    // Case A: a mark was just made and the advance hasn't fired yet.
    // The index still points at the marked word, so pop the mark and stay
    // on the same card (do NOT decrement, or we'd rewind an extra word).
    if (App.pendingAdvanceTimer) {
      clearTimeout(App.pendingAdvanceTimer);
      App.pendingAdvanceTimer = null;
      App.marks.pop();
      renderCard();
      return;
    }
    // Case B: already advanced to the next card — step back one word.
    App.marks.pop();
    App.index = Math.max(0, App.index - 1);
    renderCard();
  });

  /* ---------------------------------------------------------
     10. Quit flow
     --------------------------------------------------------- */

  $('#quitBtn').addEventListener('click', function () {
    $('#quitModal').hidden = false;
  });
  $('#quitCancelBtn').addEventListener('click', function () {
    $('#quitModal').hidden = true;
  });
  $('#quitConfirmBtn').addEventListener('click', function () {
    $('#quitModal').hidden = true;
    if (App.pendingAdvanceTimer) { clearTimeout(App.pendingAdvanceTimer); App.pendingAdvanceTimer = null; }
    App.marking = false;
    App.mode = null;
    renderHome();
    showScreen('screen-home');
  });

  /* ---------------------------------------------------------
     11. Finishing a session (practice / test)
     --------------------------------------------------------- */

  function makeSticker(score) {
    var v = randomMonsterVariant();
    return { b: v.builder, p: v.palette, date: new Date().toISOString(), year: App.year, score: score };
  }

  function finishSession() {
    if (App.mode === 'practice') {
      // Practice earns no sticker — keeps The Big Check special.
      saveHistoryEntry({ date: new Date().toISOString(), mode: 'practice', year: App.year, score: null, total: App.marks.length });
      var host = $('#practiceDoneMonsters');
      host.innerHTML = '';
      for (var i = 0; i < 3; i++) {
        var v = randomMonsterVariant();
        var span = document.createElement('span');
        span.innerHTML = buildMonsterSVG(v.builder, v.palette);
        host.appendChild(span.firstChild);
      }
      showScreen('screen-practicedone');
      return;
    }

    // test mode: compute + show results
    var total = App.marks.length;
    var score = App.marks.filter(function (m) { return m.correct; }).length;
    saveHistoryEntry({ date: new Date().toISOString(), mode: 'test', year: App.year, score: score, total: total });

    // Earn a monster sticker for completing The Big Check; a perfect
    // score earns a bonus second one. Stored separately from history.
    var earned = [makeSticker(score)];
    if (total > 0 && score === total) earned.push(makeSticker(score));
    addStickers(earned);
    App.newStickers = earned;

    // Do not transmit a child's result. Completion and selected paper still
    // give us the aggregate product signal needed to improve the app.
    track('check_completed', { paper_year: String(App.year) });
    track('sticker_earned', { paper_year: String(App.year), count: earned.length });

    renderResults(score, total);
    showScreen('screen-results');
  }

  /* ---------------------------------------------------------
     12. Results screen
     --------------------------------------------------------- */

  function praiseFor(score, total) {
    // Thresholds are calibrated for a 40-word check; scale proportionally
    // as a safety net if `total` is ever smaller. Copy is always
    // encouraging and never reads as pass/fail.
    total = total || 40;
    var pct = score / total;
    if (pct <= 19 / 40) return { text: 'Great trying! Keep practising' };
    if (pct <= 31 / 40) return { text: 'So close! Brilliant effort' };
    return { text: 'Phonics superstar!' };
  }

  function renderEarnedStickers() {
    var wrap = $('#resultsStickers');
    var grid = $('#resultsStickersGrid');
    var titleEl = $('#resultsStickersTitle');
    if (!wrap || !grid) return;

    var earned = App.newStickers || [];
    grid.innerHTML = '';
    if (!earned.length) { wrap.hidden = true; return; }

    wrap.hidden = false;
    if (titleEl) titleEl.textContent = earned.length > 1 ? 'New monster friends!' : 'New monster friend!';

    earned.forEach(function (s, i) {
      var cell = document.createElement('div');
      cell.className = 'results-sticker' + (prefersReducedMotion() ? '' : ' results-sticker--pop');
      // Stagger the pop-in a touch when a bonus sticker is awarded.
      if (!prefersReducedMotion()) cell.style.animationDelay = (i * 0.25) + 's';
      cell.innerHTML = buildMonsterSVG(s.b, s.p);
      grid.appendChild(cell);
    });
  }

  function renderResults(score, total) {
    var p = praiseFor(score, total);
    $('#resultsScore').textContent = score + ' / ' + total;
    // Praise headline: inline SVG star + text (no emoji — finding 13).
    $('#resultsPraise').innerHTML = ICON_STAR + '<span>' + p.text + '</span>';
    $('#resultsAdultNote').textContent = PASS_MARK_NOTE;

    var monsterHost = $('#resultsMonster');
    var v = randomMonsterVariant();
    monsterHost.innerHTML = buildMonsterSVG(v.builder, v.palette);

    renderEarnedStickers();

    // Review summary chips
    var realTotal = App.marks.filter(function (m) { return m.type === 'real'; }).length;
    var realCorrect = App.marks.filter(function (m) { return m.type === 'real' && m.correct; }).length;
    var pseudoTotal = App.marks.filter(function (m) { return m.type === 'pseudo'; }).length;
    var pseudoCorrect = App.marks.filter(function (m) { return m.type === 'pseudo' && m.correct; }).length;

    var summaryEl = $('#reviewSummary');
    summaryEl.innerHTML =
      '<span class="review-chip">Real words: ' + realCorrect + ' / ' + realTotal + '</span>' +
      '<span class="review-chip">Monster words: ' + pseudoCorrect + ' / ' + pseudoTotal + '</span>';

    // Grouped by section
    var sectionsEl = $('#reviewSections');
    sectionsEl.innerHTML = '';
    var bySection = {};
    App.marks.forEach(function (m) {
      var key = m.section || 0;
      if (!bySection[key]) bySection[key] = [];
      bySection[key].push(m);
    });
    Object.keys(bySection).sort().forEach(function (key) {
      var title = document.createElement('div');
      title.className = 'review-section-title';
      title.textContent = App.mode === 'test' ? ('Section ' + (parseInt(key, 10) + 1)) : 'Practice words';
      sectionsEl.appendChild(title);
      bySection[key].forEach(function (m) {
        var row = document.createElement('div');
        row.className = 'review-row';
        row.innerHTML =
          '<span class="review-mark ' + (m.correct ? 'review-mark--correct' : 'review-mark--wrong') + '">' +
          (m.correct ? '✓' : '✗') + '</span>' +
          '<span class="review-word">' + m.word + '</span>' +
          '<span class="review-type">' + (m.type === 'pseudo' ? 'monster word' : 'real word') + '</span>';
        sectionsEl.appendChild(row);
      });
    });

    // Words to practise again
    var missesEl = $('#reviewMisses');
    var misses = App.marks.filter(function (m) { return !m.correct; });
    if (!misses.length) {
      missesEl.innerHTML = '<h3>Words to practise again</h3><p style="color:var(--ink-soft);font-size:13.5px;">None — every word was read correctly!</p>';
    } else {
      var html = '<h3>Words to practise again</h3>';
      misses.forEach(function (m) {
        html += '<div class="miss-item"><strong>' + m.word + '</strong> (' + (m.type === 'pseudo' ? 'monster word' : 'real word') + ')' +
          '<p>' + hintTextFor(m) + '</p></div>';
      });
      missesEl.innerHTML = html;
    }

    $('#reviewPanel').hidden = true;
    $('#toggleReviewBtn').setAttribute('aria-expanded', 'false');
    $('#toggleReviewBtn').textContent = 'Show adult review';

    if (!prefersReducedMotion()) {
      launchConfetti();
    }
    playChime('celebrate');
  }

  $('#toggleReviewBtn').addEventListener('click', function () {
    var panel = $('#reviewPanel');
    var willShow = panel.hidden;
    panel.hidden = !willShow;
    this.setAttribute('aria-expanded', String(willShow));
    this.textContent = willShow ? 'Hide adult review' : 'Show adult review';
  });

  /* ---------------------------------------------------------
     13. Confetti (canvas, respects reduced motion)
     --------------------------------------------------------- */

  var confettiAnimId = null;

  function launchConfetti() {
    var canvas = $('#confettiCanvas');
    var ctx = canvas.getContext('2d');
    var dpr = window.devicePixelRatio || 1;
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    canvas.style.width = window.innerWidth + 'px';
    canvas.style.height = window.innerHeight + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var colors = ['#FF6B4A', '#FFC53D', '#2BB7C4', '#12B886', '#22254B'];
    var pieces = [];
    var count = 90;
    for (var i = 0; i < count; i++) {
      pieces.push({
        x: Math.random() * window.innerWidth,
        y: -20 - Math.random() * window.innerHeight * 0.5,
        w: 6 + Math.random() * 6,
        h: 8 + Math.random() * 8,
        color: colors[Math.floor(Math.random() * colors.length)],
        speed: 2 + Math.random() * 3,
        drift: (Math.random() - 0.5) * 2,
        rot: Math.random() * Math.PI,
        rotSpeed: (Math.random() - 0.5) * 0.2
      });
    }

    var start = performance.now();
    var duration = 3200;

    if (confettiAnimId) cancelAnimationFrame(confettiAnimId);

    function frame(now) {
      var elapsed = now - start;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      pieces.forEach(function (p) {
        p.y += p.speed;
        p.x += p.drift;
        p.rot += p.rotSpeed;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
      if (elapsed < duration) {
        confettiAnimId = requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      }
    }
    confettiAnimId = requestAnimationFrame(frame);
  }

  /* ---------------------------------------------------------
     14. Global buttons (data-action) + mute toggles
     --------------------------------------------------------- */

  document.addEventListener('click', function (e) {
    var target = e.target.closest ? e.target.closest('[data-action]') : null;
    if (!target) return;
    var action = target.getAttribute('data-action');
    if (action === 'start-practice') startPractice();
    else if (action === 'start-test') startTest();
    else if (action === 'open-guide') { track('guide_opened', {}); showScreen('screen-guide'); }
    else if (action === 'go-home') { App.newStickers = []; renderHome(); showScreen('screen-home'); }
  });

  function applyMuteUI() {
    document.getElementById('app').classList.toggle('muted', App.muted);
    $all('#muteToggle, #muteToggle2').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(App.muted));
    });
  }

  function toggleMute() {
    App.muted = !App.muted;
    saveMuted(App.muted);
    applyMuteUI();
  }
  $('#muteToggle').addEventListener('click', toggleMute);
  $('#muteToggle2').addEventListener('click', toggleMute);

  /* ---------------------------------------------------------
     15. Boot
     --------------------------------------------------------- */

  // Deep links from the article hub, e.g. ?year=2023&start=check (or
  // start=practice). Preselect the year and jump straight in. Invalid
  // params fall through to the normal home screen with no errors.
  function handleDeepLink() {
    var params;
    try { params = new URLSearchParams(window.location.search); }
    catch (e) { return; }

    var year = params.get('year');
    if (year && (year === MIX_YEAR || (DATA.papers && DATA.papers[year]))) {
      App.year = year;
      saveYear(year);
      renderYearChips();
      updateTestSubLabel();
    }

    var start = params.get('start');
    if (start === 'check') { startTest(); }
    else if (start === 'practice') { startPractice(); }
  }

  function boot() {
    applyMuteUI();
    renderHome();
    showScreen('screen-home');
    handleDeepLink();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

})();
