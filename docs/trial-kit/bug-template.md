# Reporting a bug

## For testers (send in WhatsApp; paste this)

**EN**
> 1. What I tapped:
> 2. What I expected:
> 3. What happened:
> 4. Screenshot + my phone model:

**HI**
> 1. मैंने क्या दबाया:
> 2. मुझे क्या होने की उम्मीद थी:
> 3. असल में क्या हुआ:
> 4. स्क्रीनशॉट + मेरे फ़ोन का मॉडल:

Small ideas or "this was confusing" can also go through the app: Menu → Send feedback (मेन्यू → अपनी राय भेजें). Please don't send your backup file: it contains your writing.

## For the owner: bug log

Log every report the same evening. Keep it in this file, a sheet, or ask Claude to add them to `docs/qa/`. Use the tester's code, never their name.

| ID | Code | Date | Page / route | Severity | Steps (tap → expected → happened) | Device / browser / language | Screenshot | Status |
|---|---|---|---|---|---|---|---|---|
| T-01 | P07 | | #/track/film, module 3 | P1 | Tap "Take the quiz" → quiz opens → button hidden behind Saathi icon | Redmi 9A, Chrome, Hindi | yes | open |

Severity:
- **P0 Blocker**: can't continue, blank screen, lost writing. Fix within 24 hours (preview → owner's yes → deploy).
- **P1 Major**: finishes with real difficulty, or a wrong fact. Fix before the next round.
- **P2 Minor**: annoying, but there's a way round it.
- **P3 Polish**: small wording or visual issue.

Status: open → fixing → fixed (deployed) → re-checked with the tester. Count how many testers hit the same bug; that decides the order.
