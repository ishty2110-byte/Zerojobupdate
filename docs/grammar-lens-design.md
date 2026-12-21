# Grammar Lens (व्याकरण-दृष्टि): design proposal

Status: proposal. Not built yet. The tatsam/tadbhav naming gap in Language Lens module 9 is already fixed.

## 1. What the app has today

| Where | What it covers | Gap |
|---|---|---|
| Creative Writing, Beginner module "Choosing your language" | The four kinds of Hindi words by origin (tatsam, tadbhav, deshaj, videshi) with examples and a quiz ("आग" = tadbhav) | Only one step; no practice; sankar (hybrid) words missing |
| Language Lens track (15 modules) | Linguistics for writers: given-new, speech acts, subtext, Labov, sound, foregrounding, free indirect style, aap/tum/tu, register and code-switching, dhvani, mind style, cognitive poetics, persuasion, humour, plain language | It's about *style*, not grammar. Module 9 said "everyday" instead of naming tadbhav (fixed) |
| Writing Desk analyser | Sentence length, endings, repeated words, negations, passive voice, Hindi–English mix, stock phrases | No grammar or spelling checks for Hindi; no Indian-English checks |
| "Story grammar" guide | Story structure (narrative grammar) | Not language grammar; the name can confuse |

**Conclusion:** writers get style and linguistics, but no practical grammar for either language. That is a
real gap for the app's main users (Hindi-first writers, and Indians writing English for clients).

## 2. Principle: grammar for writers, not for exams

Every topic follows the same five-part card, in Hindi and English side by side:
1. **The rule in one line.**
2. **Why a writer should care:** what it does to the reader (tone, speed, trust, character).
3. **Seen in real work:** one Hindi and one English example (Premchand, Renu, Nirmal Verma, Gulzar, ads, subtitles…).
4. **Common mistake → fix:** the error people actually make, and the corrected line.
5. **30-second check:** two quick questions, saved like the other quick checks.

The same idea is shown in both languages where it exists (active/passive = कर्तृवाच्य/कर्मवाच्य), so bilingual
writers learn one concept once.

## 3. Proposed track: Grammar Lens, 15 modules in 3 levels (like the other tracks)

**🌱 Beginner**
1. **Where words come from:** tatsam, tadbhav, deshaj, videshi and sankar (hybrid, e.g. रेलगाड़ी), and English
   Latin/Anglo-Saxon pairs (commence/begin). How each sets the voice. 40 tatsam↔tadbhav pairs as flip cards.
2. **Word order and emphasis:** Hindi SOV with flexible order ("मैंने खाना खाया" / "खाना मैंने खाया") vs English SVO; end-focus.
3. **Gender, number and agreement:** लिंग-वचन (दही, आत्मा, विषय…); ने-construction agreement with the object;
   English subject–verb agreement.
4. **Punctuation and dialogue:** पूर्ण विराम, अल्प विराम, quotation marks in Hindi; dialogue layout; English comma splices.
5. **Spelling that shows care:** अनुस्वार vs चंद्रबिंदु (आँख, not आंख), नुक़्ता (ज़/ज, फ़/फ) — and when Urdu-rich text needs it,
   common misspellings; English its/it's, their/there. Based on the Central Hindi Directorate's official standard.

**🔥 Advanced**
6. **ने, को, से, में, पर (कारक/परसर्ग):** the errors that make Hindi sound translated; English prepositions Indians get wrong ("discuss about").
7. **Tense and time in narrative:** था / रहा था / चुका था; flashbacks without confusion; English past perfect.
8. **Voice (वाच्य):** active, passive and impersonal ("मुझसे चला नहीं जाता") as expressive tools, not just rules.
9. **Sandhi and samas:** compression for poetry, titles and headlines (and when it becomes heavy).
10. **Muhavare, lokoktiyan and English idioms:** fresh use vs cliché; twisting an idiom for humour.

**👑 Professional**
11. **Respect in grammar:** आप/तुम/तू with their verb forms; English politeness (links to Language Lens module 8).
12. **Indian English: style or error?** "revert back", "do the needful", "years back", "cousin brother": when to
    correct them in client copy, when to keep them as a character's voice.
13. **The submission edit:** a grammar and spelling pass before sending to a publisher, OTT, client or contest.
14. **Translation grammar:** Hindi↔English pitfalls (gender, honorifics, word order, ने constructions, idioms).
15. **Breaking rules on purpose:** writers who bend grammar for effect (Vinod Kumar Shukla, Nirmal Verma,
    e e cummings, Cormac McCarthy's missing quotation marks) and how to do it deliberately.

## 4. Making it super user-friendly (integration)

- **Inside the Writing Desk, not a textbook.** A "Grammar check" button next to Language Lens:
  - *Hindi:* anusvar/chandrabindu list (आंख→आँख), nukta consistency (one draft mixing ज़रूर/जरूर), ने with
    intransitive verbs (common pattern list), long का/की/के chains, mixed "." and "।".
  - *English:* Indian-English list with a "style or error?" note, its/it's, passive, "very/really" count.
  - **Word-origin meter:** a colour bar showing how much of the draft is tatsam / tadbhav / Urdu-Persian / English,
    so writers *see* their register. Tap a highlighted word to see its pair (कार्य → काम) and swap it in one tap.
  - Each finding links to the exact Grammar Lens module ("Why? → Module 6").
  - Runs on the device, offline, like the current analyser. It never auto-corrects; it suggests.
- **Two-minute "Grammar snack"** in Weekly Tasks and as an optional Daily Spark: one flip card or one "fix the sentence".
- **Games:** tatsam↔tadbhav flip cards, "fix the line" (5 sentences, timer), gender quiz for tricky nouns.
- **Qalam Saathi** answers grammar questions ("तद्भव क्या है", "ने कब लगता है", "revert back sahi hai?") and points to the module.
- **Writer Compass:** students and professionals (Vidyarthi, Peshevar) get Grammar Lens in their starting path.
- **Naming:** rename the "Story grammar" guide to "Story structure (story grammar)" so it isn't confused with language grammar.

## 5. Sources to build from (to be checked module by module)

- Central Hindi Directorate, *Devanagari Lipi tatha Hindi Vartani ka Manakikaran* (official spelling standard, revised 2024):
  https://chd.education.gov.in/sites/default/files/devanagarilipiandhindivartanikamankikaran.pdf
- NCERT Hindi grammar (Vyakaran) classes 6–10 for shabd-bhed, karak, vachya, sandhi, samas.
- Kamta Prasad Guru, *Hindi Vyakaran* (classic reference); Rekhta/Hindwi for literary examples.
- For English: standard style guides (Oxford/Cambridge learner grammar), and published lists of Indian-English usages
  (treated as "style or error?", not as "wrong").

## 6. Build order (suggested)
1. Grammar Lens track, 15 modules, en+hi, with real examples and fact-check file.
2. Desk "Grammar check" + word-origin meter (needs a ~400-pair tatsam/tadbhav/Urdu list and a common-error list).
3. Games, snacks and Saathi answers.
