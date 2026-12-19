# Kagaz Qalam Dawaat: how to launch it and how to earn from it

## 1. What makes it different (your positioning)

Most writing apps are Western and cover one format (novel *or* screenplay). Kagaz Qalam Dawaat is:

- **India + global, commercial + art.** It has an "Indian lens" and a "Global lens" in every lesson. Rasa theory sits next to Save the Cat, and the masala interval sits next to the three-act structure.
- **Every format in one place.** Fiction, feature film, TV and OTT series, audio series and micro-drama, documentary, short film and stand-up.
- **Offline first.** No login, no data cost, and nothing is sent to a server. This suits Tier-2 and Tier-3 India, students and privacy-minded writers.
- **A wall calendar.** The planner prints a PDF calendar with a must-study work for every week. It gives people something physical, and they share photos of it.

One-line pitch: *"Kagaz Qalam Dawaat: the free, offline writing school for India's next storytellers. Story, screen, stage and stand-up."*

## 2. Launch plan

### Week 0–1: get it online (free)
| Step | Where | Cost |
|---|---|---|
| Host the `kathakaar/` folder as a website (PWA: installable and offline) | **Netlify**, **GitHub Pages** or **Cloudflare Pages** | Free |
| Custom domain (check availability, e.g. kagazqalamdawaat.in / qalamdawaat.app) | Any registrar | about ₹800–1,500 a year |
| Give out the single file `KagazQalamDawaat-offline.html` | WhatsApp, Telegram, email, USB for colleges | Free |
| Check the name: search trademarks for "Kagaz Qalam Dawaat" before branding heavily | ipindia.gov.in (TM search) | Free |

### Week 2–4: app stores
- **Android (Google Play):** wrap the PWA as a Trusted Web Activity using **PWABuilder** (pwabuilder.com) or Google's **Bubblewrap**. The Play Console has a one-time US$25 fee.
- **iOS (App Store):** use PWABuilder's iOS package or **Capacitor**. Apple charges US$99 a year, and its review asks for real native value, so add notifications or a widget first.
- **Windows:** PWABuilder, then the Microsoft Store.

### Month 1–3: get the first 1,000 writers
1. **Instagram Reels and YouTube Shorts.** You already know faceless reels from Zero Job Update. Ideas: "9 rasas every screenwriter must know", "the interval bang, explained", "write a logline in 30 seconds", and "my wall calendar for 2027". Run it as a separate page, not the jobs page.
2. **Colleges.** Contact mass-communication, film and English departments, plus college fests. Offer a free "30-day writing challenge" built on the planner.
3. **Communities.** Use writing and screenwriting subreddits, Indian filmmaker Facebook and Discord groups, Pratilipi writer groups, open-mic organisers (they can share the stand-up track) and LinkedIn.
4. **Product Hunt launch** for global reach. Use the calendar export as the hero GIF.
5. **Lead magnet.** A free "2027 Writer's Wall Calendar" PDF, in exchange for an email or Instagram follow.
6. **Events.** Industry gatherings like Film Bazaar (Goa), MIFF, lit fests (JLF, Kala Ghoda) and comedy club open mics. Hand out QR stickers there.

### What to measure
Plan-creation rate, calendars exported, 7-day and 30-day return rate, lessons completed per user, and sprints per week.

## 3. How to earn (in order of effort)

| # | Model | How | Typical price (India) |
|---|---|---|---|
| 1 | **Affiliate links** | Amazon Associates India and other book affiliates on the paid books in the Library. Label them clearly. | 1–10% per sale |
| 2 | **Templates store** | Pitch deck, series bible, documentary treatment, festival tracker and stand-up set-list templates (Notion, Docs, PDF). Sell on Gumroad, Instamojo or Topmate. | ₹99–499 |
| 3 | **Printed products** | Print-on-demand wall calendars, writer's journals and Rasa Wheel posters. | ₹299–799 |
| 4 | **Kagaz Qalam Dawaat Pro (freemium)** | Keep the core free. Pro adds cloud sync across devices, extra tracks (lyrics, ad copy, YouTube scripting, podcasts, more regional-language UI), certificates and AI feedback on exercises. | ₹149–199 a month / ₹999–1,499 a year |
| 5 | **Cohort challenges** | "30-Day Short Film Script", "Tight 5 in 21 days". App plan plus weekly live Zoom and peer review. | ₹999–4,999 per seat |
| 6 | **Feedback marketplace** | Connect writers with verified readers and mentors for script coverage. You take a commission. | 15–25% commission |
| 7 | **B2B and education licences** | Licence it to colleges, film schools, coaching institutes and NGOs. Offer white-label versions with their logo and dashboards. | ₹25k–2L a year per institution |
| 8 | **Sponsored contests and hiring pipeline** | Audio-series apps, OTT platforms, production houses and writing-software brands sponsor contests to find writers. | Per-contest sponsorship |
| 9 | **Content revenue** | YouTube ads, sponsored reels and a newsletter (Substack/Beehiiv) built around the app's lessons. | Varies |

**Payments:** in India, Razorpay or Cashfree (UPI is essential). Globally, Stripe or Lemon Squeezy. Inside the Play Store and App Store you must use the stores' own billing for digital Pro features.

**Suggested path:** start with 1–3 in month 1 (no code needed). Add 5 once you have about 1,000 active users. Build 4 (Pro) and 7 (B2B) once you see retention.

## 4. Legal and trust checklist
- Privacy policy: data stays on the device. Say this proudly; it is a selling point.
- Don't upload copyrighted scripts or books. The app only **links** to legal free sources (BBC Writers, Script Slug, public-domain texts and so on).
- Mark affiliate links. Credit quotes and sources.
- If you add accounts or cloud sync later, follow India's DPDP Act (consent, deletion on request).

## 5. Product roadmap ideas
1. Hindi, Gujarati and other regional UI (big differentiator)
2. Optional cloud sync and accounts
3. Community wall: share sprints, peer feedback, weekly contest
4. AI writing coach (feedback on loglines and scenes) as a Pro feature
5. More tracks: lyric writing, ad and copywriting, YouTube and podcast scripting, game narrative, children's books
6. Push reminders and daily streak notifications (native app wrapper)
