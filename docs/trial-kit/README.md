# Trial kit: 2-week guided trial of Kagaz Qalam Dawaat

Owner's checklist, start to finish. Design and targets come from `docs/phase2-readiness.md` (sections 0 and 4); method from `docs/human-trial-plan.md` (sections 6–9, 11). The day tasks, check-in and survey text come from `kathakaar/data-trial.js`, so the app and this kit say the same thing. If that file changes, re-render the cards: `node docs/trial-kit/render-cards.js`.

| File | What it's for |
|---|---|
| `invite-whatsapp.md` | Invite + nudges (day 3, 7, 12, 14) in English, Hindi, Hinglish |
| `consent.md` | Consent note (EN + HI) + 3-line WhatsApp version |
| `task-card-en.pdf`, `task-card-hi.pdf` | A4 day-by-day card (print or send) |
| `task-card-en.png`, `task-card-hi.png` | Square 1080×1080 card for WhatsApp |
| `task-card.html`, `render-cards.js` | Source of the cards. `node docs/trial-kit/render-cards.js P07` makes a copy with P07's link filled in |
| `tester-tracker.csv` | One row per tester (P01–P15). Keep it on your own device; it has names |
| `debrief-script.md` | 20-minute end call + notes template |
| `bug-template.md` | How testers report bugs + your bug log |

## Before you invite (gate)

- [ ] The 4 fixes in readiness section 0 are deployed (feedback recipient, Hindi welcome, loading splash, Godfather line + backup reminder), and the Trial page (`#/trial`) is live.
- [ ] Open your own test link (`#/trial?code=P00`) on one budget Android and one iPhone: consent box, "Day 1 of 14", check-in sends, Install button / iPhone steps, airplane mode.
- [ ] Netlify → your site → Forms shows `trial-checkin` (and `trial-survey` after a test survey). Delete your test entries.
- [ ] Pilot with 2 people (1 friend, 1 stranger) for 2–3 days. Fix anything blocking.

## 1. Recruit (12 is the target, 15 at most)

| Segment | n |
|---|---|
| Hindi-first beginners (small town, Hindi medium), budget Android, Hindi only | 3 |
| Students 18–25, mix of Android and iPhone | 3 |
| Aspiring screenwriters (Film, TV, Microdrama tracks) | 2 |
| Creators / copywriters (Reels, Viral, Copy tracks) | 2 |
| Professional writer or editor (checks accuracy; ask for a list of any wrong fact) | 1–2 |

Mix rules: at least 40% women · 3 or more cities or states · at least 4 budget Androids (2–3 GB RAM) · 3 iPhones · **adults only (18+)**.
Invite personally on WhatsApp (`invite-whatsapp.md`), never by mass post. Keep 2–3 spare codes for drop-outs.
Fill `tester-tracker.csv` as people say yes: segment, city, phone model, OS, language; gender only if they offer it.

## 2. Codes and links

- Codes P01–P15, one per person, in the order they say yes. Never reuse a code.
- Link: `https://kagaz-qalam-dawaat.netlify.app/#/trial?code=P07`
- Use only the code in notes, bug logs and reports. Names live only in the tracker's name column.

## 3. Invite → consent → start

1. Send the invite (`invite-whatsapp.md`). On "Yes" → mark `invited`.
2. Send the consent note (`consent.md`, full or 3-line). On "I agree" / "मैं सहमत हूँ" → mark `consent`. No consent, no start.
3. Send the task card (PNG for phones; PDF if they want to print) and their link. Remind: **open the link the first time on Wi-Fi**, and **don't send your backup file**.
4. Optional day-1 setup call (10 min) for anyone unsure, especially Hindi-first beginners: open the link together, install it (Android: Install button; iPhone: Safari → Share → Add to Home Screen), don't do the tasks for them.
5. Start everyone on the same day if you can (a Sunday works well).

## 4. Daily routine (10 minutes each evening)

- [ ] Netlify → your site → **Forms → trial-checkin**. Note who checked in; update `checkins` and `day1_done` in the tracker.
- [ ] Read WhatsApp and Menu → Send feedback messages. Log every bug in the bug log (`bug-template.md`) with the code.
- [ ] P0 (blocked, blank screen, lost writing): fix within 24 hours. Every fix: preview → your yes → deploy. Tell affected testers when it's fixed.
- [ ] Reply to every message within a day, even just "Thanks, noted".
- [ ] Day 3 and day 7: send the nudge to anyone with no check-in (`invite-whatsapp.md` 2 and 3). One nudge each time, no more. If someone wants to stop, thank them warmly and mark it in `notes`.

## 5. Mid-trial check (day 7–8)

- How many are active? (target: 5+ active days out of 14 for at least half by the end)
- Read every check-in and feedback message so far. List the top 3 confusion points and fix what you can now.
- Day 8 is the offline day: watch for "it didn't open" reports.

## 6. Survey (day 12–14)

The survey opens in the app from day 12. Send the day-12 reminder. Mark `survey_done` from Netlify → Forms → trial-survey. What testers see (verbatim from `data-trial.js`):

**Daily check-in** (Netlify form `trial-checkin`):

- Used today, choices: A module / मॉड्यूल · Writing Desk / लेखन डेस्क · Writer Compass / राइटर कम्पास · Beat Board / बीट बोर्ड · Qalam Saathi / क़लम साथी · Planner / calendar / प्लानर / कैलेंडर · Something else / कुछ और
- Time spent, choices: Under 5 min / 5 मिनट से कम · 5–15 min / 5–15 मिनट · 15–30 min / 15–30 मिनट · More than 30 min / 30 मिनट से ज़्यादा

