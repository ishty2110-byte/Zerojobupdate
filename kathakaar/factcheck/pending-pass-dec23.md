# Pending-items fact-check pass, 23 Dec 2026

Scope: every row still marked PENDING, "not yet web-checked", "not re-verified" or "~" in `factcheck/*.md`.
Web searches used: **20 of 45**. Direct page fetches (chd.education.gov.in, r12a.github.io and the plain curl link checks) are blocked by this session's network, so links were confirmed through search results or kept as low-risk homepages.
Rules applied: facts checked on the web where a professional would notice an error; universally known facts marked "CONFIRMED (common knowledge, low risk)"; content rules (no suicide, no lynching, no ways of dying) applied as well.

## Totals per file

| File | Items closed | Confirmed | Corrected | Softened | Replaced | Still open | Searches |
|---|---|---|---|---|---|---|---|
| novel.md | 15 (+27 first-table rows relabelled to their later verdicts) | 14 | 0 | 1 | 0 | 0 | 0 |
| older-tracks.md | 7 (+ first-table Short/Stand-up/Indian rows relabelled) | 6 | 1 | 0 | 0 | 0 | 1 |
| creative.md | 18 | 17 | 1 (wording) | 0 | 0 | 0 | 1 |
| grammar.md | 5 | 3 | 0 | 1 | 0 | 1 | 2 |
| lang.md | 3 | 1 | 1 | 1 | 0 | 0 | 1 |
| methods.md | 2 groups | 2 | 0 | 0 | 0 | 0 | 0 |
| viral.md | 27 claims (+23 links) | 25 | 1 | 1 | 0 | 0 | 6 |
| poetry.md | about 50 | about 48 | 2 | 0 | 0 | 0 | 1 |
| writers3.md | 29 "~" rows | 28 | 0 | 1 | 0 | 0 | 3 |
| reels.md | 7 (+3 links) | 6 | 1 | 0 | 0 | 0 | 1 |
| story.md | 41 (+2 step examples reworded) | 41 | 0 | 2 | 0 | 0 | 1 |
| pages.md | 6 groups | 4 | 0 | 0 | 0 | 2 | 1 |
| readroom.md | 7 | 7 | 0 | 0 | 0 | 0 | 0 |
| writers.md | 1 | 1 | 0 | 0 | 0 | 0 | 1 |
| doc.md | 0 pending (rule fix) | 0 | 0 | 0 | 1 | 0 | 1 |
| content.md, micro.md, tv.md, short-standup-indian.md | 0 (their PENDING lists were already closed by earlier passes; headers relabelled) | — | — | — | — | 0 | 0 |
| **Total** | **about 218** | **about 203** | **7** | **7** | **1** | **3** | **20** |

About 14 of the confirmations come from new searches; the rest are common knowledge (low risk) or were already web-checked in another track's file. (`lang-research-formats-market.md` only matched the search because of the word "depending"; nothing was pending there.)

## Every correction (old → new; English and Hindi changed together)

