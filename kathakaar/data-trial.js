/* Kagaz Qalam Dawaat: 14-day guided trial (Phase 2). Shared by the in-app Trial page (#/trial) and docs/trial-kit/.
   Each day: [task en, task hi, minutes]. Survey questions for the daily check-in and the day-14 survey are defined here too. */
window.KK = window.KK || {};
KK.trial = {
  days: [
    ["Open the app on Wi-Fi, set your name, take the Writer Compass (5 questions) and add the app to your home screen. Switch the language once and back.", "Wi-Fi पर ऐप खोलें, अपना नाम लिखें, क़लम-कम्पास (5 सवाल) करें और ऐप को होम स्क्रीन पर जोड़ें। भाषा एक बार बदलकर वापस करें।", 20],
    ["Finish your first module completely: read it, see the examples, do 'Fix it: which version is stronger?', write the task, tick the self-check and take the quiz.", "अपना पहला मॉड्यूल पूरा करें: पढ़ें, उदाहरण देखें, 'सुधारें: कौन-सा बेहतर है?' करें, लेखन-कार्य लिखें, 'ख़ुद जाँचें' पर टिक करें और क्विज़ दें।", 20],
    ["Do one more module, or write for 10 minutes on the Writing Desk.", "एक और मॉड्यूल करें, या लेखन मेज़ पर 10 मिनट लिखें।", 15],
    ["Write about 150 words on the Writing Desk, then run the Language Lens check / Grammar check. Was the feedback clear?", "लेखन मेज़ पर लगभग 150 शब्द लिखें, फिर भाषा-दृष्टि जाँच / व्याकरण जाँच चलाएँ। क्या सुझाव समझ आए?", 15],
    ["Ask Qalam Saathi one real question about your writing, and follow where it sends you.", "क़लम साथी से अपने लेखन के बारे में एक असली सवाल पूछें और जहाँ वह भेजे, वहाँ जाएँ।", 10],
    ["Build a story on the Beat Board using one structure and its example.", "बीट बोर्ड पर किसी एक ढाँचे और उसके उदाहरण की मदद से एक कहानी बनाएँ।", 15],
    ["Make a learning plan (Planner) and download your wall calendar PDF. Do one module.", "योजनाकार में सीखने की योजना बनाएँ और दीवार-कैलेंडर PDF डाउनलोड करें। एक मॉड्यूल करें।", 20],
    ["Offline day: turn on airplane mode, open the app and continue a lesson. Then tap 'Share my progress'.", "ऑफ़लाइन दिन: एयरप्लेन मोड चालू करें, ऐप खोलें और कोई पाठ आगे बढ़ाएँ। फिर 'मेरी प्रगति साझा करें' दबाएँ।", 15],
    ["Explore: read the life story of a writer you like (Writers of the World) and one Daily Spark.", "घूमकर देखें: अपनी पसंद के किसी लेखक की जीवन-कहानी (दुनिया के लेखक) और एक रोज़ की चिंगारी पढ़ें।", 10],
    ["Try a level higher: open one Advanced or Professional module in your track.", "एक लेवल ऊपर जाएँ: अपने ट्रैक का कोई उन्नत या प्रोफ़ेशनल मॉड्यूल खोलें।", 15],
    ["Free day: use the app however you like.", "आज़ाद दिन: ऐप जैसे चाहें इस्तेमाल करें।", 15],
    ["Start one real piece of writing you care about (story, scene, poem, script or post).", "कोई असली रचना शुरू करें जो आपके लिए मायने रखती हो (कहानी, सीन, कविता, स्क्रिप्ट या पोस्ट)।", 20],
    ["Keep working on your piece. Use any lesson that helps.", "अपनी रचना पर काम जारी रखें। जो पाठ मदद करे, उसका इस्तेमाल करें।", 20],
    ["Last day: fill in the final survey (about 5 minutes) and tap 'Share my progress'. Thank you!", "आख़िरी दिन: अंतिम सर्वे भरें (लगभग 5 मिनट) और 'मेरी प्रगति साझा करें' दबाएँ। धन्यवाद!", 10]
  ],
  /* daily check-in → Netlify form "trial-checkin" */
  checkin: {
    did: [["module","A module","मॉड्यूल"],["desk","Writing Desk","लेखन मेज़"],["compass","Writer Compass","क़लम-कम्पास"],["beats","Beat Board","बीट बोर्ड"],["saathi","Qalam Saathi","क़लम साथी"],["plan","Planner / calendar","योजनाकार / कैलेंडर"],["other","Something else","कुछ और"]],
    minutes: [["0-5","Under 5 min","5 मिनट से कम"],["5-15","5–15 min","5–15 मिनट"],["15-30","15–30 min","15–30 मिनट"],["30+","More than 30 min","30 मिनट से ज़्यादा"]]
  },
  /* day-14 survey → Netlify form "trial-survey". SUS: the standard 10 statements, 1 = strongly disagree … 5 = strongly agree. */
  sus: [
    ["I think that I would like to use this app frequently.", "मुझे लगता है कि मैं यह ऐप अक्सर इस्तेमाल करना चाहूँगा/चाहूँगी।"],
    ["I found the app unnecessarily complex.", "मुझे यह ऐप बेवजह उलझा हुआ लगा।"],
    ["I thought the app was easy to use.", "मुझे यह ऐप इस्तेमाल करने में आसान लगा।"],
    ["I think that I would need the support of a technical person to be able to use this app.", "मुझे लगता है कि इस ऐप को चलाने के लिए मुझे किसी तकनीकी जानकार की मदद चाहिए होगी।"],
    ["I found the various functions in this app were well integrated.", "मुझे लगा कि इस ऐप के अलग-अलग हिस्से अच्छी तरह जुड़े हुए हैं।"],
    ["I thought there was too much inconsistency in this app.", "मुझे इस ऐप में बहुत ज़्यादा बेमेलपन लगा।"],
    ["I would imagine that most people would learn to use this app very quickly.", "मुझे लगता है कि ज़्यादातर लोग यह ऐप बहुत जल्दी चलाना सीख जाएँगे।"],
    ["I found the app very cumbersome to use.", "मुझे यह ऐप चलाना बहुत झंझट भरा लगा।"],
    ["I felt very confident using the app.", "ऐप इस्तेमाल करते हुए मुझे पूरा भरोसा महसूस हुआ।"],
    ["I needed to learn a lot of things before I could get going with this app.", "इस ऐप को शुरू करने से पहले मुझे बहुत-सी बातें सीखनी पड़ीं।"]
  ],
  /* question texts the Trial page and docs/trial-kit/ both read (word for word the same). Scales: 1 = strongly disagree … 5 = strongly agree; recommend 0–10. */
  extra: {
    opened: ["Did you open the app today?", "क्या आज आपने ऐप खोला?"],
    minutes: ["About how long did you use it?", "लगभग कितनी देर इस्तेमाल किया?"],
    did: ["What did you use today? (pick any)", "आज क्या-क्या इस्तेमाल किया? (जितने चाहें चुनें)"],
    confusing: ["Was anything confusing, slow or broken today? (optional)", "क्या आज कुछ उलझाने वाला, धीमा या ख़राब लगा? (ज़रूरी नहीं)"],
    mood: ["How did using the app feel today? (optional)", "आज ऐप इस्तेमाल करना कैसा लगा? (ज़रूरी नहीं)"],
    feels_like_me: ["This app feels made for someone like me.", "यह ऐप मेरे जैसे किसी इंसान के लिए बना लगता है।"],
    hindi_clear: ["The Hindi in the app was clear and easy to understand.", "ऐप की हिंदी साफ़ और समझने में आसान थी।"],
    hindi_natural: ["The Hindi sounded natural, the way people really speak.", "ऐप की हिंदी स्वाभाविक लगी, जैसी लोग सच में बोलते हैं।"],
    english_only: ["I used English only", "मैंने सिर्फ़ अंग्रेज़ी इस्तेमाल की"],
    most_useful: ["What was the most useful part of the app for you?", "आपके लिए ऐप का सबसे काम का हिस्सा कौन-सा था?"],
    most_confusing: ["What was the most confusing or annoying part?", "सबसे ज़्यादा उलझाने वाला या परेशान करने वाला हिस्सा कौन-सा था?"],
    wrong_fact: ["Did you spot a wrong fact, name, date or quote? Where? (optional)", "क्या आपको कोई ग़लत तथ्य, नाम, साल या उद्धरण दिखा? कहाँ? (ज़रूरी नहीं)"],
    recommend: ["How likely are you to recommend this app to a friend who wants to write? (0 = not at all, 10 = definitely)", "आप यह ऐप लिखना चाहने वाले किसी दोस्त को कितना सुझाएँगे? (0 = बिल्कुल नहीं, 10 = ज़रूर)"],
    pay: ["Would you pay for any of these? (pick any)", "क्या आप इनमें से किसी के लिए पैसे देंगे? (जितने चाहें चुनें)"],
    price: ["If you would pay, how much feels fair, and for what? (optional)", "अगर देंगे, तो कितना ठीक लगेगा, और किस चीज़ के लिए? (ज़रूरी नहीं)"],
    scale: [["Strongly disagree", "बिल्कुल असहमत"], ["Disagree", "असहमत"], ["Neutral", "न सहमत, न असहमत"], ["Agree", "सहमत"], ["Strongly agree", "पूरी तरह सहमत"]]
  },
  pay: [["none","Nothing","कुछ नहीं"],["templates","Templates (pitch deck, series bible…)","टेम्पलेट (पिच डेक, सीरीज़ बाइबल…)"],["workshops","Live workshops / challenges","लाइव वर्कशॉप / चैलेंज"],["feedback","Feedback on my writing","मेरे लेखन पर राय"],["certificate","Certificates","प्रमाणपत्र"],["pro","A Pro version","प्रो वर्ज़न"]]
};
