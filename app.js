/* =========================================================
   Phonics Check Buddy — app.js
   Vanilla JS, no build step, no dependencies.
   ========================================================= */
(function () {
  'use strict';

  /* ---------------------------------------------------------
     1. CONTENT DATA (exact 2025 official materials + order)
     --------------------------------------------------------- */

  // Practice sheet order: real words sheet, then pseudo-words sheet.
  var PRACTICE_WORDS = [
    { w: 'in', type: 'real' },
    { w: 'at', type: 'real' },
    { w: 'beg', type: 'real' },
    { w: 'sum', type: 'real' },
    { w: 'ot', type: 'pseudo' },
    { w: 'vap', type: 'pseudo' },
    { w: 'osk', type: 'pseudo' },
    { w: 'ect', type: 'pseudo' }
  ];

  // Section 1: booklet order is pseudo-words (pages 1-3) then real words (pages 4-5).
  var SECTION1_WORDS = [
    { w: 'dup', type: 'pseudo' },
    { w: 'hib', type: 'pseudo' },
    { w: 'gox', type: 'pseudo' },
    { w: 'ags', type: 'pseudo' },
    { w: 'yech', type: 'pseudo' },
    { w: 'quog', type: 'pseudo' },
    { w: 'loip', type: 'pseudo' },
    { w: 'chuss', type: 'pseudo' },
    { w: 'clen', type: 'pseudo' },
    { w: 'stizz', type: 'pseudo' },
    { w: 'pult', type: 'pseudo' },
    { w: 'heeft', type: 'pseudo' },
    { w: 'quiz', type: 'real' },
    { w: 'sell', type: 'real' },
    { w: 'form', type: 'real' },
    { w: 'shark', type: 'real' },
    { w: 'snip', type: 'real' },
    { w: 'clang', type: 'real' },
    { w: 'bunk', type: 'real' },
    { w: 'boils', type: 'real' }
  ];

  // Section 2: booklet order is pseudo-words then real words.
  var SECTION2_WORDS = [
    { w: 'jigh', type: 'pseudo' },
    { w: 'saunt', type: 'pseudo' },
    { w: 'virp', type: 'pseudo' },
    { w: 'phope', type: 'pseudo' },
    { w: 'sleft', type: 'pseudo' },
    { w: 'thresk', type: 'pseudo' },
    { w: 'spleg', type: 'pseudo' },
    { w: 'strume', type: 'pseudo' },
    { w: 'pie', type: 'real' },
    { w: 'found', type: 'real' },
    { w: 'boom', type: 'real' },
    { w: 'shake', type: 'real' },
    { w: 'spelt', type: 'real' },
    { w: 'floats', type: 'real' },
    { w: 'scrub', type: 'real' },
    { w: 'scribe', type: 'real' },
    { w: 'delay', type: 'real' },
    { w: 'statue', type: 'real' },
    { w: 'counter', type: 'real' },
    { w: 'grateful', type: 'real' }
  ];

  // Adult-facing pronunciation hints (official scoring guidance).
  var HINTS = {
    ot: "Sound out 'o' + 't' — like the start of 'ot'ter.",
    vap: "Sound out 'v' + 'a' (as in 'cat') + 'p'.",
    osk: "Sound out 'o' (as in 'on') + 's' + 'k'.",
    ect: "Sound out 'e' (as in 'egg') + 'c' + 't'.",
    dup: "Uses the 'd' from 'dig', rhymes with 'cup' — /dʌp/ or /dʊp/.",
    hib: "Uses the 'h' from 'hill', rhymes with 'bib' — /hɪb/.",
    gox: "Uses the 'g' from 'gap', rhymes with 'box' — /gɒks/.",
    ags: "Uses the 'a' from 'at', rhymes with 'bags' — /ægz/ or /ægs/.",
    yech: "Uses the 'ye' from 'yell' with the 'ch' in 'check' or 'school' — /jɛtʃ/ or /jɛk/.",
    quog: "Uses the 'qu' from 'quiz', rhymes with 'smog' — /kwɒg/.",
    loip: "Combines the 'l' from 'leap', the 'oi' from 'boil' and the 'p' from 'loop' — /lɔɪp/.",
    chuss: "Uses the 'ch' from 'chick', rhymes with 'fuss' — /tʃʌs/ or /tʃʊs/.",
    clen: "Uses the 'cl' from 'clap', rhymes with 'then' — /klɛn/.",
    stizz: "Uses the 'st' from 'stick', rhymes with 'whizz' — /stɪz/.",
    pult: "Combines the 'p' from 'park', the 'u' from 'gulp' and the 'lt' from 'melt' — /pʌlt/ or /pʊlt/.",
    heeft: "Combines the 'h' from 'hair', the 'ee' from 'keep' and the 'ft' from 'swift' — /hiːft/.",
    jigh: "Uses the 'j' from 'jump', rhymes with 'high' — /dʒaɪ/.",
    saunt: "Uses the 's' from 'seeds', rhymes with 'taunt' — /sɔːnt/.",
    virp: "Uses the 'v' from 'void', rhymes with 'chirp' — /vɜːp/ or /vɜrp/.",
    phope: "Uses the 'ph' from 'photo', rhymes with 'scope' — /fəʊp/.",
    sleft: "Uses the 'sl' from 'slant', rhymes with 'theft' — /slɛft/.",
    thresk: "Uses the 'thr' from 'throw', rhymes with 'desk' — /θrɛsk/ or /ðrɛsk/.",
    spleg: "Uses the 'spl' from 'split', rhymes with 'peg' — /splɛg/.",
    strume: "Uses the 'str' from 'strap', rhymes with 'plume' — /struːm/."
  };

  var REAL_WORD_NOTE = "Must be read as the real word (correct vowel/sound choice).";

  var PASS_MARK_NOTE = 'The pass mark is usually around 32 out of 40 — every child moves at their own pace.';

  /* ---------------------------------------------------------
     2. MONSTER SVGs — 10 cute, varied, inline, no assets
     --------------------------------------------------------- */

  var MONSTER_PALETTES = [
    ['#8bd450', '#4f8a2a'], // green
    ['#ff5fa0', '#b8236a'], // pink
    ['#8b5cf6', '#5b32b0'], // purple
    ['#ffcc33', '#c98f00'], // yellow
    ['#ff8a4c', '#c25321'], // orange
    ['#41c7e8', '#1c7f9c'], // cyan
    ['#5b7cff', '#2f47b8'], // blue
    ['#f24e4e', '#a51f1f'], // red
    ['#38d9a9', '#0f8f70'], // teal
    ['#c084fc', '#7b2fc9']  // lilac
  ];

  function eye(cx, cy, r, pupilColor) {
    pupilColor = pupilColor || '#2c2350';
    return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#fff" stroke="#2c2350" stroke-width="2"/>' +
           '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.45) + '" fill="' + pupilColor + '"/>';
  }

  // Each builder returns an SVG string (150x150 viewBox), given a fill/dark pair.
  var MONSTER_BUILDERS = [
    // 0: round one-eyed
    function (f, d) {
      return '<circle cx="75" cy="82" r="52" fill="' + f + '" stroke="' + d + '" stroke-width="4"/>' +
        '<path d="M40 40 L30 18 M110 40 L120 18" stroke="' + d + '" stroke-width="5" stroke-linecap="round" fill="none"/>' +
        eye(75, 68, 16) +
        '<path d="M50 100 Q75 122 100 100" stroke="' + d + '" stroke-width="4" fill="#fff"/>' +
        '<circle cx="62" cy="103" r="3" fill="' + d + '"/><circle cx="88" cy="103" r="3" fill="' + d + '"/>';
    },
    // 1: spiky
    function (f, d) {
      return '<path d="M75 20 L82 42 L100 30 L92 50 L114 46 L98 62 L118 70 L96 72 L108 92 L86 82 L88 106 L72 90 L60 108 L58 84 L38 92 L52 70 L30 66 L52 54 L36 34 L58 44 Z" fill="' + f + '" stroke="' + d + '" stroke-width="3" stroke-linejoin="round"/>' +
        eye(63, 66, 10) + eye(87, 66, 10) +
        '<path d="M58 84 Q75 96 92 84" stroke="' + d + '" stroke-width="4" fill="none" stroke-linecap="round"/>';
    },
    // 2: blob with legs
    function (f, d) {
      return '<path d="M75 24 C42 24 30 58 32 84 C34 112 54 130 75 130 C96 130 116 112 118 84 C120 58 108 24 75 24 Z" fill="' + f + '" stroke="' + d + '" stroke-width="4"/>' +
        '<rect x="55" y="128" width="10" height="16" rx="4" fill="' + f + '" stroke="' + d + '" stroke-width="3"/>' +
        '<rect x="85" y="128" width="10" height="16" rx="4" fill="' + f + '" stroke="' + d + '" stroke-width="3"/>' +
        eye(60, 74, 13) + eye(90, 74, 13) +
        '<path d="M58 96 Q75 110 92 96" stroke="' + d + '" stroke-width="4" fill="#fff"/>' +
        '<circle cx="66" cy="99" r="2.5" fill="' + d + '"/><circle cx="84" cy="99" r="2.5" fill="' + d + '"/>';
    },
    // 3: fluffy/furry
    function (f, d) {
      var spikes = '';
      for (var i = 0; i < 16; i++) {
        var ang = (i / 16) * Math.PI * 2;
        var x1 = 75 + Math.cos(ang) * 46, y1 = 78 + Math.sin(ang) * 46;
        var x2 = 75 + Math.cos(ang) * 60, y2 = 78 + Math.sin(ang) * 60;
        spikes += '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + d + '" stroke-width="6" stroke-linecap="round"/>';
      }
      return spikes +
        '<circle cx="75" cy="78" r="46" fill="' + f + '" stroke="' + d + '" stroke-width="3"/>' +
        eye(60, 72, 12) + eye(90, 72, 9) +
        '<path d="M62 92 Q75 100 88 92" stroke="' + d + '" stroke-width="4" fill="none" stroke-linecap="round"/>';
    },
    // 4: one-eyed tall alien with antennae
    function (f, d) {
      return '<line x1="60" y1="30" x2="52" y2="10" stroke="' + d + '" stroke-width="4" stroke-linecap="round"/>' +
        '<line x1="90" y1="30" x2="98" y2="10" stroke="' + d + '" stroke-width="4" stroke-linecap="round"/>' +
        '<circle cx="52" cy="8" r="5" fill="' + d + '"/><circle cx="98" cy="8" r="5" fill="' + d + '"/>' +
        '<rect x="45" y="30" width="60" height="90" rx="30" fill="' + f + '" stroke="' + d + '" stroke-width="4"/>' +
        eye(75, 68, 18) +
        '<path d="M55 100 Q75 116 95 100" stroke="' + d + '" stroke-width="4" fill="#fff"/>';
    },
    // 5: square friendly
    function (f, d) {
      return '<rect x="28" y="34" width="94" height="88" rx="26" fill="' + f + '" stroke="' + d + '" stroke-width="4"/>' +
        '<path d="M40 40 L26 24 M110 40 L124 24" stroke="' + d + '" stroke-width="5" stroke-linecap="round" fill="none"/>' +
        eye(58, 72, 13) + eye(92, 72, 13) +
        '<path d="M50 96 Q75 118 100 96" stroke="' + d + '" stroke-width="4" fill="#fff"/>' +
        '<path d="M58 96 L62 106 M66 98 L69 108 M84 98 L81 108 M92 96 L88 106" stroke="' + d + '" stroke-width="3" stroke-linecap="round"/>';
    },
    // 6: wide mouth chomper
    function (f, d) {
      return '<path d="M28 70 Q28 24 75 24 Q122 24 122 70 Q122 110 96 112 L54 112 Q28 110 28 70 Z" fill="' + f + '" stroke="' + d + '" stroke-width="4"/>' +
        eye(58, 58, 12) + eye(92, 58, 12) +
        '<path d="M42 88 Q75 122 108 88" stroke="' + d + '" stroke-width="4" fill="#fff2f2"/>' +
        '<path d="M52 92 L58 106 M68 96 L70 110 M82 96 L80 110 M98 92 L92 106" stroke="' + d + '" stroke-width="3" stroke-linecap="round"/>';
    },
    // 7: tentacle waver
    function (f, d) {
      return '<path d="M30 100 Q20 80 34 70 M120 100 Q130 80 116 70" stroke="' + d + '" stroke-width="6" fill="none" stroke-linecap="round"/>' +
        '<ellipse cx="75" cy="80" rx="46" ry="40" fill="' + f + '" stroke="' + d + '" stroke-width="4"/>' +
        eye(60, 74, 8) + eye(78, 68, 8) + eye(94, 76, 8) +
        '<path d="M55 100 Q75 112 95 100" stroke="' + d + '" stroke-width="4" fill="none" stroke-linecap="round"/>';
    },
    // 8: dotted friendly giant
    function (f, d) {
      return '<path d="M75 20 C40 20 30 55 34 90 C37 118 55 132 75 132 C95 132 113 118 116 90 C120 55 110 20 75 20 Z" fill="' + f + '" stroke="' + d + '" stroke-width="4"/>' +
        '<circle cx="50" cy="60" r="5" fill="#fff" opacity=".55"/><circle cx="98" cy="50" r="4" fill="#fff" opacity=".55"/><circle cx="100" cy="95" r="5" fill="#fff" opacity=".55"/>' +
        eye(62, 74, 12) + eye(90, 74, 12) +
        '<path d="M56 98 Q75 116 96 98" stroke="' + d + '" stroke-width="4" fill="#fff"/>' +
        '<path d="M64 98 L66 108 M86 98 L84 108" stroke="' + d + '" stroke-width="3" stroke-linecap="round"/>';
    },
    // 9: ear-flap cheerful
    function (f, d) {
      return '<ellipse cx="34" cy="72" rx="14" ry="20" fill="' + f + '" stroke="' + d + '" stroke-width="3"/>' +
        '<ellipse cx="116" cy="72" rx="14" ry="20" fill="' + f + '" stroke="' + d + '" stroke-width="3"/>' +
        '<circle cx="75" cy="76" r="48" fill="' + f + '" stroke="' + d + '" stroke-width="4"/>' +
        '<path d="M58 34 L64 18 M92 34 L86 18" stroke="' + d + '" stroke-width="4" stroke-linecap="round" fill="none"/>' +
        eye(60, 70, 11) + eye(90, 70, 11) +
        '<path d="M55 94 Q75 108 95 94" stroke="' + d + '" stroke-width="4" fill="#fff"/>' +
        '<path d="M64 96 L60 106 M86 96 L90 106" stroke="' + d + '" stroke-width="3" stroke-linecap="round"/>';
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
     3. Small helpers
     --------------------------------------------------------- */

  function $(sel) { return document.querySelector(sel); }
  function $all(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }
  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  var STORAGE_KEY = 'pcb_history_v1';
  var MUTE_KEY = 'pcb_muted_v1';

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
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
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
    window.scrollTo(0, 0);
  }

  /* ---------------------------------------------------------
     6. Home screen
     --------------------------------------------------------- */

  function renderHome() {
    var mascotHost = $('#homeMascot');
    mascotHost.innerHTML = buildMonsterSVG(2, 2);

    var listEl = $('#historyList');
    var hist = loadHistory();
    listEl.innerHTML = '';

    var existingClear = $('.history-clear');
    if (existingClear) existingClear.remove();

    if (!hist.length) {
      var empty = document.createElement('p');
      empty.className = 'history-empty';
      empty.textContent = 'No attempts yet — try Practice to get started!';
      listEl.appendChild(empty);
      return;
    }

    hist.forEach(function (h) {
      var row = document.createElement('div');
      row.className = 'history-item';
      var left = document.createElement('div');
      left.innerHTML = '<div class="history-item__mode">' + (h.mode === 'test' ? 'The Big Check' : 'Practice') +
        '</div><div class="history-item__date">' + formatDate(h.date) + '</div>';
      row.appendChild(left);
      var score = document.createElement('div');
      score.className = 'history-item__score' + (h.mode === 'practice' ? ' history-item__score--practice' : '');
      score.textContent = (h.mode === 'test') ? (h.score + ' / ' + h.total) : 'Done';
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

  function startPractice() {
    App.mode = 'practice';
    App.sections = [PRACTICE_WORDS.slice()];
    App.sectionIndex = 0;
    App.words = PRACTICE_WORDS.slice();
    resetSessionState();
    assignMonsters(App.words);
    renderCard();
    showScreen('screen-card');
  }

  function startTest() {
    App.mode = 'test';
    App.sections = [SECTION1_WORDS.slice(), SECTION2_WORDS.slice()];
    App.sectionIndex = 0;
    App.words = SECTION1_WORDS.slice();
    resetSessionState();
    assignMonsters(SECTION1_WORDS);
    assignMonsters(SECTION2_WORDS);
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
      dot.className = 'progress-dot' + (i < App.index ? ' filled' : '');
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
    return HINTS[item.w] || 'Sound it out phoneme by phoneme.';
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
    var emoji = correct ? ['⭐', '✨', '🌟'] : ['👍'];
    var count = correct ? 10 : 0;
    for (var i = 0; i < count; i++) {
      var el = document.createElement('span');
      el.className = 'burst-star';
      el.textContent = emoji[Math.floor(Math.random() * emoji.length)];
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

    App.marks.push({ word: item.w, type: item.type, correct: isCorrect, section: App.sectionIndex });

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

  function finishSession() {
    if (App.mode === 'practice') {
      saveHistoryEntry({ date: new Date().toISOString(), mode: 'practice', score: null, total: App.marks.length });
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
    saveHistoryEntry({ date: new Date().toISOString(), mode: 'test', score: score, total: total });
    renderResults(score, total);
    showScreen('screen-results');
  }

  /* ---------------------------------------------------------
     12. Results screen
     --------------------------------------------------------- */

  function praiseFor(score) {
    if (score <= 19) return { text: 'Great trying! Keep practising', emoji: '💛' };
    if (score <= 31) return { text: 'So close! Brilliant effort', emoji: '🌟' };
    return { text: 'Phonics superstar!', emoji: '🏆' };
  }

  function renderResults(score, total) {
    var p = praiseFor(score);
    $('#resultsScore').textContent = score + ' / ' + total;
    $('#resultsPraise').textContent = p.emoji + ' ' + p.text;
    $('#resultsAdultNote').textContent = PASS_MARK_NOTE;

    var monsterHost = $('#resultsMonster');
    var v = randomMonsterVariant();
    monsterHost.innerHTML = buildMonsterSVG(v.builder, v.palette);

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

    var colors = ['#ff6fa5', '#ffc93c', '#7c5cff', '#33d69f', '#3fb4ff'];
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
    else if (action === 'go-home') { renderHome(); showScreen('screen-home'); }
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

  function boot() {
    applyMuteUI();
    renderHome();
    showScreen('screen-home');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

})();
