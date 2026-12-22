/* Kagaz Qalam Dawaat — in-depth, levelled training modules.
   Each module: lv (b = Beginner, a = Advanced, p = Professional), t [en,hi] title, m minutes,
   w [en,hi] why it matters, l [[en steps],[hi steps]] learn, x [[kind,source,en,hi]] examples (in = India, gl = global, lo = local / everyday),
   f [weak en, weak hi, strong en, strong hi, why en, why hi] fix-it, y [en,hi] try it, c [[en],[hi]] self-check,
   q [q en, q hi, [options en], [options hi], answer index] quick check, r [[name, free|paid, url]] go deeper. */
window.KK = window.KK || {};
KK.mods = KK.mods || {};
KK.levelsMeta = {
  b: {i:"🌱", en:"Beginner", hi:"शुरुआती", sub:{en:"Shishya · learn the basics and finish a short piece", hi:"शिष्य · बुनियाद सीखें और एक छोटी रचना पूरी करें"}},
  a: {i:"🔥", en:"Advanced", hi:"उन्नत", sub:{en:"Lekhak · deepen your craft and finish a full draft", hi:"लेखक · शिल्प गहरा करें और पूरा ड्राफ़्ट लिखें"}},
  p: {i:"👑", en:"Professional", hi:"प्रोफ़ेशनल", sub:{en:"Ustaad · revise, protect, pitch, publish and earn", hi:"उस्ताद · संशोधन, सुरक्षा, पिच, प्रकाशन और कमाई"}}
};
/* new tracks (lessons are filled from their modules at start-up) */
(function(){
  const add = (after, t) => { const i = KK.tracks.findIndex(x => x.id === after); KK.tracks.splice(i + 1, 0, t); };
  add("story", {id:"novel", name:"Novel Writing", hiName:"उपन्यास लेखन", icon:"📕", color:"#8e5bd0",
    tag:"From premise to published book: plotting, pacing, revision, publishers, self-publishing and serials.",
    hiTag:"विचार से छपी किताब तक: कथानक, गति, संशोधन, प्रकाशक, स्व-प्रकाशन और धारावाहिक।", lessons:[]});
  add("tv", {id:"radio", name:"Radio & Audio Writing", hiName:"रेडियो और ऑडियो लेखन", icon:"📻", color:"#c9952b",
    tag:"Radio drama, ads, RJ scripts, podcasts and audio series: writing for the theatre of the mind.",
    hiTag:"रेडियो नाटक, विज्ञापन, RJ स्क्रिप्ट, पॉडकास्ट और ऑडियो सीरीज़: मन के रंगमंच के लिए लेखन।", lessons:[]});
  add("radio", {id:"micro", name:"Microdrama & Vertical Series", hiName:"माइक्रोड्रामा और वर्टिकल सीरीज़", icon:"🎞️", color:"#d23c5a",
    tag:"One-to-three-minute vertical episodes: hooks, cliffs, tropes, season arcs, budgets, pitching and fair contracts.",
    hiTag:"एक से तीन मिनट के वर्टिकल एपिसोड: हुक, चट्टान, ट्रोप, सीज़न आर्क, बजट, पिच और उचित कॉन्ट्रैक्ट।", lessons:[]});
  add("novel", {id:"creative", name:"Creative Writing (Hindi & English)", hiName:"रचनात्मक लेखन (हिंदी और अंग्रेज़ी)", icon:"✍️", color:"#d9734e",
    tag:"Freewriting, personal essays, memoir, satire, translation, workshops, submissions and prizes.",
    hiTag:"मुक्त लेखन, निबंध, संस्मरण, व्यंग्य, अनुवाद, कार्यशालाएँ, प्रकाशन और पुरस्कार।", lessons:[]});
  add("creative", {id:"poetry", name:"Prose & Poetry", hiName:"गद्य और कविता", icon:"🪶", color:"#b04a7a",
    tag:"Image, free verse, chhand and metre, ghazal and nazm, song lyrics, spoken word, publishing and royalties.",
    hiTag:"बिंब, मुक्त छंद, छंद और मात्रा, ग़ज़ल और नज़्म, गीत, स्पोकन वर्ड, प्रकाशन और रॉयल्टी।", lessons:[]});
  KK.tracks.push(
   {id:"copy", name:"Copywriting", hiName:"कॉपीराइटिंग", icon:"📣", color:"#e0533d", digital:true,
    tag:"Headlines, AIDA/PAS, landing pages, ads, emails, brand voice, pricing and client work.",
    hiTag:"हेडलाइन, AIDA/PAS, लैंडिंग पेज, विज्ञापन, ईमेल, ब्रांड की आवाज़, दाम और क्लाइंट का काम।", lessons:[]},
   {id:"reels", name:"Reels & Shorts", hiName:"रील्स और शॉर्ट्स", icon:"📱", color:"#e2398c", digital:true,
    tag:"Hooks, pacing, two-column scripts, trends, series, analytics, brand deals and monetisation.",
    hiTag:"हुक, गति, दो-कॉलम स्क्रिप्ट, ट्रेंड, सीरीज़, एनालिटिक्स, ब्रांड डील और कमाई।", lessons:[]},
   {id:"viral", name:"Viral Writing", hiName:"वायरल लेखन", icon:"🚀", color:"#f08a24", digital:true,
    tag:"Why ideas spread: STEPPS, first lines, threads, newsletters, memes, ghostwriting and ethics.",
    hiTag:"विचार क्यों फैलते हैं: STEPPS, पहली पंक्ति, थ्रेड, न्यूज़लेटर, मीम, घोस्ट-राइटिंग और नैतिकता।", lessons:[]},
   {id:"content", name:"Content Creator", hiName:"कंटेंट क्रिएटर", icon:"🎥", color:"#2f9e8f", digital:true,
    tag:"The 9 creator skills: story, hook psychology, editing rhythm, pattern interrupts, curiosity, emotion, retention, captions, audience research and analytics.",
    hiTag:"क्रिएटर के 9 हुनर: कहानी, हुक का मनोविज्ञान, एडिटिंग की लय, पैटर्न इंटरप्ट, जिज्ञासा, भावना, रिटेंशन, कैप्शन, दर्शक शोध और एनालिटिक्स।", lessons:[]});
 KK.tracks.push({id:"grammar", name:"Grammar Lens", hiName:"व्याकरण-दृष्टि", icon:"✒️", color:"#b98a2f",
    tag:"Grammar for writers, not exams: word origins (tatsam, tadbhav), word order, agreement, ने and postpositions, spelling, punctuation, idioms, Indian English, translation and breaking rules on purpose.",
    hiTag:"परीक्षा के लिए नहीं, लेखकों के लिए व्याकरण: शब्दों की जड़ें (तत्सम, तद्भव), शब्द-क्रम, लिंग-वचन, 'ने' और परसर्ग, वर्तनी, विराम-चिह्न, मुहावरे, भारतीय अंग्रेज़ी, अनुवाद और जान-बूझकर नियम तोड़ना।", lessons:[]});
 KK.tracks.push({id:"society", name:"Words & the World", hiName:"शब्द और दुनिया", icon:"🌍", color:"#3f8f7a",
    tag:"The power and responsibility of writing: who reads what, whose stories get told, stories that changed lives, writing with respect, care and truth.",
    hiTag:"लेखन की ताक़त और ज़िम्मेदारी: कौन क्या पढ़ता है, किसकी कहानी कही जाती है, ज़िंदगियाँ बदलने वाली कहानियाँ, सम्मान, संवेदना और सच के साथ लिखना।", lessons:[]});
 KK.tracks.push({id:"lang", name:"Language Lens: Linguistics for Writers", hiName:"भाषा-दृष्टि: लेखकों के लिए भाषाविज्ञान", icon:"🔤", color:"#5b7bd5",
    tag:"How language itself works on readers and audiences: sentence flow, subtext, speech acts, sound and rhythm, register and Hinglish, dhvani, mind style, persuasion and humour — across every format.",
    hiTag:"भाषा पाठकों और दर्शकों पर कैसे काम करती है: वाक्य का बहाव, सबटेक्स्ट, वाक्-कर्म, ध्वनि और लय, भाषा-स्तर और हिंग्लिश, ध्वनि-सिद्धांत, मन-शैली, मनाना और हास्य — हर रूप में।", lessons:[]});
})();

/* levels for tracks that still use the shorter lesson format */
KK.oldLevels = {};
