# Brief: Hindi for the research pages (Kagaz Qalam Dawaat)

The app has an English/Hindi switch. These research pages are still English in Hindi mode. You translate a
source JSON file into Hindi and write an output JSON file with the same indices.

## Style (very important)
- **Simple, everyday Hindi (Hindustani)** as spoken and read by ordinary Hindi readers today: "किताब", "कहानी",
  "ज़िंदगी", "मशहूर", "लिखा", not heavy Sanskritised words ("पुस्तक" is fine, but avoid "विख्यात साहित्यकार
  द्वारा रचित"). Use nukta where standard (ज़, फ़, क़, ग़, ख़).
- Keep it accurate: same facts, numbers, dates and names as the English. Do not add or drop facts.
- **Names of people, works and places**: write in Devanagari the way Hindi newspapers do, and keep the original
  title in brackets the first time when it helps, e.g. "हैमलेट (Hamlet)", "गोदान". Well-known Hindi/Urdu titles
  in their Hindi form ("गोदान", "मधुशाला").
- Technical craft terms: Hindi word + English in brackets the first time if learners will meet the English
  term (e.g. "कथानक (plot)", "फ़्री इनडायरेक्ट स्टाइल"). Keep terms like "स्क्रीनप्ले", "OTT", "रील" as Hindi readers use them.
- Short and natural sentences. No word-for-word stiffness.

## Output format
Valid JSON (UTF-8), same order and the same `i` indices as the source, only the translated fields.
Write and validate it yourself with node (JSON.parse). Save progress every ~25 items so work isn't lost.
Do NOT edit any other files; do not commit or push.
