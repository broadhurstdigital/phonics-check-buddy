/* =========================================================
   Phonics Check Buddy — kofi.js
   Lazy-loads the official Ko-fi floating overlay widget after
   first paint so it never slows the core app. Donations purely
   support Broadhurst Digital Limited — NOTHING in the app is
   ever gated or unlocked by donating.

   Loaded on home + article/guide/support pages (NOT needed on
   the card/play screen — app.js hides it there).

   Exposes:
     window.PCB_kofiHide()  — hide the floating widget (mid-check)
     window.PCB_kofiShow()  — show it again
   ========================================================= */
(function () {
  'use strict';

  var CFG = window.PCB_SITE || {};
  var drawn = false;

  function draw() {
    if (drawn || !window.kofiWidgetOverlay) return;
    drawn = true;
    try {
      window.kofiWidgetOverlay.draw(CFG.kofiAccount || 'martinbroadhurst', {
        'type': 'floating-chat',
        'floating-chat.donateButton.text': 'Support us',
        'floating-chat.donateButton.background-color': '#00b9fe',
        'floating-chat.donateButton.text-color': '#fff'
      });
    } catch (e) {}
  }

  function load() {
    if (document.getElementById('kofi-overlay-script')) { draw(); return; }
    var s = document.createElement('script');
    s.id = 'kofi-overlay-script';
    s.async = true;
    s.src = 'https://storage.ko-fi.com/cdn/scripts/overlay-widget.js';
    s.onload = draw;
    document.head.appendChild(s);
  }

  window.PCB_kofiHide = function () { document.body.classList.add('kofi-hidden'); };
  window.PCB_kofiShow = function () { document.body.classList.remove('kofi-hidden'); };
  window.PCB_kofiLoad = load;

  // Track when any Ko-fi support surface is opened (only sends if the
  // user granted analytics consent — PCB_track is a no-op otherwise).
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-kofi], a[href*="ko-fi.com"], .floatingchat-container-wrap') : null;
    if (t && window.PCB_track) window.PCB_track('kofi_opened', {});
  });

  function boot() {
    // Defer to idle / after first paint.
    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(load, { timeout: 2500 });
    } else {
      setTimeout(load, 1200);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

})();
