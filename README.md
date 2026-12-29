# Phonics Check Buddy

Practice for the Year 1 phonics screening check, at home and in school. A child reads words aloud; an adult marks them; the app shows which sounds to practise next.

Live at https://phonicsscreening.co.uk. The domain is set in `site-config.js` and repeated in each page's canonical link, `sitemap.xml`, `robots.txt`, `llms.txt` and `entitymap.json`.

## What it does

**For families (`index.html`)**
- Warm-up (8 words), full check (40 words in the official order) and quests (words chosen for the sounds a child finds tricky).
- All 13 official papers from 2012 to 2026. There were none in 2020 or 2021.
- Neutral marking during a full check. The child never sees what was right or wrong, as in the real check.
- Undo at any point, including the last word. Pause, resume after a refresh, or stop early and keep the marks.
- Results by sound. Tapping the tricky part of a missed word feeds the sound map.
- Several readers on one device, each with their own monsters and history.
- A second screen (`screen.html`) that shows the child only the word, in another window or on a TV.
- A trail of weekly stepping stones to check week. Missed weeks cost nothing. After four weeks without a full check, the home page suggests one.
- Sounding out: slide a finger along a missed word, or step through its sounds. The second screen follows.
- A certificate that shows words read, not the score.
- A short marking trainer for adults, a printable report, and offline use once installed.

**Word cards (`cards.html`)**
- Printable flashcards for any sounds, one paper, or a list of words in the link (`?sounds=ur,igh`, `?paper=2026`, `?words=curl,yurp`).

**For schools (`class.html`, sold on `schools.html`)**
- A register, a sound heatmap, teaching groups, board mode, printed slips and certificates, CSV export, backup and restore.
- “All classes”: every class against the standard, change since the first check, and pupils within 5 marks.
- A class file for sharing one class. Opening it merges pupils and checks by id, so nothing is replaced.
- `class.html?demo=1` opens an example class. The names and marks are made up.
- Nothing is locked. The price on `schools.html` is a statement of intent; there is no payment code.

Everything is saved in the visitor's browser. There is no server and there are no accounts.

## Files

| File | What it holds |
|---|---|
| `data.js` | Every word and pronunciation note, by paper. Copied from the official PDFs, which win any argument. |
| `sounds.js` | Splits words into sounds and draws sound buttons. |
| `store.js` | Readers, checks, the per-sound tally, backup. All `localStorage`, under `pcb_*`. |
| `monsters.js`, `world.js` | Drawn characters (one per alien word) and the day-to-night scene. |
| `blend.js` | Lights up each sound in a word. Used by the app, the second screen and board mode. |
| `cert.js`, `cards.js` | The certificate, and the printable word cards. |
| `app.js`, `app.css` | The family app. |
| `screen.js` | The child's screen. Listens on BroadcastChannel or the Presentation API. |
| `class.js`, `class.css` | Class Check. |
| `site-config.js` | Domain, analytics id, next check dates and the threshold for each year. |
| `consent.js` | Consent bar. Analytics load only after a yes. |
| `sw.js`, `manifest.webmanifest` | Offline use and installing. Network first, so releases show at once. |
| `articles/`, `article.css` | Parent guides. |

## Links into the app

`?year=2024&start=check`, `?start=practice`, `?start=resume`, `?report=ID`. Anything invalid opens the home page.

## Every October

The Department for Education publishes the next check dates. Update `nextCheck` in `site-config.js`, then write next year's article. When the threshold is published in late June, add it to `threshold`, add the new paper to `data.js`, and update the pass mark guide, `llms.txt` and `entitymap.json`.

## Run and test

```bash
python -m http.server
node tests/sounds.test.js
```

`tests/sounds.test.js` checks how words split into sounds against the hand-checked list.

## Deploy

Vercel project `phonics-check-buddy`, deployed from this folder with the CLI. It is not connected to GitHub, so commit and push before each release or the two will drift. `.vercelignore` keeps internal files off the public site.

## Licence and disclaimer

The words come from Department for Education papers and contain public sector information licensed under the [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/). This is an unofficial practice tool and is not affiliated with the Department for Education.
