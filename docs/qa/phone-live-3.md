# Phone QA on the live site, part 3: planning, writing and settings tools

**Site:** https://kagaz-qalam-dawaat.netlify.app (live, tested 22 Dec 2026). Test and report only: nothing was changed or deployed.
**Phones (Playwright + Chromium):** Galaxy S9+ (320x658, dpr 4.5) · Android 360x740 (dpr 3) · iPhone 13 metrics (390x664, dpr 3, run in Chromium because WebKit isn't installed).
**Languages:** English and Hindi on every phone (6 runs per area). State was pre-seeded (`lang`, `name:'Asha'`, `welcomed:true`, `kq.intro=1`).
**On-screen keyboard:** simulated by shrinking the viewport height to 400 px while typing.
**Scope:** Writer Compass, My Plan & Wall Calendar (+ PDF and .ics), Weekly Tasks, Writing Desk, Beat Board, Tests & Sprints and quizzes, Money Desk, Daily Sparks, badges, Portfolio & Settings, Feedback, Qalam Saathi, and the phone layout of each page.
**Screenshots and files:** `/tmp/claude-0/s/942029843492/scratchpad/phone-qa/3/`. Below, "shots/" means that folder. Scripts: `/tmp/claude-0/s/942029843492/scratchpad/phone-qa/a1.js`, `a2.js`, `a3.js`, `sweep.js`.

No JavaScript errors or console errors came up on any run (`errs: []` in all 18 runs).

---

## Summary

| Severity | Count |
|---|---|
| Blocker | 0 |
| Major | 3 |
| Minor | 10 |
| Polish | 8 |

---

## Major

### M1. Compass question 1: the Qalam Saathi feather covers the "Next →" button, so a tap can open Saathi instead of moving on
- **Phones / language:** Galaxy S9+ and iPhone 13 in Hindi (seen in every run). On the 360 px Android in Hindi, one automated run tapped "आगे →" and opened Saathi instead (`a360-hi` run 1 timed out; the retry passed).
- **Route:** `#/compass`, the first screen a new user sees.
- **Steps:** Open the Compass → pick 2 reasons → scroll to the bottom → tap "आगे →".
- **What happened:** When the page is scrolled all the way down, the 🪶 button covers the right half of "आगे →". A tap at the centre of the button lands on `#qsBtn` (checked with `elementFromPoint`: left = cnext, centre = qsBtn, right = qsBtn). The page can't scroll any further. On a first visit, the large "✓ ऑफ़लाइन तैयार" toast also covers "पीछे" and "अभी छोड़ें", and the "Powered by Netlify" badge sits just below the button row. Scrolled less, the row sits under the Netlify badge, and a tap there hits `nl-badge-frame`.
- **Expected:** The whole button row can be tapped. For example, add more bottom space on the Compass page (the page has 80 px, and the feather reaches about 126 px above the bottom edge), or move or hide the feather while the Compass is open.
- **English:** "Next →" is narrower, so its centre stays clear on S9+, but on the iPhone 13 it can still sit under the Netlify badge.
- **Shots:** shots/compass-q1-maxscroll-s9-hi.png, shots/compass-q1-maxscroll-ip13-hi.png, shots/compass-next-under-fab-s9-hi.png, shots/compass-next-tap-a360-hi.png
- **Same cause elsewhere at page bottom** (`sweep.js`): the last Rasa-wheel button "Shanta / शांत" on the Writing Desk, and the "Take the … quiz →" button on Weekly Tasks (S9+, Hindi).

### M2. Quiz answers are guessable: 80% of correct answers are option 2
- **Phones / language:** all phones, both languages (content, not layout).
- **Route:** `#/tests` (Knowledge quiz).
- **What happened:** Across the 19 quizzes (285 questions), the correct answer is option 2 in 227 questions, option 1 in 38, option 3 in 18 and option 4 in 2. A learner who always taps the second option scores about 80%. Always tapping the first option scored 0/15 on the Story quiz in every run.
- **Expected:** The correct answer moves around, for example by shuffling the options when the quiz is drawn.

### M3. The "Powered by Netlify" badge covers the bottom-right of every page
- **Phones / language:** all phones, both languages.
- **Route:** every page.
- **What happened:** Netlify injects an iframe (`#nl-badge-frame`, 201x64, z-index 2147483645) fixed at the bottom-right. It stays through scrolling and page changes. Tapping it opens a "Build your own site with Netlify" card. It covers the lower-right of the Writing Desk text box, sits under the Compass buttons (M1), and appears in most phone screenshots. Earlier reports (report-hindi-mobile.md #1, report-tools.md #1) flagged it. The Saathi button has since been moved above it, but the badge itself is still live. The app's own code doesn't create it.
- **Expected:** No third-party advert over the app's controls. It probably needs turning off in the Netlify site settings.
- **Shots:** shots/d-top-a360-en.png, shots/paper-home-a360-en.png, shots/d-kb-a360-hi.png

---

## Minor

### m1. Hindi mode still shows English in several places in my area
All phones, Hindi:
- **Planner** (`#/planner`, once a plan exists): the button reads "Update my plan (+50 XP)". The PDF help line still has English bits ("Save as PDF", "A4 or A3"). Shot: shots/p-made-s9-hi.png
- **Weekly Tasks** (`#/weekly`):
  - The quiz button reads "Take the कहानी और कथा-साहित्य quiz →". The i18n pattern `/^Take the (.+) quiz$/` doesn't match because of the trailing "→".
  - "Works of the week" lines start with "Read:".
  - Shot: shots/sheet-w-ip13-hi.png
- **Writing Desk** (`#/desk`):
  - The screenplay word count reads "10 words · ~1 page(s) ≈ 1 min screen time", and the stand-up count reads "~0.1 min on stage". Only prose has Hindi.
  - The prose placeholder is "Once upon a time…".
  - Shots: shots/d-mode-screen-s9-hi.png, shots/paper-desk-a360-hi.png
- **Qalam Saathi:** the writer link label is "Premchand (Hindi)".
- **Daily Sparks** (`#/sparks`) and the spark/plan `.ics` files:
  - Author names and work titles stay in Latin script ("— Kabir", "Sohanlal Dwivedi, Koshish karne walon ki haar nahin hoti").
  - Plan events include English work titles ("पढ़ें: Godaan — Premchand").
- **Compass result:** the title shows the romanised name first ("Virasat ka Rakhwala · विरासत का रखवाला").

### m2. Daily Sparks labels Kafka's and Rilke's lines "(मूल अंग्रेज़ी)" (original English)
- **Phones / language:** all phones, Hindi.
- **Route:** `#/sparks`
- **What happened:** These lines were written in German, and the credit line under each says "translated from German". The label should say German, or "(अंग्रेज़ी अनुवाद से)" (from the English translation).

### m3. Qalam Saathi gives some off-target answers
Tested 6 questions per language on all phones. All were answered, and none came back empty.
- "how do I write a screenplay" / "पटकथा कैसे लिखें" points to the **Writing Desk**, not the Screenplay — Film track.
- "प्रेमचंद कौन थे" returns "Premchand (Hindi)" plus two unrelated links (metaphor and cliché, twist short film). The English "who is Premchand" gets Godaan, Nirmala and the short stories.
- Neither language gives a one-line "who he was" answer before the links.
- **Shots:** shots/qs-answers-a360-hi.png, shots/qs-answers-a360-en.png

### m4. Plan "works of the week" repeat a lot
- **Phones / language:** all phones, both languages.
- **Route:** `#/planner`, the wall-calendar PDF poster and `#/weekly`.
- **What happened:** A 12-week plan with Story, Novel, Creative and Poetry has 24 work slots but only 9 distinct works. Godaan appears in weeks 1–4. Malgudi Days appears 5 times and The God of Small Things 5 times. Train to Pakistan and "Manto's short stories" fill weeks 10–12.
- **Shot:** shots/hq-hi-1.png (PDF poster)

### m5. Tap targets under 40 px
- **Phones / language:** all phones (sizes in CSS px).
- **Where:**
  - Compass result if-then dropdowns: 28 px tall.
  - Compass goal check-boxes: 22 px.
  - Weekly-task check-boxes: 22 px. The label row is large enough, so this is fine.
  - Saathi suggestion chips: 29 px tall.
  - Sprint rubric sliders: 16 px tall, hard to drag with a thumb.
  - Money Desk invoice fields (`#iMe`, `#iTax`, `#iCl`, `#iNo`, `#iPay`): 31 px tall.
  - Top-bar EN / हि buttons: 32x36.
  - Beat Board "Start from this" / "इससे शुरू करें": an underlined text link.

### m6. Qalam Saathi with the keyboard open: very little chat is visible
- **Phones / language:** all phones, both languages (viewport 400 px high).
- **What happened:** The panel runs from 24 to 274 px. The input stays visible and isn't covered, but the chat log shrinks to about 75 px (about 2 lines), and the chip row takes the rest. A reply can't be read without closing the keyboard.
- **Expected:** Hide the chips while typing, or let the log take that space.
- **Shot:** shots/qs-kb-s9-hi.png

### m7. Writing Desk: the floating buttons sit on the text box
- **Phones / language:** all phones, both languages.
- **What happened:** At normal height, the 🪶 button and the Netlify badge sit on the lower-right of the writing paper (shots/d-top-a360-en.png). In the 400 px keyboard simulation they sit right on the visible part of the text box (shots/d-kb-a360-hi.png). The first-visit "offline ready" toast also lands in the middle of the typed text for about 4 seconds.
- **Caveat:** The page has no `interactive-widget` viewport setting. In real Chrome on Android and Safari on iPhone, the keyboard usually covers the bottom of the page, so these fixed buttons may hide behind it. The keyboard case is therefore less certain than the normal-height case.

### m8. The "App icon" choice changes only the logo inside the app
- **Phones / language:** all phones, both languages.
- **Route:** `#/me`
- **What happened:** Choosing Royal tile or Arch window saves (`mark:"b"`) and swaps the small logo in the top bar. The browser tab icon (`kqd-fav-64.png`) and the home-screen icon stay the same, and nothing on the page says so. Users who installed the app will expect the home-screen icon to change.

### m9. `.ics` files work, but are not strictly to the iCalendar standard
- **Plan file** (60 events with 60 alarms, for a 12 weeks × 5 days plan) and **60-day spark file** (60 events, 60 alarms) were checked on all 6 runs:
  - Download fires, CRLF line endings are used, BEGIN/END are balanced, commas and semicolons are escaped, Hindi survives intact with no mojibake.
- **Issues:**
  - Long lines are not folded at 75 octets (RFC 5545). There are 84–118 such lines per file. Google and Apple accept them; strict parsers and some Outlook versions may not.
  - There is no `METHOD:PUBLISH`.
  - Google Calendar ignores alarms in imported files, so the "with alarms" promise doesn't hold there; a note would help.
- **Files:** shots/plan-s9-hi.ics, shots/spark-s9-hi.ics, shots/spark-a360-en.ics

### m10. Weekly Tasks counts rest days as tasks
- **Phones / language:** all phones, both languages.
- **What happened:** A plan with 5 days a week shows "0/7 done". The two "Rest" days are check-boxes too, so a "Perfect week" needs rest days ticked.
- **Shot:** shots/w-a360-en.png

---

## Polish

1. **Printed calendar:** a faint grey ring is printed on every page. It's the tap ripple (`i.kq-ripple`, position fixed) from tapping "Wall calendar → PDF", which `@media print` doesn't hide. Shot: shots/zoom-2.png
2. **Printed poster:** the small top line uses `letter-spacing:2px` on Devanagari, which pulls the letters apart ("काग़ ज़ क़ लम", "र फ़्ता र"). Shot: shots/hq-hi-1.png
3. **Quiz tab names** come from the first word of the track name:
   - "Prose" opens the Prose & Poetry quiz (whose first question is about poetic images).
   - "Words" opens the Words & the World quiz, and "Language" the Language Lens quiz.
   - In Hindi, one tab reads "भाषा-दृष्टि:" with a stray colon.
   - Shot: shots/paper-tests-a360-hi.png
4. **Brand name cut off** on the 320 px Galaxy S9+: "Kagaz Qalam Da…" (and "Kagaz Qalam D…" on some pages).
5. **"A first line to open your day" card:** it appears for about 4 s after earning XP and covers the page centre. In Hindi it also shows English lines (Dickens, Austen, Melville). Shots: shots/s-s9-hi.png, shots/sheet-w-ip13-hi.png
6. **Paper theme:** no real problems found. The automated contrast check flagged pale text on the Home hero, but that hero keeps its dark-blue panel, so it reads fine (shots/paper-home-a360-en.png). Desk, Compass, Tests, Money and Beat Board look right in paper (shots/sheet-paper-a360-hi.png).
7. **Money Desk rate table** (415 px wide in English) scrolls sideways inside its card on every phone. This works, but nothing hints that it scrolls. Shot: shots/sheet-m-full-s9-en.png
8. **Feedback page:** "Copy text" falls back to "Select and copy the text manually" here (headless clipboard). It's probably fine on a real phone.

---

## What works (all 3 phones, English and Hindi unless noted)

- **No horizontal overflow** on any page tested (document width = screen width everywhere), and no sticky element covered a focused input.
- **Writer Compass**
  - All 5 questions work in both languages.
  - Question 1 caps at 2 picks (a third pick drops the oldest). Single-choice questions move on by themselves, and Back keeps the earlier answer.
  - The button reads "Show my path ✨" / "मेरी राह दिखाएँ ✨" on the last question, and the result card appears with type, mix, tracks and level.
  - Editing the "why" line, goal text, when / minutes / where, and ticking a goal (+40 XP toast) all save and survive a reload.
  - "Make my plan from this" opens `#/planner` pre-filled: goal, 5 days, 30 min, the 4 suggested tracks, name, and next Monday's date.
- **My Plan**
  - Creating the plan works.
  - Plan .ics and plan .txt download.
  - Wall calendar: `window.print` is called, and 5 pages are built (poster + 4 months).
  - Print stylesheet: white background, app hidden, `#print` shown.
  - The PDF fits A4 landscape and A3 landscape, and Hindi renders properly (Tiro Devanagari embedded; Hindi weekday and month names).
  - Shots: shots/hq-hi-1.png, shots/hq-hi-2.png; PDFs shots/cal-A4-*.pdf, shots/cal-A3-*.pdf
- **Weekly Tasks**
  - Ticking updates "1/7 done". Prev / Next weeks work.
  - "Do it as a timed sprint" opens Tests with the weekly challenge as the prompt (exact match, in Hindi too).
- **Writing Desk**
  - All three modes work, including the screenplay formatted preview (scene heading, character, parenthetical, dialogue) and the stand-up joke template.
  - A− / A+ (18 → 20 px) and line spacing (36 px airy) work. The font switch works, and the Nastaliq font turns the page right-to-left.
  - Language Lens gives a sensible analysis in Hindi and English.
  - Grammar check catches all five planted errors with Hindi explanations in Hindi mode: मैने → मैंने, कहा की → कहा कि, आंख → आँख, "revert back", "discuss about". It gives no false alarm on the corrected text.
  - Download gives `kqd-prose-<date>.txt` with the text intact. Autosave survives a reload.
  - Clear asks first, and Cancel keeps the text.
  - The text box stays visible while typing in the 400 px simulation.
- **Beat Board**
  - All 10 structures show their example beats on a phone (every beat has one; none empty or off-screen), with India / world example tabs.
  - "Start from this" works. Progress updates (2/8). The text export downloads.
  - The focused beat box stays visible with the keyboard.
- **Tests & Sprints**
  - 19 quiz tabs wrap without overflow. A quiz shows its score on completion, and quizzes are in Hindi in Hindi mode.
  - The 5-minute sprint starts and counts down (05:00 → 04:58). The text box takes focus and stays visible with the keyboard.
  - "Finish now" shows the word count and a 5-point rubric (Hindi in Hindi mode). Saving stores the sprint (17/25), and the history table fits the screen.
- **Money Desk:** the rate calculator works (₹616/hour). The invoice opens in a new window with Hindi labels in Hindi mode.
- **Daily Sparks:** the 60-day reminder .ics has a Hindi title "✍️ 10 मिनट लेखन" for Hindi users.
- **Badges:** they show, locked ones dimmed, and "Sprinter" lights up after a sprint.
- **Settings**
  - Theme: paper ↔ night switches and saves.
  - App icon: saves (see m8). App reading font: applies.
  - Language switch: works both ways, and the page re-renders in the new language.
  - Backup export: downloads a 23-key JSON.
  - Backup import: a wrong JSON file or a non-JSON file is refused with "That file isn't a backup from this app" / "यह फ़ाइल इस ऐप का बैकअप नहीं है", without any confirm. The real backup asks "Replace everything…?" and restores XP, name and sprints after a reset (round trip OK).
  - Reset all: asks first, Cancel keeps everything, OK wipes everything but the language.
- **Feedback page:** renders; stars and fields work. WhatsApp opens `wa.me` (no number yet, so it opens WhatsApp's share), email opens `mailto:`. Nothing breaks.
- **Qalam Saathi**
  - Opens with "Hello! Namaste! 🙏 I'm Qalam Saathi…" / "नमस्ते! हैलो! 🙏 मैं क़लम साथी हूँ…".
  - Answered all 12 questions with relevant tracks and links (except m3). Chips answer too.
  - A link inside an answer navigates and closes the panel on a phone. The ✕ is 44x44 and closes the panel.
  - The panel fits the screen (12 px margins).

## What may differ on a real iPhone (Safari / WebKit not tested)

- **.ics download:** iOS Safari opens a "Add to Calendar" sheet instead of saving a file. Blob downloads inside an installed home-screen app can fail on some iOS versions.
- **Import backup** uses a file picker (Files app); this wasn't tested on WebKit.
- **Wall calendar:** "Save as PDF" on iOS is only through the Share sheet after `window.print()`. Paper size and landscape choices are limited there.
- **Invoice:** it uses `window.open`, which may be blocked or open oddly in an installed (standalone) app.
- **Start date:** the planner start date uses the iOS date wheel.
- **Keyboard:** the iOS keyboard does not resize the page. Fixed buttons stay behind it and the page scrolls the caret into view, so m6 and m7 may look different.
- **Share button:** a "Share" button appears on the Compass result on iOS (navigator.share exists); it wasn't tested.
