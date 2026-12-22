---
name: kagaz-qalam-dawaat
description: Build, extend, fact-check, test and deploy Kagaz Qalam Dawaat (काग़ज़ क़लम दवात), the user's offline, bilingual (English/Hindi) self-paced writing-school web app in kathakaar/, live at kagaz-qalam-dawaat.netlify.app (the old kathakaar-writers-school address forwards there). Use for anything about this app — new tracks or modules, lessons, writers, quotes, Writer Compass, Qalam Saathi, logo and animation, Hindi translation, QA, fixes, redeploying — even if the user calls it "the writing app", "Kathakaar", "Kagaz Kalam Dawat" or "our app".
---

# Kagaz Qalam Dawaat: the writing-school app

A self-paced school for every kind of writing (story, novel, film, TV, radio, microdrama, documentary,
short film, stand-up, poetry, creative, copy, reels, viral, content, Indian story craft, language lens),
Indian and global, commercial and art, Beginner → Advanced → Professional. English and Hindi throughout.
Works fully offline; progress lives in the browser.

- **Code:** `kathakaar/` (folder name kept from the first name, Kathakaar). Branch: `claude/practical-bell-q630nz`.
- **Live:** https://kagaz-qalam-dawaat.netlify.app — Netlify site id `8614deda-d692-41f5-bb5b-28e5a471f013`. Old address kathakaar-writers-school.netlify.app is a separate redirect site (id `9dd2272b-57af-4daf-a978-75f77163c6da`, files in `kathakaar-redirect/`).
- **Offline single file:** `kathakaar/KagazQalamDawaat-offline.html` (built, ~2.5 MB; old `Kathakaar-offline.html` redirects to it).
- **Docs:** `docs/` (Writer Compass design, human-trial plan, top-100 plan, QA reports and fix log),
  `kathakaar/factcheck/*.md` (one file per track/page: every checked claim and its source).

## The user's standing rules (learned in this project)

- **Show before deploying.** Build, test, send a preview (the offline HTML + screenshots), then ask
  "Do you want me to update the live site…?" Deploy only after a clear yes for that change.
- **Depth over breadth.** Lessons must be in depth, practical and impactful, with real examples from real works
  (books, films, OTT, radio, docs, ads, poems, creators): Indian, global and everyday/local.
- **Verify facts on the web.** Hindi/Urdu quotes are often misattributed: search the exact wording; prefer
  Rekhta, Kavita Kosh, Hindwi, textbooks, the author's own text. Remove or mark ("idea") anything unconfirmed,
  and log it in `factcheck/`. Earnings figures are "approx"; legal/tax points are "general information, not legal advice".
- **Hindi users are first-class.** Every new string needs Hindi. Simple everyday Hindi, not Sanskritised.
- **Warm and personal.** The welcome box stays (never replace it); greet by name; "Hello! Namaste! 🙏".
- **Name and logo:** "Kagaz Qalam Dawaat" (Qalam with Q), Devanagari "काग़ज़ क़लम दवात". No Urdu-script name in the UI.
  Use the user's own logo artwork (`img/logo-emblem.jpg`, `img/logo-full.jpg`), never a redrawn one.
- Copyright: short credited lines and links only; our own translations; never copy scripts or books.
- Plain, friendly user-facing text; no jargon.
- **Sensitive topics, softly.** Never mention suicide, self-harm or ways of dying (deaths only as "died in YEAR");
  use "emotional wellbeing / difficult feelings" wording; no lynching, riots, genocide, blasphemy or religious
  controversy; beliefs are celebrated as literature, never ranked. No helpline numbers inside lessons.
- **Balance of voices.** Keep women, Dalit/Adivasi, LGBTQ+ (only writers who publicly identified) and translated
  writers visible (`docs/gender-check.md`; Voices filter on Writers of the World).
- **Save limits.** Use agents in parallel on separate files (content agents: data files only; code agents: app.js /
  index.html), give each a search budget (15–40), resume a stopped agent with SendMessage instead of restarting,
  and do quick checks yourself.

## Architecture

Vanilla JS, no dependencies, no network needed.
- `index.html`: all CSS (night theme "Raat" default, paper theme "Kagaz"), shell, `<script>` list in load order.
- `app.js`: one IIFE. Hash routes: `VIEWS[route]()` returns HTML, `AFTER[route]()` wires events, `go()` renders.
  Tracks use `#/track/<id>` (`vTrack`), deep link `?m=N` opens module N.
  State `S` in localStorage key `kathakaar.v1` (kept for old users). `save()` debounced, `saveNow()`.
  Helpers: `HI`, `Lh(en,hi)`, `L2([en,hi])`, `tx(obj)`, `UIT(msg)`, `QT(q)`, `esc`, `toast`, `addXP(n, why)`
  (give XP once per item via `S.ticks["xp:…"]`), `modal(html)`, `srch(hay,q)` (Hindi aliases via `QS_ALIAS`).
  **Define helpers before top-level code uses them** (a `const` used too early blanked the app once).
