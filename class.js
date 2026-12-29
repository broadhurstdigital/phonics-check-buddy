/* =========================================================
   Phonics Check Buddy: class.js
   Class Check. A register, a sound map for the class, groups
   and slips for home. Checks themselves run in index.html.
   Everything stays in this browser.
   ========================================================= */
(function () {
  'use strict';
  var DATA = window.PCB_DATA, S = window.PCB_SOUNDS, MON = window.PCB_MONSTERS, STORE = window.PCB_STORE, SITE = window.PCB_SITE;
  function $(s, el) { return (el || document).querySelector(s); }
  function $all(s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many || one + 's'); }
  function day(iso) { return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); }
  function standard(y) { return SITE.threshold[y] || SITE.threshold['default']; }
  function track(n) { if (window.PCB_track) window.PCB_track(n, {}); }

  var WORDS = {}; // word: 'real' or 'pseudo'
  DATA.years.forEach(function (y) { ['section1', 'section2'].forEach(function (k) { DATA.papers[y][k].forEach(function (it) { WORDS[it.w] = it.type; }); }); });
  var BUDDIES = Object.keys(WORDS).filter(function (w) { return WORDS[w] !== 'real'; });

  var rooms = STORE.classes(), room = null, view = 'pupils';
  function save() { STORE.saveClasses(rooms); }
  function names(text) { return text.split(/[\n,;]+/).map(function (n) { return n.trim().slice(0, 30); }).filter(Boolean).slice(0, 60); }
  function addPupils(r, list) { list.forEach(function (n) { r.pupils.push(STORE.newReader(n, BUDDIES[(r.pupils.length * 37 + n.length * 11) % BUDDIES.length])); }); }
  function last(p, back) { var f = STORE.fullChecks(p); return f[f.length - 1 - (back || 0)]; }

  /* ---------- Views ---------- */
  function draw() {
    $('#ccStart').hidden = !!room; $('#ccRoom').hidden = !room;
    if (!room) return;
    STORE.setPref('room', room.id);
    $('#ccDemo').hidden = !room.demo; $('#ccTitle').textContent = room.name;
    $('#ccPickWrap').hidden = rooms.length < 2;
    $('#ccPick').innerHTML = rooms.map(function (r) { return '<option value="' + r.id + '"' + (r === room ? ' selected' : '') + '>' + esc(r.name) + '</option>'; }).join('');
    var paper = STORE.prefs().paper || DATA.years[0];
    $('#ccPaper').innerHTML = DATA.years.concat('mix').map(function (y) { return '<option value="' + y + '"' + (String(y) === String(paper) ? ' selected' : '') + '>' + (y === 'mix' ? 'Mixed words' : y) + '</option>'; }).join('');
    var done = room.pupils.filter(function (p) { return last(p); }), met = done.filter(function (p) { var c = last(p); return STORE.score(c) >= standard(c.year); });
    $('#ccSummary').textContent = done.length ? done.length + ' of ' + plural(room.pupils.length, 'pupil') + ' checked. ' + met.length + ' at or above the expected standard on the latest paper they took.' : plural(room.pupils.length, 'pupil') + ', none checked yet. Choose a paper and start with anyone.';
    $all('[data-view]').forEach(function (b) { var on = b.dataset.view === view; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; $('#view-' + b.dataset.view).hidden = !on; });
    ({ pupils: drawPupils, sounds: drawMap, groups: drawGroups, slips: drawSlips, school: drawSchool })[view]();
  }

  function drawPupils() {
    var saved = STORE.session();
    $('#ccRows').innerHTML = room.pupils.map(function (p) {
      var c = last(p), prev = last(p, 1), sc = c && STORE.score(c), L = c && standard(c.year), diff = prev ? sc - STORE.score(prev) : null, weak = STORE.weakest(p, 3), part = saved && saved.reader === p.id;
      return '<tr><th scope="row"><button class="cc-name" data-pupil="' + p.id + '">' + MON.svg(p.buddy) + '<span>' + esc(p.name) + '</span></button></th>' +
        '<td>' + (c ? '<div class="cc-score"><b>' + sc + '</b><span class="cc-bar"><i class="' + (sc >= L ? 'ok' : '') + '" style="width:' + sc / 40 * 100 + '%"></i><u style="left:' + L / 40 * 100 + '%"></u></span><small>' + (c.year === 'mix' ? 'Mixed' : c.year) + ', ' + day(c.date) + (c.early ? ', stopped after ' + c.marks.length : '') + '</small></div>' : '<span class="cc-none">Not checked yet</span>') + '</td>' +
        '<td>' + (diff === null ? '' : '<span class="cc-diff">' + (diff > 0 ? '+' + diff : diff < 0 ? '−' + -diff : 'Same') + '</span>') + '</td>' +
        '<td><span class="cc-chips">' + weak.map(function (g) { return '<i>' + S.label(g) + '</i>'; }).join('') + '</span></td>' +
        '<td><a class="btn' + (c && !part ? ' btn--line' : '') + '" href="index.html?pupil=' + p.id + '&start=' + (part ? 'resume' : 'check&year=' + encodeURIComponent($('#ccPaper').value)) + '">' + (part ? 'Carry on' : 'Run check') + '</a></td></tr>';
    }).join('');
  }

  function spread() { // for each sound, who has which status
    var t = room.pupils.filter(function (p) { return p.checks.length; }).map(function (p) { return { p: p, t: STORE.tally(p) }; });
    return { rows: t, sounds: S.ALL.map(function (g) { return { g: g, need: t.filter(function (r) { return STORE.status(r.t[g]) === 'practise'; }) }; }) };
  }
  function drawMap() {
    var d = spread(), all = $('#mapAll').checked, cols = d.sounds.slice();
    if (!all) cols = cols.filter(function (c) { return c.need.length; }).sort(function (a, b) { return b.need.length - a.need.length; }).slice(0, 18);
    $('#mapSay').textContent = !d.rows.length ? 'Run a check to fill in the map.' : cols.length && !all ? 'The sounds most pupils need are on the left. The number is how many need it.' : 'Every sound in the check, by type.';
    if (!d.rows.length) { $('#ccMap').innerHTML = ''; return; }
    var rows = d.rows.slice().sort(function (a, b) { return (STORE.score(last(a.p) || { marks: [] })) - (STORE.score(last(b.p) || { marks: [] })); });
    $('#ccMap').innerHTML = '<thead><tr><th scope="col">Pupil</th>' + cols.map(function (c) { return '<th scope="col"><b>' + S.label(c.g) + '</b><small>' + (c.need.length || '') + '</small></th>'; }).join('') + '</tr></thead><tbody>' +
      rows.map(function (r) {
        return '<tr><th scope="row">' + esc(r.p.name) + '</th>' + cols.map(function (c) { var st = STORE.status(r.t[c.g]); return '<td class="m-' + st + '"><span class="vh">' + { secure: 'secure', practise: 'to practise', met: 'just met', unseen: 'not met' }[st] + '</span></td>'; }).join('') + '</tr>';
      }).join('') + '</tbody>';
  }

  // Teaching groups: take the sound that most ungrouped pupils need, put up to
  // six of them together, weakest first, and repeat.
  function groups() {
    var d = spread(), left = d.rows.slice(), out = [];
    while (out.length < 8) {
      var best = null;
      d.sounds.forEach(function (s) {
        var who = s.need.filter(function (r) { return left.indexOf(r) >= 0; });
        if (who.length >= 2 && (!best || who.length > best.who.length)) best = { g: s.g, who: who };
      });
      if (!best) break;
      best.who = best.who.sort(function (a, b) { return a.t[best.g].hit / (a.t[best.g].hit + a.t[best.g].miss) - b.t[best.g].hit / (b.t[best.g].hit + b.t[best.g].miss); }).slice(0, 6);
      best.also = d.sounds.filter(function (s) { return s.g !== best.g && best.who.filter(function (r) { return s.need.indexOf(r) >= 0; }).length >= Math.ceil(best.who.length * .6); }).map(function (s) { return s.g; }).slice(0, 3);
      best.words = wordsFor(best.g, 4, 4); out.push(best);
      left = left.filter(function (r) { return best.who.indexOf(r) < 0; });
    }
    return { list: out, left: left };
  }
  function wordsFor(g, real, alien) {
    var w = Object.keys(WORDS).filter(function (x) { return S.evidence(x).indexOf(g) >= 0; }).sort(function (a, b) { return a.length - b.length || (a < b ? -1 : 1); });
    function take(t, n) { var l = w.filter(function (x) { return (WORDS[x] === 'real') === t; }), step = Math.max(1, l.length / n); return l.filter(function (x, i) { return Math.floor(i / step) !== Math.floor((i - 1) / step); }).slice(0, n); }
    return take(true, real).concat(take(false, alien));
  }
  function drawGroups() {
    var d = groups();
    $('#groupSay').textContent = d.list.length ? 'Groups of up to six who need the same sound, from the marks so far. Move pupils about as you see fit.' : 'Groups appear once two or more pupils need the same sound.';
    $('#ccGroups').innerHTML = d.list.map(function (g) {
      return '<section class="cc-group"><header><h2>' + S.label(g.g) + '</h2><p>as in ' + S.EXAMPLE[g.g] + '</p></header><ul class="cc-who">' + g.who.map(function (r) { return '<li>' + MON.svg(r.p.buddy) + esc(r.p.name) + '</li>'; }).join('') + '</ul>' +
        (g.also.length ? '<p class="small">Most of them also need ' + g.also.map(S.label).join(', ') + '.</p>' : '') +
        '<p class="cc-words">' + g.words.map(function (w) { return '<span>' + w + '</span>'; }).join('') + '</p><button class="btn btn--line" data-board="' + g.words.join(' ') + '">Show the words on the board</button> <a class="btn btn--line" href="cards.html?words=' + g.words.join(',') + '">Print word cards</a></section>';
    }).join('') + (d.left.length ? '<section class="cc-group cc-group--rest"><h2>No shared gap</h2><p>' + d.left.map(function (r) { return esc(r.p.name); }).join(', ') + '</p></section>' : '');
  }

  function drawSlips() {
    var withScore = $('#slipScore').checked, list = room.pupils.filter(function (p) { return p.checks.length; }), cert = $('#slipKind').value === 'cert';
    $('#slipScoreRow').hidden = cert; $('#slipSay').textContent = cert ? 'One certificate for each pupil who has done a full check, two to a page. It shows words read and monsters found, not the score.' : 'One slip for each pupil who has done a check, three to a page.';
    $('#ccSlips').classList.toggle('cc-certs', cert);
    if (cert) { list = list.filter(function (p) { return last(p); }); $('#ccSlips').innerHTML = list.map(function (p) { return window.PCB_certificate(p, last(p)); }).join('') || '<p>Run a full check first. A certificate appears for each pupil who has done one.</p>'; return; }
    $('#ccSlips').innerHTML = list.length ? list.map(function (p) {
      var weak = STORE.weakest(p, 2), c = last(p);
      return '<article class="slip"><div class="slip-top">' + MON.svg(p.buddy) + '<div><h2>' + esc(p.name) + '</h2><p>' + (weak.length ? 'We are practising ' + (weak.length > 1 ? 'these sounds' : 'this sound') + ' in phonics.' : 'Phonics is going well. Keep reading together.') + (withScore && c ? ' Practice check: ' + STORE.score(c) + ' out of 40.' : '') + '</p></div></div>' +
        weak.map(function (g) { return '<div class="slip-row"><b>' + S.label(g) + '</b><div>' + wordsFor(g, 3, 2).map(function (w) { return '<span>' + S.html(w) + (WORDS[w] === 'real' ? '' : MON.svg(w)) + '</span>'; }).join('') + '</div></div>'; }).join('') +
        '<p class="slip-foot">Point under each sound, say it, then blend the whole word. Words with a monster are made up. More free practice: phonicsscreening.co.uk</p></article>';
    }).join('') : '<p>Run a check first. A slip appears for each pupil who has done one.</p>';
  }

  /* ---------- Every class ---------- */
  // Where each pupil stands on their latest full check.
  var BANDS = [['ok', 'At or above the standard'], ['near', '1 to 5 marks below'], ['far', 'More than 5 below'], ['none', 'Not checked yet']];
  function band(c) { if (!c) return 'none'; var gap = standard(c.year) - STORE.score(c); return gap <= 0 ? 'ok' : gap <= 5 ? 'near' : 'far'; }
  function drawSchool() {
    var sum = { n: 0, ok: 0, near: 0, far: 0, none: 0, two: 0, was: 0, now: 0 }, near = [];
    var rows = rooms.map(function (r) {
      var c = { ok: 0, near: 0, far: 0, none: 0 }, need = {};
      r.pupils.forEach(function (p) {
        var f = STORE.fullChecks(p), l = last(p), b = band(l); c[b]++; sum[b]++; sum.n++;
        if (b === 'near') near.push({ p: p, r: r, short: standard(l.year) - STORE.score(l) });
        if (f.length > 1) { sum.two++; if (band(f[0]) === 'ok') sum.was++; if (b === 'ok') sum.now++; }
        if (p.checks.length) { var t = STORE.tally(p); S.ALL.forEach(function (g) { if (STORE.status(t[g]) === 'practise') need[g] = (need[g] || 0) + 1; }); }
      });
      var top = Object.keys(need).sort(function (a, b) { return need[b] - need[a]; }).slice(0, 4);
      return '<tr><th scope="row"><button class="cc-name" data-room="' + r.id + '"><span>' + esc(r.name) + '</span></button></th><td>' + (r.pupils.length - c.none) + ' of ' + r.pupils.length + '</td><td><span class="cc-stack" role="img" aria-label="' + BANDS.map(function (b) { return b[1] + ': ' + c[b[0]]; }).join('. ') + '">' + BANDS.map(function (b) { return c[b[0]] ? '<i class="b-' + b[0] + '" style="flex:' + c[b[0]] + '">' + c[b[0]] + '</i>' : ''; }).join('') + '</span></td><td><span class="cc-chips">' + top.map(function (g) { return '<i>' + S.label(g) + ' <small>' + need[g] + '</small></i>'; }).join('') + '</span></td></tr>';
    }).join('');
    var checked = sum.n - sum.none;
    $('#schSay').textContent = checked ? sum.ok + ' of ' + plural(checked, 'checked pupil') + ' reached the expected standard on their latest practice check.' + (sum.two ? ' Of the ' + sum.two + ' checked more than once, ' + sum.was + ' reached it the first time and ' + sum.now + (sum.now === 1 ? ' has' : ' have') + ' reached it now.' : '') : 'No checks yet. This fills in as classes are checked.';
    $('#schRows').innerHTML = rows;
    $('#schKey').innerHTML = BANDS.map(function (b) { return '<span class="k b-' + b[0] + '">' + b[1] + '</span>'; }).join('');
    near.sort(function (a, b) { return a.short - b.short; });
    $('#schNear').innerHTML = near.map(function (x) { return '<li><b>' + esc(x.p.name) + '</b><span>' + esc(x.r.name) + ', ' + plural(x.short, 'mark') + ' below</span><span class="cc-chips">' + STORE.weakest(x.p, 3).map(function (g) { return '<i>' + S.label(g) + '</i>'; }).join('') + '</span></li>'; }).join('') || '<li><span>No one is in this group at the moment.</span></li>';
  }

  /* ---------- Words on the board ---------- */
  var Board = {
    w: [], i: 0, sounds: false, blend: null,
    open: function (w) { this.w = w; this.i = 0; this.sounds = false; this.draw(); $('#boardDlg').showModal(); },
    go: function (n) { this.i = (this.i + n + this.w.length) % this.w.length; this.sounds = false; this.draw(); },
    draw: function () { var w = this.w[this.i]; $('#boardMon').innerHTML = WORDS[w] === 'real' ? '' : MON.svg(w); $('#boardWord').innerHTML = this.sounds ? S.html(w) : w; $('#boardWord').style.setProperty('--len', w.length); $('[data-do="board-sounds"]').textContent = this.sounds ? 'Hide the sounds' : 'Show the sounds'; this.blend = this.sounds ? window.PCB_blend($('#boardWord')) : null; $('[data-do="board-step"]').hidden = !this.sounds; }
  };

  /* ---------- Example class ---------- */
  function demo(name, seed, list) {
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    var GAPS = [['ur', 'air'], ['igh', 'ie'], ['a-e', 'i-e', 'o-e'], ['blend-start', 'blend-three'], ['oa', 'ow'], ['ar', 'or']];
    var r = { id: STORE.uid(), name: name, demo: true, pupils: [] };
    addPupils(r, list.split(','));
    r.pupils.forEach(function (p, i) {
      if (i === 9 || i === 20) return; // two still to check
      var gap = GAPS[i % GAPS.length], base = .66 + rnd() * .3;
      ['2024', '2025'].forEach(function (y, n) {
        if (!n && i % 5 === 4) return;
        var words = DATA.papers[y].section1.concat(DATA.papers[y].section2);
        p.checks.push({ id: STORE.uid(), date: n ? '2026-12-07T10:00:00.000Z' : '2026-10-12T10:00:00.000Z', mode: 'check', year: y, planned: 40, marks: words.map(function (it) {
          var ev = S.evidence(it.w), hit = gap.filter(function (g) { return ev.indexOf(g) >= 0; }), ok = rnd() < (hit.length ? .22 + n * .2 : Math.min(.985, base + n * .06));
          return { w: it.w, t: it.type, ok: ok, tricky: !ok && hit.length ? hit : undefined };
        }) });
      });
      STORE.refreshMet(p);
    });
    return r;
  }

  /* ---------- Files ---------- */
  function file(name, text, type) { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: type })); a.download = name; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); }
  function csv() {
    var rows = [['Pupil', 'Date', 'Paper', 'Score', 'Out of', 'Words read', 'Real words', 'Alien words', 'Expected standard', 'Sounds to practise now']];
    room.pupils.forEach(function (p) {
      var weak = STORE.weakest(p, 5).map(S.label).join(' '), f = STORE.fullChecks(p);
      if (!f.length) rows.push([p.name, '', '', '', '', '', '', '', '', weak]);
      f.forEach(function (c) { function n(real) { return c.marks.filter(function (m) { return m.ok && (m.t === 'real') === real; }).length; } rows.push([p.name, c.date.slice(0, 10), c.year === 'mix' ? 'Mixed' : c.year, STORE.score(c), 40, c.marks.length, n(true), n(false), standard(c.year), weak]); });
    });
    // A leading apostrophe stops a spreadsheet running a name as a formula.
    file(room.name.replace(/[^\w -]/g, '') + ' phonics.csv', '\ufeff' + rows.map(function (r) { return r.map(function (v) { v = String(v); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; }).join(','); }).join('\r\n'), 'text/csv');
  }

  function pupil(id) {
    var p = room.pupils.filter(function (x) { return x.id === id; })[0], q = 'index.html?pupil=' + id;
    $('#pupH').textContent = p.name;
    $('#pupChecks').innerHTML = p.checks.slice().reverse().slice(0, 8).map(function (c) { var n = c.mode === 'check' ? 40 : c.marks.length, sc = STORE.score(c); return '<li><a href="' + q + '&report=' + c.id + '"><span class="past-when">' + day(c.date) + '<small>' + (c.mode === 'check' ? (c.year === 'mix' ? 'Mixed' : esc(c.year)) + ' paper' : c.mode === 'warm' ? 'Warm-up' : 'Sound quest') + '</small></span><span class="past-bar"><i style="width:' + sc / n * 100 + '%"></i></span><b>' + sc + '<small>/' + n + '</small></b></a></li>'; }).join('');
    $('#pupActs').innerHTML = (STORE.weakest(p, 1).length ? '<a class="btn btn--big" href="' + q + '&start=quest">Practise their sounds</a>' : '') + '<a class="btn btn--line" href="' + q + '&start=practice">Run a warm-up</a><button class="link" data-remove="' + id + '">Remove this pupil</button><button class="link" data-close>Close</button>';
    $('#pupilDlg').showModal();
  }
  function confirmDelete(title, text, fn, verb, say) { $('#delGo').textContent = verb || 'Delete for good'; $('#delH').textContent = title; $('#delText').textContent = text; $('#delGo').onclick = function () { $('#delDlg').close(); try { fn(); } catch (e) { if (!say) throw e; say('That file is damaged. Nothing was changed.'); } }; $('#delDlg').showModal(); }

  /* ---------- Events ---------- */
  function dropDemo() { rooms = rooms.filter(function (r) { return !r.demo; }); save(); }
  var DO = {
    demo: function () { dropDemo();
      room = demo('Example class', 20270614, 'Amara,Ben,Callum,Daisy,Elif,Finn,Grace,Haris,Isla,Jakub,Kezia,Leo,Maya,Noah,Olive,Priya,Quinn,Ruby,Samir,Tilly,Umar,Violet,Wren,Zach');
      rooms.push(room, demo('Example class 2', 20260612, 'Ada,Bilal,Cora,Dev,Esme,Frankie,Gus,Hana,Ivo,Jess,Kofi,Lena,Milo,Nia,Otis,Polly,Rafi,Sana,Theo,Una,Vik,Willa')); save(); view = 'pupils'; draw(); scrollTo(0, 0); track('class_demo'); },
    'end-demo': function () { dropDemo(); room = rooms[0] || null; draw(); if (!room) $('#ccName').focus(); },
    'new': function () { room = null; draw(); $('#ccName').focus(); },
    add: function () { $('#addNames').value = ''; $('#addDlg').showModal(); },
    csv: csv, share: function () { file(room.name.replace(/[^\w -]/g, '') + ' class file.json', STORE.classFile(room), 'application/json'); $('#ccMsg').textContent = 'Class file saved. It holds pupils’ names and marks, so share it the way your school shares pupil data. Your colleague opens it with ‘Open a class file or backup’.'; },
    print: function () { window.print(); },
    backup: function () { file('phonics-class-backup.json', STORE.backup(), 'application/json'); },
    'delete': function () { confirmDelete('Delete ' + room.name + '?', 'This removes ' + plural(room.pupils.length, 'pupil') + ' and all their marks from this computer. It can’t be undone unless you have a backup file.', function () { rooms = rooms.filter(function (r) { return r !== room; }); save(); room = rooms[0] || null; draw(); }); },
    'board-next': function () { Board.go(1); }, 'board-back': function () { Board.go(-1); }, 'board-step': function () { if (Board.blend) Board.blend.step(); }, 'board-sounds': function () { Board.sounds = !Board.sounds; Board.draw(); }
  };
  document.addEventListener('click', function (e) {
    var t = e.target.closest('button'); if (!t) return; var d = t.dataset;
    if (d.close !== undefined) t.closest('dialog').close();
    else if (d.do && DO[d.do]) DO[d.do]();
    else if (d.view) { view = d.view; draw(); }
    else if (d.pupil) pupil(d.pupil);
    else if (d.room) { room = rooms.filter(function (r) { return r.id === d.room; })[0]; view = 'pupils'; draw(); $('#ccTitle').focus(); }
    else if (d.board) Board.open(d.board.split(' '));
    else if (d.remove) { var p = room.pupils.filter(function (x) { return x.id === d.remove; })[0]; $('#pupilDlg').close(); confirmDelete('Remove ' + p.name + '?', 'Their marks go too. It can’t be undone unless you have a backup file.', function () { room.pupils = room.pupils.filter(function (x) { return x !== p; }); save(); draw(); }); }
  });
  $('.cc-tabs').addEventListener('keydown', function (e) {
    var v = ['pupils', 'sounds', 'groups', 'slips', 'school'], k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!k) return;
    view = v[(v.indexOf(view) + k + v.length) % v.length]; draw(); $('#tab-' + view).focus();
  });
  $('#boardDlg').addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') Board.go(1); if (e.key === 'ArrowLeft') Board.go(-1); });
  $('#ccForm').addEventListener('submit', function (e) {
    e.preventDefault(); var list = names($('#ccPupils').value); if (!list.length) return;
    dropDemo(); room = { id: STORE.uid(), name: $('#ccName').value.trim() || 'My class', pupils: [] }; addPupils(room, list); rooms.push(room); save(); view = 'pupils';
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
    this.reset(); draw(); $('#ccTitle').focus(); track('class_created');
  });
  $('#addForm').addEventListener('submit', function () { addPupils(room, names($('#addNames').value)); save(); draw(); });
  $('#ccPick').onchange = function () { var id = this.value; room = rooms.filter(function (r) { return r.id === id; })[0]; draw(); };
  $('#ccPaper').onchange = function () { STORE.setPref('paper', this.value); draw(); };
  $('#mapAll').onchange = drawMap; $('#slipScore').onchange = $('#slipKind').onchange = drawSlips;
  $('#restoreFile').onchange = $('#openFile').onchange = function () {
    var f = this.files[0]; if (!f) return; function say(m) { $('#ccMsg').textContent = $('#startMsg').textContent = m; }
    f.text().then(function (t) {
      if (STORE.isClassFile(t)) {
        var id = STORE.addClassFile(t); rooms = STORE.classes(); dropDemo(); room = rooms.filter(function (r) { return r.id === id; })[0] || rooms[0] || null; draw();
        say('Class added. If you already had it, the pupils and checks from both copies are now together.'); return;
      }
      confirmDelete('Replace what’s here?', 'A backup replaces every class and family reader saved in this browser with the ones in the file.', function () { STORE.restore(t); rooms = STORE.classes(); room = rooms[0] || null; draw(); say('Backup restored.'); }, 'Replace', say);
    }).catch(function () { say('That file is not from Phonics Check Buddy, or it is damaged. Nothing was changed.'); });
    this.value = '';
  };

  var want = STORE.prefs().room;
  room = rooms.filter(function (r) { return r.id === want; })[0] || rooms[0] || null;
  draw();
  if (!room && new URLSearchParams(location.search).get('demo')) DO.demo();
})();
