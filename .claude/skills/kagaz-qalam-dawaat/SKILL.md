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
- `index.html`: all CSS (night theme "Raat" default, paper theme "Kagaz"), shell, and only the **first-screen** `<script>`s (between
  `<!-- scripts:` and `<!-- /scripts -->`): logo, icons, data, data-modules, data-index, data-quotes, data-compass, app (+ data-hi and i18n
  for Hindi users, written in by a tiny inline script).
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
- **Lazy loading (Dec 2026, first visit on slow 4G 8.4 s → 1.8 s):** every other file loads when a page needs it. In app.js: `need([files])`
  (adds script tags once, in order, resolves when run), `NEEDS`/`needsFor(route)` (what each page needs: `RES` research files, `FORMS`
  data3+money+psych, `TRK(id)` a track's data-mod + ex files, `PLANF` for plan pages), `afterLoad(files, fn)` hooks that prepare data once it
  arrives (Hindi swaps for writers/methods/history/read, dos/donts, `fillTrack`), `go()` shows the page title + a gold "Opening this page…"
  (`.kq-loading`, `.kq-loadfail` + Try again) and re-renders with `go(true)` (keeps pop-ups and the welcome box). Until its file loads a
  track's `t.mods` are stubs `{lv,m,t,stub}` from `data-index.js` (made by `build_index.js`: module titles, Home counts, guide cards; use
  `CNT(k)` / `GUIDES()` on Home, never `KK.methods.length` etc.). Saathi's data loads just after the first page; its search loads everything.
  The single offline file sets `KK.inline` (all files inside it): `need()` does nothing there. `window.KQ` exposes the loader for tests.
- `sw.js`: offline cache (name `kqd-vNN`). `SHELL` (first-screen files) is cached on install; `REST` (everything else: data, fonts, images,
  audio) is cached in the background ("warm-up", 3 at a time, low priority) when the page asks after its first screen is up, reusing unchanged
  files from the old cache via ETag/304; old caches are deleted only after the warm-up, and the fetch handler falls back to them offline.
  The worker posts `warm-done`, which shows "Ready offline". Also the periodic-sync "Daily spark" notification.
- `manifest.webmanifest`: PWA, icons `img/kqd-*.png` (versioned names so installed phones pick up new icons).
- `fonts/`: self-hosted OFL fonts (Devanagari, Nastaliq, Arabic, screenplay Courier Prime…).

### Adding a new data file (every time)
1. Tell app.js which pages need it (`NEEDS` / `RES` / `FORMS` / `TRK`, and `ALLDATA` if search should cover it); only if the first screen
   needs it, a `<script src>` in `index.html` before `app.js` (and in `SHELL`) · 2. `REST` (or `SHELL`) in `sw.js` and **bump the cache name** ·
