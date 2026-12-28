/* =========================================================
   Phonics Check Buddy — consent.js
   GDPR-first analytics. Google Consent Mode v2.

   HARD RULE: no Google Analytics / Microsoft Clarity network
   request of ANY kind before the user has explicitly granted
   consent. Setting Consent Mode defaults only pushes to an
   in-page array (dataLayer) — it makes no network request.
   gtag.js / clarity.js are injected ONLY after consent.

   Loaded after site-config.js, before app.js. Vanilla, no deps.
   Exposes:
     window.PCB_track(name, params)   // safe no-op until analytics on
     window.PCB_openConsent()         // reopen the consent bar
   ========================================================= */
(function () {
  'use strict';

  var CFG = window.PCB_SITE || {};
  var CONSENT_KEY = 'pcb_consent_v1';   // 'granted' | 'denied'
  var analyticsOn = false;

  /* --- Consent Mode v2: define the gtag stub + defaults up front. ---
     This only appends to the dataLayer array in memory. No script is
     fetched and no cookie is set here. */
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;

  gtag('consent', 'default', {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied'
  });

  /* --- storage helpers (try/catch, app must work without storage) --- */
  function readConsent() {
    try { return localStorage.getItem(CONSENT_KEY); } catch (e) { return null; }
  }
  function writeConsent(v) {
    try { localStorage.setItem(CONSENT_KEY, v); } catch (e) {}
  }

  function clearAnalyticsCookies() {
    // GA4 uses _ga plus a property-specific _ga_* cookie. Clear only those
    // first-party cookies; no other site state (including a child's history)
    // is touched when consent is withdrawn.
    try {
      document.cookie.split(';').forEach(function (item) {
        var name = item.split('=')[0].trim();
        if (name === '_ga' || name.indexOf('_ga_') === 0) {
          document.cookie = name + '=; Max-Age=0; Path=/; SameSite=Lax';
        }
      });
    } catch (e) {}
  }

  function disableAnalytics() {
    var id = CFG.gaMeasurementId;

    // This update is safe even when gtag.js was never fetched: at that point
    // it only updates the in-memory dataLayer stub.
    gtag('consent', 'update', {
      analytics_storage: 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
    if (id) window['ga-disable-' + id] = true;
    analyticsOn = false;
    clearAnalyticsCookies();
  }

  /* --- Load analytics (ONLY ever called after consent === granted) --- */
  function enableAnalytics() {
    if (analyticsOn) return;
    var id = CFG.gaMeasurementId;

    // GA4
    if (id) {
      analyticsOn = true;
      window['ga-disable-' + id] = false;
      gtag('consent', 'update', { analytics_storage: 'granted' });

      var s = document.createElement('script');
      s.async = true;
      s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
      document.head.appendChild(s);

      gtag('js', new Date());
      // No PII; IP anonymisation on; page_view sent automatically.
      gtag('config', id, { anonymize_ip: true });
    }

    // Microsoft Clarity — same gate: only with a non-empty id AND consent.
    if (CFG.clarityProjectId) {
      (function (c, l, a, r, i, t, y) {
        c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
        t = l.createElement(r); t.async = 1;
        t.src = 'https://www.clarity.ms/tag/' + i;
        y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
      })(window, document, 'clarity', 'script', CFG.clarityProjectId);
    }
  }

  /* --- Public tracking API. Safe no-op until analytics is on. --- */
  window.PCB_track = function (name, params) {
    if (!analyticsOn) return;
    try { window.gtag('event', name, params || {}); } catch (e) {}
  };

  /* --- Consent bar UI --- */
  var bar = null;

  function buildBar() {
    if (bar) return bar;
    bar = document.createElement('div');
    bar.className = 'consent-bar';
    bar.setAttribute('role', 'dialog');
    bar.setAttribute('aria-label', 'Cookie choices');
    bar.hidden = true;
    bar.innerHTML =
      '<div class="consent-bar__inner">' +
        '<p class="consent-bar__text">We’d like to use analytics cookies to see how the app is used and improve it. ' +
        'No ads, no selling data. <a href="' + privacyHref() + '">Privacy</a>.</p>' +
        '<div class="consent-bar__actions">' +
          '<button type="button" class="consent-btn consent-btn--no" data-consent="deny">No thanks</button>' +
          '<button type="button" class="consent-btn consent-btn--ok" data-consent="grant">OK</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(bar);

    bar.addEventListener('click', function (e) {
      var t = e.target.closest ? e.target.closest('[data-consent]') : null;
      if (!t) return;
      var choice = t.getAttribute('data-consent');
      if (choice === 'grant') {
        writeConsent('granted');
        hideBar();
        enableAnalytics();
      } else {
        writeConsent('denied');
        hideBar();
        disableAnalytics();
      }
    });
    return bar;
  }

  // Articles live in /articles/ — link up a level; root pages link locally.
  function privacyHref() {
    var inArticles = /\/articles\//.test(location.pathname);
    return (inArticles ? '../privacy.html' : 'privacy.html');
  }

  function showBar() { buildBar(); bar.hidden = false; }
  function hideBar() { if (bar) bar.hidden = true; }

  window.PCB_openConsent = function () { showBar(); };

  /* --- Boot --- */
  function boot() {
    var stored = readConsent();
    if (stored === 'granted') {
      enableAnalytics();          // returning, consented user
    } else if (stored === 'denied') {
      disableAnalytics();         // respect the refusal — load nothing, don't nag
    } else {
      showBar();                  // first visit / unanswered
    }
    // Any element with [data-cookies] reopens the choice (footer link).
    document.addEventListener('click', function (e) {
      var t = e.target.closest ? e.target.closest('[data-cookies]') : null;
      if (t) { e.preventDefault(); showBar(); }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

})();
