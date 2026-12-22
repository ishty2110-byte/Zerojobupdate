# Phase 2 readiness: human testing and trial (22 Dec 2026, re-scored in the evening)

App: Kagaz Qalam Dawaat, https://kathakaar-writers-school.netlify.app. This is a read-only review. Method and full tester checklist stay in `docs/human-trial-plan.md` (referenced, not repeated). Updates to that plan are in section 4. Evidence for the re-score: `docs/qa/ux-audit-3.md` (3 personas, desktop + iPhone 13 + 360 px Android, English + Hindi).

## 0. Re-score (evening, 22 Dec)

**Verdict: READY for a small guided trial (8-15 people) once 4 quick fixes are done (about half a day of work), deployed with the user's yes, and checked on one real Android and one real iPhone. Not ready today as-is:** testers could not send feedback to anyone, and a Hindi-first tester's first screen is English.

Status of this morning's must-fix list:

| # | Item | Status now | Evidence |
|---|---|---|---|
| 1 | Feedback route | ⚠️ Mostly done | `#/feedback` page (rating + 3 questions, WhatsApp / email / copy), in the menu, fully Hindi. **But it has no recipient:** `wa.me/?text=` has no number, `mailto:` has no address, `KK.feedbackForm` is not set |
| 2 | Commit, test, deploy pending work | ⚠️ Committed and tested, not deployed | Commits `fcac11a` (Grammar Lens) and `383211f` (logo styles, page turn, feedback, backup reminder, offline notice). `routes.js` ERRORS [], `qa_verify.js` 0 fail / 24 tonight. Live is still `kqd-v23` (local `kqd-v26`). About 30 files are being edited by other agents right now: re-run the tests after they finish. No real-phone check yet |
| 3 | Novel fact-check | ✅ Done, with one new error to fix | `factcheck/novel.md` passes 2-4: about 61 confirmed, about 27 corrected; about 9-10 low-risk interpretive items still pending. **The softening pass introduced one error:** The Godfather example says Michael's plan was "agreed to with Sollozzo and McCluskey" (it was agreed with his family). The file's top summary still says "0 web-confirmed" (stale). `viral.md`: 9 items "not re-verified" |
| 4 | First load lighter or honest | ❌ Not done | "Ready offline" toast after caching (good). On 1.6 Mbps the first content appears at about 8 s (1.59 MB brotli, 67 requests), with a blank paper-coloured page until then and no loading message. Then it flips to the dark theme. On-demand loading not started |
| 5 | Data-safety note + backup nudge | ✅ Done for new users | Home nudge after day 3 if there is no backup in 14 days; the text says clearing data erases progress. **Bug:** old saves get `firstDay = today` on first load, so existing users with the most progress see no nudge for 3 days |
| 6 | Hindi re-run + field labels | ⚠️ Partly done | Compass, Planner, Tests, Desk, Settings, Feedback, Methods, Forms, History: 0 English strings left. Still English: the welcome box text (first screen), module example-card titles ("Everyday India" and others), Library descriptions, Talks, Top-100 language labels. Placeholder-only fields remain (Compass goals, Desk, module answer boxes, Beat Board) |
| - | Page-turn transition | ✅ Done | The leaf plays and cleans up; no pile-up on fast taps; none with reduced motion; the sound plays on navigation and can be switched off in Settings. On a slow phone Writers/Top 100 freeze about 1 s before the turn starts (P2) |
| - | Grammar Lens wiring | ✅ Done | Track + Writing Desk "Check grammar" + Saathi/Compass links work in en/hi. The word-origin meter recognises too few words (0/18, 4/19) to be meaningful, and it misses मैने/कहा की (P2) |
| - | Offline / install | ✅ Offline ✅, install ⚠️ | All tested routes open in airplane mode after the first visit (108 cached files). Manifest and icons OK. No install button and no iPhone "Share → Add to Home Screen" steps |

