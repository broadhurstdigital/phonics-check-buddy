/* =========================================================
   Phonics Check Buddy: app.js
   Plain JavaScript, no build step, no dependencies.
   Needs site-config, data, sounds, monsters, world and store.
   ========================================================= */
(function () {
  'use strict';

  var DATA = window.PCB_DATA, SOUNDS = window.PCB_SOUNDS, MON = window.PCB_MONSTERS, WORLD = window.PCB_WORLD, STORE = window.PCB_STORE, SITE = window.PCB_SITE;
  var MIX = 'mix';
  var REAL_HINT = 'This is a real word, so it has to be read as that word. A sound that is possible but wrong here does not count: ‘blow’ read to rhyme with ‘cow’ is not yet right.';
  var BUDDIES = ['splace', 'gloast', 'phime', 'scrid', 'waib', 'clune'];

  /* ---------- Helpers ---------- */
  function $(s, el) { return (el || document).querySelector(s); }
  function $all(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function calm() { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; }
  function track(n, p) { if (window.PCB_track) window.PCB_track(n, p || {}); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many || one + 's'); }
  function day(iso) { var d = new Date(iso); return isNaN(d) ? '' : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); }
  function paperName(y) { return y === MIX ? 'Mixed paper' : y + ' paper'; }
  function threshold(y) { return SITE.threshold[y] || SITE.threshold['default']; }

  // Every word in every paper, once, with its official hint.
  var BANK = {};
  DATA.years.forEach(function (y) {
    ['practice', 'section1', 'section2'].forEach(function (k) {
      DATA.papers[y][k].forEach(function (it) {
        if (!BANK[it.w]) BANK[it.w] = { w: it.w, t: it.type, hint: DATA.papers[y].hints[it.w] || '', from: [k] };
        else if (BANK[it.w].from.indexOf(k) < 0) BANK[it.w].from.push(k);
      });
    });
  });
  var ALIENS = Object.keys(BANK).filter(function (w) { return BANK[w].t !== 'real'; });
  function tidy(h) { return h.replace(/(^|[\s(])'/g, '$1‘').replace(/'/g, '’').replace(/ — \//g, ': /').replace(/ — /g, ', '); }
  function hintFor(w) { var b = BANK[w]; return b.t === 'real' ? REAL_HINT : tidy(b.hint) + ' Other sensible readings and regional accents count too.'; }

  var soundButtons = SOUNDS.html;

  /* ---------- Sound effects (synthesised, no files) ---------- */
  var actx = null;
  function tone(freqs, gap, type, vol) {
    if (STORE.prefs().muted) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === 'suspended') actx.resume();
      freqs.forEach(function (f, i) {
        var o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + i * gap;
        o.type = type || 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol || .11, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .3);
        o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + .34);
      });
    } catch (e) {}
  }
  var SFX = {
    step: function () { tone([392, 523.25], .07, 'triangle', .1); },
    yes: function () { tone([523.25, 659.25, 783.99], .09); },
    party: function () { tone([392, 523.25, 659.25, 783.99, 1046.5], .12, 'triangle'); },
    boing: function () { tone([330, 494], .06, 'triangle', .08); },
    sound: function (n) { tone([[392, 440, 494, 523.25, 587.33, 659.25, 698.46, 783.99][n % 8]], 0, 'triangle', .09); }
  };

  /* ---------- The child's own screen ---------- */
  var Second = {
    chan: null, win: null, conn: null, last: { k: 'wait' }, on: false,
    send: function (m) {
      if (m) this.last = m;
      if (this.chan) this.chan.postMessage({ to: 'screen', m: this.last });
      if (this.conn && this.conn.state === 'connected') { try { this.conn.send(JSON.stringify(this.last)); } catch (e) {} }
    },
    set: function (on) {
      this.on = on; document.body.classList.toggle('two-screens', on);
      $all('[data-second-state]').forEach(function (el) { el.textContent = on ? 'Second screen connected' : 'Use a second screen'; });
      if (Play.s && !$('#screen-play').hidden) Play.draw();
    },
    init: function () {
      var me = this;
      if ('BroadcastChannel' in window) {
        me.chan = new BroadcastChannel('pcb_screen');
        me.chan.onmessage = function (e) {
          if (!e.data || e.data.to !== 'host') return;
          if (e.data.hello) { me.set(true); me.send(); }
          if (e.data.bye) me.set(false);
        };
        me.chan.postMessage({ to: 'screen', ask: 1 });
      }
      if (!window.PresentationRequest) $('#castBtn').hidden = true;
      if (!me.chan) $('#windowBtn').hidden = true;
    },
    open: function () {
      this.win = window.open('screen.html', 'pcb_screen', 'popup,width=1100,height=700');
      $('#secondMsg').textContent = this.win ? 'Drag the new window to the other screen, then press F for full screen.' : 'Your browser blocked the new window. Allow pop-ups for this site and try again.';
      track('second_screen', { how: 'window' });
    },
    cast: function () {
      var me = this, msg = $('#secondMsg');
      msg.textContent = 'Looking for a TV…';
      new PresentationRequest(['screen.html']).start().then(function (c) {
        me.conn = c;
        c.onmessage = function (e) { if (e.data === 'hello') { me.set(true); me.send(); } };
        c.onconnect = function () { me.set(true); me.send(); };
        c.onclose = c.onterminate = function () { me.conn = null; me.set(false); };
        msg.textContent = 'Connected. The word now shows on the TV.';
        track('second_screen', { how: 'cast' });
      }).catch(function (e) {
        msg.textContent = e && e.name === 'NotFoundError' ? 'No TV found. It needs to be a Chromecast or Google TV on the same Wi-Fi.' : 'The TV did not connect.';
      });
    }
  };

  /* ---------- Screens and routes ---------- */
  var ROUTES = { '': 'home', home: 'home', sounds: 'sounds', monsters: 'monsters', 'grown-ups': 'guide', trainer: 'trainer' };
  function show(id) {
    $all('[data-screen]').forEach(function (el) { el.hidden = el.id !== 'screen-' + id; });
    document.body.dataset.at = id;
    document.body.classList.toggle('playing', id === 'play' || id === 'ready' || id === 'half');
    scrollTo(0, 0);
    var h = $('#screen-' + id + ' [data-focus]'); if (h) h.focus({ preventScroll: true });
    $all('.tabs a').forEach(function (a) { if (a.getAttribute('href') === '#' + (id === 'guide' ? 'grown-ups' : id)) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  }
  function route() {
    if (Play.s) { // the phone's back button during a run
      history.pushState({ run: 1 }, '', location.pathname);
      openDialog('#quitDlg'); return;
    }
    var id = ROUTES[location.hash.slice(1)] || 'home';
    ({ home: renderHome, sounds: renderSounds, monsters: renderMonsters, guide: renderGuide, trainer: Trainer.start.bind(Trainer) })[id]();
    show(id);
  }
  function go(hash) { if (location.hash === '#' + hash) route(); else location.hash = hash; }
  function openDialog(sel) { var d = $(sel); if (!d.open) d.showModal(); }

  /* ---------- Reader ---------- */
  var guest = null; // set when a teacher runs a check for a pupil
  function reader() { return guest ? (STORE.find(guest) || {}).reader || null : STORE.active(); }
  function nameOr(r, alt) { return r && r.name ? r.name : alt; }

  function askReader(then) {
    var pick = BUDDIES[0], d = $('#whoDlg');
    $('#whoName').value = '';
    $('#whoBuddies').innerHTML = BUDDIES.map(function (b, i) { return '<label class="buddy"><input type="radio" name="buddy" value="' + b + '"' + (i ? '' : ' checked') + '>' + MON.svg(b) + '<span>' + b + '</span></label>'; }).join('');
    $('#whoBuddies').onchange = function (e) { pick = e.target.value; SFX.boing(); };
    $('#whoForm').onsubmit = function (e) {
      e.preventDefault(); d.close();
      STORE.addKid($('#whoName').value.trim().slice(0, 24), pick);
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
      then();
    };
    openDialog('#whoDlg');
  }
  function withReader(fn) { if (reader()) fn(); else askReader(fn); }

  /* ---------- Home ---------- */
  var heroWord = 0, HERO = ['splace', 'jair', 'phime', 'scrant', 'gloast', 'thresk', 'yurp', 'strobe'].filter(function (w) { return BANK[w]; });

  function nextPaper(r) {
    var done = STORE.fullChecks(r || { checks: [] }).map(function (c) { return String(c.year); }).concat(((r && r.old) || []).map(function (o) { return String(o.year); }));
    return DATA.years.filter(function (y) { return done.indexOf(y) < 0; })[0] || MIX;
  }
  function weeksTo() {
    var c = SITE.nextCheck, start = new Date(c.start + 'T00:00:00'), end = new Date(c.end + 'T23:59:59'), now = new Date();
    if (now > end) return null;
    return { days: Math.max(0, Math.ceil((start - now) / 864e5)), label: start.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) };
  }
  function heroDraw() {
    var w = HERO[heroWord % HERO.length];
    $('#heroMonster').innerHTML = MON.svg(w);
    $('#heroWord').innerHTML = soundButtons(w);
  }
  function crowd(el, words, cls) { el.innerHTML = words.map(function (w, i) { return '<span class="' + (cls || '') + '" style="--i:' + i + '">' + MON.svg(w) + '</span>'; }).join(''); }

  function renderHome() {
    var r = STORE.active(), saved = STORE.session(), checks = r ? STORE.fullChecks(r) : [], weak = r ? STORE.weakest(r, 3) : [];
    if (saved && !STORE.find(saved.reader)) { STORE.saveSession(null); saved = null; }
    if (saved && saved.guest) saved = null; // a pupil's, carried on from Class Check
    var played = !!(r && (r.checks.length || (r.old || []).length || r.first.length));
    $('#screen-home').classList.toggle('returning', played);
    heroDraw();
    crowd($('#heroCrowd'), played && Object.keys(r.met).length ? [r.buddy].concat(Object.keys(r.met).filter(function (w) { return w !== r.buddy; }).slice(-6)) : ['waib', 'clune', 'scrid', 'froast', 'slirt', 'zued', 'plute']);

    var act = [];
    if (saved) act.push(['resume', 'Carry on', 'Word ' + (saved.marks.length + 1) + ' of ' + saved.words.length + (saved.mode === 'check' ? ', ' + paperName(saved.year) : '')]);
    var due = checkDue(checks);
    if (played) {
      $('#heroTitle').textContent = 'Hello' + (r.name ? ', ' + r.name : '') + '!';
      var hid = STORE.hiding(r).length;
      $('#heroText').textContent = weak.length
        ? 'The sounds to work on are ' + weak.map(SOUNDS.label).join(', ') + '.' + (hid ? ' ' + plural(hid, 'monster is', 'monsters are') + ' still hiding behind them.' : '')
        : checks.length ? 'No sounds stand out as tricky. Try another paper.' : 'The warm-up is done. The full check has 40 words and takes a few minutes.';
      var full = ['check', 'Run a full check', '40 words, ' + paperName(paperChoice(r))], quest = ['quest', 'Go on a sound quest', '10 words on ' + weak.map(SOUNDS.label).join(', ')];
      if (due) { act.push(full); $('#heroText').textContent = 'The last full check was ' + plural(due, 'week') + ' ago. Another one will show what has changed.'; }
      if (weak.length) act.push(quest);
      if (!due) act.push(full);
      act.push(['warm', 'Warm up', '8 easier words']);
    } else {
      $('#heroTitle').textContent = 'Phonics screening check practice';
      $('#heroText').textContent = 'Run a real Year 1 check at home with the official papers. Your child reads, you mark, and the app shows which sounds to practise next.';
      act.push(['warm', 'Start with a warm-up', '8 words, about 2 minutes']);
      act.push(['check', 'Run the full check', '40 words, ' + paperName(paperChoice(r))]);
    }
    $('#heroActions').innerHTML = act.slice(0, 3).map(function (a, i) { return '<button class="act' + (i ? '' : ' act--main') + '" data-do="' + a[0] + '"><b>' + esc(a[1]) + '</b><span>' + esc(a[2]) + '</span></button>'; }).join('');

    var kids = STORE.kids();
    $('#readers').hidden = !kids.length;
    $('#readers').innerHTML = kids.map(function (k, i) { return '<button data-kid="' + esc(k.id) + '" aria-pressed="' + (r === k) + '">' + MON.svg(k.buddy) + '<span>' + esc(k.name || (kids.length > 1 ? 'Reader ' + (i + 1) : 'My reader')) + '</span></button>'; }).join('') + '<button data-do="add-kid" class="readers-add"><i aria-hidden="true">+</i><span>Add a reader</span></button>';

    var wk = weeksTo(), cd = $('#countdown');
    cd.hidden = !wk;
    if (wk) cd.innerHTML = wk.days > 0 ? '<b>' + (wk.days > 20 ? plural(Math.round(wk.days / 7), 'week') : plural(wk.days, 'day')) + '</b> until check week, which starts on ' + wk.label : '<b>It’s check week.</b> Rest, breakfast and a hug beat more practice now.';

    renderTrail(played ? r : null, wk);
    renderPapers(r);
    var done = $('#pastChecks'), list = checks.slice().reverse().map(function (c) { return { date: c.date, year: c.year, score: STORE.score(c), total: c.marks.length, id: c.id }; }).concat((r && r.old) || []);
    done.hidden = !list.length;
    $('#pastList').innerHTML = list.slice(0, 12).map(function (c) {
      var inner = '<span class="past-when">' + day(c.date) + '<small>' + (c.year ? esc(paperName(c.year)) : 'Full check') + '</small></span><span class="past-bar"><i style="width:' + Math.round(c.score / 40 * 100) + '%"></i></span><b>' + c.score + '<small>/' + c.total + '</small></b>';
      return c.id ? '<li><button data-report="' + esc(c.id) + '">' + inner + '</button></li>' : '<li><div>' + inner + '</div></li>';
    }).join('');
  }
  // Weeks since the last full check, once it is time for another. 0 if it isn't.
  function checkDue(checks) {
    if (!checks.length) return 0;
    var w = Math.floor((new Date() - new Date(checks[checks.length - 1].date)) / 6048e5);
    return w >= 4 ? w : 0;
  }
  function monday(d) { d = new Date(d); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d; }
  // One stepping stone a week, from the first week of practice to check week.
  // A missed week stays plain. Nothing is lost or reset.
  function renderTrail(r, wk) {
    var box = $('#trailBlock'), now = monday(new Date()), end = monday(SITE.nextCheck.start + 'T00:00:00');
    box.hidden = !r || !wk || now >= end; if (box.hidden) return;
    var days = {}, full = {}, first = now;
    r.checks.forEach(function (c) {
      var m = monday(c.date), k = m.toDateString(); if (m > now) return;
      (days[k] = days[k] || {})[new Date(c.date).toDateString()] = 1; if (c.mode === 'check') full[k] = 1; if (m < first) first = m;
    });
    var oldest = new Date(end); oldest.setDate(oldest.getDate() - 7 * 40);
    if (first < oldest) first = now < oldest ? now : oldest;
    var html = '', month = -1, d = new Date(first);
    for (; d < end; d.setDate(d.getDate() + 7)) {
      var k = d.toDateString(), n = Math.min(3, Object.keys(days[k] || {}).length), here = +d === +now, past = d < now;
      var label = 'Week of ' + d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }) + (here || past ? ': ' + plural(n, 'day') + ' of practice' + (full[k] ? ', with a full check' : '') : '');
      html += '<li class="stone' + (here ? ' stone--now' : past ? ' stone--past' : '') + (n ? ' stone--' + n : '') + '"' + (here ? ' aria-current="step"' : '') + '><span class="vh">' + label + '</span><span class="stone-top" aria-hidden="true">' + (here ? MON.svg(r.buddy) : full[k] ? '<b>40</b>' : '') + '</span><span class="pips" aria-hidden="true"><i></i><i></i><i></i></span>' + (d.getMonth() !== month ? '<small aria-hidden="true">' + d.toLocaleDateString('en-GB', { month: 'short' }) + '</small>' : '') + '</li>';
      month = d.getMonth();
    }
    $('#trailStones').innerHTML = html + '<li class="stone stone--end"><span class="stone-top">' + MON.svg('gloast') + '</span><small>Check week</small></li>';
    var done = Object.keys(days[now.toDateString()] || {}).length;
    $('#trailText').textContent = (done ? plural(done, 'day') + ' of practice this week. ' : 'No practice yet this week. ') + (done >= 3 ? 'That’s plenty. Anything more is for fun.' : 'Three short goes a week is a good aim, and a missed week costs nothing.');
  }
  function drawHow() {
    $('#howSounds').innerHTML = soundButtons('yurp') + '<span class="how-tags"><i>y</i><i class="on">ur</i><i>p</i></span>';
    crowd($('#howMon'), ['jair', 'thrand', 'clend', 'quigh', 'froin']);
    $('#howTv').innerHTML = '<span class="tv">' + MON.svg('gloast') + '<b>gloast</b></span><span class="phone"><b>gloast</b><i></i><i></i></span>';
  }
  function paperChoice(r) { var p = STORE.prefs().paper; return p && (p === MIX || DATA.papers[p]) ? p : nextPaper(r); }
  function renderPapers(r) {
    var best = {}, now = paperChoice(r);
    if (r) STORE.fullChecks(r).forEach(function (c) { best[c.year] = Math.max(best[c.year] || 0, STORE.score(c)); });
    if (r) (r.old || []).forEach(function (c) { best[c.year] = Math.max(best[c.year] || 0, c.score); });
    $('#papers').innerHTML = DATA.years.concat(MIX).map(function (y) {
      var words = y === MIX ? ['chuss', 'thresk', 'zued'] : DATA.papers[y].section2.slice(0, 3).map(function (x) { return x.w; });
      return '<button class="paper" data-paper="' + y + '" aria-pressed="' + (y === now) + '"><span class="paper-mon">' + words.map(function (w) { return MON.svg(w); }).join('') + '</span><b>' + (y === MIX ? 'Mixed' : y) + '</b><span>' + (best[y] !== undefined ? 'Best: ' + best[y] + ' of 40' : y === MIX ? 'New words each time' : words.slice(0, 2).join(', ')) + '</span></button>';
    }).join('');
  }

  /* ---------- Building runs ---------- */
  function mixPaper() {
    var used = {};
    function draw(k, t, n) {
      return shuffle(Object.keys(BANK).filter(function (w) { return !used[w] && BANK[w].t === t && BANK[w].from.indexOf(k) >= 0; })).slice(0, n).map(function (w) { used[w] = 1; return w; });
    }
    // Same make-up as a real paper: 12 alien + 8 real, then 8 alien + 12 real.
    return draw('section1', 'pseudo', 12).concat(draw('section1', 'real', 8), draw('section2', 'pseudo', 8), draw('section2', 'real', 12));
  }
  function questWords(r, sounds) {
    var hid = STORE.hiding(r), last = {}, out = [];
    r.checks.slice(-2).forEach(function (c) { c.marks.forEach(function (m) { last[m.w] = m.ok ? 1 : -1; }); });
    function rank(w) { return (hid.indexOf(w) >= 0 ? -3 : 0) + (last[w] === -1 ? -2 : last[w] === 1 ? 2 : 0) + w.length * .12 + Math.random(); }
    var pools = sounds.map(function (g) {
      return Object.keys(BANK).filter(function (w) { return SOUNDS.evidence(w).indexOf(g) >= 0; }).map(function (w) { return [rank(w), w]; }).sort(function (a, b) { return a[0] - b[0]; }).map(function (x) { return x[1]; });
    });
    for (var i = 0; out.length < 10 && i < 200; i++) {
      var pool = pools[i % pools.length], want = out.length % 2 ? 'real' : 'pseudo';
      var w = pool.filter(function (x) { return out.indexOf(x) < 0 && BANK[x].t === want; })[0] || pool.filter(function (x) { return out.indexOf(x) < 0; })[0];
      if (w) out.push(w);
    }
    return out;
  }

  /* ---------- Playing ---------- */
  var Play = {
    s: null, busy: null, helping: false,
    begin: function (mode, opt) {
      var r = reader(), words, year = (opt && opt.year) || paperChoice(r), sounds = null;
      if (mode === 'check') words = year === MIX ? mixPaper() : DATA.papers[year].section1.concat(DATA.papers[year].section2).map(function (x) { return x.w; });
      else if (mode === 'warm') words = (year === MIX ? DATA.papers[DATA.years[Math.floor(Math.random() * DATA.years.length)]] : DATA.papers[year]).practice.map(function (x) { return x.w; });
      else { sounds = (opt && opt.sounds) || STORE.weakest(r, 3); words = questWords(r, sounds); }
      // A paused run makes way for this one. Its marks are filed, not lost.
      var old = STORE.session();
      if (old && old.marks.length && STORE.find(old.reader)) STORE.saveReader(old.reader, function (x) { x.checks.push({ id: old.id, date: new Date().toISOString(), mode: old.mode, year: old.year, planned: old.planned, early: true, marks: old.marks }); });
      STORE.saveSession(null); r = reader();
      this.s = { id: STORE.uid(), reader: r.id, guest: guest, mode: mode, year: mode === 'quest' ? null : year, words: words, marks: [], sounds: sounds, again: {}, planned: words.length };
      history.pushState({ run: 1 }, '', location.pathname);
      track(mode === 'check' ? 'check_started' : mode === 'warm' ? 'practice_started' : 'quest_started', { paper_year: String(year) });
      this.ready();
    },
    resume: function () { var s = STORE.session(); if (!s) return; guest = s.guest || null; document.body.classList.toggle('guest', !!guest); if (!guest) STORE.setActive(s.reader); this.s = s; history.pushState({ run: 1 }, '', location.pathname); this.next(); show('play'); },
    ready: function () {
      var s = this.s, r = reader(), T = { check: ['Ready for the big check?', '40 words to read out loud. Some are real words. Some are monsters’ names.'], warm: ['Let’s warm up', '8 words to read out loud. A monster next to a word means the word is its name.'], quest: ['Sound quest', 'Today’s sounds: ' + (s.sounds || []).map(SOUNDS.label).join(', ') + '. Read the words to find the hiding monsters.'] }[s.mode];
      $('#readyTitle').textContent = T[0]; $('#readyText').textContent = T[1];
      crowd($('#readyMon'), [r.buddy].concat(s.words.filter(function (w) { return BANK[w].t !== 'real'; }).slice(0, 2)));
      $('#plainRow').hidden = s.mode !== 'check'; $('#plainOpt').checked = !!STORE.prefs().plain;
      Second.send({ k: 'wait', title: T[0], buddy: r.buddy });
      WORLD.time($('#world'), 0); show('ready');
    },
    save: function () { STORE.saveSession(this.s); },
    // 0 to 1: how much of the run is behind us. Moves with every word, right or not.
    progress: function () { return this.s.marks.length / this.s.words.length; },
    next: function () {
      var s = this.s, i = s.marks.length;
      this.busy = null; this.helping = false;
      if (i >= s.words.length) { this.finish(); return; }
      if (s.mode === 'check' && i === 20 && !s.half) { this.half(); return; }
      this.draw();
    },
    draw: function () {
      var s = this.s, i = s.marks.length, w = s.words[i], b = BANK[w]; if (!b) return;
      var plain = s.mode === 'check' && STORE.prefs().plain, card = $('#card');
      document.body.classList.toggle('plain', !!plain);
      WORLD.time($('#world'), this.progress());
      card.classList.remove('leave'); void card.offsetWidth; card.classList.add('enter');
      $('#cardMon').innerHTML = b.t === 'real' ? '' : MON.svg(w); $('#cardMon').hidden = b.t === 'real';
      $('#cardWord').innerHTML = this.helping ? soundButtons(w) : esc(w);
      $('#cardWord').style.setProperty('--len', w.length);
      $('#cardKind').textContent = b.t === 'real' ? 'Real word' : 'Monster’s name';
      $('#trail i').style.width = this.progress() * 100 + '%'; $('#trailBuddy').style.left = this.progress() * 100 + '%';
      if ($('#trailBuddy').dataset.b !== reader().buddy) { $('#trailBuddy').innerHTML = MON.svg(reader().buddy); $('#trailBuddy').dataset.b = reader().buddy; }
      $('#count').textContent = (i + 1) + ' of ' + s.words.length;
      $('#undo').hidden = !i; $('#hintText').textContent = hintFor(w); $('#hint').hidden = !Second.on;
      $('#helpBar').hidden = !this.helping; $('#markBar').hidden = this.helping;
      $('#coach').hidden = !(s.mode === 'warm' && i === 0 && !STORE.prefs().coached);
      this.blend = this.helping ? PCB_blend($('#cardWord'), this.lit.bind(this)) : null; $('#helpStep').textContent = 'First sound';
      this.tell();
    },
    lit: function (n, total) {
      if (n >= total) SFX.yes(); else if (n >= 0) SFX.sound(n);
      $('#helpStep').textContent = n < 0 ? 'First sound' : n >= total ? 'Again' : n === total - 1 ? 'Whole word' : 'Next sound';
      this.tell(n);
    },
    tell: function (lit) {
      var s = this.s, w = s.words[s.marks.length];
      Second.send({ k: 'word', w: w, t: BANK[w].t, p: this.progress(), buddy: reader().buddy, plain: document.body.classList.contains('plain'), help: this.helping, lit: lit === undefined ? -1 : lit });
    },
    mark: function (ok) {
      var s = this.s; if (!s || this.busy || this.helping || $('#screen-play').hidden || $('dialog[open]')) return;
      var w = s.words[s.marks.length], me = this;
      s.marks.push({ w: w, t: BANK[w].t, ok: ok });
      STORE.setPref('coached', true); this.save();
      if (s.mode === 'check') SFX.step();               // the same for both marks, as in the real check
      else if (ok) { SFX.yes(); burst(); }
      else {                                            // practice can teach: show the sounds, read it together
        s.marks.pop(); this.helping = true; this.draw(); $('#helpNext').focus(); return;
      }
      $('#trail i').style.width = this.progress() * 100 + '%'; $('#trailBuddy').style.left = this.progress() * 100 + '%';
      $('#card').classList.remove('enter'); $('#card').classList.add('leave');
      this.busy = setTimeout(function () { me.next(); }, calm() ? 60 : s.mode === 'check' ? 260 : 480);
    },
    helped: function () {
      var s = this.s, w = s.words[s.marks.length];
      s.marks.push({ w: w, t: BANK[w].t, ok: false });
      if (s.mode === 'quest' && !s.again[w]) { s.again[w] = 1; s.words.push(w); } // one more go at the end
      this.save(); this.next();
    },
    undo: function () {
      var s = this.s; if (!s || !s.marks.length) return;
      clearTimeout(this.busy); this.busy = null; this.helping = false;
      var gone = s.marks.pop();
      if (s.again[gone.w] && s.words.lastIndexOf(gone.w) >= s.marks.length + 1 && !gone.ok) { s.words.splice(s.words.lastIndexOf(gone.w), 1); delete s.again[gone.w]; }
      if (s.marks.length < 20) s.half = false;
      this.save(); this.draw(); show('play');
    },
    half: function () {
      var met = this.s.words.slice(0, 20).filter(function (w) { return BANK[w].t !== 'real'; });
      crowd($('#halfMon'), met.slice(-5)); show('half'); SFX.step();
      Second.send({ k: 'wait', title: 'Halfway there!', p: .5, buddy: reader().buddy });
    },
    finish: function (early) {
      var s = this.s, r = reader(); if (!s || !r) return;
      clearTimeout(this.busy); this.busy = null;
      STORE.saveSession(null);
      if (!s.marks.length) { this.leave(); return; }
      var before = Object.keys(r.met).length, check = { id: s.id, date: new Date().toISOString(), mode: s.mode, year: s.year, planned: s.planned, early: !!early, marks: s.marks };
      STORE.saveReader(r.id, function (x) { x.checks = x.checks.filter(function (c) { return c.id !== s.id; }).concat(check); });
      track(s.mode === 'check' ? 'check_completed' : s.mode === 'warm' ? 'practice_completed' : 'quest_completed', { paper_year: String(s.year || 'quest') });
      Camp.show(check, Object.keys(reader().met).length - before);
    },
    leave: function () {
      this.s = null; document.body.classList.remove('plain'); Second.send({ k: 'wait' });
      if (guest) { location.href = 'class.html'; return; }
      history.replaceState(null, '', location.pathname); location.hash = ''; renderHome(); WORLD.time($('#world'), 0); show('home');
    }
  };
  function burst() {
    if (calm()) return;
    var el = document.createElement('div'); el.className = 'burst'; el.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < 12; i++) el.innerHTML += '<i style="--a:' + (i * 30 + Math.random() * 20) + 'deg;--d:' + (110 + Math.random() * 90) + 'px"></i>';
    $('#card').parentNode.appendChild(el); setTimeout(function () { el.remove(); }, 800);
  }

  /* ---------- Campfire: the end of a run ---------- */
  var Camp = {
    check: null,
    show: function (check, fresh) {
      var r = reader(), found = [], hid = [], sess = Play.s;
      this.check = check; this.sess = sess; Play.s = null; document.body.classList.remove('plain');
      check.marks.forEach(function (m) { if (m.t === 'real') return; (r.met[m.w] ? found : hid).push(m.w); });
      found = found.filter(function (w, i) { return found.indexOf(w) === i; }); hid = hid.filter(function (w, i) { return hid.indexOf(w) === i; });
      var n = check.marks.length, who = nameOr(r, 'You');
      $('#campTitle').textContent = who + ' read ' + plural(n, 'word') + '!';
      $('#campText').textContent = (fresh > 0 ? plural(fresh, 'new monster') + ' came to the campfire.' : 'Everyone came to the campfire.') + (hid.length ? ' ' + plural(hid.length, 'shy one is', 'shy ones are') + ' still hiding. A sound quest will help you find ' + (hid.length === 1 ? 'it' : 'them') + '.' : '');
      this.crowd($('#campMon'), found, hid, r.buddy);
      WORLD.time($('#world'), 1); show('camp'); SFX.party();
      Second.send({ k: 'camp', title: $('#campTitle').textContent, found: found, hid: hid, buddy: r.buddy });
      this.fixable = !!sess;
    },
    crowd: function (el, found, hid, buddy) { el.innerHTML = window.PCB_campfire(found, hid, buddy); },
    fix: function () { // take back the very last mark
      var s = this.sess; if (!s) return;
      STORE.saveReader(s.reader, function (x) { x.checks = x.checks.filter(function (c) { return c.id !== s.id; }); });
      Play.s = s; Play.undo();
    }
  };

  /* ---------- Report ---------- */
  function renderReport(check) {
    var r = reader(), ok = STORE.score(check), n = check.marks.length, full = check.mode === 'check', L = threshold(check.year);
    function part(t) { var a = check.marks.filter(function (m) { return (t === 'real') === (m.t === 'real'); }); return [a.filter(function (m) { return m.ok; }).length, a.length]; }
    var real = part('real'), alien = part('alien'), miss = check.marks.filter(function (m) { return !m.ok; });
    Camp.check = check;
    $('[data-do="home"]', $('#screen-report')).textContent = guest ? 'Back to the class' : 'Done';
    $('#repWho').textContent = nameOr(r, 'Your reader') + ', ' + day(check.date);
    $('#repScore').innerHTML = ok + '<small> of ' + (full ? 40 : n) + '</small>';
    var note = '';
    if (full && check.marks.length < 40) note = 'You stopped after ' + plural(n, 'word') + '. Stopping early is fine, and teachers do it too.';
    else if (full) note = check.year === MIX ? 'The expected standard was 31 in 2026 and 32 in every year before that.' : 'The expected standard for the ' + check.year + ' paper was ' + L + '. ' + (ok >= L ? 'This score meets it.' : 'This score is ' + (L - ok) + ' below it, on one try, on one day.');
    else note = 'Practice runs are not scored against the standard.';
    $('#repNote').textContent = note;
    $('#repLine').hidden = !full; if (full) { $('#repLine i').style.width = ok / 40 * 100 + '%'; $('#repLine u').style.left = L / 40 * 100 + '%'; $('#repLine u').dataset.l = 'Standard ' + L; }
    $('#repSplit').innerHTML = [['Real words', real], ['Alien words', alien]].map(function (x) { return x[1][1] ? '<div><b>' + x[1][0] + '<small> of ' + x[1][1] + '</small></b><span>' + x[0] + '</span></div>' : ''; }).join('');
    var gap = alien[1] && real[1] ? real[0] / real[1] - alien[0] / alien[1] : 0;
    $('#repGap').textContent = full && gap >= .2 ? 'Real words went better than alien words. That often means a child is recognising words by sight, so sounding out unfamiliar words is worth practising.' : full && gap <= -.2 ? 'Alien words went better than real words. The sounding out is working. Look at which spelling of a sound each real word uses.' : '';
    $('#repMiss').innerHTML = miss.length ? miss.map(function (m) {
      var ev = SOUNDS.split(m.w).map(function (p) { return p.g; }).filter(function (g, i, a) { return a.indexOf(g) === i && SOUNDS.ALL.indexOf(g) >= 0; }).concat(SOUNDS.skills(m.w));
      return '<li><div class="miss-word">' + soundButtons(m.w) + (m.t === 'real' ? '' : MON.svg(m.w)) + '</div><div class="miss-tags" role="group" aria-label="Which part of ' + m.w + ' was tricky?">' + ev.map(function (g) { return '<button data-tag="' + g + '" data-i="' + check.marks.indexOf(m) + '" aria-pressed="' + ((m.tricky || []).indexOf(g) >= 0) + '">' + SOUNDS.label(g) + '</button>'; }).join('') + '</div>' + (m.t === 'real' ? '' : '<p>' + esc(tidy(BANK[m.w].hint)) + '</p>') + '</li>';
    }).join('') : '<li class="miss-none">Every word was read correctly.</li>';
    $('#missHelp').hidden = !miss.length;
    drawNext(); WORLD.time($('#world'), 0); show('report');
  }
  function drawNext() {
    var r = reader(), weak = STORE.weakest(r, 3);
    $('#repNext').innerHTML = weak.length ? weak.map(function (g) { return '<div class="next-sound"><b>' + SOUNDS.label(g) + '</b><span>as in ' + SOUNDS.EXAMPLE[g] + '</span></div>'; }).join('') : '<p>Nothing stands out. Try a different paper next time.</p>';
    $('#repQuest').hidden = $('#repCards').hidden = !weak.length; $('#repCards').href = 'cards.html?sounds=' + weak.join(',');
  }

  /* ---------- Sound map ---------- */
  function renderSounds() {
    var r = reader(), t = r ? STORE.tally(r) : null, n = 0;
    $('#mapGroups').innerHTML = SOUNDS.GROUPS.map(function (g) {
      var tiles = g.sounds.map(function (s) {
        var v = t ? t[s] : { hit: 0, miss: 0 }, st = STORE.status(v); if (st === 'secure') n++;
        var words = { secure: 'secure', practise: 'to practise', met: 'just met', unseen: 'not met yet' }[st];
        return '<button class="tile tile--' + st + (g.id === 'skills' ? ' tile--wide' : '') + '" data-sound="' + s + '" aria-label="' + SOUNDS.label(s) + ', ' + words + '"><b>' + SOUNDS.label(s) + '</b><i aria-hidden="true"></i></button>';
      }).join('');
      return '<section class="isle isle--' + g.id + '"><h2>' + g.name + '<small>' + g.plain + '</small></h2><div class="tiles">' + tiles + '</div></section>';
    }).join('');
    $('#mapText').textContent = n ? nameOr(r, 'Your reader') + ' has ' + plural(n, 'secure sound') + ' out of ' + SOUNDS.ALL.length + '. Tap a sound to see words that use it.' : 'Sounds fill in as your child reads. Tap any sound to see words that use it.';
  }
  function openSound(g) {
    var r = reader(), v = r ? STORE.tally(r)[g] : { hit: 0, miss: 0 }, words = Object.keys(BANK).filter(function (w) { return SOUNDS.evidence(w).indexOf(g) >= 0; });
    var pick = shuffle(words.filter(function (w) { return BANK[w].t === 'real'; })).slice(0, 4).concat(shuffle(words.filter(function (w) { return BANK[w].t !== 'real'; })).slice(0, 4));
    $('#soundTitle').textContent = SOUNDS.label(g);
    $('#soundText').textContent = (SOUNDS.skills(SOUNDS.EXAMPLE[g]).indexOf(g) >= 0 ? 'Blending: ' : 'As in ') + SOUNDS.EXAMPLE[g] + '. ' + (v.hit + v.miss ? 'Read correctly in ' + plural(v.hit, 'word') + ' so far.' : 'Not met yet.') + ' It appears in ' + plural(words.length, 'word') + ' across the official papers.';
    $('#soundWords').innerHTML = pick.map(function (w) { return '<li>' + (BANK[w].t === 'real' ? '' : MON.svg(w)) + soundButtons(w) + '</li>'; }).join('');
    $all('#soundWords li').forEach(function (li) { PCB_blend(li, function (n, total) { if (n >= total) SFX.yes(); else if (n >= 0) SFX.sound(n); }); });
    $('#soundCards').href = 'cards.html?sounds=' + g;
    $('#soundGo').onclick = function () { $('#soundDlg').close(); withReader(function () { Play.begin('quest', { sounds: [g] }); }); };
    openDialog('#soundDlg');
  }

  /* ---------- Monsters ---------- */
  function renderMonsters() {
    var r = reader(), met = r ? r.met : {}, hid = r ? STORE.hiding(r) : [], n = Object.keys(met).length;
    $('#monText').textContent = n ? plural(n, 'monster') + ' found out of ' + ALIENS.length + '. Tap one to say hello.' : 'There are ' + ALIENS.length + ' monsters. Each one is named after an alien word from a real check paper. Read its name to find it.';
    $('#monBar i').style.width = n / ALIENS.length * 100 + '%';
    var order = Object.keys(met).sort(function (a, b) { return met[a] < met[b] ? 1 : -1; });
    $('#monGrid').innerHTML = order.map(function (w) { return '<li><button data-mon="' + w + '">' + MON.svg(w) + '<b>' + w + '</b></button></li>'; }).join('') +
      hid.map(function (w) { return '<li><div class="mon-hid">' + MON.svg(w) + '<b>hiding</b></div></li>'; }).join('') +
      ALIENS.filter(function (w) { return !met[w] && hid.indexOf(w) < 0; }).slice(0, Math.max(6, 24 - n - hid.length)).map(function (w) { return '<li><div class="mon-un">' + MON.svg(w) + '<b>?</b></div></li>'; }).join('');
    var first = (r && r.first) || [];
    $('#firstWrap').hidden = !first.length;
    $('#firstGrid').innerHTML = first.map(function (f) { return '<li>' + MON.first(f.b, f.p) + '</li>'; }).join('');
  }

  /* ---------- Marking trainer ---------- */
  var Trainer = {
    Q: [
      ['vap', 'Your child says ‘v… a… p… vap.’', true, 'Sounding out first is fine, as long as they then say the whole word.'],
      ['shed', 'Your child says ‘sh… e… d’ and stops there.', false, 'The sounds are right but the word was never said. In the real check a teacher cannot prompt, and marks it incorrect.'],
      ['jair', 'Your child says ‘chair.’', false, 'They swapped the alien word for a real one. The j has to be read as a j.'],
      ['splace', 'Your child says ‘splack… no, splace!’', true, 'Correcting themselves counts. The last thing they say is what you mark.'],
      ['strow', 'Your child says it to rhyme with ‘cow.’', true, 'An alien word can have more than one right answer. Rhyming with ‘snow’ is fine too.'],
      ['blow', 'Your child says it to rhyme with ‘cow.’', false, 'This one is a real word, so only the real pronunciation counts.']
    ],
    i: 0, right: 0,
    start: function () { this.i = 0; this.right = 0; this.draw(); },
    draw: function () {
      var q = this.Q[this.i], end = !q;
      $('#trCard').hidden = end; $('#trEnd').hidden = !end; $('#trWhy').hidden = true; $('#trBtns').hidden = end;
      $('#trCount').textContent = end ? '' : (this.i + 1) + ' of ' + this.Q.length;
      if (end) { STORE.setPref('trained', true); $('#trEnd h2').textContent = this.right === this.Q.length ? 'You mark like a teacher' : 'You got ' + this.right + ' of ' + this.Q.length; track('trainer_completed'); return; }
      $('#trWord').textContent = q[0]; $('#trMon').innerHTML = q[0] === 'shed' || q[0] === 'blow' ? '' : MON.svg(q[0]); $('#trSay').textContent = q[1];
    },
    answer: function (yes) {
      var q = this.Q[this.i], good = yes === q[2]; if (good) this.right++;
      $('#trBtns').hidden = true; $('#trWhy').hidden = false; $('#trWhy').className = 'tr-why ' + (good ? 'good' : 'no');
      $('#trWhy b').textContent = good ? 'That’s right. ' : q[2] ? 'This one counts as read. ' : 'This one is a ‘not yet’. '; $('#trWhy span').textContent = q[3];
      if (good) SFX.yes(); $('#trNext').focus();
    },
    next: function () { this.i++; this.draw(); }
  };

  /* ---------- Grown-ups ---------- */
  function renderGuide() {
    $('#guideReaders').innerHTML = STORE.kids().map(function (k, i) { return '<li><span>' + esc(k.name || 'Reader ' + (i + 1)) + '</span><button class="link" data-remove="' + esc(k.id) + '">Remove</button></li>'; }).join('') || '<li><span>No readers saved yet.</span></li>';
    $('#storeWarn').hidden = STORE.persistent;
  }
  function download(name, text) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = name; a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  }

  /* ---------- Events ---------- */
  var DO = {
    warm: function () { withReader(function () { Play.begin('warm'); }); },
    check: function () { withReader(function () { Play.begin('check'); }); },
    quest: function () { withReader(function () { if (STORE.weakest(reader(), 1).length) Play.begin('quest'); else Play.begin('check'); }); },
    resume: function () { Play.resume(); },
    'add-kid': function () { askReader(function () { renderHome(); }); },
    'ready-go': function () { STORE.setPref('plain', $('#plainOpt').checked); Play.save(); Play.next(); show('play'); },
    'half-go': function () { Play.s.half = true; Play.save(); Play.next(); show('play'); },
    undo: function () { Play.undo(); },
    yes: function () { Play.mark(true); }, no: function () { Play.mark(false); }, helped: function () { Play.helped(); }, 'help-step': function () { if (Play.blend) Play.blend.step(); },
    hint: function () { $('#hint').hidden = !$('#hint').hidden; },
    quit: function () { openDialog('#quitDlg'); },
    'quit-stay': function () { $('#quitDlg').close(); },
    'quit-later': function () { $('#quitDlg').close(); Play.save(); Play.leave(); },
    'quit-end': function () { $('#quitDlg').close(); Play.finish(true); },
    'quit-bin': function () { $('#quitDlg').close(); STORE.saveSession(null); Play.leave(); },
    report: function () { renderReport(Camp.check); },
    'camp-fix': function () { Camp.fix(); },
    home: function () { Play.leave(); },
    print: function () { window.print(); },
    cert: function () {
      $('#certSheet').innerHTML = window.PCB_certificate(reader(), Camp.check); document.body.classList.add('print-cert');
      addEventListener('afterprint', function () { document.body.classList.remove('print-cert'); }, { once: true });
      track('certificate_printed'); window.print();
    },
    mute: function () { STORE.setPref('muted', !STORE.prefs().muted); muteUI(); SFX.boing(); },
    second: function () { $('#secondMsg').textContent = Second.on ? 'The second screen is connected.' : ''; openDialog('#secondDlg'); },
    window: function () { Second.open(); }, cast: function () { Second.cast(); },
    'hero-next': function () { heroWord++; heroDraw(); SFX.boing(); },
    'tr-yes': function () { Trainer.answer(true); }, 'tr-no': function () { Trainer.answer(false); }, 'tr-next': function () { Trainer.next(); },
    backup: function () { download('phonics-check-buddy-backup.json', STORE.backup()); }
  };
  document.addEventListener('click', function (e) {
    var t = e.target.closest('button,[data-close]'); if (!t) return; var d = t.dataset;
    if (d.close !== undefined) { t.closest('dialog').close(); return; }
    if (d.do && DO[d.do]) DO[d.do]();
    else if (d.kid) { STORE.setActive(d.kid); renderHome(); }
    else if (d.paper) { STORE.setPref('paper', d.paper); renderHome(); $('[data-paper="' + d.paper + '"]').focus({ preventScroll: true }); }
    else if (d.report) renderReport(reader().checks.filter(function (c) { return c.id === d.report; })[0]);
    else if (d.sound) openSound(d.sound);
    else if (d.mon) { t.classList.remove('hop'); void t.offsetWidth; t.classList.add('hop'); SFX.boing(); $('#monSay').textContent = d.mon + ': ' + tidy(BANK[d.mon].hint); }
    else if (d.tag) {
      var on = t.getAttribute('aria-pressed') !== 'true'; t.setAttribute('aria-pressed', on);
      STORE.saveReader(reader().id, function (x) {
        var c = x.checks.filter(function (k) { return k.id === Camp.check.id; })[0], m = c.marks[+d.i];
        m.tricky = (m.tricky || []).filter(function (g) { return g !== d.tag; }); if (on) m.tricky.push(d.tag); Camp.check = c;
      });
      drawNext();
    }
    else if (d.remove) { if (t.dataset.sure) { STORE.removeKid(d.remove); renderGuide(); } else { t.dataset.sure = 1; t.textContent = 'Remove for good?'; } }
  });
  document.addEventListener('keydown', function (e) {
    if (!Play.s || $('#screen-play').hidden || $('dialog[open]') || e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
    var k = e.key.toLowerCase();
    if (Play.helping) { if (k === 'arrowright') { e.preventDefault(); Play.helped(); } else if (k === 's') DO['help-step'](); return; }
    if (k === 'arrowright' || k === 'c') { e.preventDefault(); Play.mark(true); }
    else if (k === 'arrowleft' || k === 'x') { e.preventDefault(); Play.mark(false); }
    else if (k === 'u') Play.undo();
    else if (k === 'h') DO.hint();
  });
  $('#restoreFile').addEventListener('change', function () {
    var f = this.files[0], msg = $('#backupMsg'); if (!f) return;
    f.text().then(function (t) { STORE.restore(t); msg.textContent = 'Backup restored.'; renderGuide(); }).catch(function () { msg.textContent = 'That file is not a Phonics Check Buddy backup.'; });
    this.value = '';
  });
  function muteUI() { var m = !!STORE.prefs().muted; $all('[data-do="mute"]').forEach(function (b) { b.setAttribute('aria-pressed', m); b.setAttribute('aria-label', m ? 'Turn sound on' : 'Turn sound off'); }); }

  /* ---------- Start ---------- */
  window.addEventListener('hashchange', route);
  window.addEventListener('popstate', function () { if (Play.s) route(); });
  WORLD.mount($('#world')); muteUI(); drawHow(); Second.init();

  // Links from the guides and from Class Check: ?year=2024&start=check, ?pupil=id
  var q = new URLSearchParams(location.search), year = q.get('year'), start = q.get('start'), pupil = q.get('pupil');
  if (year && (year === MIX || DATA.papers[year])) STORE.setPref('paper', year);
  if (pupil && STORE.find(pupil) && STORE.find(pupil).room) guest = pupil;
  if (location.search) history.replaceState(null, '', location.pathname + location.hash);
  document.body.classList.toggle('guest', !!guest);
  route();
  var see = q.get('report') && reader() && reader().checks.filter(function (k) { return k.id === q.get('report'); })[0];
  if (see) renderReport(see);
  else if (start === 'check') DO.check(); else if (start === 'practice') DO.warm(); else if (start === 'quest') DO.quest(); else if (start === 'resume' && STORE.session()) Play.resume();

  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(function () {});
})();