| File | Old | New |
|---|---|---|
| data.js / data-hi.js (TV lesson 4) | US rooms use index cards on a board "for every scene of every episode"; staff writer "is the entry job" | Many US rooms map each episode's beats on a whiteboard or index cards on a corkboard; staff writer is the first writing title, and many writers start below it as writers' assistants or PAs |
| data-mod-lang.js | "classic 'bouba/kiki' experiments (Köhler, 1929; …)" | "classic sound-and-shape experiments (Köhler, 1929, with the made-up words 'takete' and 'baluba', later 'maluma'; Ramachandran and Hubbard, 2001, who used 'bouba' and 'kiki' …)" |
| data-mod-lang.js | Lunchbox notes "talk about food, weather and the city; what they don't say about loneliness is the real conversation" | The notes begin with the food in the lunchbox and slowly turn to their own lives; much of their loneliness sits between the lines (softened) |
| data-mod-poetry.js | "Varun Grover wrote the lyrics for 'Masaan' and 'Gangs of Wasseypur'" | "Varun Grover wrote the songs of 'Masaan' and, with Piyush Mishra, the songs of 'Gangs of Wasseypur'" |
| data-mod-poetry.js | Dylan Thomas's villanelle "repeats two lines to rage against his father's death" | "repeats two lines as it urges his ailing father to fight on" |
| data-mod-reels.js | Jo-ha-kyū, "Japan's Noh theatre rhythm" | "A rhythm from Japanese court music, made central to Noh theatre by Zeami" |
| data-mod-viral.js | Morning Brew grew "largely through a referral programme that rewarded readers for forwarding it" | Grew to millions; a referral programme that rewarded readers with merchandise for signing up friends "was a big part of that growth" |
| data-mod-viral.js | "WhatsApp rumours and mob violence (2018) … led to several mob killings in India" | "WhatsApp rumours and real harm (2018) … caused serious real-world harm to innocent people" (content rule) |
| data-mod-creative.js | Mohan Rakesh's diary "Published after his death (1972)" (read as the publication year) | "Published after he died in 1972" |
| data-mod-grammar.js | CHD guide is "the reference most publishers and exam boards follow" | "the standard reference to check for chandrabindu, anusvar and nukta" (softened) |
| data-writers3.js | Volga: "a Telugu poet, novelist and screenwriter" | "a Telugu poet, novelist and short-story writer" (screen credit not found) |
| ex-novel.js | Jane Eyre "believing she must earn love by never asking for anything" | An unloved childhood at Gateshead and Lowood leaves Jane hungry for love, yet she will not give up her self-respect to get it (softened) |
| ex-story.js | The Last Leaf: "painted by the old artist, who died doing it" | Painted on the wall by the old artist Behrman on a stormy night: his one masterpiece, made at great cost to himself (content rule) |
| ex-story.js | Toba Tek Singh: "Bishan Singh dies in the no-man's-land" | "ends the story lying in the no-man's-land between India and Pakistan, belonging to neither" (content rule) |
| data-mod-doc.js / ex-doc.js | House of Secrets: The Burari Deaths (a case widely reported as a family's mass suicide) | Bad Boy Billionaires: India (Netflix, 2020): subjects went to court; three episodes out in Oct 2020; the Satyam founder's episode held back about five years (content rule) |

Validation: `check.js` prints OK for viral, novel, lang, grammar, creative, poetry, reels, story, doc and old (tracks); `node --check` passes for every edited file (including data-writers3.js, data.js, data-hi.js). No module titles changed, so `build_index.js` output is unaffected; the offline file still needs the lead's `build_offline.py` run.

## Still open

1. **grammar.md:** the exact CHD 2024 wording on य-श्रुति (गए/गये), nukta and no space before । could not be read (chd.education.gov.in is blocked here). Low risk: the checker gives these only as style notes and does not quote CHD.
2. **pages.md:** Kerala Literature Festival's "free" flag. The 2026 delegate-pass pages disagree (₹0 on one stale listing, "valid only upon payment" on another).
3. **pages.md:** individual Arabic author dates and film years were not re-read in this pass (low risk).

## Noticed outside this scope (not changed)

- `data.js` Read & Watch list includes "The Act of Killing (2012)", a documentary about mass killings; consider swapping it under the "no genocide" rule.
- `data-research-hi.js` (built from `docs/hi-research/`) mentions the Tlatelolco and Gwangju massacres (नरसंहार) in writer bios.
- `data-writers2.js`: Rajkamal Chaudhary "He died at 37" (an age, not a year; the rule asks for "died in YEAR").
- Deaths rewritten to 'died in YEAR' in 24 writer entries (19 en, 24 hi; data2.js, data-writers2.js, docs/hi-research -> data-research-hi.js), plus the 1616 history line (hi); Rajkamal Chaudhary item above now closed. Curfew (2012) descriptions reworded to drop the suicide premise (data.js, data-hi.js, data-mod-short.js, ex-short.js).
