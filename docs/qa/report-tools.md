# QA report: tools and research (experienced-writer persona)

Site: https://kathakaar-writers-school.netlify.app (plus the single-file offline build). Tested 2026-12-21 on desktop Chromium at 1440x900 and on an iPad Mini profile with Playwright.
Scripts are in /tmp/claude-0/s/942029843492/scratchpad/qa/tools-*.js. Screenshots are /tmp/claude-0/s/942029843492/scratchpad/qa/tools-*.png.
No page errors and no same-site HTTP failures came from the app itself. The only failed request was Netlify's own injected `/.netlify/scripts/hud` script, which fails on reload and when offline.

**Totals: 1 blocker, 5 major, 17 minor, 10 polish (33 issues).**

## Issues

| # | Severity | Route | Steps | Expected | Actual | Screenshot | Likely cause |
|---|---|---|---|---|---|---|---|
| 1 | blocker | all routes (desktop + iPad) | Click the "Qalam Saathi" button (bottom-right) | The chat opens | The "Powered by Netlify" badge iframe (`#nl-badge-frame`, z-index 2147483645, fixed bottom-right) sits on top of `#qsBtn`. `elementFromPoint` at the button's centre returns the iframe, so mouse and touch clicks go to Netlify and the chat can't be opened. The badge also covers part of the Desk's logline "or else" field. | tools-netlify-badge-over-saathi.png, tools-tab-netlify-badge-over-saathi.png | Netlify injects `<script src="/.netlify/scripts/hud?variant=public">` into the live index.html (it is not in the source). Turn off the badge/toolbar in Netlify site settings, or move `#qsBtn` up (for example `bottom: 80px`). |
| 2 | major | Saathi | Ask "who is Premchand" | Premchand / Writers of the World | Replies with the bot's self-description ("I'm the app's built-in guide…"). The word "who" alone matches the "are you ai … who are you" intent (+2 points). | tools-saathi.png | app.js:1243 (intent scoring); data-saathi.js intent `k` |
| 3 | major | Saathi | Ask "how much should I charge for a script" | Money Desk / rates | Answers with the Reels & Shorts track description and a link to #/track/reels | — | app.js:1243 (first-best intent wins; "script" outweighs "charge") |
| 4 | major | #/writers, #/readroom | Search "प्रेमचंद" or "ग़ालिब" | Premchand / Ghalib | 0 results. "Premchand" finds 1. Saathi maps these names through `QS_ALIAS`, but the page searches don't. | — | app.js:791 (writers filter), app.js:727 (readroom filter) |
| 5 | major | first visit | Load #/desk with throttled 4G (1.6 Mbps, 150 ms) | Usable within about 3 s | The h1 shows at 6.5 s (FCP 0.4 s is only the shell). The page loads 50 separate scripts: 3.3 MB decoded, 1.0 MB transferred. | — | index.html:392-443 (all data files loaded up front) |
| 6 | major | #/writers, #/genres, #/forms | Tab through the page | Cards can be focused and opened with Enter | 193 writer cards, 20 genre cards and 35 form cards are `div.card.click` with only an onclick. They can't be reached by Tab, so their detail modals can't be opened from the keyboard (checked: no genre card is reachable in 80 Tab presses). | — | app.js:294, 794, 825 |
| 7 | minor | #/desk Language Lens | Hindi text containing "मत जाओ", "ना", "बिना", "नहीं" | All negations counted | "मत" and "ना" are never counted; the test text counted 3 of 5. JS `\b` only matches ASCII word boundaries, even with the `u` flag. | tools-lens-HI.png | app.js:1062 (`मत\b`, `ना\b`) |
| 8 | minor | Lens | English text with "is often said" or "was seven" | Real passives only | Any be-verb followed by a word ending in -en/-ed counts as a passive (false positives such as "often", "seven", "garden") | tools-lens-EN.png | app.js:1065 |
| 9 | minor | Lens | Switch the Desk to Screenplay or Stand-up, then analyse | Format follows the mode (Screen dialogue / Stand-up), and results update when the format changes | Format stays on "Prose / story". Changing the format doesn't re-run the check. Scene headings and character cues count as sentences ("INT", "DAY", "RAJU" appear as sentence endings). | — | app.js:1045 (`selected` hard-coded to prose), app.js:565 |
| 10 | minor | #/desk | Type, then reload or close within 150 ms | Text kept | The last keystrokes are lost ("Autosave test sentence." disappeared after an immediate reload). Saving is debounced and there is no flush on `pagehide`/`visibilitychange`. | — | app.js:41 |
| 11 | minor | Saathi | "make me a path" → "Poetry, ghazal & lyrics" | Its own path | Opens "Write poetry & lyrics", because two paths share the id `poetry` | — | data-saathi.js paths (duplicate id); app.js:1255 `find` |
| 12 | minor | Saathi | "how do I start a novel" | Novel track | Gives the generic "start in four steps" answer, linking #/track/story instead of the Novel track | — | data-saathi.js "start" intent |
| 13 | minor | Saathi | Press Esc with the panel open | Panel closes | Stays open. Esc only closes `#modal`. There is no focus management for role=dialog. | — | app.js:131 |
| 14 | minor | #/beats | Fill an empty beat | Progress counter updates | Still shows "2/8 beats" after a third beat is filled; it only updates after a re-render | tools-beats.png | app.js:614-616 (no counter update in oninput) |
| 15 | minor | #/beats | Click "Start from this" | Example used as a starting point and saved | Only inserts "In my story: ", and nothing is saved until the user types (no input event is dispatched) | — | app.js:609-610 |
| 16 | minor | #/desk Rasa wheel (both themes) | Measure contrast of the white labels | At least 4.5:1 | Hasya 1.82, Adbhuta 2.49, Shanta 2.69, Veera 3.00, Karuna 3.23, Shringara 3.61, Bibhatsa 3.81 (12.8 px text) | tools-desk-tools.png | `.wheel button` CSS / `KK.rasas` colours |
| 17 | minor | #/methods | Search "kishotenketsu" | Finds Kishōtenketsu | 0 results; only the spelling with the macron works. The search is diacritic-sensitive. | tools-methods.png | app.js:691 (no `normalize('NFD')`) |
| 18 | minor | offline single file | Pick Noto Nastaliq, Amiri, Tiro or Kalam in the Desk | The chosen font renders | The build strips fonts.css, so these silently fall back to device fonts (no font-face loaded). Urdu/Arabic RTL direction still switches correctly. | tools-file-home.png | build_offline.py:9 |
| 19 | minor | #/money | Income -50000 or hours 0 | Validation | Shows hourly rate ₹-581 and quote ₹-6,500. Hours of 0 are silently treated as 1. | tools-money.png | app.js:908 |
| 20 | minor | routing | Open #/guides?xyz or an unknown route | "Not found" notice | Silently shows the first guide or Home | — | app.js:100, 836 |
| 21 | minor | desk, beats, readroom, money, me | Check form labels | Every control has a label | Desk textarea, logline l1-l4 (the `<label>`s have no `for`), beat textareas, readroom selects, money inputs (cInc, cCost, cHrs, pHrs, pBuf, pUse, iMe…) and Me settings (mname, mread, mwrap) have no programmatic label; several rely on placeholders | — | app.js:526-531, 601, 720-724 |
| 22 | minor | all routes | Tab from the top of #/desk | Skip link to the main content | No skip link: 38 sidebar links before the first Desk control. Focus rings are visible throughout. | tools-focus-desk.png | index.html:374-386 |
| 23 | minor | deploy | Compare live files with the local source | Same files | Live `data-lang-lens.js` (microdrama lens wording) and `index.html` differ from local. The latest local edit isn't deployed. | — | — |
| 24 | polish | #/money, #/arabic | Section jump tabs | Buttons | `<a href="javascript:void 0">` anchors | — | app.js:853, 1197 |
| 25 | polish | #/desk | Empty screenplay; or Stand-up joke template on an empty page | Correct counts | Empty screenplay shows "~1 page(s) ≈ 1 min". The joke template's labels count as "10 words · 0.1 min". | tools-desk-standup.png | app.js:567-569 |
| 26 | polish | Logline builder | Fill only "but" and "or else" | Partial logline or a hint | Output stays blank with no hint | — | app.js:577 |
| 27 | polish | Lens | Long draft | — | "Sentence-final words" covers only the first 8 sentences and doesn't say so | — | app.js:1066 |
| 28 | polish | /KagazQalamDawaat-offline.html | Download | Served as a .html file | 301 to the lower-case `/kagazqalamdawaat-offline` (Netlify pretty URLs). "Save as" may drop the .html extension. There is no in-app link to the offline file. | — | Netlify pretty-URL setting |
| 29 | polish | Prose & Poetry / Creative tracks | Kavita Kosh links | https | `http://kavitakosh.org/...` | — | data-mod-poetry.js / data-mod-creative.js |
| 30 | polish | offline | Reload while offline | Clean console | A console error on every load from Netlify's HUD script (not cacheable) | — | Netlify injection |
| 31 | polish | manifest | — | Separate "any" and "maskable" icons | The 512 icon uses `"purpose": "any maskable"` | — | manifest.webmanifest |
| 32 | polish | global | Look for a site-wide search box | Global search | None exists. Only per-page search plus Saathi, which works as search. | — | — |
| 33 | polish | #/writers | Open the Premchand modal | "Learn from them in the app" links | None for Premchand (only some writers have `m` links) | tools-writer-modal.png | data-writers*.js |

