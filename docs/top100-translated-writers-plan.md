# Plan: Top 100 most-translated writers (India) and Top 100 (world)

Status: planned for later, to be run with research agents. Nothing built yet.

## What the user gets

Two new reference lists in the Research section, with search and filters, in English and Hindi:

1. **India 100:** Hindi, Urdu and other Indian languages, writers and poets whose work has been translated into many languages.
2. **World 100:** writers from every other language whose work has been translated widely.

Each entry:
- name (in Latin script and Devanagari), years, language, form (poet, novelist, playwright, screenwriter…);
- 2–3 key works, with the year of first publication;
- "translated into": roughly how many languages, with a source;
- **where to read it**: a free legal link first (Gutenberg, Kavita Kosh, Hindwi, Rekhta, Internet Archive, Wikisource, National Digital Library of India), then a paid edition;
- one line on what a writer can learn from them, linked to the matching module;
- a link to their life story in Writers of the World, if they're already there.

## How "most translated" is measured

No single ranking is reliable, so each writer gets a score from several signals, and the lists say this plainly:

- **UNESCO Index Translationum** (translation counts, though it stops around 2009–2010 and undercounts India).
- **Number of language editions** on Wikidata / WorldCat for their main work.
- **Major honours** that usually lead to translation: Nobel, Booker International, Jnanpith, Sahitya Akademi, Sahitya Akademi translation prizes.
- **Indian publishers' translation catalogues**: Sahitya Akademi, National Book Trust (NBT), Penguin Modern Classics, Katha.
- For India: a balance rule so the list isn't only Hindi and Bengali. A minimum number of writers per major language family (Indo-Aryan, Dravidian, Urdu, northeast and tribal languages), and both classical and modern writers.

## Agent workflow (when we run it)

1. **Agent A (India) and Agent B (world)** each build a long list of about 150 candidates with sources for each signal.
2. Each trims to 100 using the score and the balance rules, and lists who was cut and why.
3. **Agent C (fact-checker)** checks every name, date, work and "translated into" figure, and every link (free links must be legal and must work).
4. I merge the results into `data-top100.js`, add Hindi, link to modules and Writers of the World, test, and send a preview.

## Already in the app (to reuse)

- Writers of the World already has 197 life stories (including Bukowski's generation, the Hungry Generation, and Neeraj, Kunwar Narain, Rahat Indori and Munawwar Rana). Many of the 200 will overlap, so those entries link across instead of repeating.
- The Read & Watch Room and free libraries list already hold many of the free links.

## Care points

- Translation counts are estimates. The app will say "about" and cite where each number comes from.
- Copyright: we link to the works and never copy them. Only public-domain texts are linked in full.
- Living writers: only published facts, nothing personal.
