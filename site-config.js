/* =========================================================
   Phonics Check Buddy — site-config.js
   Single source of truth for site-wide constants.
   Loaded FIRST on every page (before consent.js / app.js).
   Vanilla, no build step, no dependencies.
   ========================================================= */
(function () {
  'use strict';

  window.PCB_SITE = {
    siteUrl: 'https://phonicsscreening.co.uk',       // canonical origin — single place to change
    siteName: 'Phonics Check Buddy',
    gaMeasurementId: 'G-56WWMJQLHG',              // GA4 (property 546424907); empty string = GA never loads
    clarityProjectId: '',                         // Microsoft Clarity; empty = never loads
    kofiAccount: 'martinbroadhurst',
    kofiButtonId: 'C7W123L95Q',
    orgName: 'Broadhurst Digital Limited'
  };

})();
