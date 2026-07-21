# Phonics Check Buddy 👾

A friendly, no-frills web app for practising the UK Year 1 Phonics Screening Check at home. A parent or carer sits with their child, shows them a word, and taps whether they read it correctly — the app handles pacing, encouragement, and scoring.

**Canonical site:** https://phonicsscreening.co.uk (the single source of truth for the
domain is `site-config.js` → `siteUrl`, mirrored in every hardcoded `<link rel="canonical">`,
`og:url`, `sitemap.xml`, `robots.txt`, `llms.txt`, `entitymap.json` and JSON-LD `url`).

## What it does

- **Practice mode** — 8 warm-up words (4 real, 4 pseudo/"monster" words) to get familiar with the format.
- **The Big Check** — a full 40-word mock screening check, split into two sections of 20 words each (pseudo-words first, then real words per section), matching the official booklet order.
- **Paper year selector** — choose which official paper to practise (2026 · 2025 · 2024 · 2023 · 2022 · 2019 · 2018 · 2017 · 2016 · 2015 · 2014 · 2013 · 2012 — no 2020/2021 papers exist, the check was cancelled nationally those two years for COVID-19). Both Practice and The Big Check use the selected year's words; the choice is remembered between visits.
- Word content and pronunciation hints are transcribed from the official DfE screening check materials for **thirteen papers, 2012–2026** (excluding cancelled 2020/2021), including adult-facing hints for how to sound out each pseudo-word.
- **"For grown-ups" guide** — a plain-language screen explaining how the check works, what counts as correct, the pass mark, and common marking mistakes to avoid.
- **Monster word illustrations** — 10 cute creatures, rendered as inline SVG (no image assets), used to visually distinguish made-up "alien" words from real words.
- **Monster sticker book** — completing The Big Check earns a random monster friend (a perfect 40/40 earns a bonus second one). The collection is shown on the home screen and is kept safe even if history is cleared. Practice runs don't earn stickers, keeping The Big Check special.
- One-tap **correct / incorrect** marking per word, with an **undo** button for mis-taps (plus keyboard shortcuts on desktop: →/c = correct, ←/x = wrong, u = undo).
- Chime sound effects (via the Web Audio API) on correct/incorrect answers, with a mute toggle.
- **Results screen** showing the score, the newly earned monster friend, a real-word vs. pseudo-word breakdown, a note on the typical pass mark (~32/40), and a list of words to practise again.
- **History** of past attempts saved locally in the browser (`localStorage`) — no account or server required. Each entry records the paper year.
- **Deep links into practice** — the app understands `?year=2024&start=check` (and
  `start=practice`): it preselects that paper year and jumps straight to the section intro.
  Invalid params fall back to the normal home screen with no errors. The article hub uses these.

## Monetisation, analytics & content (v3)

### Consent-first analytics (GDPR / Google Consent Mode v2)
- `consent.js` sets Consent Mode defaults to **denied** for all storage on every page (this only
  writes to an in-memory `dataLayer` array — **no network request**).
- On first visit a small, non-blocking consent bar appears with **equal-weight** "OK" / "No thanks"
  buttons and a link to `/privacy.html`. The choice is stored in `localStorage` under
  `pcb_consent_v1` (`granted` | `denied`) and never nags again once answered.
- **Google Analytics 4 (gtag.js) is injected only after consent is granted** — never before. If
  `gaMeasurementId` is empty, GA never loads. Microsoft Clarity follows the same pattern and only
  loads if `clarityProjectId` is non-empty **and** consent is granted (currently empty → off).
- A **"Cookies"** link in every footer re-opens the bar so the choice is revocable.
- Anonymous custom events (only when analytics is on, no PII, no child data beyond a score):
  `practice_started`, `check_started`, `check_completed`, `sticker_earned`, `guide_opened`,
  `kofi_opened`, plus automatic `page_view`.

### Ko-fi donations — NOTHING is ever gated
- Every feature is free and ungated; donations purely support Broadhurst Digital Limited and
  **never unlock anything**. Every donation surface says so explicitly.
