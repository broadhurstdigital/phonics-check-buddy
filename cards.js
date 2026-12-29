/* =========================================================
   Phonics Check Buddy: cards.js
   Word cards to print and cut out, from the official papers.
   Links: cards.html?sounds=ur,igh  ?paper=2026  ?words=hurl,yurp
   ========================================================= */
(function () {
  'use strict';
  var DATA = window.PCB_DATA, S = window.PCB_SOUNDS, MON = window.PCB_MONSTERS;
  function $(s) { return document.querySelector(s); }
  var TYPE = {}, PAPER = {};
  DATA.years.forEach(function (y) {
    PAPER[y] = [];
    ['section1', 'section2'].forEach(function (k) { DATA.papers[y][k].forEach(function (it) { TYPE[it.w] = it.type; PAPER[y].push(it.w); }); });
  });
  var ALL = Object.keys(TYPE), MAX = 48;
  var q = new URLSearchParams(location.search);
  function listed(k, ok) { return (q.get(k) || '').split(',').filter(function (x, i, a) { return ok(x) && a.indexOf(x) === i; }); }
  var picked = listed('sounds', function (x) { return S.ALL.indexOf(x) >= 0; }), given = listed('words', function (x) { return TYPE.hasOwnProperty(x); }), paper = PAPER.hasOwnProperty(q.get('paper')) ? q.get('paper') : '';
  if (!picked.length && !given.length && !paper) picked = ['igh'];

  $('#cdSounds').innerHTML = S.GROUPS.map(function (g) {
    return '<fieldset><legend>' + g.plain + '</legend><div class="cd-chips">' + g.sounds.map(function (s) { return '<label><input type="checkbox" value="' + s + '"><span>' + S.label(s) + '</span></label>'; }).join('') + '</div></fieldset>';
  }).join('');
  $('#cdPaper').innerHTML = '<option value="">Choose a paper</option>' + DATA.years.map(function (y) { return '<option>' + y + '</option>'; }).join('');

  function words() {
    if (given.length) return given;
    if (paper) return PAPER[paper];
    // Take turns between the sounds, shortest words first, so every sound gets cards.
    var pools = picked.map(function (g) { return ALL.filter(function (w) { return S.evidence(w).indexOf(g) >= 0; }).sort(function (a, b) { return a.length - b.length || (a < b ? -1 : 1); }); }), out = [];
    for (var i = 0; pools.some(function (p) { return i < p.length; }); i++) pools.forEach(function (p) { if (p[i] && out.indexOf(p[i]) < 0) out.push(p[i]); });
    return out;
  }
  function draw() {
    var kind = $('#cdKind').value, per = +$('#cdSize').value, dots = $('#cdDots').checked, mon = $('#cdMon').checked;
    var match = words().filter(function (w) { return kind === 'all' || (TYPE[w] === 'real') === (kind === 'real'); }), list = match.slice(0, MAX), pages = Math.ceil(list.length / per), html = '';
    Array.prototype.forEach.call(document.querySelectorAll('#cdSounds input'), function (b) { b.checked = picked.indexOf(b.value) >= 0; });
    $('#cdPaper').value = paper;
    for (var p = 0; p < pages; p++) html += '<div class="cd-page cd-page--' + per + '">' + list.slice(p * per, p * per + per).map(function (w) {
      return '<div class="cd-card" style="--len:' + w.length + '">' + (mon && TYPE[w] !== 'real' ? MON.svg(w) : '') + '<span class="cd-word">' + (dots ? S.html(w) : w) + '</span></div>';
    }).join('') + '</div>';
    $('#cdPages').innerHTML = html;
    $('#cdSay').textContent = !list.length ? 'No words match. Pick another sound, or allow both kinds of word.' : list.length + (list.length === 1 ? ' card' : ' cards') + ' on ' + pages + (pages === 1 ? ' page' : ' pages') + (match.length > MAX ? ', the first ' + MAX + ' of ' + match.length + ' words' : '') + '.';
    $('#cdPrint').disabled = !list.length;
    var link = given.length ? 'words=' + given.join(',') : paper ? 'paper=' + paper : picked.length ? 'sounds=' + picked.join(',') : '';
    history.replaceState(null, '', location.pathname + (link ? '?' + link : ''));
  }
  $('#cdSounds').addEventListener('change', function (e) {
    given = []; paper = '';
    picked = picked.filter(function (g) { return g !== e.target.value; }); if (e.target.checked) picked.push(e.target.value);
    draw();
  });
  $('#cdPaper').onchange = function () { paper = this.value; given = []; picked = []; draw(); };
  ['#cdKind', '#cdSize', '#cdDots', '#cdMon'].forEach(function (s) { $(s).onchange = draw; });
  $('#cdPrint').onclick = function () { if (window.PCB_track) window.PCB_track('cards_printed', {}); window.print(); };
  draw();
})();
