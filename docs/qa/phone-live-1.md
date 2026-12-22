# Phone QA on the live app (round 1): opening, navigation, sound, offline, look

Site tested: https://kagaz-qalam-dawaat.netlify.app (live, service worker cache `kqd-v31`), 22 Dec 2026.
I only tested and reported. I did not change, commit or deploy anything.

**Phones emulated in Playwright Chromium.** Each used its real viewport, deviceScaleFactor, touch and mobile UA:

| Phone | Viewport | Scale |
|---|---|---|
| Pixel 7 | 412×839 | ×2.625 |
| Android | 360×740 | ×3 |
| Galaxy S9+ | 320×658 | ×4.5 |
| iPhone 13 | 390×664 | ×3 |
| iPhone SE | 320×568 | ×2 |
| Pixel 7 landscape | 863×360 | ×2.625 |

- **Languages:** phone language `en-IN` and `hi-IN`.
- **Audio:** music was checked two ways. One browser had autoplay allowed and hooks on `HTMLMediaElement.play` and `AudioBufferSourceNode.start`. The other used the default policy, so autoplay was blocked.
- **Slow 4G:** CDP throttle at 1.6 Mbps down and 150 ms latency.
- **Safari caveat:** WebKit was not available. iPhone results are Chromium with iPhone metrics, and the findings marked *(Safari may differ)* need a real iPhone.

Screenshots are in `/tmp/claude-0/s/942029843492/scratchpad/phone-qa/1/` (shortened to `…/1/` below). The test scripts (`lib.js first.js sync.js slow.js nav.js sounds.js offline.js look.js sticky.js`) are in the same folder.

---

## Findings by severity

### Blocker
None. On every phone and in both languages the app opens, plays its opening, welcomes the user, navigates and works offline.

### Major

**M1. The top bar scrolls away on every page, so the menu and language switch are lost after one screen.**
- **Phones:** all, en and hi.
- **Steps:** open `#/library`, `#/track/novel?m=3` or Home and scroll down past one screen.
- **What happened:** `.topbar` is `position:sticky; top:0`, but `html,body{height:100%}` (index.html line 33) makes the body exactly one screen tall. The sticky bar is released when the body box ends. At `scrollY 800` on Pixel 7 the bar sits at `top:-26`. On the deep link to novel module 4, the bar's bottom is at -552 to -1018 px.
- **What it means for the user:** on a long lesson, they must scroll all the way back up to reach ☰, EN/हि or XP. Real Safari behaves the same way.
- **Expected:** the bar stays pinned. Likely fix: `min-height:100%` instead of `height:100%` on body.
- **Screenshots:** `…/1/nav-iphonese-en-IN-deeplink-novel-m3.png`, `…/1/nav-pixel7-en-IN-deeplink-novel-m3.png`, `…/1/nav-galaxys9-hi-IN-home-bottom.png`

**M2. The "Powered by Netlify" badge sits on top of everything, including the opening, the welcome box and the menu.**
- **Phones:** all, en and hi.
- **What happened:** Netlify injects a 201×64 px badge in an iframe (`#nl-badge-frame`) at the bottom right, with `z-index:2147483645`. It is not in the repo; only the print CSS mentions it. The badge has no close button. It shows over:
  - the logo opening, on every frame;
  - the welcome box, where on iPhone SE it covers the "Close" button;
  - the open menu, covering the last menu items;
  - the bottom-right of every page, together with Qalam Saathi.
- It is absent offline.
- **Expected:** no third-party badge over the brand opening and dialogs. Check the Netlify project or plan setting that adds the badge. If it has to stay, leave room for it (see M4).
- **Screenshots:** `…/1/first-pixel7-en-IN-a-hit.png`, `…/1/first-iphonese-hi-IN-e-welcome.png`, `…/1/nav-iphonese-en-IN-menu.png`

