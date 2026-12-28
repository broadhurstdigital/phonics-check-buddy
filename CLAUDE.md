# Phonics Check Buddy — CLAUDE.md

## What this is

A free, static, dependency-free web app for parents to run UK Year 1 Phonics
Screening Check practice at home with their child. The child reads words off
the screen; the parent marks each word; the app shows which sounds to practise.
Class Check (class.html) does the same for a class. No backend, no accounts, no
build step. Deployed to Vercel by CLI, not from GitHub: push before releasing.
README.md lists what each file holds.

Source of truth for all word content: the official DfE papers in
`PAST PAPERS/` (pupils' materials = words + order, scoring guidance =
pronunciations, practice sheets = warm-up words). Never invent or "correct"
a word — if the app and the PDF disagree, the PDF wins.

## Model roles (non-negotiable)

- **Fable** only ever specifies, challenges, interrogates, coordinates, and
  QAs. Fable writes specs, reviews diffs, verifies data against the PDFs,
  and decides what ships. **Fable never writes production code.**
- **Build work is always delegated** via the Agent tool with an explicit
  model override:
  - `haiku` — mechanical edits: copy changes, data transcription into an
    existing structure, CSS token tweaks.
  - `sonnet` — standard feature work: new screens, new components, data
    extraction from PDFs, most changes to app.js/styles.css.
  - `opus` — complex or cross-cutting work: architectural changes, large
    one-shot builds, tricky interaction/animation logic.
- After every delegated build, Fable QAs the result before it is considered
  done: read the diff, spot-check any transcribed word data against the
  source PDFs, and sanity-check the app in a browser when behaviour changed.

## Product principles

1. **Functional first** — a parent with a wriggling six-year-old on their
   lap must be able to run a full check without reading instructions.
2. **Low cost** — static hosting only. No servers, no databases, no paid
   APIs. localStorage is the only persistence. Features that need a backend
   (logins, Neon, email marketing) are parked unless explicitly un-parked.
3. **Easy** — big tap targets, no configuration required to start, sensible
   defaults (latest paper year preselected).
4. **Fun for kids** — monsters, chimes, confetti, collectibles. Fun must
   never slow down the core loop of read → mark → next word.
5. **Faithful to the real check** — word order, sectioning, and marking
   guidance mirror the official materials so home practice transfers. During a
   full check, never show the child what was right or wrong.
6. **Families never pay.** Tips unlock nothing. Schools are the paying side.

Parked (do not build without explicit instruction): speech recognition
(models can't reliably grade a 6-year-old's phoneme pronunciation),
accounts/Neon, email marketing integrations.

## Tech rules

- Plain HTML/CSS/JS. No frameworks, no bundler, no npm dependencies,
  no external assets beyond Google Fonts. Inline SVG for art.
- All state in `localStorage` under `pcb_*` keys; always wrapped in
  try/catch; the app must work fully with localStorage unavailable.
- Must work offline-ish and on a phone: mobile-first, big touch targets,
  respects `prefers-reduced-motion`, mute toggle for all audio.
- Word data lives only in `data.js`, keyed by paper year, with pronunciation
  hints for pseudo-words. Dates and thresholds live only in `site-config.js`
  (the threshold was 32 every year to 2025, then 31 in 2026).
- A new file the app needs offline goes in the list in `sw.js`.

## QA checklist (run after any build)

- [ ] Word lists match the source PDFs exactly (spelling and order).
- [ ] Full run-through of a Big Check reaches results with correct score.
- [ ] Undo, quit, mute, reduced-motion, and empty-localStorage paths work.
- [ ] `node tests/sounds.test.js` passes.
- [ ] A refresh mid-check resumes, and the second screen follows every word.
- [ ] No console errors; still zero network dependencies at runtime
      (fonts aside).
- [ ] Layout holds on a ~375px-wide viewport.
