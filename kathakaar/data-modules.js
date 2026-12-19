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
})();
