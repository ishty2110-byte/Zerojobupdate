# QA report: Hindi-only user on a phone

**Site:** https://kathakaar-writers-school.netlify.app (live). **Date:** 2026-12-21
**Device:** Playwright Chromium, `devices['Pixel 7']` (412x839 CSS px, touch, mobile UA)
**Scripts:** `/tmp/claude-0/s/942029843492/scratchpad/qa/hi-crawl.js`, `hi-flows.js`, `hi-flows2.js`, `hi-badge.js`, `hi-spacing.js`
**Raw data:** `hi-crawl.json`, `hi-flows.json`, `hi-flows2.json`, plus captured texts `hi-*.txt` and `hi-plan.ics` in the same folder. All screenshots are `hi-*.png` in that folder.

**What was covered:** first visit, the intro and tap-to-skip, switching to Hindi from the top bar, and opening and closing the menu. I visited all 37 menu routes, including all 17 tracks and the Genre Lab. I also tested:
- a module: Fix-it, Devanagari typing, the self-check, the quick check and Mark complete
- the placement check, the track quiz and a sprint
- the Writing Desk with a Language Lens check, the Idea spark and a download
- the Beat Board: example, structure switch and PDF
- the Planner: create, the calendar PDF, .ics and .txt downloads, and Weekly
- modals, Hindi search, backup and portfolio export
- Qalam Saathi in Hindi and Hinglish
- offline: reload, track and desk routes, Saathi and a new tab

**Errors:** while online there were 0 page errors and 0 console errors. The only failed same-site request was Netlify's own `/.netlify/scripts/hud` (ERR_ABORTED). Offline there was 1 page error, `Unexpected token '<'` (issue #18). Two `MutationObserver` errors came from my own test hook running inside the badge iframe, so they are not app bugs.

## Issues

