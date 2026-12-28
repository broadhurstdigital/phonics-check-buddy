/* =========================================================
   Phonics Check Buddy: world.js
   The landscape behind the app. PCB_WORLD.mount(el) draws it,
   PCB_WORLD.time(el, t) moves it from morning (0) to a starry
   night (1). A child sees the day pass as they read, whatever
   marks the adult gives.
   ========================================================= */
(function () {
  'use strict';
  // [t, sky top, sky bottom, far hills, mid hills, near hill, ground]
  var KEYS = [
    [0, '#7FD3E6', '#FDEBC2', '#A9DCCB', '#6CC4A0', '#3FAE80', '#2B8F68'],
    [.45, '#5FC0E4', '#FFE1A6', '#97D3C0', '#5DBB95', '#35A176', '#23815C'],
    [.72, '#6B5BC9', '#FF9A6B', '#8E79C4', '#54749F', '#356A80', '#234F68'],
    [1, '#171A45', '#4B3F93', '#3A3A80', '#2B3570', '#212C60', '#181F4A']
  ];
  function rgb(h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }
  function mix(a, b, k) { a = rgb(a); b = rgb(b); return 'rgb(' + a.map(function (v, i) { return Math.round(v + (b[i] - v) * k); }).join(',') + ')'; }

  function tree(x, y, s, cls) {
    return '<g class="' + cls + '" transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><rect x="-5" y="-26" width="10" height="28" rx="3" fill="#22254B" opacity=".55"/><path d="M0 -128C-26 -108 -44 -64 -40 -42C-36 -20 36 -20 40 -42C44 -64 26 -108 0 -128Z"/></g>';
  }
  function bush(x, y, s) { return '<path transform="translate(' + x + ' ' + y + ') scale(' + s + ')" class="w-near2" d="M-70 0C-86 -26 -62 -46 -44 -40C-36 -66 0 -68 10 -48C30 -62 62 -46 56 -24C78 -20 80 0 66 0Z"/>'; }

  function mount(el) {
    var stars = '', i, a = 7;
    function rnd() { a = (a * 16807) % 2147483647; return a / 2147483647; }
    for (i = 0; i < 90; i++) stars += '<circle cx="' + (rnd() * 1600).toFixed(0) + '" cy="' + (rnd() * 560).toFixed(0) + '" r="' + (1 + rnd() * 2.4).toFixed(1) + '"/>';
    el.classList.add('world');
    el.innerHTML =
      '<svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' +
      '<g class="w-stars" fill="#FFF3CF">' + stars + '</g>' +
      '<g class="w-sun"><circle r="120" fill="#FFF3CF" opacity=".35"/><circle r="82" fill="#FFD15C"/></g>' +
      '<g class="w-moon"><circle r="66" fill="#FFF3CF"/><circle cx="-20" cy="-14" r="13" fill="#EADBA8"/><circle cx="22" cy="20" r="9" fill="#EADBA8"/><circle cx="16" cy="-28" r="6" fill="#EADBA8"/></g>' +
      '<g class="w-clouds" fill="#fff"><path d="M180 250c-46 0-52-52-10-58 8-46 76-48 90-10 40-14 70 18 56 44 28 4 22 24-4 24Z"/><path d="M1180 170c-38 0-42-42-8-48 8-36 62-38 74-8 32-10 58 14 46 36 22 4 18 20-4 20Z"/><path d="M700 110c-28 0-32-30-6-36 6-28 46-28 56-6 26-8 42 10 34 28 16 2 14 14-2 14Z"/></g>' +
      '<path class="w-far" d="M0 640C140 520 250 540 380 610C520 480 640 500 760 600C900 470 1060 460 1200 590C1330 500 1470 520 1600 620V1000H0Z"/>' +
      '<g class="w-mid">' + tree(150, 716, .8, '') + tree(215, 706, .6, '') + tree(1120, 722, .7, '') + tree(1420, 706, .95, '') + tree(1490, 716, .7, '') + '</g>' +
      '<path class="w-mid" d="M0 730C200 640 420 700 600 740C820 640 1040 690 1200 730C1340 670 1500 680 1600 710V1000H0Z"/>' +
      '<path class="w-near" d="M0 850C260 760 520 800 800 830C1080 770 1360 780 1600 830V1000H0Z"/>' +
      bush(90, 850, 1.1) + bush(1500, 836, 1.25) +
      '<path class="w-near2" d="M0 930C300 880 620 900 900 920C1180 890 1420 896 1600 916V1000H0Z"/>' +
      '</svg>';
    time(el, 0);
  }
  function time(el, t) {
    var i = 0; t = Math.max(0, Math.min(1, t));
    while (i < KEYS.length - 2 && t > KEYS[i + 1][0]) i++;
    var a = KEYS[i], b = KEYS[i + 1], k = (t - a[0]) / (b[0] - a[0]);
    ['--sky1', '--sky2', '--far', '--mid', '--near', '--near2'].forEach(function (v, n) { el.style.setProperty(v, mix(a[n + 1], b[n + 1], k)); });
    el.style.setProperty('--stars', Math.max(0, (t - .62) / .38).toFixed(2));
    el.style.setProperty('--clouds', (0.85 - t * .75).toFixed(2));
    var ang = Math.PI * (0.24 + t * .95);
    el.style.setProperty('--sun', (800 - Math.cos(ang) * 620).toFixed(0) + 'px,' + (640 - Math.sin(ang) * 470).toFixed(0) + 'px');
    el.style.setProperty('--moon', '1480px,' + (700 - Math.max(0, t - .6) * 1300).toFixed(0) + 'px');
    el.classList.toggle('world--night', t > .7);
  }
  window.PCB_WORLD = { mount: mount, time: time };
})();

