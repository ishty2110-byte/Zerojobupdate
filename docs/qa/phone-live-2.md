# Phone QA (live site), part 2: the learning experience and reading pages

- **Site:** https://kagaz-qalam-dawaat.netlify.app (live, tested 22 Dec 2026)
- **Phones (Chromium emulation):** Pixel 7 (412x839), Android 360x740 (DPR 3, touch), iPhone SE (320x568, Chromium with iPhone metrics; WebKit isn't installed here, so Safari-only behaviour such as font fallback, `select` pickers and `position:fixed` with the keyboard open wasn't seen).
- **Languages:** English and Hindi (state seeded `{lang, name:'Asha', welcomed:true}`, opening skipped).
- **Scope:** Learn (tracks, levels, placement check, modules, exercises, write box, self-check, quiz, references, mark done, XP and progress, next step), reading pages (Writers of the World, Top 100, Methods Atlas, Read & Watch, History, Arabic, Daily Sparks, all 10 Guides incl. the rasa/chhand/alankar toolkit, Talks), Hindi completeness, phone layout and content spot checks.
- **Screenshots:** `/tmp/claude-0/s/942029843492/scratchpad/phone-qa/2/` (282 files; names are `<phone>-<lang>-<page>.png`, phone = `p7`, `a360` or `se`). Test scripts: `/tmp/claude-0/s/942029843492/scratchpad/pq2/`.
- **No JavaScript errors** on any page or flow, on any phone or language.

## Findings, by severity

### Blocker
None. Every lesson, exercise and reading page works on all three phones in both languages.

### Major

**M1. Tapping "Close" on a pop-up opens Qalam Saathi instead (the floating quill sits on top of pop-ups).**
- Phones and languages: 360x740 Hindi and iPhone SE English and Hindi. Pixel 7 is not affected because the quill sits lower on its taller screen.
- Page: Writers of the World (`#/writers`), writer pop-up (for example, search प्रेमचंद and tap the card). The same happens with any `modal()` that is long enough for Close to reach the bottom-right corner, such as the Methods "Open & practise" pop-up.
- Steps: open a writer and scroll to the bottom of the pop-up, then tap "बंद करें" / "Close".
- Expected: the pop-up closes.
- Actual: the quill button (`#qsBtn`, `z-index:60`) is drawn over the pop-up (`.modal`, `z-index:50`) and covers the Close button. On 360x740 it covers the centre of the button, so the tap opens the Saathi panel over the still-open pop-up (Playwright reported that `#qsBtn` intercepts the tap). On the iPhone SE in Hindi, the pop-up stayed open and the next page stayed blocked under both layers.
- Screenshots: `a360-hi-writer-modal-close-covered.png`, `a360-hi-writer-modal-after-close-tap.png`, `se-en-modal-writer-bottom.png`, `se-en-modal-method-bottom.png`.
- Fix idea: hide `#qsBtn` while `#modal.on` is shown, or give the modal a higher z-index than the quill.

