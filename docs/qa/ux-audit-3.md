# UX audit 3: Kagaz Qalam Dawaat as a real user (22 Dec 2026)

Read-only audit of the local working copy (`kathakaar/`, service-worker cache `kqd-v26`), served on localhost:8765. The first-load timing was measured on the live site (`kqd-v23`, older; the current code is not deployed yet).
Personas: (a) first-time Hindi-only user from a small town (Android 360×740 + iPhone 13, phone locale hi-IN), (b) English screenwriter (desktop 1280×900 + iPhone 13), (c) returning user with a 3-week-old save (streak 9, 640 XP, ticks, exercises, no `fx`, no `mark`, no `firstDay`). Desktop + Android, English + Hindi.
Screenshots: `/tmp/claude-0/s/942029843492/scratchpad/ux3/` (the scratch folder can be cleared; re-run the scripts `a.js b.js c.js h.js perf.js off.js ct.js hd.js cpu.js` in the same folder to regenerate them).

## What already works (no action)
- No JS errors in any persona run. `routes.js`: `ERRORS []`. `qa_verify.js`: `0 fail / 24` (run today on the current working copy).
- No horizontal overflow and no clipped buttons inside `#view` on any tested route at 360, 390 or 1280 px.
- **Page turn:** a ruled paper leaf appears on navigation and is removed after 760 ms. It does not pile up on fast taps (5 quick navigations leave 0 leaves). It does not play on a same-page re-render (Compass questions, `?m=` deep links). `sfx('page')` fires on each route change (audio buffer sources counted). With reduced motion: no leaf, no opening animation (the page sound still plays, which is fine because sound is not motion).
- **Offline:** after the first visit the cache holds 108 entries. In airplane mode Home, Poetry track, Desk, Sparks, Feedback and Writers all open in Hindi, with no broken images. The offline single file opens.
- **Old saves:** a save with no `fx` or `mark` loads cleanly. Sound and vibration default to on, the logo uses style "a", and switching the logo style works. Exporting a backup downloads `kagaz-qalam-dawaat-backup-<date>.json`.
- **Hindi:** Compass, Planner, Tests, Methods, Guides, Forms, History, Settings and Feedback have zero English UI strings left. The Sound & vibration settings and the logo style names are in Hindi.
- **Contrast:** dark theme has no failing text on 7 pages. Light theme has one small failure (below, P3).
- **Manifest:** name, short name, theme colour, apple-touch-icon, and 192/512/maskable icons are all present (HTTP 200).
- **Brand:** "Kagaz Qalam Dawaat" / "काग़ज़ क़लम दवात" appears everywhere. No Urdu-script brand name. The only Urdu/Arabic script is the font sample "اردو نستعلیق" and the Arabic Storytelling page, both intended. "Kathakaar" appears only as a level/badge name (कथाकार), not as the brand.

---

## A. Code / design issues

### P1: must fix before testers

**P1-1. The feedback page has no recipient.**
- **Where:** `#/feedback`, all devices and languages.
- **What I saw:** "Send on WhatsApp" opens `https://wa.me/?text=…` with no number, so the tester must pick a contact. "Send by email" opens `mailto:?subject=…` with no address. `KK.feedbackForm` is not set anywhere, so the "Open feedback form" button never shows.
- **Why it matters:** a tester who wants to report a bug does not know who to send it to. This is the main channel for the trial.
- **Fix:** in `app.js` ~l.245-246, use `https://wa.me/91XXXXXXXXXX?text=` and `mailto:owner@…`. Set `KK.feedbackForm` (Google Form URL, ideally pre-filled with language and device). Add one line: "This goes to <name>, who made the app".
- **Screenshots:** `c-desken-feedback.png`, `c-andhi-feedback.png`

