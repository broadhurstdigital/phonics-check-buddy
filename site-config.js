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
    orgName: 'Broadhurst Digital Limited',

    // The check itself. Update every October, when the next dates come out:
    // gov.uk "phonics screening check: assessment and reporting arrangements".
    nextCheck: { year: 2027, start: '2027-06-14', end: '2027-06-18' },
    // Marks needed for the expected standard. 32 every year to 2025, 31 in 2026.
    threshold: { 'default': 32, '2026': 31 },

    // Class Check (schools.html).
    schoolEmail: 'martin@broadhurst.digital'
  };

})();
