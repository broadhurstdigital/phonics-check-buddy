/* =========================================================
   Phonics Check Buddy: cert.js
   A certificate for a reader. It counts words read and monsters
   found and never mentions the score.
   ========================================================= */
window.PCB_certificate = function (reader, check) {
  'use strict';
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  var M = window.PCB_MONSTERS, met = Object.keys(reader.met), n = check.marks.length;
  var friends = [reader.buddy].concat(met.filter(function (w) { return w !== reader.buddy; }).slice(-6));
  return '<article class="cert"><p class="cert-top">Phonics Check Buddy</p><h2>' + (reader.name ? esc(reader.name) : '<span class="cert-line"></span>') + '</h2>' +
    '<p>read ' + n + (n === 1 ? ' word' : ' words') + ' out loud' + (met.length ? ' and has found ' + met.length + (met.length === 1 ? ' monster' : ' monsters') : '') + '.</p>' +
    '<p class="cert-foot"><span>' + new Date(check.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) + '</span><span class="cert-sign">Signed</span></p>' +
    '<div class="cert-mon" aria-hidden="true">' + friends.map(function (w) { return '<span>' + M.svg(w) + '</span>'; }).join('') + '</div></article>';
};