**M3. The "tap to skip" hint is hidden under the Netlify badge during the opening.**
- **Phones:** all phones, en and hi, portrait and landscape.
- **What happened:** `.kq-skip` sits at `bottom:18px; right:20px` (index.html line 261), which is exactly the badge's area. In none of the 40 opening screenshots is "tap to skip" / "छोड़ने के लिए टैप करें" visible. A tap on that corner hits the Netlify link, not the skip.
- **Skipping itself works:** a tap anywhere else at 1.5 s closed the opening, faded the music (`pause` logged), and showed the welcome box about 1.0 s later.
- **Screenshots:** `…/1/first-iphone13-en-IN-c-name.png`, `…/1/blocked-iphone13-hi-IN-hint.png`, `…/1/skip-android360-en.png`

**M4. Qalam Saathi floats above the welcome box, the menu, and the end of pages.**
- **Phones:** all, en and hi.
- **What happened:**
  - **Above dialogs and menu:** `#qsBtn` has `z-index:60`, but `.modal` is 50 and `.side` is 40, so the button sits above dialogs and the menu.
    - On iPhone SE and Galaxy S9+ (320 px wide), it covers the welcome box's "Close" button and the right edge of the open menu, including the "0%" column.
    - In landscape it shows the full English "Qalam Saathi" label over the welcome box, even with a Hindi phone.
  - **At the end of pages:** main has `padding-bottom:80px` on phones, but the Saathi button occupies 68–126 px from the bottom and the badge covers the lowest 64 px. Scrolled fully down:
    - On Home, the last card ("Works offline … Settings" link) stays under the button on every phone. On Galaxy S9+ the "सेटिंग्स" link itself is covered.
    - On the Compass, an answer option ("फ़िल्म, टीवी, OTT या ऑडियो…") sits under the button.
- **Expected:** the button sits below dialogs and menu, or hides while they are open. Pages get about 140 px of bottom padding on phones.
- **Screenshots:** `…/1/first-iphonese-hi-IN-e-welcome.png`, `…/1/landscape-pixel7-hi-welcome.png`, `…/1/nav-galaxys9-hi-IN-home-bottom.png`, `…/1/first-galaxys9-hi-IN-g-compass-later.png`

**M5. On slow 4G, a new user waits about 15 s before they can type their name.**
- **Phones:** Pixel 7 en-IN and Android 360 hi-IN, at 1.6 Mbps and 150 ms latency.

| Step | Time |
|---|---|
| Splash (logo + "Opening your writing school… Wi-Fi is best", in the right language) | 0.35–0.45 s (good) |
| `DOMContentLoaded` | 8.2 s (≈1.78 MB of scripts before the app can run) |
| Opening starts | 8.4–9.2 s |
| Welcome box | 15.3–15.6 s |

- During the 8 s splash, the ☰ and EN/हि buttons are already drawn but do nothing.
- The service worker finished caching at about 16 s. Chromium's page throttle does not slow service-worker fetches, so real 4G caching will take longer.
- This matches the known open item "slow first load on 4G". The opening adds about 6–7 s on top of the load; the user can skip it, but the skip hint is hidden (M3).
- **Screenshots:** `…/1/slow4g-android360-hi-IN-splash.png`, `…/1/slow4g-android360-hi-IN-intro.png`, `…/1/slow4g-android360-hi-IN-welcome.png`

### Minor

**m1. The toast becomes a narrow round blob on phones and cuts off its own text.**
- **Phones:** all phones; worst at 320–360 px, en and hi.
- **What happened:** `.toast{left:50%; transform:translateX(-50%); border-radius:999px}` has no width, so it shrink-wraps to half the screen. Long messages wrap to 3–5 lines inside a pill radius and the corners clip text, e.g. "Saving the app for offline use… (Wi-Fi is best)." and "✓ ऑफ़लाइन तैयार — अब ऐप…". The toast also sits at `bottom:80px`, next to the Saathi button.
- **Expected:** `width:max-content; max-width:calc(100vw - 32px)` and a smaller radius for multi-line text.
- **Screenshots:** `…/1/return-iphonese-en-IN-home.png`, `…/1/return-android360-hi-IN-home.png`, `…/1/nav-galaxys9-hi-IN-home-bottom.png`

