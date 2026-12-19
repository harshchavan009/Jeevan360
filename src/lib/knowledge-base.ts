export type SupportedLanguage = "en" | "hi" | "gu";

export interface KnowledgeChunk {
  id: string;
  topic: string;
  sourceTitle: string;
  sourceUrl: string;
  keywords: string[];
  answer: Record<SupportedLanguage, string>;
}

export const KNOWLEDGE_BASE: KnowledgeChunk[] = [
  {
    id: "kb-term-vs-endowment",
    topic: "Term Insurance vs Endowment",
    sourceTitle: "IRDAI Policyholder Education Handbook (Life Insurance Basics)",
    sourceUrl: "https://policyholder.gov.in/",
    keywords: ["term", "endowment", "difference", "pure", "savings", "return", "टर्म", "एंडोमेंट", "अंतर", "ટર્મ", "એન્ડોમેન્ટ", "તફાવત"],
    answer: {
      en: "Term life insurance is pure protection: it pays a chosen sum assured to your nominee if you pass away during the policy term, with no maturity payout if you survive. Because it separates protection from savings, term cover generally costs less per lakh of sum assured than an endowment or money-back plan. Endowment plans combine a life cover component with a savings component that pays out at maturity, so premiums are higher for the same sum assured. Neither product is universally better; they serve different goals. This is general education, not personalised advice.",
      hi: "टर्म लाइफ इंश्योरेंस शुद्ध सुरक्षा योजना है: यदि पॉलिसी अवधि के दौरान बीमित व्यक्ति का निधन हो जाए, तो नॉमिनी को बीमित राशि (सम एश्योर्ड) मिलती है, और अवधि पूरी होने पर जीवित रहने पर कोई परिपक्वता राशि नहीं मिलती। इसमें सुरक्षा और बचत अलग रहते हैं, इसलिए समान कवर के लिए इसका प्रीमियम सामान्यतः कम होता है। एंडोमेंट प्लान में सुरक्षा और बचत दोनों शामिल होते हैं और अवधि पूरी होने पर परिपक्वता लाभ मिलता है, इसलिए प्रीमियम अधिक होता है। यह केवल सामान्य शैक्षिक जानकारी है, व्यक्तिगत वित्तीय सलाह नहीं।",
      gu: "ટર્મ લાઈફ ઈન્સ્યોરન્સ શુદ્ધ સુરક્ષા યોજના છે: પોલિસી મુદત દરમિયાન વીમાધારકનું અવસાન થાય તો નોમિનીને સમ એશ્યોર્ડ રકમ મળે છે, અને મુદત પૂર્ણ થયા પછી કોઈ મેચ્યોરિટી રકમ મળતી નથી. તેમાં સુરક્ષા અને બચત અલગ હોય છે, તેથી સમાન કવર માટે પ્રીમિયમ સામાન્ય રીતે ઓછું હોય છે. એન્ડોમેન્ટ પ્લાનમાં સુરક્ષા અને બચત બંને હોય છે અને મુદત પૂર્ણ થતાં મેચ્યોરિટી લાભ મળે છે, તેથી પ્રીમિયમ વધુ હોય છે. આ માત્ર સામાન્ય શૈક્ષણિક માહિતી છે, વ્યક્તિગત સલાહ નથી.",
    },
  },
  {
    id: "kb-sum-assured",
    topic: "Sum Assured & Protection Gap",
    sourceTitle: "JEEVAN360 Protection Methodology & IRDAI Glossary",
    sourceUrl: "https://policyholder.gov.in/",
    keywords: ["sum assured", "how much", "cover", "gap", "calculate", "income", "कवर", "बीमित राशि", "कितना", "અંતર", "કવર", "કેટલું", "વીમા રકમ"],
    answer: {
      en: "Sum assured is the base amount payable on a valid claim during the policy term, subject to policy terms and exclusions. Instead of relying only on a thumb rule like 10x income, an educational needs estimate adds household liabilities, present value of future living expenses for dependents, and major goals (such as education), then subtracts existing liquid savings, investments, and current life cover. Any positive balance is your estimated protection gap. Employer group cover is noted separately because it usually ends when you change jobs.",
      hi: "सम एश्योर्ड वह मूल राशि है जो पॉलिसी शर्तों और अपवादों के अधीन वैध क्लेम पर देय होती है। केवल 10 गुना आय जैसे नियम के बजाय, शैक्षिक आकलन में घर के कर्ज, आश्रितों के भविष्य के खर्च का वर्तमान मूल्य और बड़े लक्ष्य (जैसे बच्चों की शिक्षा) जोड़े जाते हैं, फिर उपलब्ध बचत, निवेश और मौजूदा जीवन बीमा घटाया जाता है। शेष सकारात्मक राशि आपका अनुमानित सुरक्षा अंतर (प्रोटेक्शन गैप) है। नियोक्ता (ऑफिस) कवर को अलग से ध्यान में रखें क्योंकि नौकरी बदलने पर वह समाप्त हो सकता है।",
      gu: "સમ એશ્યોર્ડ એ મૂળ રકમ છે જે પોલિસીની શરતો અને અપવાદોને આધીન માન્ય ક્લેમ પર ચૂકવવામાં આવે છે. માત્ર 10 ગણી આવક જેવા નિયમને બદલે, શૈક્ષણિક અંદાજમાં ઘરના દેવા, આશ્રિતોના ભવિષ્યના ખર્ચનું વર્તમાન મૂલ્ય અને મોટા ધ્યેયો (જેમ કે બાળકોનું શિક્ષણ) ઉમેરવામાં આવે છે, અને પછી બચત, રોકાણ અને હાલનો વીમો બાદ કરવામાં આવે છે. બાકી રહેતી રકમ તમારું અંદાજિત સુરક્ષા અંતર છે. નોકરીદાતાનું ગ્રુપ કવર નોકરી બદલતા બંધ થઈ શકે છે.",
    },
  },
  {
    id: "kb-freelook",
    topic: "Free-Look Period",
    sourceTitle: "IRDAI Protection of Policyholders' Interests Regulations",
    sourceUrl: "https://irdai.gov.in/",
    keywords: ["free look", "free-look", "cancel", "refund", "return policy", "फ्री लुक", "रद्द", "ફ્રી લુક", "રદ", "રીફંડ"],
    answer: {
      en: "The free-look period allows a policyholder to review the received policy document carefully and cancel it if they disagree with any terms or conditions. Under IRDAI's updated policyholders' interests framework (2024), the free-look window for life insurance policies is 30 days from receipt of the policy document (electronic or physical). Deductions may apply for proportionate risk premium for the period covered, medical examination expenses, and stamp duty as stated in the policy contract. Always check your exact policy schedule.",
      hi: "फ्री-लुक अवधि में पॉलिसीधारक प्राप्त पॉलिसी दस्तावेज को ध्यान से पढ़कर शर्तों से असहमत होने पर उसे रद्द कर सकता है। IRDAI के 2024 के पॉलिसीधारक हित ढांचे के अनुसार, जीवन बीमा पॉलिसी के लिए दस्तावेज (इलेक्ट्रॉनिक या भौतिक) मिलने की तारीख से 30 दिनों की फ्री-लुक अवधि होती है। आनुपातिक जोखिम प्रीमियम, मेडिकल जांच खर्च और स्टाम्प ड्यूटी जैसी कटौती पॉलिसी अनुबंध के अनुसार लागू हो सकती हैं। सटीक विवरण के लिए अपनी पॉलिसी अनुसूची जांचें।",
      gu: "ફ્રી-લુક સમયગાળામાં પોલિસીધારક મળેલા પોલિસી દસ્તાવેજને ધ્યાનથી વાંચીને જો કોઈ શરતથી અસંમત હોય તો તેને રદ કરી શકે છે. IRDAI ના 2024 ના નિયમો મુજબ જીવન વીમા પોલિસી માટે દસ્તાવેજ (ઈલેક્ટ્રોનિક કે ભૌતિક) મળ્યાની તારીખથી 30 દિવસનો ફ્રી-લુક સમયગાળો મળે છે. કવર થયેલા સમયનું પ્રમાણસર જોખમ પ્રીમિયમ, મેડિકલ તપાસ ખર્ચ અને સ્ટેમ્પ ડ્યુટીની કપાત પોલિસી કરાર મુજબ થઈ શકે છે. ચોક્કસ વિગતો માટે તમારું પોલિસી શેડ્યૂલ તપાસો.",
    },
  },
  {
    id: "kb-waiting-exclusion",
    topic: "Waiting Period & Exclusions",
    sourceTitle: "IRDAI Policyholder Education Handbook",
    sourceUrl: "https://policyholder.gov.in/",
    keywords: ["exclusion", "waiting", "suicide", "contestability", "claim reject", "अपवाद", "वेटिंग", "क्लेम", "અપવાદ", "રાહ", "ક્લેમ"],
    answer: {
      en: "Exclusions list events under which a policy does not pay the full benefit. In Indian individual life insurance contracts, a standard suicide clause typically limits payout during the first 12 months from risk commencement or revival (usually to a share of premiums paid or surrender value, per the contract). Waiting periods also apply to certain riders (such as critical illness riders). Always read the exclusions, waiting period, and revival sections of your actual policy contract and disclose accurate health and lifestyle details in the proposal form.",
      hi: "अपवाद (एक्सक्लूजन) वे स्थितियां हैं जिनमें पॉलिसी पूर्ण लाभ का भुगतान नहीं करती। भारतीय व्यक्तिगत जीवन बीमा अनुबंधों में सामान्यतः जोखिम प्रारंभ या पुनर्जीवन (रिवाइवल) के पहले 12 महीनों में आत्महत्या खंड लागू होता है। कुछ राइडर्स (जैसे क्रिटिकल इलनेस राइडर) पर वेटिंग पीरियड भी लागू होता है। हमेशा अपने वास्तविक पॉलिसी दस्तावेज में अपवाद, वेटिंग पीरियड और रिवाइवल अनुभाग पढ़ें तथा प्रस्ताव फॉर्म में स्वास्थ्य व जीवनशैली की सही जानकारी दें।",
      gu: "અપવાદ (એક્સક્લુઝન) એવી પરિસ્થિતિઓ છે જેમાં પોલિસી પૂર્ણ લાભ ચૂકવતી નથી. ભારતીય વ્યક્તિગત જીવન વીમા કરારોમાં સામાન્ય રીતે પ્રથમ 12 મહિના દરમિયાન આત્મહત્યા સંબંધિત શરત લાગુ પડે છે. કેટલાક રાઈડર્સ (જેમ કે ક્રિટિકલ ઈલનેસ) પર વેઈટિંગ પીરિયડ પણ હોય છે. હંમેશા તમારા મૂળ પોલિસી દસ્તાવેજમાં અપવાદ અને વેઈટિંગ પીરિયડ વાંચો અને પ્રપોઝલ ફોર્મમાં સાચી આરોગ્ય માહિતી આપો.",
    },
  },
  {
    id: "kb-nominee",
    topic: "Nominee & Section 39",
    sourceTitle: "Insurance Act, 1938 (Section 39 Overview)",
    sourceUrl: "https://irdai.gov.in/",
    keywords: ["nominee", "beneficiary", "claimant", "family", "update", "नॉमिनी", "वारिस", "નોમિની", "વારસ"],
    answer: {
      en: "A nominee is the person designated to receive the policy proceeds in the event of a claim. Under Section 39 of the Insurance Act (as amended), when immediate family members (spouse, parents, or children) are named as nominees, they are generally treated as beneficial nominees unless specified otherwise. Keep nominee name, relationship, and contact details updated after major life events such as marriage, childbirth, or a family loss, and store the policy schedule where your nominee can find it.",
      hi: "नॉमिनी वह व्यक्ति है जिसे क्लेम की स्थिति में पॉलिसी की राशि प्राप्त करने के लिए नामित किया जाता है। बीमा अधिनियम की धारा 39 (संशोधित) के अनुसार, जब जीवनसाथी, माता-पिता या बच्चों को नामित किया जाता है, तो उन्हें सामान्यतः बेनिफिशियल नॉमिनी माना जाता है। शादी, बच्चे के जन्म या किसी बड़े पारिवारिक बदलाव के बाद नॉमिनी विवरण अपडेट रखें और पॉलिसी दस्तावेज ऐसी सुरक्षित जगह रखें जिसकी जानकारी परिवार को हो।",
      gu: "નોમિની એ વ્યક્તિ છે જે ક્લેમની સ્થિતિમાં પોલિસીની રકમ મેળવવા માટે નિયુક્ત થાય છે. વીમા અધિનિયમની કલમ 39 (સુધારેલી) મુજબ જ્યારે જીવનસાથી, માતા-પિતા કે બાળકોને નોમિની બનાવવામાં આવે છે, ત્યારે તેમને સામાન્ય રીતે બેનિફિશિયલ નોમિની ગણવામાં આવે છે. લગ્ન, બાળકના જન્મ કે મોટા પારિવારિક ફેરફાર પછી નોમિની વિગતો અપડેટ રાખો અને પોલિસી દસ્તાવેજ પરિવારને મળી શકે તે રીતે સાચવો.",
    },
  },
  {
    id: "kb-ppt-vs-pt",
    topic: "Policy Term vs Premium Payment Term",
    sourceTitle: "IRDAI Policyholder Glossary",
    sourceUrl: "https://policyholder.gov.in/",
    keywords: ["premium payment term", "ppt", "policy term", "regular pay", "limited pay", "प्रीमियम भुगतान", "अवधि", "પ્રીમિયમ મુદત", "પોલિસી મુદત"],
    answer: {
      en: "Policy term is the total duration for which life insurance cover remains active. Premium payment term (PPT) is the number of years you actually pay premiums. In Regular Pay, PPT equals the policy term. In Limited Pay, you pay higher annual premiums for fewer years while cover continues for the full policy term. Compare the total cash outflow and opportunity cost before choosing between Regular and Limited Pay.",
      hi: "पॉलिसी अवधि (पॉलिसी टर्म) वह कुल समय है जब तक जीवन बीमा कवर सक्रिय रहता है। प्रीमियम भुगतान अवधि (PPT) वे वर्ष हैं जिनमें आप प्रीमियम जमा करते हैं। रेगुलर पे में PPT पॉलिसी अवधि के बराबर होती है। लिमिटेड पे में आप कम वर्षों तक अधिक प्रीमियम भरते हैं जबकि कवर पूरी अवधि तक जारी रहता है। विकल्प चुनने से पहले कुल भुगतान और अपनी नकदी प्रवाह स्थिति की तुलना करें।",
      gu: "પોલિસી મુદત (પોલિસી ટર્મ) એ કુલ સમય છે જ્યાં સુધી જીવન વીમા કવર સક્રિય રહે છે. પ્રીમિયમ ચુકવણી મુદત (PPT) એ વર્ષો છે જેમાં તમે પ્રીમિયમ ચૂકવો છો. રેગ્યુલર પેમાં PPT અને પોલિસી મુદત સમાન હોય છે. લિમિટેડ પેમાં તમે ઓછા વર્ષો માટે વધુ પ્રીમિયમ ચૂકવો છો પરંતુ કવર પૂરી મુદત માટે ચાલુ રહે છે. પસંદગી કરતા પહેલા કુલ ખર્ચ અને તમારી નાણાકીય સુવિધા સરખાવો.",
    },
  },
  {
    id: "kb-rider",
    topic: "Riders (Optional Add-ons)",
    sourceTitle: "IRDAI Policyholder Education Handbook",
    sourceUrl: "https://policyholder.gov.in/",
    keywords: ["rider", "add-on", "critical illness", "accidental", "waiver", "राइडर", "અતિરિક્ત", "રાઈડર"],
    answer: {
      en: "Riders are optional add-ons that extend a base life insurance policy for an additional premium. Common examples include Accidental Death Benefit, Critical Illness, and Waiver of Premium riders. Always review the specific trigger definitions, survival period, waiting period, and exclusions of each rider in the brochure and policy contract before adding it.",
      hi: "राइडर्स वैकल्पिक ऐड-ऑन होते हैं जो अतिरिक्त प्रीमियम पर आपकी मूल जीवन बीमा पॉलिसी को विस्तार देते हैं। सामान्य उदाहरणों में एक्सीडेंटल डेथ बेनिफिट, क्रिटिकल इलनेस और वेवर ऑफ प्रीमियम राइडर शामिल हैं। कोई भी राइडर जोड़ने से पहले ब्रोशर और पॉलिसी अनुबंध में उसकी परिभाषाएं, वेटिंग पीरियड और अपवाद अवश्य पढ़ें।",
      gu: "રાઈડર્સ વૈકલ્પિક એડ-ઓન છે જે વધારાના પ્રીમિયમ સાથે મૂળ જીવન વીમા પોલિસીમાં વધારાનું કવર ઉમેરે છે. સામાન્ય ઉદાહરણોમાં એક્સિડેન્ટલ ડેથ બેનિફિટ, ક્રિટિકલ ઈલનેસ અને વેવર ઓફ પ્રીમિયમ રાઈડર સામેલ છે. કોઈપણ રાઈડર ઉમેરતા પહેલા તેની શરતો, વેઈટિંગ પીરિયડ અને અપવાદો ધ્યાનથી વાંચો.",
    },
  },
];