**M2. A "Powered by Netlify" badge covers buttons on every page.**
- Phones and languages: all phones, both languages.
- What it is: Netlify injects an iframe, `#nl-badge-frame`, into the served HTML (it isn't in the repo). It is fixed to the bottom-right corner, about 201x64 px, with `z-index:2147483645`.
- What it covers: half of "Mark complete (+20 XP)" when that button is near the bottom of the screen (`a360-en-badge-covers-done.png`), the right side of pop-up Close buttons (above), the "Go to this level" button in the placement check, home-page stat cards and reading text. It also stacks with the quill, so two floating objects cover the bottom-right corner.
- The badge has its own small close button, but a new visitor won't know that. The site's print CSS already hides it.
- Fix idea: turn the badge off in the Netlify site or team settings, or at least move the quill so the two don't overlap.

**M3. Finishing the Beginner level gives no "Go to Advanced" prompt on the normal path.**
- Phones and languages: all phones (tested on 360x740 Hindi and iPhone SE English).
- Page: any track, for example `#/track/story`.
- Steps: open a track without tapping a level tab, then mark all 5 Beginner modules complete.
- Expected: the "🎉 Beginner complete! Go to Advanced →" card (`#lvnext`).
- Actual: only a toast ("+60 XP · 🌱 शुरुआती स्तर पूरा! 🎉"). The page stays on the finished Beginner list with no next step.
- Cause: `curLevel()` returns the first unfinished level when no tab is stored in sessionStorage. After Beginner is done it already returns "a", so `refreshTrackHead()` never matches the Beginner tab. The card only appears if the learner tapped the Beginner tab first.
- Screenshots: `a360-hi-after-beginner-complete.png` (no card) and `a360-hi-level-complete-card.png` (with a tab tapped first).

**M4. The Android Back gesture leaves the page but leaves the pop-up open.**
- Phone: Pixel 7, English (same code in both languages).
- Steps: on Writers of the World, open a writer pop-up, then press the phone's Back button.
- Expected: the pop-up closes and the reader stays on Writers, with their search and filters.
- Actual: the app goes back to Home and the writer pop-up stays open on top of Home.
- Screenshot: `p7-en-modal-after-back.png`.
- Fix idea: close the modal in `go()`, or push a history state when a modal opens.

**M5. Quiz answers can be guessed from their position, and the track quiz repeats the module questions.**
- Applies to all tracks, both languages (data check of all 285 modules).
- Module "Quick check": the right answer is the second option in 227 of 285 questions (80%). It is the first option 38 times, the third 18 times and the fourth twice.
- "Fix it: which version is stronger?": the stronger version strictly alternates. It is B in even-numbered modules and A in odd ones (`swap=i%2===1`).
- Track quiz (`#/tests?<track>`): its questions are exactly the 15 module quick-checks (285 of 285 are the same), with the same position bias. A learner can score about 80% by always tapping option 2.
- The score itself is shown correctly ("You scored 6/15" / "आपका स्कोर 6/15").
- Fix idea: shuffle the option order when the question is shown, and write separate track-quiz questions.

### Minor

**m1. No "next module" step after marking a module complete.**
- After "Mark complete", the module stays open with the button changed to "Completed ✓". There is no "Next module →" link, and the next module doesn't open.
- On a phone the learner is about 3,500–4,700 px down the page (measured) and has to scroll back and find the next card.
- Even when the level card in M3 does appear, it is inserted under the level tabs, far above where the learner is reading.
- Screenshot: `p7-en-novel-afterdone.png`.

**m2. Hindi search misses common spelling variants.**
- Writers: प्रेमचन्द (with a half न) finds 0, while प्रेमचंद finds 1.
- Top 100: टॉल्स्टॉय finds 0 (the data has टॉलस्टॉय).
- There is no Mirabai / मीराबाई among the 236 writers, so 0 results. Worth adding for balance, since she is a major woman Bhakti poet.
- Suggestion: fold anusvara/half-nasal, nukta and halant before matching.

**m3. In Hindi mode, English search words stop matching on Methods.**
- Methods Atlas, same query in each mode:

  | Query | English mode | Hindi mode |
  |---|---|---|
  | Japan | 4 | 0 |
  | ads | 9 | 0 |
  | hero | 4 | 1 |
  | comedy | 5 | 1 |
  | rasa | 2 | 1 |

- Many Hindi users type in Roman script. The search text seems to include only the Hindi fields when the app is in Hindi.

**m4. A stale note on Methods in Hindi.**
- The Methods intro in Hindi ends "(विधियों का विवरण अभी अंग्रेज़ी में है।)", but the method descriptions now show in Hindi (`a360-hi-methods-card-0.png`).
- Remove the note.

**m5. English left on screen in Hindi mode (outside titles of works).**
- Home: the "Continue:" heading on the TODAY card (`p7-hi-home-full.png`).
- Module "Go deeper" links: all 542 reference labels are English only, including the descriptive parts such as "(free, Hindi)", "(free web app)", "(search)", "(search free copies)" and "Beat Board (in this app) →".
- Top 100 "Read:" lines: dates are in English, for example "(c. 400 BCE–400 CE)", "(15th century)" and "(c. 4th century BCE)". The years in the card header are translated ("लगभग चौथी–पाँचवीं सदी ई.").
- Daily Sparks: author names are Latin only ("— Kabir, Doha", "— Ramdhari Singh 'Dinkar'"), so a Hindi reader sees कबीर as "Kabir".
- Read & Watch: the author line is Latin only ("Kalidasa").
- Writers: the "रचनाएँ:" lists are English titles (acceptable).

**m6. Small tap targets.**
- Filter tabs are 37 px tall on Top 100 (India/World), Methods (All/Structure/Craft…), History (All/India/World/Future) and Talks.
- Checkbox rows are 32 px tall: Read & Watch "Done"/"पूरा" (133 of them), Top 100 "free only" and Talks "Free only".
- The lesson-level tabs, module buttons and quiz options are all 40 px or more.

**m7. The "Where should I start?" check doesn't fit every track, and on small screens its result is hidden.**
- The five questions are the same for every track and are story/screen-centred ("a story, script or episode", "inciting incident, midpoint or climax"). They read oddly for Grammar Lens, Poetry, Reels or Copywriting.
- On the iPhone SE, the result and the "Go to this level →" button appear below the fold of the pop-up, behind the badge and the quill, and the pop-up doesn't scroll to them.
- Screenshot: `se-en-lvcheck-result.png`.

**m8. Guides: the chosen guide starts about two screens down on small phones.**
- The 10 guide buttons stack as full-width pills, so after tapping one (for example, Rasa/chhand/alankar) the page reloads at the top of the list.
- On the iPhone SE the content starts after roughly 1.5 screens of buttons.
- Screenshot: `se-en-guide-toolkit-full.png`.

**m9. Some modules break the "one India, one global, one local example" rule.**
- reels #10 (Reading analytics) has no India example: local, global, local.
- lang #9 (Register and code-switching) has no global example: India, India, local.
- lang #11 (Grammar as character) has no India example: global, global, local.
- society #13 (Freedom and responsibility) has no global example: India, India, India, local.
- (Numbers are 1-based module positions in the track.)

**m10. About a quarter of references are search-results pages, not a source.**
- 125 of 542 module references are searches: 55 Google searches, plus YouTube and Open Library searches. For example, "Hitchcock/Truffaut (interview book)" and "Writing the TV Drama Series (Pamela Douglas)" go to google.com/search.
- These give a weak "go deeper" step and a link that changes over time.

**m11. The page-turn animation briefly makes the page wider than the screen.**
- On every route change, the paper leaf (`.kq-leaf`) is placed at `#view`'s left offset (10 px, during the `turn` animation) with the full view width. For about 0.75 s, `scrollWidth` and `innerWidth` become 422 on a 412 px phone (370 on 360, 330 on 320).
- On real Android Chrome this can cause a brief sideways wobble or zoom-out. After the animation, no page had horizontal overflow.

### Polish
- **p1.** On the Arabic page (🌙) and the toolkit guide (🪶), the header emoji is drawn about 90 px wide in a 58 px circle and spills past the card edge (`se-en-arabic.png`). The toolkit is also the only guide tab that shows an emoji rather than a gold line icon.
- **p2.** In "Go deeper" lists, the trailing "↗" often wraps onto a line of its own (`a360-en-badge-covers-done.png`). A non-breaking space before it would fix this.
- **p3.** Top 100 has nested parentheses in years, for example "(1966–67 (written 1941–50))", "(1936 (written))" and "(1995 (English selection))".
- **p4.** The XP toast appears over the "पूरा ✓" / "Completed" button for 2.4 s (`a360-hi-after-beginner-complete.png`).
- **p5.** On Talks, after tapping a category, the results begin below six stacked category pills, so on a phone the change happens off-screen.
- **p6.** The brand name in the header is cut to "Kagaz Qalam Da…" on the iPhone SE and to "Kagaz Qalam Dawa…" on the Pixel 7 Hindi home page.

## What works
- **Learn, 19 tracks:**
  - The home track list has all 19 tracks.
  - All 19 track pages render with no horizontal overflow on 320, 360 and 412 px screens, in English and Hindi.
  - Opened in depth: novel, film, radio, micro, grammar, society, poetry, reels, standup and indian on Pixel 7 in both languages and on 360x740 in Hindi (plus story, lang, content and tv); novel, film, poetry, society, grammar and lang on iPhone SE in English; poetry, society and lang on iPhone SE in Hindi.
- **Level tabs:** each tab shows exactly its 5 modules, the badges match the level, and the "x/5 done" counters update live.
- **Placement check** gives sensible levels (Professional, Advanced, Beginner + "also skim Professional"), and "Go to this level" switches the tab. It works in Hindi.
- **Deep link** `#/track/film?m=12` opens the Professional tab with module 12 open.
- **Modules:**
  - Every opened module has 5 learn steps, each with its real-work example ("🎬 …"), in both languages.
  - Each has 3–4 India / global / near-you examples, the A/B exercise, the writing box, a 3–4 item self-check, a 4-option quick check and 2–4 references.
  - A data check of all 285 modules on the live site found no missing Hindi step, step example, exercise, task, self-check or quiz text. The only English "Hindi" field is creative #9's English-translation exercise, which is deliberate.
- **Exercise and quiz:**
  - A right answer gives +5 XP, a "Spotted the stronger version" / "सही चुना" or "Correct answer" / "सही जवाब" toast, green and strike-through marks, and the reason.
  - A wrong answer gives 0 XP and shows the right answer in green.
  - Answers are remembered after leaving the page.
- **Writing box** (English and Hindi text): the word count updates. The text is saved after leaving and coming back, and after a full reload. Self-check ticks and "done" state persist too.
- **Mark complete:** +20 XP, the "✓" number, progress "0/15 → 1/15" with a 7% bar, the level tab counter and the Home "modules done" count all update. Level complete gives +60 XP.
- **References:** every external link has `target="_blank" rel="noopener"` and opened a new tab on tap. Internal references (for example "Beat Board →") route inside the app.
- **Track quiz** shows the score in both languages.
- **Writers of the World:**
  - 236 writers, 48 language options.
  - Voices filter: Women 72, Dalit & Adivasi 3, LGBTQ+ 7, In translation 145. Indian languages: 92.
  - Hindi-name search works (प्रेमचंद, महादेवी, टैगोर, मंटो, ग़ालिब/गालिब, काफ़्का, शेक्सपियर), and so does "no match".
  - Every writer has a Hindi name and a Hindi life story.
- **Top 100:** India and World have 100 each; Hindi search, the free-only filter (77) and Hindi regions and honours all work.
- **Methods:** 70 methods; level and kind filters and the practise pop-up work, all in Hindi.
- **Read & Watch:** 133 works and the free libraries list, with Hindi titles and places.
- **History:** India 14, World 19, Future 4, all fully in Hindi.
- **Arabic:** the jump buttons work, and the Arabic script renders right-to-left.
- **Daily Sparks:** 34 sparks, with today's highlighted; in Hindi every card has Devanagari.
- **Guides:** all 10 load. The rasa/chhand/alankar toolkit is complete in Hindi, and the doha, chaupai and sortha examples (Rahim, Tulsidas) are quoted correctly.
- **Talks:** 53 items in 6 groups, with the free filter and Hindi group names.
- **Hindi rendering:** Devanagari (conjuncts, nukta, matras) renders cleanly, and mixed Hindi/English lines wrap without breaking the layout.

## Not verified
- **Reference link status:** I sampled 30 reference URLs across all 19 tracks (archive.org, gutenberg.org, openlibrary.org, BBC, YouTube, Google, gov.in sites and others). All 30 were refused by this sandbox's network proxy (HTTP 403 "connect_rejected", host not allowed), so no site was actually reached and I couldn't tell whether any link is broken. The list is in `/tmp/claude-0/s/942029843492/scratchpad/pq2/links.json`; re-run `links.js` from a machine with open internet.
- **Safari/WebKit:** not available here. The z-index overlaps in M1 and M2 are CSS and would be the same on iOS. Back/swipe-back on iOS Safari wasn't checked.
