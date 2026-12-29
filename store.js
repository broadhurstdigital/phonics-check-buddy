/* =========================================================
   Phonics Check Buddy: store.js
   Everything the app remembers, in this browser only.
   Works in memory when localStorage is unavailable.
   Exposes window.PCB_STORE.

   A reader (child at home or pupil in a class):
     { id, name, buddy, checks: [check], met: { word: iso },
       tally: { sound: { hit, miss } }, first: [old stickers] }
   A check:
     { id, date, mode, year, planned, marks: [{ w, t, ok, tricky }] }
   ========================================================= */
(function () {
  'use strict';
  var S = window.PCB_SOUNDS;
  var FAMILY = 'pcb_family_v5', CLASSES = 'pcb_classes_v1', PREFS = 'pcb_prefs_v5', SESSION = 'pcb_session_v5';
  var memory = {}, persistent = true;

  function read(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (raw) return JSON.parse(raw);
    } catch (e) { persistent = false; }
    return key in memory ? memory[key] : fallback;
  }
  function write(key, value) {
    memory[key] = value;
    try {
      if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, JSON.stringify(value));
    } catch (e) { persistent = false; }
  }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function newReader(name, buddy) { return { id: uid(), name: name || '', buddy: buddy || 'splace', checks: [], met: {}, first: [] }; }

  /* ---- Move version 4 data across once. The old keys stay put. ---- */
  function migrate() {
    var hist = [], stickers = [];
    try { hist = JSON.parse(localStorage.getItem('pcb_history_v1')) || []; } catch (e) {}
    try { stickers = JSON.parse(localStorage.getItem('pcb_stickers_v1')) || []; } catch (e) {}
    if (!Array.isArray(hist)) hist = [];
    if (!Array.isArray(stickers)) stickers = [];
    if (!hist.length && !stickers.length) return null;
    var kid = newReader('', 'splace');
    kid.first = stickers.map(function (s) { return { b: s.b | 0, p: s.p | 0 }; });
    kid.old = hist.filter(function (h) { return h && h.mode === 'test'; }).map(function (h) {
      return { date: h.date, year: h.year, score: +h.score || 0, total: +h.total || 40 };
    });
    return { kids: [kid], active: kid.id };
  }

  var family = read(FAMILY, null) || migrate() || { kids: [], active: null };
  function saveFamily() { write(FAMILY, family); }
  function classes() { return read(CLASSES, []); }

  function find(id) {
    var i, k = family.kids.filter(function (x) { return x.id === id; })[0];
    if (k) return { reader: k, room: null };
    var rooms = classes();
    for (i = 0; i < rooms.length; i++) {
      var p = rooms[i].pupils.filter(function (x) { return x.id === id; })[0];
      if (p) return { reader: p, room: rooms[i], rooms: rooms };
    }
    return null;
  }

  /* ---- Scores and sounds ---- */
  function score(check) { return check.marks.filter(function (m) { return m.ok; }).length; }
  function fullChecks(reader) { return reader.checks.filter(function (c) { return c.mode === 'check'; }); }

  // A word read correctly counts towards every sound in it. A missed word
  // counts against the sounds the adult tagged. When nobody has said which one
  // was tricky the miss is shared out, with single consonants taking less of it
  // because they are the least likely cause.
  function blame(g) { return /^[bcdfghjklmnpqrstvwxyz]$/.test(g) ? .25 : 1; }
  function tally(reader) {
    var t = {};
    S.ALL.forEach(function (g) { t[g] = { hit: 0, miss: 0, run: 0 }; });
    reader.checks.forEach(function (c) {
      S.ALL.forEach(function (g) { t[g].miss /= 2; }); // older misses fade with each new run
      c.marks.forEach(function (m) {
        var ev = S.evidence(m.w), tags = (m.tricky || []).filter(function (g) { return ev.indexOf(g) >= 0; });
        ev.forEach(function (g) {
          if (m.ok) { t[g].hit += 1; t[g].run += 1; }
          else if (tags.length) { if (tags.indexOf(g) >= 0) { t[g].miss += 1; t[g].run = 0; } }
          else { t[g].miss += blame(g) / ev.reduce(function (n, x) { return n + blame(x); }, 0); if (blame(g) === 1) t[g].run = 0; }
        });
      });
    });
    return t;
  }
  function status(v) {
    var n = v.hit + v.miss;
    if (!n) return 'unseen';
    var rate = v.hit / n;
    if (v.miss > 0 && rate < 0.85 && !(v.run >= 3)) return 'practise';
    return v.hit >= 3 ? 'secure' : 'met';
  }
  // Sounds to work on, weakest first.
  function weakest(reader, n) {
    var t = tally(reader);
    return S.ALL.filter(function (g) { return status(t[g]) === 'practise'; })
      .sort(function (a, b) { return t[a].hit / (t[a].hit + t[a].miss) - t[b].hit / (t[b].hit + t[b].miss) || t[b].miss - t[a].miss; })
      .slice(0, n || 3);
  }

  function setMet(reader) {
    // Rebuilt from the marks so correcting a mark also corrects the collection.
    var met = {};
    reader.checks.forEach(function (c) { c.marks.forEach(function (m) { if (m.ok && m.t !== 'real' && !met[m.w]) met[m.w] = c.date; }); });
    reader.met = met;
  }
  function hiding(reader) {
    var out = [];
    reader.checks.forEach(function (c) { c.marks.forEach(function (m) { if (!m.ok && m.t !== 'real' && !reader.met[m.w] && out.indexOf(m.w) < 0) out.push(m.w); }); });
    return out;
  }

  /* ---- Files from elsewhere. Only known fields, in known shapes, get in. ---- */
  var ID = /^[a-z0-9]+$/, WORD = /^[a-z]+$/;
  function parse(text) {
    var d = JSON.parse(text);
    if (!d || d.app !== 'phonics-check-buddy' || !Array.isArray(d.classes)) throw new Error('not a backup');
    return d;
  }
  function isReader(r) { return !!r && ID.test(r.id) && WORD.test(r.buddy) && Array.isArray(r.checks) && r.checks.every(function (c) { return !!c && ID.test(c.id) && !isNaN(new Date(c.date)) && Array.isArray(c.marks) && c.marks.every(function (m) { return !!m && typeof m.w === 'string' && WORD.test(m.w); }); }); }
  function isRoom(c) { return !!c && ID.test(c.id) && Array.isArray(c.pupils) && c.pupils.every(isReader); }
  function year(y) { return y === 'mix' || /^\d{4}$/.test(y) ? String(y) : null; }
  function iso(d) { return new Date(d).toISOString(); }
  function cleanReader(r) {
    var out = {
      id: r.id, name: String(r.name || '').slice(0, 30), buddy: r.buddy, met: {},
      first: (Array.isArray(r.first) ? r.first : []).map(function (f) { return { b: f.b | 0, p: f.p | 0 }; }),
      checks: r.checks.map(function (c) {
        return { id: c.id, date: iso(c.date), mode: ['check', 'warm', 'quest'].indexOf(c.mode) < 0 ? 'quest' : c.mode, year: year(c.year), planned: c.planned | 0, early: !!c.early, marks: c.marks.map(function (m) {
          var k = { w: m.w, t: m.t === 'real' ? 'real' : 'pseudo', ok: !!m.ok };
          if (Array.isArray(m.tricky)) k.tricky = m.tricky.filter(function (g) { return S.ALL.indexOf(g) >= 0; });
          return k;
        }) };
      })
    };
    if (Array.isArray(r.old)) out.old = r.old.filter(function (o) { return o && !isNaN(new Date(o.date)); }).map(function (o) { return { date: iso(o.date), year: year(o.year), score: +o.score || 0, total: +o.total || 40 }; });
    setMet(out); return out;
  }
  function cleanRoom(c) { var r = { id: c.id, name: String(c.name || 'Class').slice(0, 40), pupils: c.pupils.map(cleanReader) }; if (c.demo) r.demo = true; return r; }
  function tags(c) { return c.marks.reduce(function (n, m) { return n + (m.tricky || []).length; }, 0); }
  // Two copies of one class: every pupil and every check from both. If both
  // hold the same check, the copy with more sounds tagged wins.
  function mergeRoom(had, more) {
    more.pupils.forEach(function (p) {
      var me = had.pupils.filter(function (x) { return x.id === p.id; })[0];
      if (!me) { had.pupils.push(p); return; }
      p.checks.forEach(function (c) {
        var i = me.checks.map(function (x) { return x.id; }).indexOf(c.id);
        if (i < 0) me.checks.push(c); else if (tags(c) > tags(me.checks[i])) me.checks[i] = c;
      });
      me.checks.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
      setMet(me);
    });
  }

  window.PCB_STORE = {
    get persistent() { return persistent; },
    uid: uid, newReader: newReader,
    kids: function () { return family.kids; },
    active: function () { return family.kids.filter(function (k) { return k.id === family.active; })[0] || null; },
    setActive: function (id) { family.active = id; saveFamily(); },
    addKid: function (name, buddy) { var k = newReader(name, buddy); family.kids.push(k); family.active = k.id; saveFamily(); return k; },
    removeKid: function (id) {
      family.kids = family.kids.filter(function (k) { return k.id !== id; });
      if (family.active === id) family.active = family.kids.length ? family.kids[0].id : null;
      saveFamily();
    },
    find: find,
    saveReader: function (id, fn) {
      var f = find(id); if (!f) return null;
      fn(f.reader); setMet(f.reader);
      if (f.room) write(CLASSES, f.rooms); else saveFamily();
      return f.reader;
    },
    classes: classes, saveClasses: function (c) { write(CLASSES, c); },
    prefs: function () { var p = read(PREFS, {}); if (p.muted === undefined) { try { p.muted = localStorage.getItem('pcb_muted_v1') === '1'; } catch (e) { p.muted = false; } } return p; },
    setPref: function (k, v) { var p = read(PREFS, {}); p[k] = v; write(PREFS, p); },
    session: function () { return read(SESSION, null); }, saveSession: function (s) { write(SESSION, s); },
    // One class on its own, for a colleague. Adding it keeps what is already here.
    classFile: function (room) { return JSON.stringify({ app: 'phonics-check-buddy', kind: 'class', saved: new Date().toISOString(), classes: [room] }, null, 1); },
    addClassFile: function (text) {
      var d = parse(text); if (!d.classes.length || !d.classes.every(isRoom)) throw new Error('damaged');
      var rooms = classes(), added = d.classes.map(cleanRoom);
      added.forEach(function (n) {
        var had = rooms.filter(function (r) { return r.id === n.id; })[0];
        if (had) mergeRoom(had, n); else rooms.push(n);
      });
      write(CLASSES, rooms); return added[0].id;
    },
    isClassFile: function (text) { return parse(text).kind === 'class'; },
    // One file holding every reader and class, for moving devices or safekeeping.
    backup: function () { return JSON.stringify({ app: 'phonics-check-buddy', version: 5, saved: new Date().toISOString(), family: family, classes: classes() }, null, 1); },
    restore: function (text) {
      var d = parse(text);
      if (!d.family || !Array.isArray(d.family.kids)) throw new Error('not a backup');
      if (!d.family.kids.every(isReader) || !d.classes.every(isRoom)) throw new Error('damaged');
      family = { kids: d.family.kids.map(cleanReader), active: ID.test(d.family.active) ? d.family.active : null }; saveFamily(); write(CLASSES, d.classes.map(cleanRoom));
    },
    score: score, fullChecks: fullChecks, tally: tally, status: status, weakest: weakest, hiding: hiding, refreshMet: setMet
  };
})();