const SBI_PRODUCT_PATTERN =
  /\b(sbi\s*life\s*(e?shield|smart|saral|shubh|anmol|poorna|grameen|platina|retire|wealth|bima|next)|exact\s*premium|quote|recommend\s+a\s+plan|which\s+policy\s+should\s+i\s+buy|buy\s+for\s+me)\b/i;

export interface LocalRagResponse {
  reply: string;
  sources: { title: string; url: string }[];
  mode: "local_rag_fallback";
  refused: boolean;
}

export function answerWithLocalRag(
  question: string,
  language: SupportedLanguage
): LocalRagResponse {
  const q = question.toLowerCase();

  // Honest guardrail: refuse to fabricate specific insurer product pricing/terms or give regulated advice
  if (SBI_PRODUCT_PATTERN.test(q)) {
    const refusal: Record<SupportedLanguage, string> = {
      en: "I cannot verify current SBI Life product-specific premiums, brochures, or policy terms, and JEEVAN360 does not provide personalised or regulated insurance advice. Please refer to the official insurer website, the official Key Information Document / Customer Information Sheet, or an IRDAI-licensed advisor. I can still explain general concepts such as term vs endowment, sum assured, free-look period, exclusions, or nominee rules.",
      hi: "मैं किसी विशिष्ट SBI Life प्लान के वर्तमान प्रीमियम, ब्रोशर या पॉलिसी शर्तों की पुष्टि नहीं कर सकता, और JEEVAN360 व्यक्तिगत या नियामक बीमा सलाह प्रदान नहीं करता। कृपया आधिकारिक बीमा कंपनी वेबसाइट, कस्टमर इन्फॉर्मेशन शीट या IRDAI-लाइसेंस प्राप्त सलाहकार से संपर्क करें। मैं टर्म बनाम एंडोमेंट, सम एश्योर्ड, फ्री-लुक अवधि, अपवाद और नॉमिनी नियम जैसी सामान्य अवधारणाएं समझा सकता हूं।",
      gu: "હું કોઈ ચોક્કસ SBI Life પ્લાનના હાલના પ્રીમિયમ, બ્રોશર કે પોલિસી શરતોની પુષ્ટિ કરી શકતો નથી, અને JEEVAN360 વ્યક્તિગત કે નિયમનકારી વીમા સલાહ આપતું નથી. કૃપા કરીને સત્તાવાર વીમા કંપની વેબસાઈટ, કસ્ટમર ઈન્ફોર્મેશન શીટ અથવા IRDAI-લાઈસન્સ ધરાવતા સલાહકારનો સંપર્ક કરો. હું ટર્મ વિ એન્ડોમેન્ટ, સમ એશ્યોર્ડ, ફ્રી-લુક સમયગાળો, અપવાદ અને નોમિની નિયમો જેવી સામાન્ય બાબતો સમજાવી શકું છું.",
    };
    return {
      reply: refusal[language],
      sources: [
        { title: "IRDAI Policyholder Portal", url: "https://policyholder.gov.in/" },
        { title: "JEEVAN360 Independence & Scope Notice", url: "/terms" },
      ],
      mode: "local_rag_fallback",
      refused: true,
    };
  }

  let bestChunk: KnowledgeChunk | null = null;
  let bestScore = 0;

  for (const chunk of KNOWLEDGE_BASE) {
    let score = 0;
    for (const kw of chunk.keywords) {
      if (q.includes(kw.toLowerCase())) {
        score += kw.length >= 6 ? 3 : 2;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestChunk = chunk;
    }
  }

  if (bestChunk && bestScore >= 2) {
    return {
      reply: bestChunk.answer[language],
      sources: [{ title: bestChunk.sourceTitle, url: bestChunk.sourceUrl }],
      mode: "local_rag_fallback",
      refused: false,
    };
  }

  const fallback: Record<SupportedLanguage, string> = {
    en: "I do not have a verified reference for that specific question in the local educational knowledge base, so I will not guess. I can help explain: (1) Term vs Endowment insurance, (2) Sum Assured & Protection Gap formula, (3) Free-look period (30 days under IRDAI's 2024 framework), (4) Waiting periods & exclusions, (5) Nominee rules (Section 39), (6) Policy term vs Premium payment term, and (7) Optional riders. Try asking about one of those topics.",
    hi: "मेरे स्थानीय शैक्षिक ज्ञानकोश में इस विशिष्ट प्रश्न का सत्यापित संदर्भ उपलब्ध नहीं है, इसलिए मैं अनुमान नहीं लगाऊंगा। मैं इन विषयों पर समझा सकता हूं: (1) टर्म बनाम एंडोमेंट, (2) सम एश्योर्ड और सुरक्षा अंतर, (3) फ्री-लुक अवधि, (4) वेटिंग पीरियड और अपवाद, (5) नॉमिनी नियम, (6) पॉलिसी टर्म बनाम प्रीमियम भुगतान अवधि, और (7) राइडर्स।",
    gu: "મારા સ્થાનિક શૈક્ષણિક જ્ઞાનકોશમાં આ ચોક્કસ પ્રશ્નનો ચકાસાયેલ સંદર્ભ નથી, તેથી હું અંદાજ નહીં લગાવું. હું આ વિષયો સમજાવી શકું છું: (1) ટર્મ વિ એન્ડોમેન્ટ, (2) સમ એશ્યોર્ડ અને સુરક્ષા અંતર, (3) ફ્રી-લુક સમયગાળો, (4) વેઈટિંગ પીરિયડ અને અપવાદ, (5) નોમિની નિયમો, (6) પોલિસી ટર્મ વિ પ્રીમિયમ ચુકવણી મુદત, અને (7) રાઈડર્સ.",
  };

  return {
    reply: fallback[language],
    sources: [{ title: "IRDAI Policyholder Education Handbook", url: "https://policyholder.gov.in/" }],
    mode: "local_rag_fallback",
    refused: false,
  };
}
