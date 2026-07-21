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
  var DEFAULT_YEAR = (DATA.years && DATA.years[0]) || '2026';

  function paperFor(year) {
    return (DATA.papers && DATA.papers[year]) || DATA.papers[DEFAULT_YEAR] || { practice: [], section1: [], section2: [], hints: {} };
  }

  function loadYear() {
    try {
      var y = localStorage.getItem(YEAR_KEY);
      if (y && DATA.papers && DATA.papers[y]) return y;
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
    // Ko-fi widget must never appear during the check itself — hide it on
    // the section-intro and card/play screens, show it everywhere else.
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

  function renderYearChips() {
    var host = $('#yearChips');
    if (!host) return;
    host.innerHTML = '';
    (DATA.years || []).forEach(function (year) {
      var chip = document.createElement('button');
      var selected = (year === App.year);
      chip.className = 'year-chip' + (selected ? ' year-chip--selected' : '');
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
      host.appendChild(chip);
    });
  }

  function updateTestSubLabel() {
    var el = $('#testSubLabel');
    if (el) el.textContent = '40 words · ' + App.year + ' paper';
  }

  function renderStickers() {
    var grid = $('#stickerGrid');
    var countEl = $('#stickerCount');
    if (!grid) return;
    var stickers = loadStickers();
    grid.innerHTML = '';

    if (!stickers.length) {
      if (countEl) countEl.textContent = '';
      var empty = document.createElement('p');
      empty.className = 'sticker-empty';
      empty.textContent = 'No monster friends yet — finish The Big Check to meet your first one!';
      grid.appendChild(empty);
      return;
    }

    if (countEl) {
      countEl.textContent = stickers.length + ' monster friend' + (stickers.length === 1 ? '' : 's') + ' collected';
    }

    stickers.forEach(function (s) {
      var cell = document.createElement('div');
      cell.className = 'sticker-cell';
      cell.innerHTML = buildMonsterSVG(s.b, s.p);
      if (s.year) cell.title = 'The Big Check · ' + s.year;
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
      var modeLabel = (h.mode === 'test' ? 'The Big Check' : 'Practice');
      // Older entries have no `year` — render them fine without it.
      if (h.year) modeLabel += ' · ' + h.year;
      left.innerHTML = '<div class="history-item__mode">' + modeLabel +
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
    track('practice_started', { year: App.year });
    var practice = practiceWords();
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
    track('check_started', { year: App.year });
    var s1 = section1Words();
    var s2 = section2Words();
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
    return currentHints()[item.w] || 'Sound it out phoneme by phoneme.';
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

    track('check_completed', { year: App.year, score: score });
    track('sticker_earned', { year: App.year, count: earned.length });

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
    if (pct <= 19 / 40) return { text: 'Great trying! Keep practising', emoji: '💛' };
    if (pct <= 31 / 40) return { text: 'So close! Brilliant effort', emoji: '🌟' };
    return { text: 'Phonics superstar!', emoji: '🏆' };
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
    $('#resultsPraise').textContent = p.emoji + ' ' + p.text;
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
    if (year && DATA.papers && DATA.papers[year]) {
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