- Content lives on `window.KK` in `data*.js` files:
  - `data.js` tracks (`KK.tracks`, old short lessons), structures, genres, library, works, quizzes, quotes, levels
  - `data2.js` methods, read room, free libraries, history, do's/don'ts, writers · `data3.js` forms, guides, talks
  - `data-modules.js` registers in-depth tracks with `add(after, {id,name,hiName,icon,color,tag,…})` and documents the module format
  - `data-mod-<id>.js` `KK.mods.<id>` = 15 modules (5 b, 5 a, 5 p): `{lv, m, t, w, l, x, f, y, c, q, r}` (format in data-modules.js header)
  - `ex-<id>.js` `KK.stepEx.<id>` = a real-work example `[work, en, hi]` under every learn step
  - `data-methods2.js`, `data-writers2.js` (extra methods/writers), `data-money.js` (Money Desk), `data-psych.js`,
    `data-lang-lens.js`, `data-arabic.js`, `data-beats.js` (+`KK.beatsHi`), `data-saathi.js` (Qalam Saathi guide),
    `data-quotes.js` (`KK.inspire`, Daily Sparks, also loaded by the service worker), `data-compass.js` (Writer Compass)
  - `data-hi.js` + `i18n.js`: Hindi. `KK.ui` maps English UI strings → Hindi (applied by `translate()` after each render), `KK.uiPat` regex patterns.
- `logo.js`: `KK.emblem({stars, cls})` (logo picture + glow at nib 50%/28% + shine + up to 12 twinkle stars), `KK.icon`.
- `sw.js`: offline cache (name `kqd-vNN`), `FILES` list, periodic-sync "Daily spark" notification.
- `manifest.webmanifest`: PWA, icons `img/kqd-*.png` (versioned names so installed phones pick up new icons).
- `fonts/`: self-hosted OFL fonts (Devanagari, Nastaliq, Arabic, screenplay Courier Prime…).

### Adding a new data file (all four, every time)
1. `<script src>` in `index.html` before `app.js` · 2. `FILES` in `sw.js` and **bump the cache name** ·
3. the list in `build_offline.py` · 4. `python3 build_offline.py`.

### Adding / rebuilding a track
Write `data-mod-<id>.js` (15 modules, en+hi, three examples per module: India / global / local), `ex-<id>.js`
(one example per learn step), register in `data-modules.js`, add fact-check file, wire the file (above),
run `node .claude/skills/kagaz-qalam-dawaat/tests/check.js <id>` until `OK`.

## Living logo (what the story promises — keep code and text in sync)
Characters (`brandStory()` in app.js, en+hi): **Kagaz** the listener (open book; the picture rises from it on open),
**Qalam** the brave one (gold nib; dips on every tap → gold ink drop), **Dawaat** the one who remembers (ink barrel),
**Sitara** the idea (star at the nib; XP spark flies to the counter; level-up replays the opening "Shishya → Lekhak"),
and **the writer, the fourth companion**. One star per streak day, up to 10 extra (max 12). Opening plays once per
session, waits for the picture to load, tap skips, types "Once upon a time…" / "किसी ज़माने में…". Reduced motion = no animation.

## Features to know
Writer Compass (`#/compass`, 5 MCQs → 9 writer types, tracks, level, 3 editable goals with if-then plans; pre-fills
planner; Home card; Saathi greets by type), Daily Sparks (`#/sparks`; Hindi users see Hindi/Urdu originals or Hindi
translation, English users see original + English), planner + wall-calendar PDF + `.ics` with alarms, 60-day spark
reminder `.ics`, Writing Desk with Language Lens analyser, Beat Board, sprints, Money Desk, Methods Atlas,
Read & Watch, Writers of the World (236, Voices filter: `KK.voicesIdx` + `w.vo`), Top 100 Translated (India +
World, `docs/top100/*.json` → `build_top100.py` → `data-top100.js`; `v:"src"` = source-checked count, Hindi fields
`regionHi/honHi/yHi`, link label `r[3]`), Forms Academy, guides (incl. "Rasa, chhand and alankar" toolkit, id
`toolkit` in data3.js), talks/podcasts, badges, backup import/export + backup nudge, feedback page (`#/feedback`,
WhatsApp/email/copy; set `KK.feedbackTo` / `KK.feedbackForm` for a recipient), Grammar check in the Writing Desk
(`data-grammar.js`: origins, hiErrors, enErrors — precision over coverage, test for false alarms), sound & vibration
(effects are WebAudio synth retuned to the theme key, D mixolydian; `FX()` = music/sound/haptic/vol; `sfx("tap"|"page"|"xp"|"level"|"ok"|"no"|"intro")`), page-turn
leaf (`pageTurn()`), first-load splash in index.html (theme + language painted before load).
Hindi content fields: research pages via `KK.resHi` (`build_research_hi.py` from `docs/hi-research/`), new writers carry
`nh/gh/lifeHi/kHi`; module examples may carry a Hindi source `x[4]`, step examples a Hindi title `stepEx[3]`;
Arabic `dh/nh/yh/fh`; Money Desk rates `r[9..11]`.
Icons: `icons.js` → `KK.ico`, `KK.icoFor(key, fallbackEmoji)`: 24×24 gold line icons for nav, tracks, cards, levels;
emoji stay only inside content text.
Tracks (19): story novel creative poetry film tv radio micro doc short standup indian copy reels viral content lang
grammar (Grammar Lens) society (Words & the World).