**P1-2. First visit on slow 4G shows a blank cream screen for about 8 s, then flips to the dark theme.**
- **Where:** first load, phone, 1.6 Mbps + 150 ms latency.
- **What I saw:** on the live site, 67 requests and 1.59 MB (brotli) before load. First content at 7.96 s, load at 9.1 s. Until then the user sees only the header on an empty paper-coloured page. `<html>` has no `data-theme`, so the light theme paints first and dark arrives when JS runs. `#view` is empty, and there is no "loading / one-time download" message. The local code is heavier: 60 script files, 4.6 MB raw, about 1.35 MB gzip, plus 1.7 MB of fonts that the service worker caches.
- **Why it matters:** a small-town user on mobile data will think the site is broken and leave before the welcome box appears.
- **Fix:** in `index.html`:
  - set `<html data-theme="dark">`, and add a 2-line inline script that reads `kathakaar.v1` and sets the saved theme before CSS paints;
  - put a static splash inside `<main id="view">`: the logo `<img>` plus "खुल रहा है… पहली बार पूरा स्कूल एक बार डाउनलोड होता है (~1.5 MB), फिर बिना इंटरनेट चलेगा। · Opening… the first visit downloads the whole school once." `go()` replaces it.
  - Longer term: load `data-mod-*`/`ex-*` on demand (the open item in SKILL.md).
- **Screenshot:** `perf-4s.png` (4 s into the load)

**P1-3. The welcome box is in English for a Hindi-first user.**
- **Where:** first run, phone with Hindi locale.
- **What I saw:** हिन्दी is correctly pre-selected (`hiGuess`), but the paragraph, "Find my writing path →", "Just explore", "Close" and the placeholder "e.g. Seema" are English. Only the title and labels are bilingual. Tapping हिन्दी does not change the text.
- **Why it matters:** this is the first screen. A Hindi-only user may not get past it, and it breaks the "Hindi users are first-class" rule.
- **Fix:** in `welcome()` (app.js ~l.1761), render the text from `hiGuess`. Re-render the paragraph, buttons and placeholder when a `[data-wl]` button is tapped (keep the box itself, it must stay).
- **Screenshot:** `a-and-02-welcome.png`

**P1-4. The backup reminder never reaches the users who need it most.**
- **Where:** Home, returning user with an old save.
- **What I saw:** `if (!S.firstDay) S.firstDay = today();` (app.js l.250) stamps every old save as "started today". The nudge waits 3 days from then. The persona with 640 XP and no backup ever got no nudge (`#bkn` absent).
- **Why it matters:** these users have the most writing to lose (browser clear, phone change, iOS eviction).
- **Fix:** when `firstDay` is missing and `S.xp>0`, use the earliest date in `S.log`/`S.sprints`/`S.streak.last`, or simply `"2000-01-01"`.
- **Screenshot:** `c-desken-home.png`

### P2: should fix

**P2-1. The header is cramped on 360-px Android.**
- **Where:** all pages, Android 360×740, both languages.
- **What I saw:** the language switch `.langsw` is 63 px wide but its content is 80 px, so the "हि" button is half hidden. "Kagaz Qalam Dawaat" wraps to two lines, and "640 XP · 🔥0" wraps with the flame on its own line.
- **Fix:** in `index.html`, give `.langsw` `flex:none`. Under `@media(max-width:380px)`, shrink the brand (or show only the emblem) and drop " · " from `#topXp` or show only 🔥n.
- **Screenshots:** `a-and-09-home-top.png`, `ct-light-home.png`, `leaf-iph-mid.png`

**P2-2. Grammar check: the word-origin meter recognises almost nothing, and two very common slips are missed.**
- **Where:** `#/desk`, Hindi.
- **What I saw:**
  - "मेरी आंख में आंसू थे… मैने कहा की वो आएगा" → "18 में से 0 शब्द पहचाने गए". "मैंने अपनी माँ के हाथ की रोटी खाई और दिल से दुआ दी। सूरज निकला, किताब खुली, क़लम चली।" → 4 of 19 recognised. It then shows "तत्सम 0% · रोज़मर्रा 50% · उर्दू-फ़ारसी 50%" from just 4 words.
  - "मैने → मैंने" and "कहा की → कहा कि" are not caught.
  - The English checks (revert back, discuss about) and anusvara → chandrabindu work well.
- **Why it matters:** percentages based on 4 words mislead the user, and these two slips are the commonest in Hindi writing.
- **Fix:**
  - hide the meter when fewer than ~10 words or ~40% are known, and show "बहुत कम शब्द पहचाने गए" instead;
  - grow the origin word list (data-grammar.js);
  - add the rules मैने→मैंने and "कहा/बताया/सोचा की"→"कि".
- **Screenshot:** `a-and-07-grammar.png`