**m2. With a Hindi phone, the first-visit opening is in English.**
- **Phones:** all phones, hi-IN, first visit.
- **What happened:** the splash and the welcome box follow the phone language and appear in Hindi. The opening in between still says "WRITING TECHNIQUES PLATFORM", "Once upon a ti…", "♪ Tap for sound" and "tap to skip". `HI` comes only from saved `S.lang`, while the welcome box and splash guess from `navigator.language`.
- **Expected:** "किसी ज़माने में…", "काग़ज़ · क़लम · दवात" and the Hindi hints.
- **Screenshot:** `…/1/first-iphonese-hi-IN-d-once.png` (compare `…/1/first-iphonese-hi-IN-e-welcome.png`)

**m3. Choosing हिन्दी in the welcome box reloads the whole page.**
- **Phones:** all phones, hi-IN.
- **What happened:** `setLang()` reloads because the default saved language is en. The opening does not replay (good), but the "✓ Ready offline" confirmation toast never appears for these users. In all 5 hi-IN runs the toast was empty; in all 5 en-IN runs it appeared.
- **Expected:** Hindi users also see the offline-ready message.

**m4. In landscape, the opening crops the picture and pushes the name and "Once upon a time" below the screen, and the welcome box must be scrolled.**
- **Phone:** Pixel 7 landscape (863×360), hi-IN.
- **What happened:**
  - At 4.2 s only the emblem is visible; the name and the typed line fall off the bottom.
  - The welcome box is 315 px tall inside a 360 px screen with 397 px of content, so it scrolls. Its bottom edge clips the two main buttons, and the Saathi pill covers the name field.
- **Landscape Home is fine:** two-column hero, no horizontal overflow, and the menu works.
- **Screenshots:** `…/1/landscape-pixel7-hi-opening.png`, `…/1/landscape-pixel7-hi-welcome.png`, `…/1/landscape-pixel7-hi-home.png`, `…/1/landscape-pixel7-hi-menu.png`

**m5. Some tap targets are smaller than 40 px.** All are on phones; the app's own targets (menu, links, Saathi, lesson summaries) are 40 px or more.

| Element | Size | Where |
|---|---|---|
| EN / हि in the top bar | 32×36 | phones ≤400 px |
| EN / हि in the top bar | 40×36 | Pixel 7 |
| "All sparks →" / "सभी चिंगारियाँ →" | 70×19 | Home |
| Settings sound switch rows (label + 22 px checkbox) | 28 px tall | Settings |
| Volume slider | 16 px tall | Settings |
| "♪ Tap for sound" | 117×33 | opening |

- **Screenshots:** `…/1/sound-iphonese-hi-IN-settings.png`, `…/1/blocked-pixel7-en-IN-hint.png`

**m6. The top-bar name is cut off at 320 px.**
- **Phones:** iPhone SE and Galaxy S9+, en and hi.
- **What happened:** the name shows as "Kagaz Qalam Da…" (`<b>` scrollWidth > clientWidth). On iPhone 13, Pixel 7 and 360 px it shows as "Kagaz Qalam Dawa…" or in full. XP and 🔥 fit on every phone.
- **Screenshot:** `…/1/first-iphonese-en-IN-f-compass.png`

### Polish

- **p1.** The welcome box's own "Close" button stays in English on the Hindi box (`data-notr`), e.g. "Clos" peeking out under Saathi on iPhone SE hi. Closing it without choosing leaves `welcomed:false`, so the box returns next visit; that is probably intended.
- **p2.** On the Library page at 360 px in Hindi, the two small filter selects truncate their text ("मुफ़्…", "सभ"). Screenshot: `…/1/nav-android360-hi-IN-pageturn-midway.png`. Content agents may cover this in more depth.
- **p3.** The Saathi chips row scrolls sideways with no visible cue on phones; the third chip is cut at the edge. Screenshot: `…/1/nav-iphonese-en-IN-saathi-answer.png`
- **p4.** *(Safari may differ)* On a real iPhone, autoplay is always blocked, so "♪ Tap for sound" will appear on every first visit. WebAudio is unlocked on `pointerdown`, but older iOS only unlocks on `touchend`/`click`, so the first tap note may be silent there. `navigator.vibrate` is absent on iOS (the app already says so). The badge, sticky and toast findings come from CSS and will be the same on Safari.

---

## What I checked that works

