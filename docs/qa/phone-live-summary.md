# Phone test of the live app: combined findings

Tested 22 December 2026 on https://kagaz-qalam-dawaat.netlify.app by three test agents, in English and Hindi, on emulated
phones: Pixel 7, Galaxy S9+, a 360×740 Android, iPhone 13 and iPhone SE (iPhones are Chrome with iPhone screen sizes:
real Safari was not available, so iPhone-only behaviour may differ). Full reports: `phone-live-1.md` (first visit, sound,
navigation), `phone-live-2.md` (learning tracks and reading pages), `phone-live-3.md` (tools, planner, settings).

**Verdict: no blockers and no JavaScript errors in any run.** The app opens, plays its opening on the beat, welcomes the
user, teaches, saves and works offline. The problems are mostly things covering buttons on small screens, quizzes that
are too easy to guess, and some English left in Hindi mode.

## Major (fix before the human trial)

| # | Problem | Where | Proposed fix |
|---|---|---|---|
| 1 | **Quizzes can be guessed**: the right answer is option 2 in 227 of 285 module quizzes (and 26 of 35 track-quiz questions); the "which version is stronger?" exercise alternates A/B. Always tapping option 2 scores ~80%. | every track | Shuffle the answer order for each question when it is shown (same order in English and Hindi, fixed per question so it does not jump around); shuffle A/B in the exercise. No content changes. |
| 2 | **Qalam Saathi button covers things**: it sits above pop-ups and the welcome box, so on small phones tapping a pop-up's "Close" (or Compass "आगे →") opens Saathi instead; it also covers the last lines of Home and Compass. | 360 px, iPhone SE, S9+ | Hide the Saathi button while a pop-up, the welcome box or the menu is open; add bottom space on every page so it never covers the last button. |
| 3 | **"Powered by Netlify" badge** covers the bottom-right corner on every page (including the opening, pop-up Close buttons, "Mark complete", the Writing Desk). Netlify adds it to sites on its free plan; it is not in our code. | all phones | Your decision (see below). Meanwhile, move our own bottom-right items ("tap to skip", toasts, Saathi) clear of that corner. |
| 4 | **Top bar scrolls away** on long pages, so the ☰ menu and language switch are lost. Cause: `html,body{height:100%}`. | all phones | Use `min-height` instead so the top bar stays fixed. |
| 5 | **"tap to skip" is never visible** during the opening (it sits under the Netlify badge). Tapping anywhere else still skips. | all phones | Move it to the bottom-left. |
| 6 | **Android Back with a pop-up open** goes to Home and leaves the pop-up on screen. | Android | Back closes the pop-up first. |
| 7 | **No next step after a level**: finishing Beginner shows only a toast; finishing a module has no "Next module" link. | tracks | Add "Next module →" after marking complete, and "Go to Advanced →" when a level is finished. |
| 8 | **Slow first visit on slow 4G**: splash in 0.4 s, app usable at ~8 s, welcome box at ~15 s (later visits are instant, from the offline copy). | slow 4G | Load each track's files only when it is opened (the known open item). Bigger change: propose separately. |

## Minor

- **English left in Hindi mode:** the first-visit opening hints on a Hindi phone; Planner "Update my plan"; Weekly Tasks "Take the … quiz", "Read:"; Writing Desk screenplay/stand-up word counts and "Once upon a time…" placeholder; "Continue:"; some reference labels; Top 100 dates; Sparks author names; Saathi "Premchand (Hindi)". The Methods page in Hindi still says descriptions are in English (they are not).
- **Wrong label:** Daily Sparks marks Kafka's and Rilke's lines as "मूल अंग्रेज़ी" (original English); both wrote in German.
- **Qalam Saathi:** "screenplay" questions go to the Writing Desk instead of the Screenplay track; the Hindi Premchand answer shows unrelated links; with the phone keyboard open only ~2 lines of chat are visible.
- **Search:** Hindi spelling variants are missed (प्रेमचन्द, टॉल्स्टॉय); in Hindi mode English words stop matching on Methods.
- **Phone polish:** long toast messages shrink into a narrow blob; some tabs, chips and checkboxes are 32–37 px tall (aim 40+); the app name is cut off on 320 px phones; in landscape the opening pushes the name off screen.
- **Welcome box:** choosing हिन्दी reloads the page, so Hindi users miss the "Ready offline" note.
- **Plans** repeat the same few works for weeks.
- **"App icon" setting** changes only the in-app logo, not the phone's home-screen icon (browsers don't allow that); the label should say so.
- **Calendar files:** `.ics` lines aren't folded to the standard 75-character limit (most calendar apps cope; strict ones may not).
- **References:** 125 of 542 are search-results links rather than a direct page. The link check itself could not run from the test sandbox, so whether any links are broken is still unknown.

## What works (checked)

- Opening: stars, gold flashes and the name land on the music's notes within 0.01 s; "Tap for sound" works when the browser blocks sound; returning visits get the short opening.
- Tap notes play in order; one soft phrase per page turn, never stacked; all sound switches and volume persist.
- Install and offline: manifest, icons and service worker load; all 43 pages, deep links and the offline file work with no network.
- No sideways scrolling on any page at 320–412 px; all 19 tracks; steps, examples, exercises, quizzes, XP and progress; writing boxes survive leaving and reloading; all 285 modules have Hindi.
- Writer Compass (all questions, goals and if-then plans survive reload, plan pre-fill); wall-calendar PDF (white, A4/A3, Hindi); `.ics` downloads with Hindi intact; weekly sprint.
- Writing Desk (modes, fonts, Language Lens, grammar check caught all 5 planted errors with no false alarms, download, autosave, Clear asks first); Beat Board; sprints and rubric; Settings (theme, language, backup export/import round trip, wrong file refused, Reset asks first); feedback page; Qalam Saathi greets "Hello! Namaste!" and answers all 12 test questions.