**Fix before inviting testers (in this order):**
1. Put the owner's WhatsApp number and email (and a Google Form, `KK.feedbackForm`) into the feedback page.
2. Welcome box in Hindi when हिन्दी is chosen or guessed (the box itself stays).
3. Loading splash in `index.html` (logo + "पहली बार एक बार डाउनलोड होता है… · first visit downloads once") and `data-theme="dark"` set before paint. Tell testers to open the link once on Wi-Fi.
4. Fix the Godfather sentence in `ex-novel.js` (en+hi). Also fix the old-save `firstDay` so returning users see the backup reminder (a 1-line change).

Then: wait for the other agents' edits to settle → rebuild the offline file → run all tests → preview to the user → deploy only on their yes → `live.js` → open it on one budget Android and one iPhone (install, airplane mode, page turn + sound).

**Can wait until during the trial (P2):** 360-px header (language switch clipped), the "App icon" label (it changes only the logo inside the app), Saathi button covering content on desktop, Hindi example titles and Library/Talks text, the grammar meter threshold, field labels, Install button and iPhone steps, the "welcome back" card for returning users, render speed on Writers/Top 100.

**Trial-plan change:** do not ask testers to send their backup file. It contains all their writing. Ask for a screenshot of their progress instead, or add a "progress only" export.

---

## Morning review (kept for the record)

## 1. Verdict (morning): READY WITH CONDITIONS

The app is ready for a small, guided trial (8-15 people, 2 weeks), not for a public launch. Automated health is good (`routes.js`: ERRORS []; `qa_verify.js`: 0 fail / 24), the content is deep (18 tracks x 15 modules, en+hi, 197+ writers), it works offline, and a Writer Compass onboarding exists. Four gaps would waste tester time or hurt trust: there is no way for a tester to send feedback, one big track (Novel) has not been web-fact-checked at all, the first load is heavy on slow 4G, and the latest work (new icon, page-turn transition, Grammar Lens wiring) is uncommitted and not yet tested on the live site. Fix those six items (section 3), then invite people. None needs a rewrite.

## 2. Readiness scorecard

| Area | Status | Evidence |
|---|---|---|
| Content depth | ✅ | 18 in-depth tracks (15 modules each, 3 levels), real India/global/local examples under every step, Money Desk, Methods Atlas, Read & Watch, 197 writers + Top-100 lists |
| Hindi completeness | ⚠️ | UI, tracks, Compass, Saathi in Hindi; `data-research-hi.js` added since QA round 1. Round-1 QA listed research pages and module example-card titles as English; re-run the Hindi route test to confirm what is left |
| Fact accuracy | ⚠️ | Every track has a `factcheck/` log. But `novel.md` says "0 web-confirmed, ~65 kept, PENDING"; `viral.md` and `poetry.md` list claims kept "not re-verified"; `writers3.md` has `~` (not confirmed) items. Rows still pending/unverified across logs: about 80, mostly Novel |
| Stability (tests) | ✅ | `routes.js` ERRORS [], `qa_verify.js` 0 fail / 24 today. Round-1 QA fixed 9 bugs. Caveat: `git status` shows uncommitted edits to `app.js`, `index.html`, `logo.js` and new icon files; re-run all tests after they settle |
| Offline / PWA | ✅ | Service worker cache (`sw.js`), manifest, single-file offline HTML, backup import/export. iPhone install and offline behaviour not yet tried on a real device |
| Accessibility | ⚠️ | Skip link, `lang` switching, reduced-motion support, aria-labels on controls. Round-1 still-open: some inputs have placeholders only (no labels); no TalkBack/VoiceOver pass done |
| Privacy and data | ✅ | localStorage only, no server, no analytics, backup file. Risk: clearing the browser or changing phone loses progress, and iOS Safari can evict unused site data. Needs a plain-language note |
| Sensitive content | ✅ | Society track taught as discussion where impact is unverified; Compass "heart and healing" path includes Tele-MANAS 14416; wording softened in the last fact-check pass. Gender gap addressed (39 writers added, voices filter) |
| Onboarding | ✅ | Welcome box, name greeting, Writer Compass (5 questions, 9 writer types, editable goals). Design targets: quiz done >= 80%, median <= 60 s |
| Performance | ⚠️ | About 4.5 MB of JS raw, ~1 MB compressed; first load about 6.5 s on slow 4G (QA). Open item "load tracks on demand" not done. Later visits are instant from cache |
| Feedback channel | ❌ | No in-app feedback button, form link or "report a problem" (grep finds none). Without a server, testers cannot reach you from inside the app |

