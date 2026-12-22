# QA round 1: what was fixed

Three test agents used the live site (English learner on a laptop, Hindi-only user on a phone, experienced writer on desktop and tablet). Their full reports are in this folder. This file lists what was fixed and what is still open.

A re-test script replays 24 of the reported problems; all 24 pass on the local build.

## Fixed

| Area | Problem | Fix |
|---|---|---|
| All pages | Netlify's "Powered by Netlify" badge covered the Qalam Saathi button | Saathi button and panel, and pop-up messages, moved above the badge |
| Settings | "Reset all" crashed the app | Reset and backup restore now rebuild the font settings |
| Settings | A file that wasn't a backup was saved before being rejected; no warning before replacing everything | File is checked first; you are asked before anything is replaced |
| Wall calendar | Printed dark navy in the night theme | Printing always uses white paper and dark text; floating effects hidden in print |
| XP | Ticking, unticking and re-ticking gave XP every time (Weekly, Must-Study Works, Read & Watch, Perfect week, calendar export) | XP is given once per item |
| Tracks | Module counts and level tabs didn't update after "Mark complete" | They update at once; finishing a level shows a "Go to the next level" button |
| Tracks | Module circles showed 6–15 inside a level of 5 | Circles count 1–5 within each level |
| Tracks | Fix it and Quick check answers vanished after reload | Your earlier answer is shown again |
| Tracks | "Find your level" closed by itself after 1.6 s and pinned the level forever | Stays open with a "Go to this level" button; a finished level is no longer pinned |
| Tracks | An unknown track address threw an error | Shows Home without an error |
| Planner | A start date that wasn't a Monday skipped lesson 1 | Week 1 starts on the day you choose |
| Weekly | "Open lesson" went to the top of the track; day counter didn't update | Opens the exact module; counter updates |
| Sprints | Leaving mid-sprint lost the text; empty sprints could be saved for XP | Text is kept; at least 10 words are needed to save |
| Streak | A broken streak kept showing the old number | Resets to 0 on load if you missed a day |
| Portfolio | Method and form exercises were missing from the download | Included |
| Saathi | "who is Premchand" got the bot's self-description; "how much should I charge for a script" went to Reels; "start a novel" went to Story | Question words ignored; rarer, more specific words count more; track and money questions get a boost |
| Saathi | Two paths shared one id; Esc didn't close the panel; Hinglish ("kahani kaise likhu") wasn't understood | Fixed; Esc closes; common Hinglish words added |
| Search | Hindi names (प्रेमचंद, ग़ालिब…) and words without accents (kishotenketsu) found nothing | All research searches understand Hindi names and ignore accents |
| Language Lens | Missed the Hindi negations मत and ना; counted "often" and "seven" as passives; stayed on Prose in Screenplay mode; counted scene headings as sentences | All fixed; format follows the desk mode and re-runs when changed |
| Desk | Text typed just before closing the tab could be lost | Saved immediately when the tab is hidden or closed |
| Beat Board | Progress count didn't update; "Start from this" didn't save; Hindi titles made a broken file name | Fixed |
| Hindi mode | Planner, weekly tasks, wall calendar, .txt export, quiz result, sprint rubric, Beat Board structures and beats, pop-up messages, confirm boxes, quote of the day, genre prompt, Arabic menu item: all partly English | Translated |
| Hindi mode | Letter-spacing broke Devanagari in menu headings | Removed in Hindi |
| First visit | Opened in English with no language choice | A welcome box asks for language (pre-selected from the phone's language) and name, then offers "Make my plan" or "Just explore" |
| Phone | The menu couldn't be closed without picking a link; many tap targets under 40 px | Tap outside or press Esc to close; buttons, checkboxes and the ✕ enlarged |
| Keyboard | Writer, genre and form cards couldn't be reached with Tab; no skip link | Cards are focusable and open with Enter; "Skip to content" link added |
| Desk | Rasa wheel labels had low contrast | Dark text on light colours |
| Money Desk | Negative income or 0 hours gave nonsense rates | Values can't go below 0; 0 hours asks for hours |
| Offline | The service worker answered Netlify's script with the app page, causing an error | Netlify's own files are left alone; the app page is only a fallback for page loads |
| Small | Empty desk showed "~1 page"; http Kavita Kosh links; icon purpose; "lessons" vs "modules" on Home | Fixed |

## Still open

- **First load on slow 4G (about 6.5 s):** the app downloads all content (about 1 MB compressed) up front. Splitting it so each track loads on demand would help, but is a larger change. Later visits load from the offline cache.
- **Netlify badge:** it no longer blocks anything, but it can be turned off completely in the Netlify site settings (Site configuration → Badge, or by upgrading the plan).
- **Hindi research pages:** Writers' life stories, Methods Atlas, Read & Watch descriptions, History and Arabic timelines, Library descriptions and Do's & Don'ts "Lessons from the masters" are still English in Hindi mode. Module example card titles ("Your grandmother's kitchen") are English too.
- **Form labels:** some inputs still rely on placeholders instead of labels for screen readers.
- **Offline single file:** uses device fonts, so Nastaliq, Amiri and Tiro fall back to system fonts.
- **Ideas from the testers:** a site-wide search box, certificates, "You got 4/5 quick checks right" per level.
