/* =========================================================
   Phonics Check Buddy: screen.js
   The child's screen. It shows what app.js tells it to and
   nothing about marking. Messages arrive over BroadcastChannel
   (a second window) or the Presentation API (a TV).
   ========================================================= */
(function () {
  'use strict';
  var MON = window.PCB_MONSTERS, SOUNDS = window.PCB_SOUNDS, WORLD = window.PCB_WORLD;
  function $(s) { return document.querySelector(s); }
  function only(id) { ['tvWait', 'tvWord', 'tvCamp'].forEach(function (k) { $('#' + k).hidden = k !== id; }); }
  var WORD = /^[a-z]+$/, last = '', shown = '';

  function draw(m) {
    if (!m || JSON.stringify(m) === last) return;
    last = JSON.stringify(m);
    var bare = m.k + ' ' + m.w + ' ' + !!m.help + ' ' + m.p + ' ' + !!m.plain, light = Number.isInteger(m.lit) ? m.lit : -1;
    if (m.k === 'word' && bare === shown) { window.PCB_light($('#tvText'), light); return; } // same word, next sound
    shown = bare;
    var buddy = WORD.test(m.buddy) ? m.buddy : 'splace', p = +m.p || 0;
    document.body.classList.toggle('plain', !!m.plain);
    $('#tvTrail').hidden = m.k !== 'word' || !!m.plain;
    if (m.k === 'word' && WORD.test(m.w)) {
      WORLD.time($('#world'), p);
      $('#tvTrail i').style.width = p * 100 + '%'; $('#tvTrail span').style.left = p * 100 + '%'; $('#tvTrail span').innerHTML = MON.svg(buddy);
      $('#tvMon').innerHTML = m.t === 'real' ? '' : MON.svg(m.w); $('#tvMon').hidden = m.t === 'real';
      $('#tvText').innerHTML = m.help ? SOUNDS.html(m.w) : m.w; $('#tvText').style.setProperty('--len', m.w.length);
      only('tvWord'); $('#tvWord').classList.remove('in'); void $('#tvWord').offsetWidth; $('#tvWord').classList.add('in');
    } else if (m.k === 'camp') {
      WORLD.time($('#world'), 1); $('#tvCampTitle').textContent = m.title;
      $('#tvCampMon').innerHTML = window.PCB_campfire((m.found || []).filter(WORD.test, WORD), (m.hid || []).filter(WORD.test, WORD), buddy);
      only('tvCamp');
    } else {
      WORLD.time($('#world'), p); $('#tvTitle').textContent = m.title || 'Waiting for the first word'; $('#tvBuddy').innerHTML = MON.svg(buddy); only('tvWait');
    }
  }

  if ('BroadcastChannel' in window) {
    var ch = new BroadcastChannel('pcb_screen');
    ch.onmessage = function (e) { if (!e.data || e.data.to !== 'screen') return; if (e.data.ask) ch.postMessage({ to: 'host', hello: 1 }); else draw(e.data.m); };
    ch.postMessage({ to: 'host', hello: 1 });
    addEventListener('pagehide', function () { ch.postMessage({ to: 'host', bye: 1 }); });
  }
  if (navigator.presentation && navigator.presentation.receiver) {
    $('#tvFull').hidden = true;
    navigator.presentation.receiver.connectionList.then(function (list) {
      function add(c) { c.onmessage = function (e) { try { draw(JSON.parse(e.data)); } catch (x) {} }; c.send('hello'); }
      list.connections.forEach(add); list.onconnectionavailable = function (e) { add(e.connection); };
    });
  }

  var full = $('#tvFull');
  function goFull() { if (document.fullscreenElement) document.exitFullscreen(); else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(function () {}); }
  if (!document.documentElement.requestFullscreen) full.hidden = true;
  full.onclick = goFull;
  document.addEventListener('keydown', function (e) { if (e.key.toLowerCase() === 'f') goFull(); });
  document.addEventListener('fullscreenchange', function () { full.hidden = !!document.fullscreenElement; });
  WORLD.mount($('#world')); draw({ k: 'wait' });
})();