## 3. Must-fix before inviting testers

1. **Add a feedback route.** A "Send feedback / Report a problem" item in the menu and Settings that opens a Google Form (and a WhatsApp link), with the app version and language pre-filled in the form link. It needs the form first.
2. **Commit, test and deploy the pending work** (new icon, page-turn transition, Grammar Lens) with the user's yes. Then run `routes.js`, `qa_verify.js`, `compass.js`, `animation.js`, `serviceworker.js`, `live.js` and check the page-turn on a budget Android phone (animation plus sound must not stutter; sound must be off-able).
3. **Close the Novel track fact-check** (about 65 PENDING rows) or mark those claims "unverified" in the lesson text. Spot-check `viral.md` and `poetry.md` "not re-verified" items. Testers include a professional writer; wrong facts cost the most trust there.
4. **Make the first load lighter or honest.** Best: load track files on demand. Minimum for a trial: a visible "Downloading for offline use, one time only" progress note on first visit, and tell testers to open the link once on Wi-Fi.
5. **Add a data-safety note** (Settings and first run, en+hi): "Your writing stays on this phone. Export a backup weekly. Clearing browser data erases it." Add a "back up now" nudge after day 3.
6. **Re-run the Hindi mobile route test** and fix any English left in Hindi mode on the pages testers will visit (Compass, first module of each track, Writing Desk, Settings). Also add real labels to the form inputs (screen readers).

Nice to have: site-wide search (tester idea); "4/5 quick checks right" per level; certificates; check the Nastaliq/Amiri fallback in the offline file; hide the Netlify badge; one-page "How to start" card; confirm iPhone install steps (Share > Add to Home Screen) are shown in-app.

## 4. Trial design

**Updates to `docs/human-trial-plan.md`:** replace its 8-week, 35-45 person first cycle with this 2-week, 8-15 person "Round 5-lite" run first; use its sections 6-9 (session script, tasks, measures, bug template) and 11 (consent) unchanged; use the Writer Compass section 7 measures for onboarding. If this pilot is clean, run its Rounds 3-4 (expert review, accessibility) and then beta.

**Who (12 people is a good target):**

| Segment | n | Notes |
|---|---|---|
| Hindi-first beginners (small town, Hindi medium) | 3 | budget Android, use app in Hindi only |
| Students 18-25 | 3 | mix of Android and iPhone |
| Aspiring screenwriters | 2 | Film, TV, Microdrama tracks |
| Creators / copywriters | 2 | Reels, Viral, Copy tracks |
| Professional writer or editor | 1-2 | checks accuracy and depth; ask for a list of any wrong fact |

Aim for at least 40% women, 3 or more cities or states, at least 4 budget Android phones (2-3 GB RAM), 3 iPhones. Adults only.

**How long:** 14 days, plus a 20-minute call or voice note at the end. Invite by WhatsApp personally, not by mass post.

**Tasks to give (about 15 minutes a day):**
- Day 1: open the link on Wi-Fi, set your name, take Writer Compass, install to home screen, switch language once.
- Day 2: finish your first module (read, example, task, quiz).
- Days 3-7: one module or one Writing Desk session a day; run the Language Lens check once; try the Beat Board once; ask Qalam Saathi one real question.
- Day 8: airplane mode, open a lesson. Export a backup.
- Days 9-14: free use. Write one real piece you care about.