## Test (Playwright + Chromium are preinstalled)
Serve: `cd kathakaar && python3 -m http.server 8765 &` then, from `.claude/skills/kagaz-qalam-dawaat/tests/`:
- `node check.js <track>`: module data validation (every track must say OK)
- `node routes.js`: every route, English + Hindi, offline file → `ERRORS []`
- `node qa_verify.js`: 24 replayed QA findings → `0 fail / 24`
- `node compass.js`: welcome → Compass → plan → Home → sparks → `.ics` → Saathi, en/hi, desktop/phone
- `node animation.js`: opening, stars per streak, ink drop, XP spark, scroll, level-up, reduced motion
- `node serviceworker.js`: SW cache + quotes in the worker + offline file
- `node ambience.js`: writing ambience on the desk and sprints, en/hi, offline file hides it
- `node live.js`: checks the live site after a deploy
Screenshots go to `$SHOTS` (default `<tmp>/kqd-shots/`). Look at them before reporting.

## Deploy (only after the user says yes)
1. Rebuild offline file, run the tests, commit and push.
2. Netlify MCP `netlify-deploy-services-updater` with `{operation:"deploy-site", params:{siteId:"8614deda-d692-41f5-bb5b-28e5a471f013"}}`.
3. Run the returned `npx -y @netlify/mcp@latest --site-id … --proxy-path …` command **inside `kathakaar/`**.
4. `node tests/live.js`. Site-wide password protection is off for this site; the cloud environment allows
   `mcp.netlify.com`, `api.netlify.com` and the site host.

## Address
Live: **https://kagaz-qalam-dawaat.netlify.app** (renamed from kathakaar-writers-school, same site id). The old address
is a separate redirect site built from `kathakaar-redirect/` (301 to the new name, plus a `sw.js` that clears old
installed copies and moves open windows). Installed home-screen apps from the old address must be re-added.

## Musical identity
The owner's signature tune (made with Suno; source upload not in the repo) is cut into `kathakaar/audio/`, all about -18 LUFS:
`kqd-opening.mp3` (first 6.2 s: full opening on a first visit and once a week), `kqd-mark.mp3` (2.35 s sound logo from the
0.84 s hit: every other session), `kqd-levelup.mp3` (second rise), `kqd-close.mp3` (ending: Compass result, track finished),
`kqd-theme.mp3` (full 16.8 s, "Play our theme" in Settings and the logo story). The opening's cues live in `CUTS` in app.js
and follow the music's `currentTime` (`introClock`), with a timer fallback when sound is off or autoplay is blocked
("♪ Tap for sound" hint). `kqd-desk.mp3` is the writing ambience (Writing Desk and the sprint card, `ambBar()`/`ambPlay()`/`ambStop()`, off until the
writer turns it on, stops off those pages and in hidden tabs, own volume `FX().ambVol`): the theme paulstretched into a pad +
a tanpura drone on D/A at 86 BPM, -23 LUFS, made by `docs/audio/make_ambience.py`. The file is periodic with 0.75 s margins;
Web Audio loops the 55.81 s window from 0.75 s, so there is no seam. Test: `node ambience.js`. Colours: `--gold` is a
gradient (backgrounds only); for borders, text, sliders and checkboxes use `--accent`.
Offline file embeds opening, mark and level-up only. Rights, sonic-branding research and
next ideas: `docs/musical-identity.md` (check the Suno plan the song was made on before any commercial use).

## Reviews and plans
`docs/qa/ux-audit-3.md` (latest UX audit), `docs/phase2-readiness.md` (human-trial verdict),
`docs/human-trial-plan.md`, `docs/grammar-lens-design.md`, `docs/society/` (evidence bank + outline).

## Open items (as of Dec 2026)
- Feedback recipient (WhatsApp number / email / Google Form) from the user, then human trial (8–15 people, 2 weeks).
- Top-100 work titles and Arabic work titles in Hindi; some Rekhta `?lang=hi` links not individually opened.
- Slow first load on 4G (~2.5 MB): load track files on demand.
- Exact-time push notifications need a server (Netlify scheduled functions + web-push); suggested WhatsApp Channel.
- Custom domain; Play Store via PWABuilder; monetisation plan in `kathakaar/LAUNCH_AND_EARN.md`.