**P2-3. Heavy pages freeze before the page turns on budget phones.**
- **Where:** at 6× CPU slowdown (a 2-3 GB RAM Android).
- **What I saw:** time from tap to the next frame was Writers 0.94 s, Top 100 1.03 s, Library 0.42 s, Society 0.35 s, Home 0.21 s. The leaf and the page sound start only after rendering, so the tap feels ignored and the sound arrives late.
- **Fix:** in `go()`, call `sfx("page")` and add the leaf before `v.innerHTML = …`. Render the first ~30 writer/top-100 cards, then the rest in `requestIdleCallback`.

**P2-4. The "App icon" setting only changes the logo inside the app.**
- **Where:** Settings, all devices.
- **What I saw:** choosing Gold seal / Royal tile / Arch window changes only the logo inside the app. The installed home-screen icon (manifest) stays the same.
- **Why it matters:** users will expect the phone icon to change and think it is broken.
- **Fix:** rename it "Logo style in the app / ऐप के अंदर लोगो की शैली", with a small note: "home-screen icon stays the same".
- **Screenshot:** `c-desken-me.png`

**P2-5. The Qalam Saathi button covers content on desktop.**
- **Where:** desktop 1280, Beat Board, Writers, Film module.
- **What I saw:** the fixed "Qalam Saathi" pill hides the start of the Beat Board's 8th card ("What happ…"), the year "b. 1965" on a writer card, and the ends of lines in module text.
- **Fix:** add `padding-bottom: 96px` to `#view`, or collapse the pill to the round quill icon after the first scroll.
- **Screenshots:** `b-desk-beats.png`, `b-desk-writers.png`, `b-desk-film.png`

**P2-6. Some fields have only a placeholder (screen readers read nothing useful).**
- **Where:**
  - the Compass result goal editor (6 inputs/selects);
  - Desk `#dtext`;
  - every module "Write here…" textarea in the in-depth tracks (`app.js` ~l.1351, `data-ex="${k}"`);
  - Beat Board "What happens here?" cards.
- **Fix:** add an `aria-label` (e.g. "Your answer for module N", "Beat 3: Act 1 turn").

**P2-7. No real install path.**
- **Where:** Home "Works offline" card; Android and iPhone.
- **What I saw:** the card says "browser menu → Install app / Add to Home screen". iPhone Safari uses Share → Add to Home Screen, and there are no iPhone steps. There is no `beforeinstallprompt` button for Android Chrome.
- **Why it matters:** the trial plan asks testers to install on day 1.
- **Fix:** add an "Install" button (Android: `beforeinstallprompt`; iPhone: a 2-step picture/text, en+hi).

**P2-8. Returning-user gaps.**
- **Where:** Home, Settings/Portfolio, backup import.
- **What I saw:**
  - after 3 weeks the streak silently shows 🔥0, with no "welcome back" or "start a new streak today";
  - exercises written before the module rebuild are moved to `old-story:*` / `old-film:*` and are no longer shown in My writing portfolio (still in the backup and the downloaded portfolio), so a user may think their writing is gone;
  - importing a backup made in the other language leaves the interface in the old language until reload, because `HI` is fixed at startup.
- **Fix:**
  - add a one-line "Welcome back" card;
  - render `old-*` entries in the portfolio as "Earlier exercise";
  - call `setLang(d.lang)` (reload) after import when the language differs.

**P2-9. The feedback privacy line is inaccurate.**
- **Where:** `#/feedback`.
- **What I saw:** it says the message includes "your device type and the app's page count". It actually adds language, Compass writer type, device type and screen width.
- **Fix:** say exactly what is added (en+hi). Small, but this is a privacy promise.

### P3: polish

- **Old-style numerals:** the stat numbers use an old-style serif, so "1" next to 🔥 reads like "I" ("लगातार दिन 🔥 I"). Add `font-variant-numeric: lining-nums` to the stat tiles and `#topXp`. Screenshots: `a-and-09-home-top.png`, `ct-light-home.png`.
- **Light theme:**
  - sidebar Devanagari brand line "काग़ज़ क़लम दवात": 3.93:1 at 12.5 px;
  - Money Desk gov links: 4.38:1.
  - Darken `--gold` text in light mode to about `#7a5c14`.
- **Off-brand form controls:** the volume slider and checkboxes are default browser blue in the paper theme (`accent-color: var(--gold)` is not taking effect). Screenshot: `c-desken-me.png`.
- **Sound settings:**
  - the sound label "Soft sounds (logo opening, taps, XP, level-up)" does not mention page turns, which are now the most frequent sound;
  - the only way to mute is deep in Settings. Add a small 🔈 toggle in the menu.