**What to measure:** Writer Compass finish rate (target >= 80%); first module done within day 2 (>= 60% start within 2 min of the Compass card); day-3 and day-7 return (ask in the daily check-in, since there is no analytics: "Did you open it today? Y/N"); "This feels like me" (1-5, target >= 4); confusion points (every "I did not know what to tap"); Hindi quality rating (1-5 each for clarity and naturalness; flag any word that feels bookish); SUS (target >= 68); crashes or blank screens (target 0); factual errors found by the professional writer (0 critical).

**How to collect (no server):**
- One Google Form for the day-14 survey (SUS, ratings, free text, optional screenshot upload), and the same form linked from inside the app (must-fix 1).
- One WhatsApp group for daily one-line check-ins ("Opened today? Y/N + one thing that confused you") and quick screenshots of bugs. Use the bug template in the plan, section 9, with participant codes (P01-P12).
- Tell testers to export a backup on day 7 and day 14 and send it, only if they choose, so you can see which modules were finished. Never ask for private writing.

**Consent and privacy note (send before day 1, Hindi and English):** "This is a test of the app, not of you. Your writing stays on your phone; we do not see it unless you send it. We ask for your phone model, language and feedback, and we store them by a code, not your name, for 90 days, then delete them. You can stop any time. Please do not write about painful personal events as a test. If something upsets you, you can stop, and Tele-MANAS (14416, free, 24x7) is available in India. Taking part is voluntary; any thank-you gift does not depend on positive feedback." Adults only.

**Debrief script (20 minutes, same 8 questions in each language):**
1. What do you think this app is for? Apni bhasha mein bataiye. / आपको क्या लगता है यह ऐप किसलिए है?
2. What was the first thing you did, and was it easy? / आपने सबसे पहले क्या किया, और क्या वह आसान था?
3. Did the Writer Compass result feel like you? Why or why not (1-5)? / क्या राइटर कम्पास का नतीजा आप जैसा लगा? क्यों या क्यों नहीं (1-5)?
4. Which lesson helped you most, and which one was unclear? / कौन-सा पाठ सबसे काम का था और कौन-सा समझ नहीं आया?
5. Where did you get stuck, confused or annoyed? / आप कहाँ अटके, उलझे या चिढ़े?
6. Was the Hindi (or English) natural? Any word that felt strange? (1-5) / क्या हिंदी (या अंग्रेज़ी) स्वाभाविक लगी? कोई अजीब शब्द? (1-5)
7. Did you come back by yourself? What made you return, or stop? / क्या आप अपने आप वापस आए? क्या वजह थी, या क्यों रुक गए?
8. Would you tell a friend, and would you pay for anything (templates, workshops, Pro)? / क्या आप दोस्त को बताएँगे, और किसी चीज़ के लिए पैसे देंगे?

## 5. One-week timeline to start

| Day | Action |
|---|---|
| 1 (Mon) | Commit pending work; fix must-fix 2 and 5; build Google Form; draft consent text (en+hi) |
| 2 | Must-fix 1 (feedback button); start Novel fact-check pass with agents (batched, to save tokens) |
| 3 | Must-fix 4 and 6; re-run all tests; send preview to user |
| 4 | User approves; deploy; run `live.js`; check on one budget Android and one iPhone (install, offline, page-turn) |
| 5 | Pilot with 2 people (1 friend, 1 stranger); fix anything blocking |
| 6 | Send invitations to 12 testers with consent note and day-1 task card; create WhatsApp group |
| 7 (Sun) | Trial day 1 begins; watch the group; log bugs with the template; patch blockers within 24 hours |

Gate to widen to the Round 3-6 plan: no blockers open, Compass finish >= 80%, SUS >= 68, no critical factual error, and Hindi rating >= 4.
