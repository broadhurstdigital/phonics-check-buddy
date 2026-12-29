/* =========================================================
   Phonics Check Buddy: blend.js
   Sounding out a word drawn by PCB_SOUNDS.html. Each sound
   lights up in turn, then the whole word. Slide a finger
   along the word, or call step().
   PCB_light(root, n) lights sound n: -1 for none, the number
   of sounds for the whole word.
   ========================================================= */
(function () {
  'use strict';
  function all(root, s) { return Array.prototype.slice.call(root.querySelectorAll(s)); }
  function count(root) { return all(root, '.sb-m').length; }

  window.PCB_light = function (root, n) {
    var sb = root.querySelector('.sb'), total = count(root); if (!sb) return;
    all(root, '[data-p]').forEach(function (el) { el.classList.toggle('on', +el.dataset.p === n); });
    sb.classList.toggle('lit', n >= 0 && n < total); sb.classList.toggle('whole', n >= total);
  };

  window.PCB_blend = function (root, onLight) {
    var sb = root.querySelector('.sb'), total = count(root), at = -1, seen = {}, sliding = false;
    function light(n) { if (n === at) return; at = n; window.PCB_light(root, n); if (onLight) onLight(n, total); }
    function under(e) { // the letter above or below the finger
      return all(root, '.sb-l').filter(function (l) { var b = l.getBoundingClientRect(); return e.clientX >= b.left && e.clientX < b.right; })[0];
    }
    function slide(e) {
      var l = under(e); if (!l || at >= total) return;
      seen[l.dataset.p] = 1; light(+l.dataset.p);
    }
    function lift() {
      if (!sliding) return; sliding = false;
      light(Object.keys(seen).length === total ? total : -1);
    }
    sb.classList.add('sb--live');
    sb.addEventListener('pointerdown', function (e) { sliding = true; seen = {}; at = -1; sb.setPointerCapture(e.pointerId); slide(e); });
    sb.addEventListener('pointermove', function (e) { if (sliding) slide(e); });
    sb.addEventListener('pointerup', lift); sb.addEventListener('pointercancel', lift);
    return { step: function () { light(at >= total ? 0 : at + 1); return at >= total; } };
  };
})();
