/* Writer Compass (क़लम-कम्पास): 5 first-visit questions → a writer type, tracks, level, plan and editable goals.
   Design and research: docs/writer-compass-design.md */
window.KK = window.KK || {};
KK.compass = {
 q: [
  {id:"why", multi:2, en:"Why do you want to write?", hi:"आप क्यों लिखना चाहते हैं?", sub:["Pick up to 2. Every reason is a good reason.","ज़्यादा-से-ज़्यादा 2 चुनें। हर वजह अच्छी वजह है।"], o:[
   ["heart","💭","To express what I feel","जो महसूस करता/करती हूँ, उसे कहने के लिए"],
   ["story","🌙","I have stories in my head that I want to tell","मेरे मन में कहानियाँ हैं जो सुनाना चाहता/चाहती हूँ"],
   ["screen","🎬","To write for films, TV, OTT or audio shows","फ़िल्म, टीवी, OTT या ऑडियो शो के लिए लिखना"],
   ["creator","📱","To grow on Instagram / YouTube as a creator","इंस्टाग्राम / यूट्यूब पर क्रिएटर बनकर बढ़ना"],
   ["earn","💰","To earn money or build a career","पैसे कमाने या करियर बनाने के लिए"],
   ["memory","🏡","To save my family's or region's memories and culture","परिवार या अपने इलाक़े की यादें और संस्कृति सहेजने के लिए"],
   ["voice","📢","To make people think, or change something in society","लोगों को सोचने पर मजबूर करने या समाज में कुछ बदलने के लिए"],
   ["fun","🎉","Just for fun, as a hobby","बस मज़े के लिए, शौक़ के तौर पर"],
   ["study","🎓","For school, college, an exam or a course","स्कूल, कॉलेज, परीक्षा या कोर्स के लिए"]]},
  {id:"what", multi:9, en:"What would you love to write?", hi:"आप क्या लिखना पसंद करेंगे?", sub:["Pick as many as you like.","जितने चाहें चुनें।"], o:[
   ["story","📖","Stories or a novel","कहानियाँ या उपन्यास",["story","novel"]],
   ["poetry","🪶","Poetry, shayari, ghazals or song lyrics","कविता, शायरी, ग़ज़ल या गीत",["poetry","creative"]],
   ["film","🎬","Film, web-series or TV scripts","फ़िल्म, वेब-सीरीज़ या टीवी की स्क्रिप्ट",["film","tv","short"]],
   ["micro","📲","Short vertical dramas (microdramas)","छोटे वर्टिकल ड्रामे (माइक्रोड्रामा)",["micro"]],
   ["audio","🎙️","Audio stories, radio or podcasts","ऑडियो कहानियाँ, रेडियो या पॉडकास्ट",["radio"]],
   ["reels","🎥","Reels, YouTube scripts, captions","रील्स, यूट्यूब स्क्रिप्ट, कैप्शन",["reels","viral","content"]],
   ["copy","📣","Ads, brand copy, product descriptions","विज्ञापन, ब्रांड कॉपी, प्रोडक्ट विवरण",["copy"]],
   ["standup","🎤","Stand-up comedy","स्टैंड-अप कॉमेडी",["standup"]],
   ["doc","🎞️","Documentaries or true stories","डॉक्यूमेंट्री या सच्ची कहानियाँ",["doc"]],
   ["essay","✍️","Memoir, essays, blogs, articles","संस्मरण, निबंध, ब्लॉग, लेख",["creative","indian"]],
   ["unsure","🤔","I'm not sure yet — show me","अभी पक्का नहीं — मुझे दिखाइए",["story","creative"]]]},
  {id:"stage", multi:1, en:"Where are you right now?", hi:"आप अभी कहाँ हैं?", sub:["No wrong answer — this just sets where you start.","कोई ग़लत जवाब नहीं — इससे बस शुरुआत तय होती है।"], o:[
   ["s0","🌱","I've never really written anything","मैंने अब तक कुछ ख़ास नहीं लिखा","b"],
   ["s1","📓","I write sometimes, just for myself","कभी-कभी सिर्फ़ अपने लिए लिखता/लिखती हूँ","b"],
   ["s2","✅","I've finished a few pieces","मैंने कुछ रचनाएँ पूरी की हैं","b"],
   ["s3","🌐","I share my writing online or with readers","मैं अपना लेखन ऑनलाइन या पाठकों से साझा करता/करती हूँ","a"],
   ["s4","🏅","I've been paid or published at least once","मुझे कम-से-कम एक बार पैसे मिले हैं या छपा हूँ","a"],
   ["s5","💼","Writing is (or is part of) my job","लिखना मेरा काम है (या काम का हिस्सा है)","p"]]},
  {id:"time", multi:1, en:"How much time can you give each week?", hi:"हर हफ़्ते कितना समय दे सकते हैं?", sub:["Small and steady beats big and rare.","थोड़ा और लगातार, ज़्यादा और कभी-कभार से बेहतर है।"], o:[
   ["t1","⏱️","About 1 hour (10 minutes a day)","लगभग 1 घंटा (रोज़ 10 मिनट)",[3,20]],
   ["t2","☕","2–3 hours","2–3 घंटे",[5,30]],
   ["t3","📚","About 5 hours","लगभग 5 घंटे",[6,45]],
   ["t4","🔥","10 hours or more","10 घंटे या ज़्यादा",[6,90]]]},
  {id:"lang", multi:1, en:"Which language do you want to write in?", hi:"किस भाषा में लिखना चाहते हैं?", sub:["You can write in any language on the desk.","डेस्क पर आप किसी भी भाषा में लिख सकते हैं।"], o:[
   ["hi","🇮🇳","Hindi","हिन्दी"],["en","🔤","English","अंग्रेज़ी"],["mix","🔀","Both / Hinglish","दोनों / हिंग्लिश"],
   ["ur","🖋️","Urdu","उर्दू"],["other","🗺️","Another Indian language","कोई और भारतीय भाषा"]]}
 ],
 /* writer types: id → [icon, English name, Hindi name, English meaning, Hindi line, starting tracks] */
 types: {
  heart:  ["💭","Dil se Lekhak","दिल से लेखक","The heart writer","आप भावनाओं को शब्द देने के लिए लिखते हैं। आपकी ईमानदारी ही आपकी ताक़त है।",["creative","poetry"],"You write to give feelings words. Your honesty is your strength."],
  story:  ["🌙","Kissago","क़िस्सागो","The storyteller","आपके भीतर कहानियाँ हैं जो सुनाए जाने का इंतज़ार कर रही हैं।",["story","novel"],"You carry stories that are waiting to be told."],
  screen: ["🎬","Parde ka Lekhak","पर्दे का लेखक","The screenwriter","आप दृश्यों में सोचते हैं — पर्दा आपका पन्ना है।",["film","tv","short","micro"],"You think in scenes — the screen is your page."],
  creator:["📱","Creator","क्रिएटर","The creator","आप कम समय में लोगों का ध्यान पकड़ना और बनाए रखना सीखना चाहते हैं।",["reels","viral","content"],"You want to catch and hold attention in seconds."],
  earn:   ["💰","Peshevar","पेशेवर","The professional","आप लिखने को हुनर और रोज़गार दोनों बनाना चाहते हैं।",["copy"],"You want writing to be both a craft and a living."],
  memory: ["🏡","Virasat ka Rakhwala","विरासत का रखवाला","The memory keeper","आप अपने लोगों की यादें और कहानियाँ बचाकर रखना चाहते हैं।",["indian","doc","radio"],"You want to keep your people's memories and stories alive."],
  voice:  ["📢","Awaaz","आवाज़","The voice for change","आप शब्दों से सोच बदलना चाहते हैं।",["society","doc","creative"],"You want your words to change minds."],
  fun:    ["🎉","Shauqeen","शौक़ीन","The joyful hobbyist","आप मज़े के लिए लिखते हैं — और मज़ा ही सबसे अच्छी शुरुआत है।",["story","creative"],"You write for joy — and joy is the best start."],
  study:  ["🎓","Vidyarthi","विद्यार्थी","The student","आप लिखना सीखकर पढ़ाई और करियर में आगे बढ़ना चाहते हैं।",["creative","grammar","lang"],"You want writing skills that lift your studies and career."]
 },
 /* three goals per type: [craft, output, habit/reach] in [en, hi] */
 goals: {
  heart:  [["Learn 3 ways to show a feeling without naming it","किसी भावना का नाम लिए बिना उसे दिखाने के 3 तरीक़े सीखना"],["Write 12 short pieces in 4 weeks","4 हफ़्तों में 12 छोटी रचनाएँ लिखना"],["Write for 10 minutes, 4 days a week","हफ़्ते में 4 दिन, 10 मिनट लिखना"]],
  story:  [["Learn three-act structure on the Beat Board","बीट बोर्ड पर तीन-अंकी ढाँचा सीखना"],["Finish one 1,500-word story","1,500 शब्दों की एक कहानी पूरी करना"],["Share it with 3 trusted readers","इसे 3 भरोसेमंद पाठकों को पढ़ाना"]],
  screen: [["Learn screenplay format","पटकथा का फ़ॉर्मैट सीखना"],["Write a 10-page short-film script","10 पेज की शॉर्ट फ़िल्म स्क्रिप्ट लिखना"],["Register it with SWA and enter one contest","इसे SWA में रजिस्टर करके एक प्रतियोगिता में भेजना"]],
  creator:[["Learn 15 hook types","15 तरह के हुक सीखना"],["Script 10 reels","10 रील्स की स्क्रिप्ट लिखना"],["Post 3 a week for 4 weeks and check retention","4 हफ़्ते तक हर हफ़्ते 3 पोस्ट करना और रिटेंशन देखना"]],
  earn:   [["Learn the AIDA and PAS copy formulas","AIDA और PAS कॉपी फ़ॉर्मूले सीखना"],["Build a 5-sample portfolio","5 नमूनों का पोर्टफ़ोलियो बनाना"],["Pitch 10 clients and land the first paid job","10 क्लाइंट को पिच करके पहला पेड काम पाना"]],
  memory: [["Learn how to interview elders","बुज़ुर्गों का इंटरव्यू लेना सीखना"],["Record and write 3 family stories","परिवार की 3 कहानियाँ रिकॉर्ड करके लिखना"],["Make a small book for the family","परिवार के लिए एक छोटी किताब बनाना"]],
  voice:  [["Learn research and fact-checking","शोध और तथ्य-जाँच सीखना"],["Write 4 opinion essays","4 विचार-लेख लिखना"],["Publish 1 on a blog or in a newspaper","एक को ब्लॉग या अख़बार में छपवाना"]],
  fun:    [["Try 4 genres in the Genre Lab","विधा प्रयोगशाला में 4 विधाएँ आज़माना"],["Do 8 fun writing sprints","8 मज़ेदार लेखन स्प्रिंट करना"],["Keep a 7-day streak once","एक बार 7 दिन लगातार लिखना"]],
  study:  [["Learn the 5 Language Lens basics","भाषा-दृष्टि की 5 बुनियादी बातें सीखना"],["Build a 3-piece writing portfolio","3 रचनाओं का पोर्टफ़ोलियो बनाना"],["Choose one course from the courses guide","कोर्स गाइड से एक कोर्स चुनना"]]
 },
 when:[["after morning tea","सुबह की चाय के बाद"],["on my commute","आने-जाने के रास्ते में"],["at lunch break","लंच ब्रेक में"],["after dinner","रात के खाने के बाद"],["before sleep","सोने से पहले"]],
 where:[["at my desk","अपनी मेज़ पर"],["on my phone","फ़ोन पर"],["in bed","बिस्तर पर"],["at the library or café","लाइब्रेरी या कैफ़े में"]],
 heal:["Writing about feelings can help, but this app is not therapy. If you're going through something heavy, please also talk to someone you trust. In India you can call Tele-MANAS on 14416 (free, 24×7).","भावनाओं के बारे में लिखना मदद कर सकता है, पर यह ऐप थेरेपी नहीं है। अगर आप किसी भारी दौर से गुज़र रहे हैं, तो किसी भरोसेमंद व्यक्ति से भी बात कीजिए। भारत में आप टेली-मानस को 14416 पर कॉल कर सकते हैं (मुफ़्त, 24×7)।"]
};