| # | Severity | Route | Steps | Expected | Actual | Screenshot | Likely cause |
|---|---|---|---|---|---|---|---|
| 1 | **blocker** | all routes | Tap the floating 🪶 Qalam Saathi button | The Saathi panel opens | A **"Powered by Netlify" badge** (iframe, 201x64, z-index 2147483645) sits on top of the Saathi button (346,767, 52x58). The browser's hit-test at the button centre returns `nl-badge-frame`. A real touch tap at the centre does not open Saathi; only the top ~8 px of the button responds. The badge also hides toasts (for example "+5 XP · Beat …") and the right half of the last lines of content. | hi-f-85-badge-vs-saathi.png, hi-f-40-beats.png, hi-r-track_story.png | Netlify injects `<script src="/.netlify/scripts/hud?variant=public" data-account-tier="free">`; this is not in the repo. Fix: turn off the badge or HUD in Netlify site settings. Or raise `#qsBtn` (bottom ≥ 90px on mobile) and the toast above it (index.html, `#qsBtn` CSS). |
| 2 | major | menu (all) | Open ☰, then try to close it without picking a link | Tapping ☰ again, tapping the dark area or pressing Back closes the menu | The 280px drawer (z-index 40) covers the ☰ button (top bar z-index 30), so ☰ cannot be tapped (Playwright timed out). Tapping the dimmed area does nothing because it is only a `box-shadow`. There is no ✕. You can only leave by picking a route. | hi-f-03-menu-open.png | index.html:167-168 (`.side.open{box-shadow:0 0 0 100vmax …}`, no backdrop element); app.js:128 only toggles from `#menuBtn`. No `aria-expanded`. |
| 3 | major | first visit | Open the site fresh as a Hindi phone user | Offer a language choice, or detect `hi` from `navigator.language` | Opens in English (`<html lang="en">`). The only way into Hindi is a 29x28 px "हि" pill in the top bar. The intro plays in English. | hi-f-01-after-skip.png | app.js:19 `if (S.lang !== "hi") S.lang = "en";` (no detection, no first-run chooser) |
| 4 | major | #/library, #/writers, #/methods, #/readroom | Search in Devanagari: "प्रेमचंद", "कहानी" | Results (Premchand, story methods and so on) | "कुछ नहीं मिला" on all 4 pages. Only Latin "Premchand" works. (Forms Academy works in Hindi.) | (logs in hi-flows2.json) | The search only matches the English data fields; there are no Hindi aliases or transliteration. app.js:769ff (writers), 690ff (methods), library and readroom filters. |
| 5 | major | #/planner, #/weekly, calendar PDF, .ics, .txt | Create a plan in Hindi and open Weekly. Export the PDF, .ics and .txt. | Hindi throughout | Mostly English: "Your plan: 12 हफ़्ते, 72 learning days, 24 great works to study."; "WEEK 1 · from 28 Dec"; "WEEK 1 OF 12 · from 28 Dec"; "0/7 done"; "Mon · 28 Dec"; "Learn:", "Study: Read: …", "Write: 550 words / 2 pages on your project", "Creative test:", "Watch/Read:", "Rest:". The calendar header reads "सीमा's Creative Learning Calendar". Also: default goal "Become a better writer", "12 weeks · 6 days/week · 45 min/day", month names, "Mon…Sun" headers. The .ics has "SUMMARY:✍️ Learn: …" and "Study: Read: Godaan — Premchand". The .txt has "KAGAZ QALAM DAWAAT · LEARNING PLAN / Goal: / WEEK 1". | hi-f-50-planner.png, hi-f-51-weekly.png, hi-calendar-print.txt, hi-plan.ics, hi-plan.txt | app.js:340-430 (template literals, no `HI?` branches); buildPlan labels; `#print` content |
| 6 | major | #/tests | Finish the quiz; start and finish a sprint | Hindi feedback | "You scored 15/15 — perfect! 🌟"; the button reads "Finish now"; "3 words. Rate 1–5:"; the rubric is English ("Hook — does the opening grab?", "Character — do we know who wants what?", "Conflict — is there resistance?", "Voice — does it sound like you?", "Ending/turn — does something change?") | hi-f-22-quiz-result.png, hi-f-23-sprint-rubric.png | app.js:493, 504, 511 |
| 7 | major | #/beats | Open the Beat Board, switch structure, print | Hindi beat names | Structure names ("Three-Act", "Save the Cat (15)", "Hero's Journey (12)", "Story Circle (8)", "Indian Masala (Interval)", "Documentary Arc", "Stand-up Set", "Short Film") and every beat label ("1 · SETUP: ORDINARY WORLD", "2 · INCITING INCIDENT", "ORDINARY WORLD", "CALL TO ADVENTURE" …) are English. Progress shows "0/12 beats". The PDF shows "Untitled" and "Kagaz Qalam Dawaat Beat Board". The beat examples are in Hindi, which makes the English labels stand out. | hi-f-40-beats.png, hi-beats.txt | app.js:593-621; `KK.structures` keys and values (data*.js) have no Hindi |
| 8 | minor | many | Complete a lesson, plan, export, quiz, sprint, beat | Hindi toasts | English: "+20 XP · Lesson complete", "+50 XP · Plan created", "Plan updated", "+10 XP · Calendar exported", "+150 XP · Quiz personal best", "+30 XP · Sprint saved", "+5 XP · Beat planned"; code also has "Pick at least one track" and "Pick a start date". (The module toasts are in Hindi.) | hi-f-40-beats.png | app.js:279, 378-383, 426, 494, 617; these strings are missing from `KK.ui` in i18n.js |
| 9 | minor | #/genres → genre modal | Tap a genre | A Hindi prompt sentence | A broken mixed sentence: `Write "एक ऑटो-रिक्शा चालक … कवि है।" as a ड्रामा। पहले पेज में ही उसकी मूल भावना दें।` | hi-f-60-genre-modal.png | app.js:301. The `Write "…" as a` part is split across nodes, so only the tail matches `KK.ui`. |
| 10 | minor | menu, #/home | Open the menu or the home research cards | "अरबी क़िस्सागोई" | The menu item and the home card say "Arabic Storytelling", but the page itself is in Hindi ("अरबी क़िस्सागोई और लेखन"). The card subtitle reads "Hakawati, 1001 Nights, maqama, Mahfouz → today". | hi-f-03-menu-open.png | app.js:73, 225; key missing in i18n.js |
| 11 | minor | #/library, #/advice | Open the page | Hindi headings | h1 "📚 Library" (the `KK.ui` key is "Library: Books & Videos"); h1 "💡 Do's & Don'ts for Beginner Writers"; the "Lessons from the masters" items ("Toni Morrison: Write the book you want to read…") are English. The library item descriptions are English (about 160 strings). | hi-r-library.png, hi-r-advice.png | app.js:308, 755 |
| 12 | minor | #/home | Look at the Quote of the day | Hindi or translated quote | “Start writing, no matter what. The water does not flow until the faucet is turned on.” — Louis L'Amour (also on calendar pages) | hi-r-home.png | `KK.quotes` has no Hindi |
| 13 | minor | menu | Open the menu | Clean Devanagari group labels | Group headings are drawn with gaps: "शु रु आ त", "सी खें", "डि जि ट ल". Letter-spacing breaks the headline bar and the conjuncts. The same CSS is used on `.lens b` and `.beat .bn`. | hi-f-04-navgroup-spacing.png | index.html:50 `.nav-group{…text-transform:uppercase;letter-spacing:.12em}`; index.html:103, 135. Use `html[lang=hi] … {letter-spacing:0}`. |
| 14 | minor | all | Measure tap targets | ≥ 40-44px | ☰ 33x32; EN 37x28; **हि 29x28**; sidebar English/हिन्दी 28px tall; nearly every `.btn.sm` is 32px tall (for example "पाठ खोलें →", "ट्रैक क्विज़ दें", "देखें ↗" ×53 on Talks); checkboxes are 13x13 with labels 22px tall (×15-20 per track, ×102 on Works); **"इससे शुरू करें" is 60x19** on the Beat Board; the Saathi ✕ is 25x29; Saathi chips are 29px tall. | hi-crawl.json `small` | `.btn.sm`, `.langsw button`, `.bexuse`, `#qsX` CSS in index.html |
| 15 | minor | all 17 tracks → modules | Open any module, "👀 उदाहरण देखें" | Hindi titles for the example cards | The example card titles stay English: "Everyday India", "Your grandmother's kitchen", "A cricket over", "Your neighbourhood", "The family WhatsApp group", "A landlord and a tenant", "Naming a bakery" … (about 4-19 per track). Hindi classics also appear in Latin script: "Idgah — Premchand", "Kafan — Premchand", "Usne Kaha Tha — Guleri". | hi-f-10-module-open.png | app.js modCard `<b>${esc(e[1])}</b>` (the `m.x` entry has no Hindi title field); the same goes for step examples (`KK.stepEx` `w`) |
| 16 | minor | #/money | Open the Money Desk | Hindi | "varies widely" (rates table); platform-list lines such as "SWA (register scripts, contracts, events), Film Bazaar Screenwriters' Lab, festival labs, production-house submissions" and "Agency careers pages, D2C brands on LinkedIn, local businesses, creators needing scripts" | hi-r-money.png | data-money.js (English-only fields) |
| 17 | minor | #/beats | Set a Hindi title "मेरी पहली फ़िल्म" → ⬇️ टेक्स्ट | A sensible filename | The filename becomes `beats--.txt`, because `\W` strips all Devanagari | – | app.js:619 `.replace(/\W+/g,"-")`; use `/[^\p{L}\p{N}]+/gu` |
| 18 | minor | offline | Load online, go offline, reload | No errors | `pageerror: Unexpected token '<'`. The service worker answers the uncached `/.netlify/scripts/hud` script with index.html. | – | sw.js fetch handler `.catch(() => caches.match("index.html"))`. Only fall back for `request.mode==="navigate"`. |
| 19 | polish | track, methods | Compare labels | Consistent terms | The track hero says "लर्निंग ट्रैक" but other pages say "सीखने का ट्रैक"; the Methods h1 is "विधि एटलस" but the menu says "विधियों का एटलस"; "हिंदी" (track name) vs "हिन्दी" (toggle). | hi-r-track_story.png | i18n.js / data-hi.js |
| 20 | polish | #/desk | Open an empty desk | "0 शब्द · 0 पेज" | "0 शब्द · ~1 पेज · 0 मिनट पढ़ने में" | hi-f-31-desk-full.png | page estimate uses `ceil`/min 1 |
| 21 | polish | Saathi | Ask "नमस्ते"; ask the Hinglish "kahani kaise likhu" | Natural Hindi; Hinglish should be understood | The greeting "नमस्ते! 🙏 हैलो!" repeats itself. The Hinglish query returns only "🎙️ Hindi & Urdu story podcasts (search)" (an English label), not the story track. | hi-f-81-saathi-chat.png | data-saathi.js keywords (no Roman-Hindi synonyms) |
| 22 | polish | #/me, #/planner | Tap "सब रीसेट करें" or "योजना हटाएँ" | Hindi confirm | `confirm()` text is English: "Erase ALL progress, writing and plan on this device?", "Delete your plan? (Your progress stays.)" | – | app.js:386 and the reset handler |
| 23 | polish | modules | Type Hindi in "✏️ ख़ुद लिखें" | A Devanagari-friendly default font | The writing-box font defaults to Lora (Latin only), so Devanagari falls back to the system font. The Desk correctly defaults to Tiro for Hindi. | – | app.js `S.font.wrap:"lora"` (no `HI?` default like `desk.prose`) |
| 24 | polish | #/home | Read the "WORKS OFFLINE" card | Hindi | Mixed: "(या ब्राउज़र मेनू → "Install app" / "Add to Home screen" से इंस्टॉल करें)". This is acceptable because those are the browser's labels, but Chrome on Android in Hindi shows "ऐप इंस्टॉल करें" / "होम स्क्रीन पर जोड़ें". | hi-r-home.png | i18n.js |

