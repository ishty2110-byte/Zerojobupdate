# Kagaz Qalam Dawaat (काग़ज़ क़लम दवात · کاغذ قلم دوات): a self-paced writers' school (offline app)

*Kagaz Qalam Dawaat* is Urdu for paper, pen and ink. The logo is a folded page (kagaz), one tapered calligraphy stroke (qalam), and a gold ring with an ink centre (the dawaat seen from above, which is also the nukta dot of क़ and ग़).

An offline, interactive app for learning professional writing. It covers story and fiction, film screenplays, TV and web series, documentary, short film, stand-up comedy and Indian story craft, with Indian and global examples throughout.

## Use it
- **Live:** https://kathakaar-writers-school.netlify.app (installable; works offline after the first visit)
- **No internet, no install:** open `KagazQalamDawaat-offline.html` in any browser. It's a single file you can share on WhatsApp, email or USB.
- **Installable app (PWA):** host this folder on Netlify, GitHub Pages or Cloudflare Pages. Then use "Install app" or "Add to Home screen". After the first visit it works offline.

## Features
- **7 learning tracks, 57 lessons.** Each lesson has a core idea, an Indian lens, a global lens and a hands-on exercise that saves as you type.
- **Genre Lab:** 20 genres, each with its conventions, core rasa, Indian and global examples, and prompts.
- **Library:** about 70 books, scripts, courses, YouTube channels and podcasts. You can filter by free or paid, India or global, type and track.
- **Must-Study Works:** about 100 best-selling and landmark books, films, series, documentaries, shorts and stand-up specials, with a checklist.
- **Plan & Wall Calendar:** set a goal, tracks and a schedule, and the app builds a week-by-week plan. Export it as a **printable wall-calendar PDF** (a poster page plus one page per month) or as an `.ics` file for your phone or Google Calendar.
- **Weekly Tasks:** daily checkboxes, a weekly creative challenge and the works of the week.
- **Tests & Sprints:** quizzes for every track, plus timed creative sprints that you score against a 5-point rubric.
- **Writing Desk:** prose, screenplay (with Fountain-style formatted preview) and stand-up modes. It also has a logline builder, an idea spark and a Rasa Wheel.
- **Beat Board:** 10 structures to plan on: Three-Act, Save the Cat, Hero's Journey, Story Circle, Kishōtenketsu, Indian Masala (Interval), Freytag, Documentary, Stand-up Set and Short Film.
- **English / हिन्दी:** switch the whole interface and all training (lessons, genres, quizzes, challenges, prompts, do's and don'ts, forms, guides) to Hindi from the sidebar or Settings. The research library stays in English for now.
- **Forms Academy:** 35 bilingual training modules covering academic, journalism, professional and creative forms of writing.
- **Career & Craft Guides:** story grammar, approaches to writing, beating writer's obstacles, earning, finding Indian and international clients, copyright and registration, research methods, and courses in India and abroad.
- **Conferences, Lectures & Podcasts:** SWA India, Indian and world literary festivals, screenwriting lectures, Nobel lectures, interview archives and free writing podcasts, all with links.
- **Research library:** Methods Atlas, Read & Watch Room, History of Storytelling, Writers of the World, Do's & Don'ts.
- **Gamification:** XP, levels (Shishya to Maha-Kathakaar), streaks and badges, plus a portfolio, backup and restore, and light and dark themes.

## Files
`index.html` (UI + styles) · `data.js` (tracks and core content) · `data2.js` (research library) · `data3.js` (forms, guides, talks; bilingual) · `data-hi.js` (Hindi training content) · `i18n.js` (Hindi interface strings) · `app.js` (logic) · `sw.js` + `manifest.webmanifest` + `icon.svg` (offline/PWA) · `build_offline.py` (rebuilds the single-file version) · `LAUNCH_AND_EARN.md` (go-to-market and monetisation)

To edit content, change the data files, then run `python3 build_offline.py`.
