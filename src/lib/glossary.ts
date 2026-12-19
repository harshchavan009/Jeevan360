import type { SupportedLanguage } from "./knowledge-base";

export interface GlossaryTerm {
  id: string;
  term: string;
  category: "Core" | "Premium" | "Policy Terms" | "Claims" | "Planning";
  definition: Record<SupportedLanguage, string>;
}

// Note: Hindi and Gujarati translations are drafted for educational prototype review;
// flag for native-speaker and legal review before public production launch.
export const INSURANCE_GLOSSARY: GlossaryTerm[] = [
  {
    id: "sum-assured",
    term: "Sum Assured",
    category: "Core",
    definition: {
      en: "The base guaranteed amount payable on a valid claim under the policy contract, subject to terms and exclusions.",
      hi: "वैध क्लेम की स्थिति में पॉलिसी शर्तों के अधीन देय मूल बीमित राशि।",
      gu: "માન્ય ક્લેમની સ્થિતિમાં પોલિસી શરતોને આધીન ચૂકવવાપાત્ર મૂળ વીમા રકમ.",
    },
  },
  {
    id: "term-insurance",
    term: "Term Insurance",
    category: "Core",
    definition: {
      en: "Pure life protection that pays the sum assured on death during the policy term, with no maturity payout.",
      hi: "शुद्ध जीवन सुरक्षा योजना जिसमें पॉलिसी अवधि के दौरान निधन पर बीमित राशि मिलती है।",
      gu: "શુદ્ધ જીવન સુરક્ષા યોજના જેમાં પોલિસી મુદત દરમિયાન અવસાન પર વીમા રકમ મળે છે.",
    },
  },
  {
    id: "policy-term",
    term: "Policy Term",
    category: "Policy Terms",
    definition: {
      en: "Total duration for which life insurance coverage remains active.",
      hi: "कुल अवधि जिसके दौरान जीवन बीमा कवर सक्रिय रहता है।",
      gu: "કુલ સમયગાળો જે દરમિયાન જીવન વીમા કવર સક્રિય રહે છે.",
    },
  },
  {
    id: "premium-payment-term",
    term: "Premium Payment Term (PPT)",
    category: "Premium",
    definition: {
      en: "Number of years you actually pay premiums; in Limited Pay it is shorter than the policy term.",
      hi: "वे वर्ष जिनमें आप प्रीमियम का भुगतान करते हैं।",
      gu: "એ વર્ષો જેમાં તમે પ્રીમિયમ ચૂકવો છો.",
    },
  },
  {
    id: "nominee",
    term: "Nominee",
    category: "Claims",
    definition: {
      en: "Person designated under Section 39 to receive policy proceeds in the event of a claim.",
      hi: "धारा 39 के तहत नामित व्यक्ति जो क्लेम की राशि प्राप्त करता है।",
      gu: "કલમ 39 હેઠળ નિયુક્ત વ્યક્તિ જે ક્લેમની રકમ મેળવે છે.",
    },
  },
  {
    id: "free-look-period",
    term: "Free-Look Period",
    category: "Policy Terms",
    definition: {
      en: "30-day review window from receipt of the policy document (per IRDAI 2024 rules) to cancel if you disagree with terms.",
      hi: "पॉलिसी मिलने के 30 दिनों की अवधि जिसमें असहमत होने पर पॉलिसी रद्द की जा सकती है।",
      gu: "પોલિસી મળ્યાના 30 દિવસનો સમયગાળો જેમાં શરતોથી અસંમત હોય તો પોલિસી રદ કરી શકાય છે.",
    },
  },
  {
    id: "grace-period",
    term: "Grace Period",
    category: "Premium",
    definition: {
      en: "Extra days allowed after the premium due date during which the policy stays in force without lapsing.",
      hi: "प्रीमियम देय तिथि के बाद दिया जाने वाला अतिरिक्त समय।",
      gu: "પ્રીમિયમની નિયત તારીખ પછી મળતો વધારાનો સમય.",
    },
  },
  {
    id: "surrender-value",
    term: "Surrender Value",
    category: "Policy Terms",
    definition: {
      en: "Amount payable if a policyholder voluntarily exits a savings-linked policy before maturity.",
      hi: "अवधि पूरी होने से पहले बचत पॉलिसी बंद करने पर मिलने वाली राशि।",
      gu: "મુદત પૂર્ણ થતાં પહેલાં બચત પોલિસી બંધ કરવા પર મળતી રકમ.",
    },
  },
  {
    id: "rider",
    term: "Rider",
    category: "Core",
    definition: {
      en: "Optional add-on benefit such as Accidental Death or Critical Illness attached for an extra premium.",
      hi: "अतिरिक्त प्रीमियम पर जोड़ा जाने वाला वैकल्पिक सुरक्षा लाभ।",
      gu: "વધારાના પ્રીમિયમ પર ઉમેરાતો વૈકલ્પિક સુરક્ષા લાભ.",
    },
  },
  {
    id: "exclusion",
    term: "Exclusion",
    category: "Claims",
    definition: {
      en: "Specific event or circumstance under which the policy contract does not pay the full benefit.",
      hi: "ऐसी स्थिति जिसमें पॉलिसी पूर्ण लाभ का भुगतान नहीं करती।",
      gu: "એવી પરિસ્થિતિ જેમાં પોલિસી પૂર્ણ લાભ ચૂકવતી નથી.",
    },
  },
  {
    id: "waiting-period",
    term: "Waiting Period",
    category: "Policy Terms",
    definition: {
      en: "Initial period before certain rider or benefit claims become eligible.",
      hi: "प्रारंभिक समय जिसके बाद कुछ राइडर क्लेम मान्य होते हैं।",
      gu: "પ્રારંભિક સમયગાળો જે પછી કેટલાક રાઈડર ક્લેમ માન્ય બને છે.",
    },
  },
  {
    id: "claim-settlement-ratio",
    term: "Claim Settlement Ratio",
    category: "Claims",
    definition: {
      en: "Share of claims settled by an insurer out of total claims received in a financial year.",
      hi: "वित्तीय वर्ष में कुल प्राप्त क्लेम में से निपटाए गए क्लेम का प्रतिशत।",
      gu: "નાણાકીય વર્ષમાં મળેલા કુલ ક્લેમમાંથી પતાવેલા ક્લેમની ટકાવારી.",
    },
  },
  {
    id: "life-assured",
    term: "Life Assured",
    category: "Core",
    definition: {
      en: "The individual whose life is covered under the insurance policy.",
      hi: "वह व्यक्ति जिसके जीवन पर बीमा कवर लागू होता है।",
      gu: "એ વ્યક્તિ જેના જીવન પર વીમા કવર લાગુ પડે છે.",
    },
  },
  {
    id: "proposer",
    term: "Proposer",
    category: "Core",
    definition: {
      en: "The person who applies for, owns, and pays premiums for the policy.",
      hi: "वह व्यक्ति जो पॉलिसी के लिए आवेदन करता है और प्रीमियम भरता है।",
      gu: "એ વ્યક્તિ જે પોલિસી માટે અરજી કરે છે અને પ્રીમિયમ ચૂકવે છે.",
    },
  },
  {
    id: "endowment-plan",
    term: "Endowment Plan",
    category: "Core",
    definition: {
      en: "Life insurance policy combining protection with a savings component paid at maturity.",
      hi: "सुरक्षा और बचत को जोड़ने वाली बीमा योजना।",
      gu: "સુરક્ષા અને બચતને જોડતી વીમા યોજના.",
    },
  },
  {
    id: "ulip",
    term: "ULIP",
    category: "Core",
    definition: {
      en: "Unit Linked Insurance Plan investing part of premiums in market-linked funds with a 5-year lock-in.",
      hi: "यूनिट लिंक्ड बीमा योजना जिसमें प्रीमियम का हिस्सा बाजार से जुड़े फंड में लगता है।",
      gu: "યુનિટ લિંક્ડ વીમા યોજના જેમાં પ્રીમિયમનો ભાગ બજાર આધારિત ફંડમાં રોકાય છે.",
    },
  },
  {
    id: "group-term-cover",
    term: "Employer Group Cover",
    category: "Planning",
    definition: {
      en: "Life cover provided by an employer; typically ends when you change or leave the job.",
      hi: "नियोक्ता द्वारा दिया जाने वाला जीवन कवर जो नौकरी छोड़ने पर समाप्त हो सकता है।",
      gu: "નોકરીદાતા દ્વારા અપાતું જીવન કવર જે નોકરી બદલતા બંધ થઈ શકે છે.",
    },
  },
  {
    id: "protection-gap",
    term: "Protection Gap",
    category: "Planning",
    definition: {
      en: "Positive difference between a household's net financial requirement and its existing life cover.",
      hi: "परिवार की कुल वित्तीय आवश्यकता और मौजूदा बीमा कवर के बीच का अंतर।",
      gu: "પરિવારની કુલ નાણાકીય જરૂરિયાત અને હાલના વીમા કવર વચ્ચેનું અંતર.",
    },
  },
  {
    id: "underwriting",
    term: "Underwriting",
    category: "Core",
    definition: {
      en: "Insurer's risk assessment process based on age, health, occupation, and income before issuing a policy.",
      hi: "पॉलिसी जारी करने से पहले बीमा कंपनी द्वारा जोखिम मूल्यांकन की प्रक्रिया।",
      gu: "પોલિસી આપતા પહેલા વીમા કંપની દ્વારા જોખમ મૂલ્યાંકનની પ્રક્રિયા.",
    },
  },
  {
    id: "lapsation",
    term: "Policy Lapse",
    category: "Policy Terms",
    definition: {
      en: "Termination of active coverage when premiums remain unpaid past the grace period.",
      hi: "ग्रेस अवधि के बाद भी प्रीमियम न भरने पर कवर बंद हो जाना।",
      gu: "ગ્રેસ સમયગાળા પછી પણ પ્રીમિયમ ન ભરવાથી કવર બંધ થઈ જવું.",
    },
  },
  {
    id: "revival",
    term: "Policy Revival",
    category: "Policy Terms",
    definition: {
      en: "Process of restoring a lapsed policy by paying overdue premiums, interest, and meeting health checks.",
      hi: "बंद हुई पॉलिसी को बकाया प्रीमियम भरकर पुनः सक्रिय करने की प्रक्रिया।",
      gu: "બંધ થયેલી પોલિસીને બાકી પ્રીમિયમ ભરીને ફરી સક્રિય કરવાની પ્રક્રિયા.",
    },
  },
  {
    id: "paid-up-value",
    term: "Paid-Up Value",
    category: "Policy Terms",
    definition: {
      en: "Reduced sum assured when premiums stop after acquiring a minimum policy value.",
      hi: "प्रीमियम बंद करने पर घटा हुआ बीमित मूल्य।",
      gu: "પ્રીમિયમ બંધ કરવા પર ઘટાડેલી વીમા રકમ.",
    },
  },
  {
    id: "single-pay",
    term: "Single Pay",
    category: "Premium",
    definition: {
      en: "Paying the entire policy premium in one lump sum at inception.",
      hi: "शुरुआत में एकमुश्त पूरा प्रीमियम जमा करना।",
      gu: "શરૂઆતમાં એકસાથે પૂરું પ્રીમિયમ ચૂકવવું.",
    },
  },
  {
    id: "regular-pay",
    term: "Regular Pay",
    category: "Premium",
    definition: {
      en: "Paying premiums consistently throughout the entire policy term.",
      hi: "पूरी पॉलिसी अवधि के दौरान नियमित प्रीमियम भरना।",
      gu: "આખી પોલિસી મુદત દરમિયાન નિયમિત પ્રીમિયમ ચૂકવવું.",
    },
  },
  {
    id: "limited-pay",
    term: "Limited Pay",
    category: "Premium",
    definition: {
      en: "Paying premiums for fewer years than the total coverage term.",
      hi: "पूरी कवर अवधि से कम वर्षों तक प्रीमियम भरना।",
      gu: "કુલ કવર મુદત કરતાં ઓછા વર્ષો સુધી પ્રીમિયમ ચૂકવવું.",
    },
  },
  {
    id: "modal-premium",
    term: "Modal Premium",
    category: "Premium",
    definition: {
      en: "Instalment amount paid at the selected frequency (monthly, quarterly, half-yearly, or yearly).",
      hi: "चुनी हुई आवृत्ति पर भुगतान की जाने वाली प्रीमियम किस्त।",
      gu: "પસંદ કરેલી અવધિ પર ચૂકવાતો પ્રીમિયમ હપ્તો.",
    },
  },
  {
    id: "customer-information-sheet",
    term: "Customer Information Sheet (CIS)",
    category: "Policy Terms",
    definition: {
      en: "Concise official summary provided with a policy highlighting key benefits, exclusions, and claim steps.",
      hi: "पॉलिसी के साथ मिलने वाला मुख्य लाभ व शर्तों का संक्षिप्त सार।",
      gu: "પોલિસી સાથે મળતો મુખ્ય લાભ અને શરતોનો ટૂંકો સારાંશ.",
    },
  },
  {
    id: "suicide-clause",
    term: "Suicide Clause",
    category: "Claims",
    definition: {
      en: "Standard first-12-month exclusion limiting payout under Indian individual life policies.",
      hi: "पहले 12 महीनों में लागू मानक अपवाद नियम।",
      gu: "પ્રથમ 12 મહિનામાં લાગુ માનક અપવાદ નિયમ.",
    },
  },
  {
    id: "survival-period",
    term: "Survival Period",
    category: "Claims",
    definition: {
      en: "Number of days a policyholder must survive after diagnosis to claim certain critical illness riders.",
      hi: "गंभीर बीमारी के निदान के बाद क्लेम हेतु आवश्यक जीवित रहने की अवधि।",
      gu: "ગંભીર બીમારીના નિદાન પછી ક્લેમ માટે જરૂરી જીવિત રહેવાનો સમયગાળો.",
    },
  },
  {
    id: "waiver-of-premium",
    term: "Waiver of Premium Rider",
    category: "Core",
    definition: {
      en: "Optional rider that waives future premiums upon specified disability or critical illness.",
      hi: "गंभीर बीमारी या विकलांगता पर भविष्य के प्रीमियम माफ करने वाला राइडर।",
      gu: "ગંભીર બીમારી કે અપંગતા પર ભવિષ્યના પ્રીમિયમ માફ કરતો રાઈડર.",
    },
  },
  {
    id: "beneficial-nominee",
    term: "Beneficial Nominee",
    category: "Claims",
    definition: {
      en: "Immediate family nominee (spouse, parent, or child) treated as the rightful recipient under Section 39.",
      hi: "धारा 39 के तहत जीवनसाथी, माता-पिता या बच्चे जिन्हें वैध लाभार्थी माना जाता है।",
      gu: "કલમ 39 હેઠળ જીવનસાથી, માતા-પિતા કે બાળકો જેમને કાયદેસર લાભાર્થી ગણવામાં આવે છે.",
    },
  },
  {
    id: "appointee",
    term: "Appointee",
    category: "Claims",
    definition: {
      en: "Adult designated to receive policy proceeds on behalf of a minor nominee.",
      hi: "नाबालिग नॉमिनी की ओर से राशि प्राप्त करने हेतु नामित वयस्क।",
      gu: "સગીર નોમિની વતી રકમ મેળવવા નિયુક્ત પુખ્ત વ્યક્તિ.",
    },
  },
  {
    id: "assignment",
    term: "Policy Assignment",
    category: "Policy Terms",
    definition: {
      en: "Transferring policy rights to another party, commonly a bank as security for a home loan.",
      hi: "होम लोन जैसी गारंटी के लिए पॉलिसी अधिकार बैंक को हस्तांतरित करना।",
      gu: "હોમ લોન જેવી ગેરંટી માટે પોલિસીના અધિકાર બેંકને ટ્રાન્સફર કરવા.",
    },
  },
  {
    id: "mwpa",
    term: "MWP Act Endorsement",
    category: "Planning",
    definition: {
      en: "Married Women's Property Act option earmarking claim proceeds exclusively for wife and children.",
      hi: "विवाहित महिला संपत्ति अधिनियम के तहत पत्नी और बच्चों हेतु दावा सुरक्षित करना।",
      gu: "મેરીડ વિમેન્સ પ્રોપર્ટી એક્ટ હેઠળ પત્ની અને બાળકો માટે ક્લેમ સુરક્ષિત કરવો.",
    },
  },
  {
    id: "inflation",
    term: "Inflation",
    category: "Planning",
    definition: {
      en: "Rate at which everyday household costs rise each year, reducing purchasing power over time.",
      hi: "वह दर जिससे हर वर्ष घरेलू खर्च बढ़ते हैं।",
      gu: "એ દર જેનાથી દર વર્ષે ઘરખર્ચ વધે છે.",
    },
  },
  {
    id: "present-value",
    term: "Present Value (PV)",
    category: "Planning",
    definition: {
      en: "Today's lump-sum equivalent of future inflation-adjusted family living expenses.",
      hi: "भविष्य के घरेलू खर्चों का आज के रुपये में समतुल्य मूल्य।",
      gu: "ભવિષ્યના ઘરખર્ચનું આજના રૂપિયામાં સમકક્ષ મૂલ્ય.",
    },
  },
  {
    id: "discount-rate",
    term: "Expected Return / Discount Rate",
    category: "Planning",
    definition: {
      en: "Illustrative post-tax return used to express future family cashflows in today's rupees.",
      hi: "भविष्य के नकदी प्रवाह को आज के मूल्य में बदलने हेतु प्रयुक्त अनुमानित दर।",
      gu: "ભવિષ્યના ખર્ચને આજના મૂલ્યમાં દર્શાવવા માટે વપરાતો અંદાજિત દર.",
    },
  },
  {
    id: "runway",
    term: "Financial Runway",
    category: "Planning",
    definition: {
      en: "Number of years and months a household corpus can sustain expenses before depletion.",
      hi: "वह समय जब तक उपलब्ध कोष परिवार का खर्च चला सकता है।",
      gu: "એ સમયગાળો જ્યાં સુધી ઉપલબ્ધ રકમ પરિવારનો ખર્ચ ચલાવી શકે.",
    },
  },
  {
    id: "proposal-form",
    term: "Proposal Form",
    category: "Policy Terms",
    definition: {
      en: "Application document where you disclose health, lifestyle, occupation, and income accurately.",
      hi: "आवेदन फॉर्म जिसमें स्वास्थ्य, जीवनशैली व आय का सही विवरण दिया जाता है।",
      gu: "અરજી ફોર્મ જેમાં આરોગ્ય, જીવનશૈલી અને આવકની સાચી વિગતો અપાય છે.",
    },
  },
  {
    id: "contestability-period",
    term: "Section 45 (3-Year Rule)",
    category: "Claims",
    definition: {
      en: "Under Section 45 of the Insurance Act, a life policy cannot be called into question on any ground after 3 years.",
      hi: "बीमा अधिनियम की धारा 45 के अनुसार 3 वर्ष बाद पॉलिसी पर प्रश्न नहीं उठाया जा सकता।",
      gu: "વીમા અધિનિયમની કલમ 45 મુજબ 3 વર્ષ પછી પોલિસી પર પ્રશ્ન ઉઠાવી શકાતો નથી.",
    },
  },
  {
    id: "maturity-benefit",
    term: "Maturity Benefit",
    category: "Core",
    definition: {
      en: "Payout received at the end of a savings-oriented policy term if the life assured survives.",
      hi: "बचत पॉलिसी की अवधि पूरी होने पर मिलने वाला लाभ।",
      gu: "બચત પોલિસીની મુદત પૂર્ણ થતાં મળતો લાભ.",
    },
  },
  {
    id: "death-benefit",
    term: "Death Benefit",
    category: "Claims",
    definition: {
      en: "Amount payable to the nominee on a valid death claim during the active policy term.",
      hi: "पॉलिसी अवधि के दौरान वैध मृत्यु क्लेम पर नॉमिनी को देय राशि।",
      gu: "પોલિસી મુદત દરમિયાન માન્ય મૃત્યુ ક્લેમ પર નોમિનીને ચૂકવાતી રકમ.",
    },
  },
];