**Counts:** 1 blocker · 6 major · 11 minor · 6 polish (24 total)

## Untranslated English in Hindi mode (by route)

UI and learning strings (work titles and personal names are left out on purpose):
- **Menu:** "Arabic Storytelling"
- **#/home:** "Arabic Storytelling"; "Hakawati, 1001 Nights, maqama, Mahfouz → today"; the quote of the day and its author; "Install app" / "Add to Home screen" (inline)
- **#/planner:** "Your plan: … learning days, … great works to study."; "WEEK n · from 28 Dec"; "A4 or A3" (partly); default goal "Become a better writer"; toasts "Plan updated", "+50 XP · Plan created", "Pick at least one track", "Pick a start date"; confirm "Delete your plan? (Your progress stays.)"
- **#/weekly:** "WEEK 1 OF 12 · from 28 Dec"; "0/7 done"; "Mon · 28 Dec" (all weekdays and months); "Learn:", "Study: Read:", "Exercise:", "Write: 550 words / 2 pages on your project", "Creative test:", "Watch/Read: Read:", "Rest:"
- **Calendar PDF (#print):** "KAGAZ QALAM DAWAAT · … · SELF-PACED WRITERS' SCHOOL"; "<name>'s Creative Learning Calendar" / "My Creative Learning Calendar"; "12 weeks · 6 days/week · 45 min/day"; "W1 · 28 Dec"; month names; Mon–Sun; "Read:" / "Watch:" on day cells; toast "+10 XP · Calendar exported"
- **.ics / .txt exports:** "Learn:", "Study: Read:", "Write: 550 words / 2 pages on your project", "KAGAZ QALAM DAWAAT · LEARNING PLAN", "Goal:", "WEEK n", "Mon…Sun"
- **#/tests:** "You scored X/Y — perfect! 🌟"; "Finish now"; "N words. Rate 1–5:"; the 5 rubric criteria; toasts "+N XP · Quiz personal best", "+30 XP · Sprint saved"
- **#/beats:** all structure names; all beat labels (for example "1 · Setup: ordinary world", "Inciting incident", "Act 1 turn / decision", "Rising obstacles", "Midpoint reversal", "All is lost", "Resolution / new normal", "Ordinary World", "Call to Adventure" …); "0/8 beats"; print "Untitled", "Kagaz Qalam Dawaat Beat Board"; toast "+5 XP · Beat planned"
- **#/track/* (all 17):** module example card titles (see #15), for example story: "Everyday India", "Six-word story", "Hindi laghukatha"; creative: "The local train notebook", "The chai stall", "Your grandmother's kitchen", "The letter to your 10-year-old self"; poetry: "The bus stop at 6 a.m.", "The SMS that ends mid-sentence", "Comparisons from your job", "The radio commentary"; tv: "Your neighbourhood", "Your relatives", "A cricket over", "A school play script"; lang: "A reel voice-over", "A landlord and a tenant", "A father after a fight", "Naming a bakery", "Bouba/kiki"; copy: "The kirana shop board", "The mixer-grinder", "The coaching poster", "BAB for a tiffin service", "The same sale, three cities"; reels: "Same video, three hooks", "A cooking reel script", "Bilingual captions", "Accessibility as standard", "The muted office test"; viral: "Teaching saving to a nephew", "The lost-and-found post", "Explaining GST to your mother"; content: "Your local chai stall", "A street-food video", "Your own phone video"; and so on. Reference link labels in "📚 और गहराई में" are English (for example "Gogol on Project Gutenberg (free; …) ↗", "Methods Atlas: Iceberg theory (in this app) →", "Reels & Shorts track →", "Story & Fiction track →"). Toast "+20 XP · Lesson complete".
- **#/genres:** the prompt sentence `Write "…" as a <genre>.`; rasa pairs shown as "Bhayanaka + Bibhatsa", "Adbhuta + Veera", "Karuna + Shanta" (Latin transliteration in the card chips)
- **#/library:** h1 "📚 Library"; all item descriptions (about 160 strings, for example "The screenwriter's bible on structure, scene and character.")
- **#/advice:** h1 "💡 Do's & Don'ts for Beginner Writers"; all "Lessons from the masters" lines
- **#/money:** "varies widely"; platform and where-to-find-work lists
- **#/talks:** event and podcast names (proper names, acceptable); the description text is in Hindi
- **#/me:** confirm "Erase ALL progress, writing and plan on this device?"; font note "Kalam — Handwriting · हस्तलिपि"
- **Saathi:** the Hinglish fallback link "Hindi & Urdu story podcasts (search)"
- **Known English-only research (one item each):** Writers of the World life stories (≈590 strings); Methods Atlas method descriptions and modal (≈270); Read & Watch Room entries and h1 intro paragraph (≈370); History of Storytelling timeline body ("Before writing", "Stories on cave walls", "Epic of Gilgamesh" …, ≈80); Arabic Storytelling timeline labels, forms and names ("7th–8th century", "Qasida (ode)", "Frame story (Scheherazade)" …, ≈70).

## Hindi text quality
- Lesson, quiz, Fix-it, Saathi and Language Lens Hindi reads naturally, with correct nukta use (ज़, फ़, क़) and correct matras. I saw no broken conjuncts in body text, and Devanagari renders with proper fonts, including offline.
- Rendering defect: letter-spacing on menu group headers (#13).
- Mixed-script sentences that look like mistakes: the genre prompt (#9), the planner summary ("Your plan: 12 हफ़्ते, 72 learning days…"), and the calendar title ("सीमा's Creative Learning Calendar"), where the English possessive is attached to a Hindi name.
- Inconsistent terms: see #19. "शिष्य" as the level name on the home greeting reads well.

## What worked well
- **No horizontal overflow** on any of the 37 routes at 412px, and no clipped text found.
- **No JS errors** online across all flows.
- Switching to Hindi reloads cleanly, sets `<html lang="hi">`, skips the intro on reload and keeps working after a reload.
- The **intro tap-to-skip** works: it fades out right after the tap.
- Modules fully in Hindi: steps, examples, Fix-it with explanation, quick check with Hindi toast ("ठीक है — सही जवाब हरे रंग में है"), word count for Devanagari ("19 शब्द"), autosave, and portfolio export that keeps the Hindi text.
- The placement check works in Hindi ("सुझाया स्तर: 🔥 उन्नत …").
- **Language Lens** on a Hindi draft is good: sentence length, sentence endings, repeated words, negation, clichés, and an honest note that English readability scores don't apply to Hindi. The empty-draft message is in Hindi.
- **Qalam Saathi** (once open) answers "नमस्ते", "कहानी कैसे लिखूँ", "पैसे कैसे कमाएँ", "कॉपीराइट" and "मुझे कविता लिखनी है" in good Hindi with useful deep links. It has a graceful Hindi fallback and the input stays visible with a simulated keyboard (viewport 480px tall).
- **Offline works:** reload, track, desk, writers, guides, money, lang, Saathi and a brand-new tab all load in Hindi from the service worker.
- Downloads (desk .txt, backup .json, portfolio, .ics, plan .txt) all trigger on mobile.

## UX suggestions
1. Remove the Netlify badge (site setting) or move the Saathi button and toast up; this is the only blocker.
2. Add a real backdrop with tap-to-close, a ✕ inside the drawer and `aria-expanded`; also close the menu on Escape and on Back.
3. On first visit, show a two-button chooser "English / हिन्दी", or auto-pick Hindi when `navigator.language` starts with `hi`. Make the top-bar toggle at least 44px.
4. Route all toasts, `confirm()` text and generated text (planner, weekly, calendar, beat board, sprint rubric) through `HI ? … : …` or `KK.ui`, not template strings.
5. Make search script-agnostic: add Hindi names (प्रेमचंद, मंटो …) and keywords to the writers, methods, library and readroom indexes, plus a light transliteration map.
6. Add a Hindi `t` field to module example titles (`m.x[1]`) and to beat structures.
7. Set `letter-spacing:0; text-transform:none` for `:lang(hi)` everywhere.
8. Bump `.btn.sm` to a 40px minimum height on touch screens (`@media (pointer:coarse)`), and make checkbox labels at least 40px tall.
9. Default the module writing-box font to a Devanagari font when the language is Hindi.
