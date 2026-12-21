# Brief: Top 100 most-translated writers (India list and World list)

For the Kagaz Qalam Dawaat writing-school app (English + Hindi). Users are beginner-to-professional
writers, many reading in Hindi. The lists help them find famous, widely translated writers and **go and read
their work** — free and legal first.

## Output (one JSON file per list, valid JSON, UTF-8)

`docs/top100/india.json` or `docs/top100/world.json`: an array of exactly 100 objects, ranked best-first:

```json
{
  "rank": 1,
  "n": "Rabindranath Tagore",            // common English spelling
  "nh": "रवींद्रनाथ टैगोर",                 // name in Devanagari (Hindi spelling)
  "y": "1861–1941",
  "lang": "Bengali",                      // language(s) they wrote in
  "region": "Bengal, India",             // India list: state/region · World list: country
  "f": ["poet","novelist","playwright"],  // forms
  "w": [["Gitanjali","1910"],["Gora","1910"],["The Home and the World (Ghare Baire)","1916"]],  // 2–3 key works, first-publication year
  "tr": "100+",                           // about how many languages translated into: "20+", "50+", "100+", "200+"
  "trs": "source for the translation figure (short note + URL)",
  "hon": "Nobel Prize in Literature 1913", // biggest honour(s), or ""
  "why": ["One line: what a writer can learn from them (English)", "वही, सरल हिन्दी में"],
  "read": [["Gitanjali (English, free)","https://www.gutenberg.org/ebooks/7164","free"],
           ["Gitanjali (Hindi)","https://…","free"],
           ["Selected stories (Penguin)","https://…","paid"]],
  "mod": "poetry",                        // best matching app track id (list below)
  "wid": 37,                              // index in existing-writers.json if they are already in the app, else null
  "v": "src"                              // "src" = translation figure and key facts confirmed online; "known" = very well documented, not individually searched
}
```

Track ids for `mod`: story, novel, film, tv, doc, short, standup, indian, radio, micro, creative, poetry, copy, reels, viral, content, lang.

## How to choose and rank ("most translated")

No single ranking is reliable. Score each candidate on:
1. Number of languages their work is translated into (publisher statements, UNESCO Index Translationum
   — note it stops around 2009–2010 and undercounts India —, Wikipedia/Wikidata, major news, national academies).
2. Major honours that drive translation (Nobel, Booker International, Jnanpith, Sahitya Akademi, Sahitya Akademi
   translation prizes, Neustadt, Cervantes, etc.).
3. Lasting global readership and influence; presence in translation series (Sahitya Akademi, National Book
   Trust, Penguin Classics, Katha, Seagull, Tilted Axis, etc.).

**India list balance:** all Indian languages, not just Hindi/Bengali. Include Hindi, Urdu, Bengali, Tamil, Telugu,
Kannada, Malayalam, Marathi, Gujarati, Odia, Punjabi, Assamese, Sanskrit (classical), Kashmiri, Sindhi, Konkani,
Maithili, Manipuri/northeast and Indian-English writers. Classical (Kalidasa, Valmiki/Vyasa as traditions, Thiruvalluvar,
Kabir, Tulsidas, Mirabai) and modern; poets, novelists, playwrights, lyricists/screenwriters whose written work
is translated (e.g. Gulzar), and women writers fairly represented. The user specially values Hindi and Urdu.

**World list:** every language except Indian ones: English, French, Russian, German, Spanish, Portuguese, Italian,
Arabic, Persian, Turkish, Japanese, Chinese, Korean, Hebrew, Greek (ancient and modern), Latin, Swahili/African
languages, Nordic, Dutch, Polish, Czech, etc. Classical to contemporary; women writers fairly represented;
include children's and genre writers if they are among the most translated (e.g. Agatha Christie, Jules Verne,
Hans Christian Andersen, Astrid Lindgren, Paulo Coelho, J. K. Rowling).

## Reading links

- Free and legal first: Project Gutenberg, Wikisource, Internet Archive (public-domain or library lending), Kavita Kosh,
  Hindwi, Rekhta, National Digital Library of India, Sahitya Akademi/NBT pages, Standard Ebooks, Poetry Foundation,
  author or estate sites. Never link pirate sites. For living or in-copyright writers a free link may be an excerpt,
  an author page or a library page; then add a paid edition (publisher page or a major bookshop).
- Prefer a Hindi edition link too when one exists (for the Hindi readers).
- Links must be real: search to confirm the page exists. If you can't confirm a link, leave it out.

## Rules

- Facts must be verifiable. Search the web for every translation figure you give; keep the source in `trs`.
  If you can't find a figure, use a cautious band ("10+") and say "estimate" in `trs`, `v:"known"`.
- Hindi (`nh`, `why[1]`) in simple everyday Hindi, not Sanskritised.
- No long quotations from works. No personal details about living people beyond published facts.
- Also write `docs/top100/<list>-notes.md`: method, the long list (~150) with one-line reasons, **who was cut and why**,
  sources used, and anything uncertain.