3. `ORDER` in `build_offline.py` (it stops with an error if a .js file is missing there) · 4. `python3 build_offline.py` (it also runs
   `node build_index.js`; run that yourself after editing modules, `check.js` fails while the index is stale).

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
`toolkit` in data3.js), talks/podcasts, badges, backup import/export + backup nudge, feedback page (`#/feedback`: built-in form posted to
Netlify Forms, form name `feedback`, form detection enabled on the site; submissions in the Netlify dashboard → Forms;
offline queue `kq.fbq`; hidden static copy of the form before `</body>` in index.html must list every field; Netlify also
stores IP and user agent with each submission; copy fallback, and the only option in the offline file; queue entries carry
`form` (none = "feedback"), capped per form by `FBCAP`), **Install the app** (`beforeinstallprompt` kept in `BIP` for our button in Settings, Home
card `#instCard` at most one session a day, never before the welcome box or when installed (standalone / `S.installedAt`), "Not now" hides it
for the day and never after 5; iPhone Safari → illustrated Share → Add to Home Screen → Add steps, iPhone Chrome/Firefox → "open in Safari
first", Android without the prompt → menu ⋮ → Add to Home screen / Install app; `appinstalled` → thank-you toast), **Share my progress**
(`shareProgress()`: a 1080x1350 PNG drawn on a canvas, night theme + `img/logo-emblem.jpg`, first name optional, tester code, level, XP,
streak, modules per started track with level, Compass type; Hindi when the app is Hindi, waits for the fonts; Web Share with the file, else
Download, plus "Copy as text"; `shareData()` is the ONLY thing it reads: never desk, exercises, beats, plan, sprints or backups; buttons on
Home, Settings, Trial), **Tester trial** (`#/trial`, `data-trial.js` loaded on that page only: `KK.trial.days` [en,hi,min] x14,
`checkin`, `sus`, `extra` (question texts shared word for word with `docs/trial-kit/`), `pay`. Personal link `#/trial?code=P07`
(/^P\d{2}$/, not P00) sets `S.trial = {code, start}` (start never overwritten, a different code asks first; also Settings → Tester code);
menu entry only when `S.trial` exists; consent box first (`S.trial.consent`); Day N of 14 from the start date, task + Done (+5 XP once),
14 dots, daily check-in → Netlify form `trial-checkin` (code, day, opened, minutes, did, confusing, mood, lang, device, app-version, fid;
one per day, editable, a queued copy of the same day is replaced; +5 XP once a day), final survey from day 12 → `trial-survey` (code,
sus1–sus10, feels_like_me, hindi_clear, hindi_natural ("english-only"), most_useful, most_confusing, wrong_fact, recommend 0–10, pay,
price, lang, device, app-version, fid; no score shown; +30 XP once). Hidden copies of both forms before `</body>`; privacy line under
both; offline file → Copy my answers), Grammar check in the Writing Desk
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
- `node sfx.js`: tap notes and page-turn phrases from the sprite
- `node phone.js`: phone fixes (quiz shuffle, Saathi hidden under pop-ups, badge corner kept clear, pinned top bar, Back closes pop-ups, next-module card, toasts, tap targets, 320 px, landscape, Hindi opening, keyboard, .ics folding, Hindi search variants) on emulated phones
- `node feedback.js`: the feedback page (63+ checks)
- `node trial.js`: tester trial, install button, share card (137 checks): hidden forms, lazy data-trial.js, personal link / code change /
  bad code, consent, day maths on a fake clock, check-in + survey POST bodies (page.route), survey locked before day 12, offline queue →
  sent once, old feedback entries, install prompt / iPhone / iPhone Chrome / Android / standalone / Home card once a day, share PNG en+hi
  with a Writing Desk marker that must never appear, Web Share, 3 phones x 2 languages, offline single file
- `node perf.js`: first-visit timings on slow 4G (via `perfserve.py`: one shared 1.6 Mbps pipe, 150 ms, plain and gzip) + cold-cache deep link,
  search, every route en/hi, background warm-up then every route offline, single file from file://. `OLD_DIR=<old kathakaar> node perf.js`
  adds before/after timings and the upgrade test (`git archive <commit> kathakaar | tar -x -C /tmp/old`); `PERF_ONLY=1` / `CHECKS_ONLY=1`.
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
Signature tune v2 (owner's upload "Kagaz_Qalam_Dawaat_2.mp3", made with Suno; 6.41 s, ~95 BPM slowing after 3.35 s, key C,
mellow, no drums). It replaced v1 (D, 172 BPM), which the owner found too loud and not matching. Files in `kathakaar/audio/`,
all -20 LUFS (linear gain, no loudnorm on short clips): `kqd-opening.mp3` (whole piece: first visit + weekly), `kqd-mark.mp3`
(2.84 s sound logo: other sessions), `kqd-levelup.mp3` (2.19 s, the lift), `kqd-close.mp3` (1.85 s ending: Compass result,
track finished), `kqd-theme.mp3` ("Play our theme"). `kqd-sfx.mp3` sprite (-25 LUFS; offsets inlined as `SPRITE` in app.js,
copy in `kqd-sfx.json`): 8 tap notes in melody order (each tap plays the next note, `tapNote`) and 4 soft phrases (each
page turn plays the next one under the paper sound, `pagePhrase`; a tap that turns a page plays no note; never stacked).
Opening cues in `CUTS` follow the music's own onsets (not a beat grid): hit 0.12 (picture rises + gold flash), stars
0.80 1.27 1.91 2.55 3.35 3.68 4.19 4.82 5.53, flashes 0.12 1.27 2.22 3.35 (>=0.95 s apart, soft, off with reduced motion),
name on the lift 3.35. Music plays at vol x0.75. Synth fallbacks (`SFX`, `NT`) are in C mixolydian, `BEAT` 0.632.
Settings: Opening music, Sound effects, Soft melody when pages turn, Vibration, volume, Play our theme. Offline file
embeds opening, mark, level-up and the sprite. Tests: `animation.js`, `sfx.js`.
A writing-ambience loop for the Writing Desk was tried and NOT approved (commit 7c89c22, reverted): don't bring it back unless asked.
Colours: `--gold` is a gradient (backgrounds only); for borders, text, sliders and checkboxes use `--accent`.
Rights and sonic-branding notes: `docs/musical-identity.md` (check the Suno plan each song was made on before commercial use).

## Phone rules (from the live phone test, Dec 2026)
Netlify injects a "Powered by Netlify" badge (iframe `#nl-badge-frame`, ~201x64, bottom-right, free plan): never hide it;
keep our own buttons, toasts and "tap to skip" out of that corner. Quiz options are shuffled per question at render time
(same order in English and Hindi); content keeps the original order. Tap targets >= 40 px on phones. Summary of the test:
`docs/qa/phone-live-summary.md`.

## Reviews and plans
`docs/qa/ux-audit-3.md` (latest UX audit), `docs/phase2-readiness.md` (human-trial verdict),
`docs/human-trial-plan.md`, `docs/grammar-lens-design.md`, `docs/society/` (evidence bank + outline).

## Open items (as of Dec 2026)
- Human trial (≈12 people, 2 weeks): app side built (`#/trial`, Netlify forms `trial-checkin` / `trial-survey`, check the Forms
  dashboard shows both after the first deploy); testers get `…/#/trial?code=P01`…`P99`.
- Top-100 work titles and Arabic work titles in Hindi; some Rekhta `?lang=hi` links not individually opened.
- First visit on slow 4G: done (lazy loading). The welcome box still waits for the 6.4 s opening unless the user taps (≈8.8 s vs 2.5 s).
- Exact-time push notifications need a server (Netlify scheduled functions + web-push); suggested WhatsApp Channel.
- Custom domain; Play Store via PWABuilder; monetisation plan in `kathakaar/LAUNCH_AND_EARN.md`.