**First visit (5 phones × en-IN/hi-IN)**
- **Opening:**
  - The loading splash is in the right language.
  - The opening waits for the picture, then plays `kqd-opening.mp3`.
  - Stars land on the music's own beats at currentTime 0.81 1.27 1.92 2.55 3.35 3.69 4.20 4.82 5.54, matching `CUTS` to 0.01 s.
  - Gold flashes come at 0.12 1.27 2.22 3.35; the name appears on the lift at 3.35; "Once upon a time…" types out by about 5.5 s.
  - The fade-out ends at 6.3 s, followed by the welcome box at about 9 s after load.
- **Welcome box:** it preselects English for en-IN and हिन्दी for hi-IN, and the name field works. "Find my writing path →" opens the Compass with "Namaste, Seema Rathod 🙏" / "नमस्ते…" and a correct Hindi Compass. No horizontal overflow on any phone and no page errors.
- **Blocked autoplay:** `play()` fails with `NotAllowedError`, the animation still runs, and "♪ Tap for sound" appears at the bottom left. Tapping it starts the music in step at 2.3 s; it does not skip the opening.

**Returning visit (new session, same storage)**
- Short opening with `kqd-mark.mp3`, visible about 2.8–3.4 s, then Home in the right language with no welcome box.

**Navigation**
- **Menu:**
  - ☰ opens a 280 px drawer, scrollable, with 43 links each ≥40 px tall.
  - A tap outside closes it.
  - Tapping a link navigates, closes the drawer and scrolls to the top.
- **History:** the page-turn leaf (`.kq-leaf`) appears on every turn. Back and forward follow history (writers → novel → library → novel).
- **Deep link `#/track/novel?m=3`:** opens module 4 at the right level (Beginner tab) and scrolls it into view, in en and hi.
- **Language:** the top-bar language switch reloads into the other language without replaying the opening.
- **Saathi:** opens and answers ("screenplay" / "पटकथा" → Writing Desk), fits the screen on all phones and closes with ✕.
- No horizontal overflow on Home or track pages at 320–412 px.

**Sounds (Pixel 7 en, iPhone SE hi)**
- **Taps and page turns:**
  - 10 taps play 10 sprite notes in melody order (0…7, 0, 1).
  - A menu link and an in-page link each play exactly one phrase and no tap note.
  - Five quick page turns played 5 phrases rotating 0,1,2,3,0, with no stacking and no tap notes.
- **Settings switches:**
  - "Soft melody" off → no phrase, and notes still play.
  - "Sound effects" off → silence.
  - "Vibration" off → no `navigator.vibrate` calls (3 calls when on).
  - Volume set to 0.3 persists.
  - "Opening music" off → a new session plays no music (the animation still runs) → turned back on, the sound logo plays again.
- **Persistence:** all four switches and the volume persist in a new tab.
- **Buttons:** "Try the sounds" works. "Play our theme" / "हमारी धुन सुनें" plays, switches to "■ Stop", suppresses page-turn phrases while playing, keeps playing across pages and stops on a second tap.

**Install and offline**
- **Manifest:**
  - name "Kagaz Qalam Dawaat — Self-Paced Writers' School", short name "Qalam Dawaat", `display:standalone`, theme and background #0B1430;
  - icons 192 and 512 "any" plus 512 maskable, all 200 and the right size;
  - apple-touch-icon present.
- **Service worker:** it registers, controls the page, and cache `kqd-v31` holds 115 entries.
- **Offline (`context.setOffline(true)`) after reload:**
  - Home opens with fonts and no broken images.
  - All 43 menu routes render in en and hi. Only `#/weekly` is short, but that is its normal "create your plan first" empty state, the same as online.
  - A deep link in a new tab opens with the sound logo from cache, and tap notes and phrases play.
  - `KagazQalamDawaat-offline.html` opens.
  - An uncached URL falls back to the app shell.

**Look**
- Hindi Devanagari renders cleanly, with nuqta, conjuncts and the Hindi fonts, in the dark and paper themes.
- The paper (Kagaz) theme reads well on Home, Settings, Story track and Compass. An automated text/background contrast scan found no text below 4.5:1 in the paper theme. In the dark theme the only hits were gold-gradient buttons the scan cannot read (a false positive); visually they are dark text on gold.
- Screenshots: `…/1/paper-*.png`, `…/1/first-*-f-compass.png`, `…/1/nav-*-menu.png`
