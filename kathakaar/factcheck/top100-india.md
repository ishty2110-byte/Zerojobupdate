# Fact-check log: Top 100 most-translated Indian writers (`docs/top100/india.json`)

Checked December 2026. Ranks were **not** changed (ranking is the researcher's judgement); where a confirmed figure is much lower than the rank suggests, this is noted below. The file still has 100 entries and valid JSON. Validation: `100 0 34` (100 entries, 0 malformed, 34 `v:"src"`).

Method: web search only. Direct fetching of rekhta.org, kavitakosh.org, hindwi.org, gadyakosh.org, archive.org, wikipedia.org and penguin.co.in is blocked in this environment, so a link counts as confirmed when the exact URL appeared in a search result. The session's web-search budget ran out near the end (see "Still uncertain").

`wid` check: all 52 non-null `wid` values match the same person in `existing-writers.json` (e.g. 44 = "Satyajit Ray (as writer)", 52 = "Kamala Das (Madhavikutty)"). No changes needed.

## Corrections

Facts:
1. #14 Faiz: *Naqsh-e-Faryadi* 1943 → **1941** (Rekhta book record, Library of Congress, Wikipedia; SOAS says 1942/43). https://www.rekhta.org/ebooks/naqsh-e-faryadi-faiz-ahmad-faiz-ebooks-5
2. #53 Firaq Gorakhpuri: Sahitya Akademi Award 1961 → **1960** (for *Gul-e-Naghma*); added **Padma Bhushan 1968**. https://en.wikipedia.org/wiki/Firaq_Gorakhpuri
3. #45 Perumal Murugan: "JCB Prize shortlist" → **won the JCB Prize for Literature 2023** (*Fire Bird*, tr. Janani Kannan). https://scroll.in/article/1059268/fire-bird-by-perumal-murugan-translated-by-janani-kannan-wins-the-2023-jcb-prize-for-literature
4. #73 Benyamin: *Jasmine Days* is the translation of **Mullappoo Niramulla Pakalukal** (2014), not *Manjaveyil Maranangal*. Confirmed: https://dcbooks.com/author/benyamin/ and the Wikipedia article on Jasmine Days (tr. Shahnaz Habib, Juggernaut 2018).
5. #71 M. T. Vasudevan Nair: added **Padma Vibhushan 2025 (posthumous)**. Confirmed: https://www.thenewsminute.com/kerala/mt-vasudevan-nair-awarded-padma-vibhushan-posthumously
6. #24 Kiran Desai: added **Booker Prize shortlist 2025** (*The Loneliness of Sonia and Sunny*).
7. #20 Mahasweta Devi: added **Sahitya Akademi Award 1979** (*Aranyer Adhikar*).
8. #93 Pratibha Ray: added **Padma Bhushan 2022**.
9. #56 Nirmal Verma: added **Padma Bhushan 2002**.
10. #19 Amitav Ghosh: added **Padma Shri 2007, Erasmus Prize 2024** (his official site, amitavghosh.com).

`v` consistency:
11. #1 Tagore and #9 Premchand were `v:"src"` but their `trs` said "Estimate" with no figure found → set to `v:"known"`.
12. #4 Valmiki: kept `known`; `trs` now cites Ramanujan's "Three Hundred Ramayanas" (tellings, not translations).

Translation bands lowered to what the sources support (cautious bands, brief rule):
13. #6 Kalidasa 50+ → **12+** (confirmed floor; see Figures).
14. #8 Kabir 20+ → **10+**.
15. #10 Ghalib 30+ → **20+** (estimate; no count found).
16. #18 Vikram Seth 30+ → **10+** (estimate; "30+" is only retail copy).
17. #20 Mahasweta Devi 15+ → **10+** (confirmed list of about 12 languages).
18. #25 Anita Desai 20+ → **10+** (estimate).
19. #43 Adiga 30+ → **20+** (estimate; LibraryThing lists 22 languages).
20. #57 Bachchan 10+ → **5+** (only 6 languages confirmed).
21. #56 Nirmal Verma 10+ → **7+** (7 European languages confirmed).
22. #73 Benyamin 10+ → **9+**.

Raised:
23. #11 Iqbal 30+ → **40+**; #24 Kiran Desai 30+ → **40+**; #29 Nazrul 15+ → **30+**; #16 Amrita Pritam 20+ → **30+**; #22 Basheer 15+ → **18+**; #26 Geetanjali Shree 10+ → **12+**; #62 Shrilal Shukla 10+ → **15+**; #41 Mulk Raj Anand 20+ → **12+** (lowered; "20+" only on a retail page); #46 Kamala Das 15+ → **14+**.

Hindi text (`nh`, `why[1]`):
24. #5 Thiruvalluvar: "1330 दो-पंक्ति के दोहे" was wrong (kurals are not dohe) → "1330 छोटे पद, हर एक सिर्फ़ दो पंक्ति का: पूरी बात कम से कम शब्दों में कहो।"
25. #12 Rushdie: "बोलने वाला कथावाचक" → "बातूनी कथावाचक".
26. #24 Kiran Desai: "दो दुनिया" → "दो दुनियाएँ" (plural).
27. #53 Firaq: awkward "फ़ारसी जड़ वाली विधा" → "ग़ज़ल फ़ारसी से आई, पर उसमें हिंदुस्तानी रंग और तस्वीरें भरकर उसे अपना बना लो।"
28. #54 Ruswa: awkward "'मुझे सुनाई गई' वाला ढाँचा भरोसा बनाता है" → "सुनाई गई कहानी पर पाठक जल्दी भरोसा करता है।"
29. #57 Bachchan: awkward "दोहराई गई तस्वीर पूरी सोच उठा सकती है" → "एक ही तस्वीर (मधुशाला) को बार-बार लौटाकर पूरी ज़िंदगी की बात कह दो; तुक कविता को याद रखने लायक बनाती है।"
30. #61 Agyeya: "रूप के साथ बेझिझक प्रयोग करो" (calque of "form") → "लिखने के ढंग में बेझिझक नए प्रयोग करो; हर नई बात को नया ढाँचा चाहिए होता है।"
31. #82 Tukaram: grammar "अपनी गाँव की बोली" → "अपने गाँव की बोली".
32. #92 `nh` "गोपीनाथ महांति" → "गोपीनाथ मोहंती" (the usual Hindi spelling).

All other `nh` names and `why[1]` lines read as simple, natural Hindi with correct nuktas (ग़ालिब, फ़ैज़, क़ुर्रतुलऐन, ख़ुसरो, मुश्ताक़ etc.).

**Total corrections: 32** (10 facts, 2 `v` fixes, 11 figure bands counted as items 13–23, 9 Hindi fixes).

## Figures confirmed (now `v:"src"`)

Already `src` and kept: Vyasa, Panchatantra, Thiruvalluvar, Gandhi, Rushdie, Roy, Thakazhi, Banu Mushtaq, Uday Prakash, Vinod Kumar Shukla, Bhyrappa, Pratibha Ray (trs updated with a fuller language list).

Newly confirmed or re-sourced (figure → source):
- #6 Kalidasa **12+**: Shakuntala had 46 translations in 12 European languages in the century after 1789. https://vedantany.org/articles/blog-post-title-one-rp3gp ; hansrajcollege.ac.in "Impact of Kalidasa on the West"
- #8 Kabir **10+**: French, German, Spanish, Italian, Hungarian, Russian, Bulgarian (Heidelberg study) + Persian, Kurdish (Songs of Kabir) + English. https://hasp.ub.uni-heidelberg.de/catalog/view/387/552/84769 ; https://en.wikipedia.org/wiki/Songs_of_Kabir
- #11 Iqbal **40+**: 41 languages (Rafiuddin Hashmi, via Dawn). https://www.dawn.com/news/1828942
- #16 Amrita Pritam **30+**: 34 languages. https://tribuneindia.com/news/remembering-amrita-and-her-legacy
- #19 Amitav Ghosh **30+**: https://graham.uchicago.edu/bio/amitav-ghosh/
- #20 Mahasweta Devi **10+**: https://talkinghumanities.blogs.sas.ac.uk/2017/08/31/remembering-mahasweta-devi-a-saga-of-writing-on-subalterns/ ; journals.eltai.in (JTREL100202)
- #22 Basheer **18+**: https://www.theweek.in/leisure/society/2018/07/12/vaikom-muhammad-basheer-when-brevity-becomes-soul-wit.amp.html
- #24 Kiran Desai **40+**: https://dublinliteraryaward.ie/the-library/books/the-inheritance-of-loss/
- #26 Geetanjali Shree **12+**: rights sold in a dozen languages. https://thebookerprizes.com/the-booker-library/features/the-international-booker-prize-effect-how-tomb-of-sand-made-literary
- #29 Nazrul **30+**: Bidrohi in 33 languages so far (centenary project). https://wordswithoutborders.org/dispatches/article/celebrating-kazi-nazrul-islam-rebel-poet-of-bengal-liesl-schwabe
- #30 Satyajit Ray **10+**: Feluda in English, French, Italian, Swedish, German, Japanese + 4 Indian languages. https://www.thehansindia.com/posts/index/Cinema/2015-04-23/Satyajit-Rays-Feluda-turns-50/146295
- #31 Bharati **10+**: all major Indian languages + French, German, Russian, Czech. https://www.thenewsminute.com/features/subramania-bharati-s-death-anniversary-remembering-india-s-national-poet-68234
- #39 Bhisham Sahni **10+**: Tamas in English, French, German, Japanese + 6 named Indian languages. https://en.wikipedia.org/wiki/Bhisham_Sahni
- #41 Mulk Raj Anand **12+**: "more than a dozen languages". https://www.modernistarchives.com/node/7504
- #46 Kamala Das **14+**: 14–15 languages. https://www.purplepencilproject.com/my-story-by-kamala-das/
- #50 Krishan Chander **16+**: https://outofprintmagazine.co.in/author/krishan-chander/ ; Daily Star (Ek Gadhe ki Sarguzasht 20+) https://www.thedailystar.net/node/4390
- #56 Nirmal Verma **7+**: https://en.wikipedia.org/wiki/Nirmal_Verma
- #57 Bachchan **5+**: https://en.wikipedia.org/wiki/Madhushala ; Business Standard PTI (Santhali Madhushala, 2013)
- #62 Shrilal Shukla **15+**: NBT in 15 Indian languages + English. https://en.wikipedia.org/wiki/Shrilal_Shukla
- #67 Girish Karnad **10+**: https://ebooks.inflibnet.ac.in/engp14/chapter/recreating-the-past-girish-karnads-tughlaq/
- #73 Benyamin **9+**: https://www.bqprime.com/opinion/what-you-dont-know-about-aadujeevitham (12 per a 2024 film-promotion piece)
- #87 Khandekar **10+**: weak source (opinion piece). https://www.kartavyasadhana.in/view-article/yayati-a-new-perspective-by-maxwel-lopes ; https://en.wikipedia.org/wiki/Yayati_(novel)

Result: **34 of 100 entries are now `v:"src"`** (was 19; 2 downgraded, 17 added). In the top 50, 25 are `src`.

## Links removed/replaced

- #11 Iqbal: removed Rekhta "Sialkot poets" domicile list and "top-read poets" list (weak, not his page) → replaced with his own Rekhta pages https://www.rekhta.org/poets/allama-iqbal/all and `/ghazals?lang=hi`.
- #17 R. K. Narayan: removed Penguin UK article (an essay, not a book page) → Penguin Classics book page https://www.penguinrandomhouse.com/books/322341/malgudi-days-by-r-k-narayan/
- #43 Adiga: removed unconfirmed Booker Library 2008 page → Penguin Random House author page https://penguinrandomhouse.com/authors/119893/aravind-adiga
- #82 Tukaram: removed unconfirmed sacred-texts URL (`/book/hindu-mysticism/lecture-vi-…`; the confirmed Dasgupta lecture at sacred-texts.com/hin/hm/hm08.htm does not clearly include Tukaram) → free full text of Macnicol's *Psalms of the Marathas* (1919, Tukaram abhangas in English) https://archive.org/download/psalmsofmarathas00macnrich/psalmsofmarathas00macnrich_bw.pdf
- #81 Bulleh Shah: razarumi.com `?p=15434` → canonical URL https://razarumi.com/four-poems-by-bulleh-shah-new-translations/ (both confirmed).
- Confirmed by search and kept: amitavghosh.com (official site, previously unconfirmed).

Totals: 6 links removed/replaced, 44 links added (35 free Hindi links, 4 paid Hindi editions, 5 replacements). Every entry still has at least one link.

## Hindi links added

For non-Hindi writers (34 entries now have a Hindi/Devanagari reading link they did not have before):

| # | Writer | Hindi link |
|---|---|---|
| 1 | Tagore | Hindwi, आत्मत्राण https://www.hindwi.org/kavita/atmatran-rabindranath-tagore-kavita |
| 2 | Vyasa | Gita with Hindi translations, IIT Kanpur https://gitasupersite.iitk.ac.in/srimad |
| 3 | Panchatantra | Hindwi https://www.hindwi.org/authors/vishnu-sharma/all ; Gadya Kosh (पंचतंत्र की रचना का इतिहास) |
| 5 | Thiruvalluvar | Hindwi, अतिथि-सत्कार https://www.hindwi.org/kavita/atithi-satkar-thiruvalluvar-kavita |
| 6 | Kalidasa | Kavita Kosh, मेघदूत |
| 7 | Gandhi | mkgandhi.org Hindi PDF https://www.mkgandhi.org/ebks/hindi/gandhi-autobiography-hindi.pdf |
| 10 | Ghalib | Rekhta Hindi script (exact URL from search) https://www.rekhta.org/ghazals/dard-minnat-kash-e-davaa-na-huaa-mirza-ghalib-ghazals?lang=hi |
| 11 | Iqbal | Rekhta ghazals `?lang=hi` |
| 14 | Faiz | Kavita Kosh author page |
| 15 | Manto | Gadya Kosh, टोबा टेक सिंह |
| 16 | Amrita Pritam | Kavita Kosh author page |
| 20 | Mahasweta Devi | Gadya Kosh author page |
| 23 | Sarat Chandra | Gadya Kosh author page |
| 28 | Bankim | Gadya Kosh, आनंदमठ |
| 29 | Nazrul | Kavita Kosh author page |
| 31 | Bharati | Kavita Kosh author page |
| 32 | Gulzar | Kavita Kosh author page |
| 36 | Mir | Rekhta `/all?lang=hi` |
| 37 | Ismat Chughtai | Rekhta `/profile?lang=hi` |
| 38 | Qurratulain Hyder | Rekhta `/all?lang=hi` |
| 46 | Kamala Das | Kavita Kosh author page (Hindi translations) |
| 50 | Krishan Chander | Rekhta `/all?lang=hi` |
| 51 | Rajinder Singh Bedi | Rekhta `/all?lang=hi` |
| 52 | Sahir | Rekhta `/all?lang=hi` |
| 54 | Mirza Hadi Ruswa | Rekhta `/all?lang=hi` |
| 70 | Kuvempu | Hindwi https://www.hindwi.org/poets/kuvempu/kavita |
| 76 | Jayadeva | Hindwi https://www.hindwi.org/poets/jayadeva/all |
| 77 | Lal Ded | Hindwi https://www.hindwi.org/poets/lalleshwari/all |
| 79 | Sri Sri | Kavita Kosh author page |
| 81 | Bulleh Shah | Kavita Kosh author page |
| 82 | Tukaram | Hindwi https://www.hindwi.org/poets/sant-tukaram/all |
| 83 | Shah Abdul Latif | Hindwi https://hindwi.org/poets/shah-abdul-lateef-bhitai |
| 84 | Akka Mahadevi | Hindwi https://www.hindwi.org/poets/aakkmahadevi/all |

Paid Hindi editions added (second pass):
- #13 Arundhati Roy: *मामूली चीज़ों का देवता* (tr. Neelabh, Rajkamal 2008; library record https://dplopac.nvli.in/bib/48478), bookshop page https://www.exoticindiaart.com/book/details/god-of-small-things-haa270/
- #30 Satyajit Ray: Rajkamal author page (15 Hindi books, Feluda and Shonku) https://rajkamalprakashan.com/author/satyajit-ray
- #49 Bibhutibhushan: Hindi *Pather Panchali* (Rajpal / Ananya editions), bookshop page https://www.exoticindiaart.com/book/details/pather-panchali-bab316/
- #67 Girish Karnad: Rajkamal author page https://www.rajkamalprakashan.com/authors/girish-karnad

Also added for a Hindi writer: #34 Tulsidas, Hindwi dohe https://www.hindwi.org/poets/tulsidas/dohe

Note on Rekhta `?lang=hi`: Rekhta serves the same page in Devanagari with `?lang=hi` (confirmed in search for a Ghalib ghazal and used by the researcher for Premchand/Firaq). For Iqbal, Mir, Ismat, Hyder, Krishan Chander, Bedi, Sahir and Ruswa the base URL was confirmed and the `?lang=hi` form was added by that pattern; click-check before release.

Non-Hindi writers still without a Hindi link: Rushdie, Narayan, Seth, Ghosh, Mahasweta's novels (stories only), Thakazhi, Basheer, Kiran and Anita Desai, Geetanjali Shree is Hindi, Banu Mushtaq, Ruskin Bond, Chetan Bhagat, Adiga, Ananthamurthy, Perumal Murugan, Khushwant Singh, Sarojini Naidu (no Hindi version found on Hindwi/Kavita Kosh), Tendulkar, Bhyrappa, MT, O. V. Vijayan, Benyamin, Kalki, Ilango, Gurajada, Volga, Sankardev, Khandekar, Meghani, Munshi, Pannalal Patel, Fakir Mohan, Gopinath Mohanty, Pratibha Ray, Indira Goswami, Ashapurna Devi, Mauzo, Temsula Ao, Binodini. Most have paid Hindi editions (Rajkamal, Vani, Rajpal, Penguin Hindi, NBT, Sahitya Akademi) that could be added in a later pass. Searches for Basheer and Thakazhi (Chemmeen) in Hindi found nothing. Amitav Ghosh's *Gun Island* exists in Hindi as *बन्दूक़ द्वीप* (tr. Manisha Taneja; Newslaundry review), but no publisher page was found. Bhyrappa's *Parva* exists in Hindi (and six Indian languages, English, Chinese, Russian, Sanskrit), but no Hindi edition page was found.

## Still uncertain

1. **Second pass (16 more searches)** confirmed the Benyamin and MT corrections, searched Rahat Indori and Munawwar Rana, and added 4 paid Hindi editions. Repeat searches for Tagore, Manto and Qurratulain Hyder found no language count. Tagore: no total in the Oxford bibliography or UNESCO material (the UNESCO Collection of Representative Works lists 7 Tagore works). Hyder: only her own English *River of Fire* was found. Manto: "arguably the most translated Urdu fiction writer" (https://www.thenews.com.pk/tns/detail/565989-mantos-language), but no count.
2. **Rank vs. confirmed figure.** Several high ranks now carry low *confirmed* floors (Kalidasa 12+ at #6, Kabir 10+ at #8, Valmiki estimate at #4). The real figures are surely higher, but no source counts them. Consider showing the band with a note such as "documented minimum" in the UI, or re-ranking.
3. **Estimates still unconfirmed** (`v:"known"`, 66 entries): notably Tagore (100+), Valmiki (50+), Premchand (20+), Ghalib (20+), Faiz (20+), Manto (20+), Narayan (20+), Sarat Chandra (20+), Adiga (20+). Tagore: Oxford's International Tagore Bibliography (https://tagore.orient.ox.ac.uk) has per-language pages but no total. Premchand: a translation database is described in ThePrint (https://theprint.in/feature/around-town/how-many-times-has-premchand-been-translated-new-search-engine-answers-all-such-questions/2252639) but gives no language count.
4. **Weak sources kept with caveats:** Khandekar (opinion piece), Benyamin (9 vs 12), Kamala Das (14 vs 15), Mulk Raj Anand (12 vs 20), Krishan Chander (16 vs 20), Banu Mushtaq (rights figures still growing), Gita (advocacy counts 45 to 82).
5. **Links not opened directly** (blocked hosts): all Rekhta, Kavita Kosh, Hindwi, Gadya Kosh and archive.org links were confirmed only through search results. A click-through before release is recommended.
6. **Researcher's remaining "about page" links** (no free full text found): Thakazhi (Wikipedia), Basheer (essay + Wikipedia), Sri Sri and Volga (Wikipedia/review), Sankardev (news + Wikipedia), Khandekar and Pannalal Patel (generic Sahitya Akademi catalogue). Kept because every entry needs at least one link.

## User's favourite poets (Neeraj, Kunwar Narain, Rahat Indori, Munawwar Rana)

- **Kunwar Narain: strong case.** "Translated into about thirty-five languages" (Center for the Art of Translation profile, https://www.catranslation.org/?p=10223). Polish selection *Wiersze* (tr. Danuta Stasik, 2013), Italian translations and Italy's Premio Feronia, English selections *No Other World* (Arc) and *Witnesses of Remembrance* (Penguin). He is also a Jnanpith winner (2005). With a single-source 35-language figure he would rank higher than many current entries in the 50–100 band (e.g. Bachchan 5+, Nirmal Verma 7+). **Recommend adding him.**
- **Gopaldas Neeraj: weak.** Only a tribute site lists Bengali, Gujarati, Marathi, Punjabi, English, Russian, German (https://lucknow.me/?p=1372); English versions exist on PoemHunter. Not enough for the list.
- **Munawwar Rana: weak.** English translation by Tapan Kumar Pradhan, plus versions in Hindi, Urdu, Gurmukhi and Bangla (https://kashmirlife.net/how-munawwar-ranas-verses-celebrate-maternal-love-338312/). That is about 4 to 5 languages. Not enough.
- **Rahat Indori: weak.** Only scattered English versions were found (Michael R. Burch's loose renderings on Substack; Express Tribune's translation of his last ghazal). No published translated collection. Not enough.
- All four are already in the app (existing-writers.json ids 193 to 196), so users can still find them there.

## Second pass (Dec 2026)
| # | Claim | Verdict | Source | Fix |
|---|---|---|---|---|
| 87 Khandekar | Yayati "10+" languages | **corrected**: only English, Hindi, Malayalam, Kannada and Sanskrit found; the 14 + 10 figure is from an unsourced opinion piece | https://en.wikipedia.org/wiki/Yayati_(novel) ; https://en.wikipedia.org/wiki/List_of_Sahitya_Akademi_Translation_Prize_winners_for_Hindi ; https://catalog.crl.edu/Record/b28ef6eb-b33d-50f8-85f8-fc9b07dab7ff/Details | tr 10+ → **5+**, trs rewritten |
| 73 Benyamin | Goat Days 9+ languages | confirmed by a second source (nine); News Minute says "at least eight" | https://www.tabla.com.sg/culture/film/goats-life-all-about-mans-suffering ; https://www.bqprime.com/opinion/what-you-dont-know-about-aadujeevitham | trs: second source added |
| 41 Mulk Raj Anand | Untouchable 12+ | kept: "more than a dozen" (Modernist Archives) vs "more than twenty" (retail); the lower figure stays | https://www.modernistarchives.com/node/7504 | none |
| 46 Kamala Das | My Story 14+ | not re-searched (budget); 14 vs 15 disagreement only changes the "+" figure, already the lower bound | — | none |
| 50 Krishan Chander | born Wazirabad | **corrected**: Wikipedia and Rekhta's own profile give Bharatpur, Rajasthan (23 Nov 1914); family from Wazirabad | https://en.wikipedia.org/wiki/Krishan_Chander ; https://www.rekhta.org/authors/krishn-chander/profile | region → "Bharatpur, Rajasthan (family from Wazirabad) / Mumbai" |
| 50 Krishan Chander | 16+ languages | confirmed ("more than 16 Indian languages"); Daily Star 20+ for the donkey novel | https://www.thedailystar.net/node/4390 | none |
| 50 Krishan Chander | Padma Bhushan 1969 | year not returned by search | — | **softened** to "Padma Bhushan" |
| 50 Krishan Chander | Rekhta `/all?lang=hi` (never seen) | **replaced** with a URL seen in search results | https://rekhta.org/authors/krishn-chander/stories?lang=hi | link + label changed |
| Rekhta `?lang=hi` generally | the parameter works site-wide: seen in results for krishn-chander `/profile?lang=hi`, `/video?lang=hi`, `/stories?lang=hi`, a Ghalib ghazal and `poets/krishn-chander/ebooks?lang=hi`. A search for the exact `/all?lang=hi` pages of Mir, Sahir, Bedi returned nothing | https://www.rekhta.org/authors/krishn-chander/profile?lang=hi | the remaining `/all?lang=hi` links (Mir, Hyder, Bedi, Sahir, Ruswa, Khusrau) follow a confirmed pattern but are **still not individually seen**; click-through before release recommended |

Hindi: none of these fixes touch a Hindi `why` line, so no Hindi text changed.

## Update: Kunwar Narain added, Hindi display fields added

- **Added #40 Kunwar Narain** (Hindi, 1927–2017; poetry track; `wid` 194 = his life story in data-writers2.js). Count **35** (source checked): Center for the Art of Translation profile, https://www.catranslation.org/?p=10223. Honours: Jnanpith Award for 2005 (41st, presented 2009; gktoday.in, oneindia.com 2009), Sahitya Akademi Award 1995 (Koi Doosra Nahin), Padma Bhushan 2009 (Scroll / Tribune obituaries, Nov 2017). Born Faizabad 1927, lived in Lucknow, died New Delhi 15 Nov 2017. Works: Atmajayi (1965), Koi Doosra Nahin (1993), Vajashravas ke Bahane (2008), Aaj aur Aaj se Pehle (criticism, 1998). Free Hindi links seen in search results (hosts blocked here, so not opened): https://www.hindwi.org/poets/kunwar-narayan/kavita and Kavita Kosh "कुंवर_नारायण". Paid: Arc Publications writer page (No Other World).
- **Dropped M. K. Binodini Devi** (was #100): weakest evidence in the list (estimate "3+", only one English translation confirmed). Ranks renumbered 1–100; old #40–#99 move down one place.
- **Hindi display fields** (all 200 entries, India + World): `regionHi`, `honHi`, `yHi` (e.g. "c. 400 BCE" → "लगभग 400 ई.पू.", "b. 1934" → "जन्म 1934") and a 4th element in every `read` link = Hindi label. English fields unchanged.