- **Leaf on desktop:** the leaf swings over the sidebar for about 0.7 s, so the menu looks faded mid-turn (`b-desk-money-light.png`). This fits the book idea; consider limiting the leaf to the content column on desktop.
- **Toast placement:** the "ऑफ़लाइन तैयार" toast sits over the two hero buttons on phone for a few seconds (`a-and-09-home-top.png`). Move toasts to the top on small screens.
- **Long Home on phone:** Home is about 11,300 px tall on phone (all 20 tracks, research and career lists). Collapse "Research" and "Grow" into "See all" rows.
- **Generic emoji:** sidebar icons, the big 💭 writer-type icon on the Compass result, 🟢 WhatsApp and 💬 Feedback are generic emoji next to a premium gold logo. The premium-icon work covers only the logo mark so far; the nav icons are next.
- **Backup on iPhone:** "Backup saved to your Downloads" is not what iPhone Safari does (it shows a preview). Add "iPhone: Share → Save to Files".

## B. Content issues (data text)

**C-P1. A factual error was introduced by the softening pass.**
- **Where:** `ex-novel.js` (The Godfather example, en+hi).
- **What it says now:** "Michael's goal in the restaurant scene: carry out the plan he has agreed to with Sollozzo and McCluskey."
- **Why it is wrong:** the plan is agreed with his own family (Sonny, Tom, Clemenza, Tessio) and is against Sollozzo and McCluskey.
- **Suggested text:** "…carry out the plan his family made for the meeting with Sollozzo and McCluskey." Hindi to match. Log the change in `factcheck/novel.md`.

**C-P2-1. English left in Hindi mode in example cards and lists.**

| Hindi page | English strings | Examples |
|---|---|---|
| Story | 41 | "Everyday India" (a UI label, should be Hindi) |
| Film | 32 | "Any professional script" |
| Society | 59 | "Sinclair's own reflection", "The Lincoln 'little woman' line" |
| Grammar | 55 | "Hindi film songs", "NCERT Hindi textbooks", "Government circulars vs. reels", "Premchand's Hindustani" |

- **Problem:** in `ex-*.js` and the module `x` examples the work title is English-only. Many are descriptions, not titles, and should be in Hindi; real titles can stay English with Hindi beside them (e.g. "ईदगाह — प्रेमचंद", "लंचबॉक्स (The Lunchbox, 2013)").
- **Also English in Hindi mode:**
  - Library one-line book descriptions (172 strings, e.g. "The 15-beat sheet and genre categories.");
  - Talks (49, e.g. "SWA official website");
  - Top 100 language labels ("Bengali (also English)", "Punjabi (also Hindi)");
  - Read & Watch author names;
  - Money Desk "varies widely".
- Screenshot: `h-iph-film.png`

**C-P3-1. Author names in Latin script in Hindi Daily Sparks and on Home.**
- Examples: "— Kabir, Doha", "— Sohanlal Dwivedi", "— Maya Angelou", and romanised titles such as "Koshish karne walon ki haar nahin hoti".
- A Hindi reader expects "— कबीर, दोहा".
- Note: the English line under a Hindi translation on Home is intended (original + translation).

**C-P3-2. `factcheck/novel.md` still opens with "pre-check only… 0 web-confirmed… about 65 PENDING".**
- Passes 2-4 below it confirmed about 61 claims and corrected about 27; about 9-10 low-risk interpretive items are still pending.
- Update the summary at the top so nobody re-does the work.

**C-P3-3. Writers count differs.**
- The Writers page says 236 writers; the skill and readiness doc say 197.
- Update the docs; check the Home and Saathi texts.

**C-P3-4. `factcheck/viral.md` still lists 9 items "not re-verified".**

## Other notes for the owner
- Live is behind: the live service worker is `kqd-v23`, local is `kqd-v26`. The page turn, feedback page, logo styles and backup nudge are not on the live site yet.
- The working tree currently has about 30 modified files from the other agents. Re-run `routes.js` / `qa_verify.js` / `animation.js` / `serviceworker.js` after they finish.
- The trial plan asks testers to "send your backup file". The backup JSON contains all their writing (`ex`, `desk.docs`, `sprints`). That conflicts with "never ask for private writing". Either ask only for a screenshot of Portfolio progress, or add an "Export progress only (no writing)" option.