- `kofi.js` lazy-loads the official floating overlay widget after first paint. On the app it is
  shown on home/results and **hidden during the section-intro and card/play screens** (via a
  `body.kofi-hidden` class) so nothing distracts a child mid-check.
- Support surfaces: home "☕ Support the app" link, results-screen support card, the grown-ups
  guide closing paragraph, a support CTA at the end of every article, `support.html` (Ko-fi iframe
  embed + "where the money goes"), and the footer on every page.

### SEO / AEO
- Upgraded `<head>` on every page: descriptive titles, unique meta descriptions, canonical URLs,
  Open Graph + Twitter cards, and `og-image.svg`.
- JSON-LD: `WebApplication` + `Organization` + `WebSite` and an `FAQPage` on the home page;
  `Article` + `BreadcrumbList` on every article.
- `robots.txt` (allows all + explicitly GPTBot/ClaudeBot/PerplexityBot/Google-Extended/CCBot),
  `sitemap.xml`, `llms.txt`, and an entity map (`entitymap.json` per the entitymap.org v1.0
  convention + human-readable `entitymap.html`). Wikidata `sameAs` IDs were verified via the
  Wikidata API; entities with no Wikidata match omit `sameAs`.

### Content hub — `/articles/`
App-styled static pages (shared `article.css` on top of `styles.css`), each with header nav,
breadcrumb, JSON-LD, canonical, internal links and a support CTA:
1. `phonics-screening-check-guide.html` — pillar: *What is the phonics screening check?*
2. `phonics-screening-check-practice.html` — *Practise online, free, no sign-up* (money page)
3. `phonics-screening-check-past-papers.html` — hub with all thirteen years' full word lists + deep links, plus the 2020/2021 cancellation note
4. `phonics-screening-check-word-lists.html` — real vs alien words, full 2026 example list
5. `phonics-screening-check-pass-mark.html` — the 32/40 threshold & results
6. `what-if-my-child-doesnt-pass-phonics-screening-check.html` — the Year 2 retake, reassurance
7. `how-to-help-your-child-with-phonics.html` — ten practical at-home tips
8. `phonics-screening-check-2026.html` — current-year hub (check week 8–12 June 2026)

All article word data is transcribed byte-for-byte from `data.js`.

## Tech

Plain, dependency-free HTML/CSS/JavaScript — no build step, no framework, no bundler.

- `index.html` — markup for all screens (home, for-grown-ups guide, section intro, practice/test card, results), plus SEO head, JSON-LD, guides section and footer
- `styles.css` — all app styling (now also the consent bar, footer, guides list, support card, Ko-fi hide)
- `data.js` — word content for every supported paper year (word lists + pronunciation hints), keyed by year, transcribed verbatim from the official DfE materials. Loaded before `app.js`.
- `app.js` — app logic: paper-year selection, scoring, monster SVG generation, sticker book, sound effects, local storage, deep links, analytics events and Ko-fi show/hide
- `site-config.js` — single source of truth for site constants (domain, GA4 id, Ko-fi account); loaded first on every page
- `consent.js` — Consent Mode v2, consent bar, GA/Clarity lazy-loaders, `PCB_track` events
- `kofi.js` — lazy Ko-fi floating widget loader with `PCB_kofiHide()` / `PCB_kofiShow()`
- `article.css` — layout/typography for the content pages (articles, privacy, support, entitymap)
- `privacy.html`, `support.html` — privacy/cookies policy and the support page
- `articles/` — the eight parent guides (content hub)
- `robots.txt`, `sitemap.xml`, `llms.txt`, `og-image.svg`, `entitymap.json`, `entitymap.html` — SEO/AEO layer

## Running locally

Since there's no build step, just serve the folder statically, e.g.:

```bash
npx serve .
# or
python -m http.server
```

Then open the printed local URL in your browser.

## Deployment

Deployed as a static site on [Vercel](https://vercel.com).

## Disclaimer

This is an unofficial practice tool for family use and is not affiliated with the UK Department for Education or the official phonics screening check.
