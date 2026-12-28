/* =========================================================
   Phonics Check Buddy: kofi.js
   Counts taps on Ko-fi links, and only if the visitor has said
   yes to analytics. Nothing is loaded from Ko-fi until someone
   follows a link. Tips never unlock anything.
   ========================================================= */
document.addEventListener('click', function (e) {
  'use strict';
  var t = e.target.closest ? e.target.closest('[data-kofi], a[href*="ko-fi.com"]') : null;
  if (t && window.PCB_track) window.PCB_track('kofi_opened', {});
});