/* The campfire scene, shared by the app and the child's screen. */
window.PCB_campfire = function (found, hid, buddy) {
  'use strict';
  var M = window.PCB_MONSTERS, all = [buddy].concat(found.filter(function (w) { return w !== buddy; })).slice(0, 21);
  // Where each camper stands, nearest the fire first: [from the left, up from
  // the ground] in per cent. One set for wide screens and one for phones.
  var WIDE = [[37, 5], [63, 5], [30, 26], [70, 26], [42, 45], [58, 45], [24, 7], [76, 7], [50, 58], [20, 36], [80, 36], [32, 52], [68, 52], [13, 14], [87, 14], [10, 42], [90, 42], [22, 62], [78, 62], [41, 72], [59, 72]];
  var TALL = [[17, 8], [83, 8], [28, 25], [72, 25], [50, 36], [11, 36], [89, 36], [32, 46], [68, 46], [50, 58], [12, 58], [88, 58], [31, 67], [69, 67], [50, 78]];
  var html = all.map(function (w, i) {
    var a = WIDE[i], b = TALL[i] || a;
    return '<span class="camper' + (TALL[i] ? '' : ' camper--extra') + '" style="--x:' + a[0] + '%;--y:' + a[1] + '%;--tx:' + b[0] + '%;--ty:' + b[1] + '%;z-index:' + (90 - a[1]) + ';--i:' + i + '" title="' + w + '">' + M.svg(w) + '</span>';
  }).join('');
  html += '<span class="fire" aria-hidden="true"><svg viewBox="0 0 120 130"><g stroke="#22254B" stroke-width="4" stroke-linejoin="round"><path d="M14 112L98 90L106 102L22 124Z" fill="#9A5B3C"/><path d="M106 112L22 90L14 102L98 124Z" fill="#B87048"/></g><path class="flame" d="M60 6C70 34 98 46 92 78C88 100 74 106 60 106C46 106 32 100 28 78C24 56 42 50 44 30C52 36 54 46 54 50C60 40 62 22 60 6Z" fill="#FF6B4A"/><path class="flame flame--2" d="M61 44C66 58 80 64 77 82C74 96 68 100 60 100C52 100 45 96 43 82C41 70 52 68 53 58C57 62 57 66 58 68C61 62 62 52 61 44Z" fill="#FFC53D"/></svg></span>';
  html += hid.slice(0, 6).map(function (w, i) {
    return '<span class="shy" style="' + (i % 2 ? 'right' : 'left') + ':' + (1 + Math.floor(i / 2) * 9) + '%;--i:' + i + '" title="Someone is hiding"><span>' + M.svg(w) + '</span><svg viewBox="0 0 160 80" aria-hidden="true"><path d="M8 80C-6 54 18 34 36 40C44 14 80 12 90 32C110 18 142 34 136 56C158 60 160 80 146 80Z" fill="#1F7A58" stroke="#22254B" stroke-width="5"/></svg></span>';
  }).join('');
  return html;
};