**Day-14 survey** (Netlify form `trial-survey`). SUS, 1 = strongly disagree … 5 = strongly agree:

| # | English | हिंदी |
|---|---|---|
| 1 | I think that I would like to use this app frequently. | मुझे लगता है कि मैं यह ऐप अक्सर इस्तेमाल करना चाहूँगा/चाहूँगी। |
| 2 | I found the app unnecessarily complex. | मुझे यह ऐप बेवजह उलझा हुआ लगा। |
| 3 | I thought the app was easy to use. | मुझे यह ऐप इस्तेमाल करने में आसान लगा। |
| 4 | I think that I would need the support of a technical person to be able to use this app. | मुझे लगता है कि इस ऐप को चलाने के लिए मुझे किसी तकनीकी जानकार की मदद चाहिए होगी। |
| 5 | I found the various functions in this app were well integrated. | मुझे लगा कि इस ऐप के अलग-अलग हिस्से अच्छी तरह जुड़े हुए हैं। |
| 6 | I thought there was too much inconsistency in this app. | मुझे इस ऐप में बहुत ज़्यादा बेमेलपन लगा। |
| 7 | I would imagine that most people would learn to use this app very quickly. | मुझे लगता है कि ज़्यादातर लोग यह ऐप बहुत जल्दी चलाना सीख जाएँगे। |
| 8 | I found the app very cumbersome to use. | मुझे यह ऐप चलाना बहुत झंझट भरा लगा। |
| 9 | I felt very confident using the app. | ऐप इस्तेमाल करते हुए मुझे पूरा भरोसा महसूस हुआ। |
| 10 | I needed to learn a lot of things before I could get going with this app. | इस ऐप को शुरू करने से पहले मुझे बहुत-सी बातें सीखनी पड़ीं। |

Would pay for, choices: Nothing / कुछ नहीं · Templates (pitch deck, series bible…) / टेम्पलेट (पिच डेक, सीरीज़ बाइबल…) · Live workshops / challenges / लाइव वर्कशॉप / चैलेंज · Feedback on my writing / मेरे लेखन पर राय · Certificates / प्रमाणपत्र · A Pro version / प्रो वर्ज़न

## 7. Debriefs (day 15–18)

20-minute call or voice-note exchange with each tester, using `debrief-script.md`. Book the time in the day-14 thank-you message. Mark `debrief_done`. Do these before you read the survey results, so you don't steer the call.

## 8. Thank-you gifts

- Modest and the **same for everyone** who started (did day 1), whether they finished or not, and whatever they said. Never tied to positive feedback; say so (the consent note already does).
- Ideas: a ₹300–500 book voucher, or a good notebook + pen (it fits the name). Send within a week of day 14, mark `gift_sent`.

## 9. Download the results

- **Netlify:** your site → **Forms** → pick `trial-checkin` or `trial-survey` → **Export CSV** (Download). Save into a private folder, not in the repo.
- **Or ask Claude:** "fetch the trial-checkin and trial-survey submissions from Netlify and summarise them by code" (it can read them with the Netlify tools).
- Also collect: your bug log, debrief notes, "Share my progress" images testers sent (modules, streak, XP; no writing).

## 10. Read the results

**SUS score per person (0–100):** for items 1, 3, 5, 7, 9 (odd) take score − 1; for items 2, 4, 6, 8, 10 (even) take 5 − score; add the 10 numbers and multiply by 2.5.
Example: answers 4,2,4,1,4,2,5,2,4,2 → odd (3+3+3+4+3 = 16) + even (3+4+3+3+3 = 16) = 32 × 2.5 = **80**. Then average across testers; also look at Hindi and English testers separately.

| Measure | Where it comes from | Target |
|---|---|---|
| Writer Compass finished | day-1 check-in ("Writer Compass") / debrief Q3 | ≥ 80% |
| First module done by day 2 | day-2 check-in ("A module") | ≥ 60% |
| Came back on day 3 and day 7 | a check-in on those days | track; diary target: ≥ 50% active on 5+ of 14 days |
| "This feels like me" (Compass) | debrief Q3 (1–5) | ≥ 4 |
| Hindi quality (clarity, naturalness) | debrief Q6 (1–5), flagged words | ≥ 4 |
| SUS | survey | ≥ 68 (aim 75+) |
| Confusion points | check-ins, feedback, debrief Q5 | list every "I didn't know what to tap" |
| Crashes / blank screens | bug log | 0 |
| Factual errors (professional writer) | their list | 0 critical |

**Gate to the next round** (expert review, accessibility, then beta): no blockers open, Compass ≥ 80%, SUS ≥ 68, no critical factual error, Hindi rating ≥ 4. Write a one-page summary: what we tested, what we found, what we changed.

## 11. Delete the data after 90 days

Put a calendar reminder for day 14 + 90.
- [ ] Netlify → Forms → each trial form → delete all submissions (or delete the form).
- [ ] Delete exported CSVs, debrief recordings and notes that have names.
- [ ] Clear the name column in `tester-tracker.csv` (keep only codes and counts if you need them).
- [ ] Delete trial screenshots and voice notes from your phone and WhatsApp chats.
- [ ] Keep only the anonymous summary.