## Broken-link list

- **Internal:** I collected 62 unique `#/…` links from every view, every track (with all details opened), every guide id, and all `#/` strings in the KK data, which covers modal, Saathi path and intent links. All 62 point to known routes. All 46 Saathi intent links, 63 path-step links and 70 Methods "go" links are valid. Every route renders content. #/weekly is a deliberate short empty state ("create your plan").
- **External:** 579 unique URLs, not fetched. None are malformed. Notes:
  - `javascript:void 0` is used as an href (#24).
  - Two `http://kavitakosh.org` links (#29).
  - Wikipedia links ending in ")" are valid.
- Read & Watch Room: every Form and Language filter option returns at least one result. Talks: the tab counts add up (53).

## Accessibility notes

- No images without alt. No buttons or links without an accessible name, except the Language Lens track page, where the 51 flagged "fix-it" (A/B) and quiz option buttons do contain text.
- Clickable divs aren't keyboard-reachable (#6). Labels are missing (#21). There's no skip link (#22). The Saathi dialog doesn't close on Esc and has no focus trap (#13).
- Focus rings are visible on every stop of the Desk Tab sequence.
- Contrast: the night and paper themes passed spot checks on Desk, Methods and Read & Watch body text, muted text, chips and nav. The only failures were the Rasa wheel labels (#16). The gold active tab passes; it's a gradient, so a naive checker would flag it falsely.
- RTL: choosing Nastaliq or Amiri sets `dir=rtl`, and switching back resets it to `auto`. Mixed Urdu and English text is laid out correctly.

## Performance

| Measure | Result |
|---|---|
| Cold load, desktop, unthrottled | FCP 176–388 ms, DOMContentLoaded about 1.1 s, load about 1.15 s, desk h1 at about 0.85 s |
| Cold load, throttled 4G | Desk h1 at 6.5 s (#5) |
| Scripts | 50 JS files, 3,304 KB decoded / 1,019 KB transferred. Largest: app.js 150 KB, data3.js 145 KB, data-mod-micro.js 140 KB. Fonts: 2 files, 43 KB on first view. |
| Total first-load transfer | About 1.18 MB |
| Route render times (go()) | Writers 43 ms, Read room 37 ms, Methods 29 ms, Library 21 ms. With the next paint, everything is under 130 ms. No page takes more than 1 s. |
| Language Lens speed | Normal text 0.2–0.7 ms. A 5,109-word draft takes 4–10 ms per format. A single 6,000-word sentence takes 5 ms. Typing on a 5k-word draft feels instant (16 chars in 42 ms). |
| Offline single-file build | 3.75 MB, opens from file:// in about 0.7 s. All 21 sections tested render, and Lens and Saathi work. |

## What worked well

- **Desk modes:** all three work. The screenplay preview classifies sluglines, action, character, parenthetical, dialogue and transitions correctly. The joke template inserts properly.
- **Desk controls:** font size is clamped to 13–30 px and line spacing applies. Fonts, size and spacing persist. Download produces `kqd-<mode>-<date>.txt/.fountain`. Clear asks for confirmation.
- **Desk side tools:** the logline builder, idea spark (with a random genre) and all 9 rasas work.
- **Language Lens:** handles empty and whitespace-only text gracefully and escapes HTML. It reports the Hindi–English mix percentage, flags stock "AI" phrases, and is very fast.
- **Beat Board:** all 10 structures load, and every example fills every beat with no empty lines. Title and beats persist, and the text export is correct.
- **Research filters:**
  - Methods: level filter counts are 25/32/13 and add up to 70; the kind tabs work.
  - Read & Watch Room: filters combine correctly.
  - Writers: the quick-pick buttons work, as does `#/writers?q=`.
  - History: the tabs add up (14 + 19 + 4 = 37).
  - Guides: all 9 ids work, including psych.
- **Money Desk:** the calculator and the GST invoice (CGST/SGST split and total) work.
- **PWA:** the service worker registers (kqd-v16, 90 files cached). After going offline, all 11 routes I tried reload correctly with fonts.
- **Saathi:** answers well on linguistics, copyright, podcasts, haiku, Arabic, offline use, Hindi names and gibberish. All of its link targets exist.

## UX suggestions

1. Fix the Netlify badge overlap first (#1). It hides the app's main help feature.
2. Make the Lens format follow the Desk mode, re-run the check when the format changes, and on tablet put the Lens results next to the text or make the textarea shorter. On iPad the Lens panel sits below a 1,250 px textarea.
3. Add a global search, either a top-bar box that reuses `qsSearch`, or a "Search everything" entry in Saathi. Share the `QS_ALIAS` mapping and accent-insensitive matching with all page searches.
4. Bundle or lazy-load the module data. Load track data only when that track opens, so first paint on mobile networks is faster.
5. Add Beat Board drag-to-reorder and live progress. Make "Start from this" copy the example's beat as a scaffold.
6. Flush saves on `pagehide`, and show a "Saved" indicator on the Desk.
7. Add an in-app "Download offline copy" link, with a `download="KagazQalamDawaat-offline.html"` attribute so the file keeps its extension.
