import type { SupportedLanguage } from "./knowledge-base";

export const LANGUAGE_LABELS: Record<SupportedLanguage, string> = {
  en: "English",
  hi: "हिन्दी",
  gu: "ગુજરાતી",
};

export interface Dictionary {
  brandTagline: string;
  navHome: string;
  navHomeSub: string;
  navHowItWorks: string;
  navHowItWorksSub: string;
  navLearn: string;
  navLearnSub: string;
  navSimulator: string;
  navSimulatorSub: string;
  navContact: string;
  navContactSub: string;
  navStartPlanner: string;
  navSignIn: string;
  navRegister: string;
  navOpenApp: string;
  demoBadge: string;
  independentNotice: string;
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  appDashboard: string;
  appPlanner: string;
  appSimulator: string;
  appAssistant: string;
  appDecoder: string;
  appVault: string;
  appReports: string;
  appSignOut: string;
  footerProduct: string;
  footerResources: string;
  footerLegal: string;
  footerPrivacy: string;
  footerTerms: string;
  footerDisclaimerTitle: string;
  footerDisclaimerBody: string;
  footerBottomLeft: string;
  footerBottomRight: string;
  footerSummary: string;
  goalStripHeading: string;
  goalEducation: string;
  goalEducationSub: string;
  goalRetirement: string;
  goalRetirementSub: string;
  goalSecurity: string;
  goalSecuritySub: string;
  goalProtection: string;
  goalProtectionSub: string;
  goalHome: string;
  goalHomeSub: string;
}

export const DICTIONARIES: Record<SupportedLanguage, Dictionary> = {
  en: {
    brandTagline: "Educational Protection Planning",
    navHome: "HOME",
    navHomeSub: "Overview & milestones",
    navHowItWorks: "HOW IT WORKS",
    navHowItWorksSub: "Formula & roadmap",
    navLearn: "LEARN",
    navLearnSub: "Awareness is assurance",
    navSimulator: "SIMULATOR",
    navSimulatorSub: "Test family runway",
    navContact: "CONTACT",
    navContactSub: "Feedback & queries",
    navStartPlanner: "Start Planner",
    navSignIn: "Sign in",
    navRegister: "Create account",
    navOpenApp: "Open workspace",
    demoBadge: "Illustrative demo mode",
    independentNotice:
      "Independent prototype for SBI Life IdeationX 3.0. Not an official SBI Life product.",
    heroEyebrow: "Life Insurance Clarity for First-Time Indian Buyers",
    heroTitle: "Celebrate family moments with real protection clarity.",
    heroSubtitle:
      "Replace guesswork and 10x income rules with a transparent, editable gap estimate built for first-time Indian buyers.",
    heroPrimaryCta: "Start protection planner",
    heroSecondaryCta: "How the model works",
    appDashboard: "Dashboard",
    appPlanner: "Protection Planner",
    appSimulator: "FutureLife Simulator",
    appAssistant: "Bhasha Assistant",
    appDecoder: "Policy Decoder",
    appVault: "Family Vault",
    appReports: "Reports",
    appSignOut: "Sign out",
    footerProduct: "Product",
    footerResources: "Resources",
    footerLegal: "Legal & Scope",
    footerPrivacy: "Privacy Policy",
    footerTerms: "Terms & Conditions",
    footerDisclaimerTitle: "Educational Prototype Disclaimer",
    footerDisclaimerBody:
      "JEEVAN360 is an independent educational prototype created for the SBI Life IdeationX 3.0 competition. It is not affiliated with or endorsed by SBI Life Insurance. Calculations are educational estimates, not Human Life Value (HLV), underwriting, or regulated financial advice. No real insurance policies are sold or issued here.",
    footerBottomLeft: "JEEVAN360 Prototype. Built for educational demonstration only.",
    footerBottomRight: "Reference standards: IRDAI Policyholder Education Portal",
    footerSummary:
      "Educational protection planning for first-time Indian life insurance buyers. Transparent formulas, multilingual literacy, and private policy document tools.",
    goalStripHeading: "Understand your needs today, plan your family's tomorrow with clarity",
    goalEducation: "Child's Education",
    goalEducationSub: "Plan tuition milestones in today's rupees",
    goalRetirement: "Care-free Retirement",
    goalRetirementSub: "Model living expenses over 20+ years",
    goalSecurity: "Financial Security",
    goalSecuritySub: "Estimate gaps with editable assumptions",
    goalProtection: "Family's Protection",
    goalProtectionSub: "Keep policies & nominees vault-ready",
    goalHome: "Debt-Free Home",
    goalHomeSub: "Factor active home loans explicitly",
  },
  hi: {
    brandTagline: "शैक्षिक सुरक्षा योजना",
    navHome: "होम",
    navHomeSub: "सारांश और लक्ष्य",
    navHowItWorks: "कैसे काम करता है",
    navHowItWorksSub: "फॉर्मूला और रोडमैप",
    navLearn: "सीखें",
    navLearnSub: "जागरूकता ही सुरक्षा है",
    navSimulator: "सिम्युलेटर",
    navSimulatorSub: "पारिवारिक अवधि जांचें",
    navContact: "संपर्क",
    navContactSub: "प्रतिक्रिया और प्रश्न",
    navStartPlanner: "प्लानर शुरू करें",
    navSignIn: "साइन इन",
    navRegister: "खाता बनाएं",
    navOpenApp: "वर्कस्पेस खोलें",
    demoBadge: "उदाहरण डेमो मोड",
    independentNotice:
      "SBI Life IdeationX 3.0 के लिए स्वतंत्र प्रोटोटाइप। यह आधिकारिक SBI Life उत्पाद नहीं है।",
    heroEyebrow: "पहली बार बीमा लेने वाले भारतीय परिवारों के लिए स्पष्टता",
    heroTitle: "वास्तविक सुरक्षा स्पष्टता के साथ परिवार के हर पल मनाएं।",
    heroSubtitle:
      "अनुमान और 10 गुना आय नियम के बजाय पारदर्शी और संपादन योग्य सुरक्षा अंतर गणना का उपयोग करें।",
    heroPrimaryCta: "सुरक्षा प्लानर शुरू करें",
    heroSecondaryCta: "मॉडल कैसे काम करता है",
    appDashboard: "डैशबोर्ड",
    appPlanner: "सुरक्षा प्लानर",
    appSimulator: "फ्यूचरलाइफ सिम्युलेटर",
    appAssistant: "भाषा सहायक",
    appDecoder: "पॉलिसी डिकोडर",
    appVault: "फैमिली वॉल्ट",
    appReports: "रिपोर्ट्स",
    appSignOut: "साइन आउट",
    footerProduct: "उत्पाद",
    footerResources: "संसाधन",
    footerLegal: "नियम और दायरा",
    footerPrivacy: "गोपनीयता नीति",
    footerTerms: "नियम एवं शर्तें",
    footerDisclaimerTitle: "शैक्षिक प्रोटोटाइप अस्वीकरण",
    footerDisclaimerBody:
      "JEEVAN360 केवल SBI Life IdeationX 3.0 प्रतियोगिता के लिए बनाया गया एक स्वतंत्र शैक्षिक प्रोटोटाइप है। यह आधिकारिक SBI Life उत्पाद नहीं है। सभी गणनाएं केवल शैक्षिक अनुमान हैं, न कि ह्यूमन लाइफ वैल्यू (HLV) या नियामक वित्तीय सलाह। यहां कोई वास्तविक बीमा पॉलिसी नहीं बेची जाती।",
    footerBottomLeft: "JEEVAN360 प्रोटोटाइप। केवल शैक्षिक प्रदर्शन के लिए।",
    footerBottomRight: "संदर्भ मानक: IRDAI पॉलिसीधारक शिक्षा पोर्टल",
    footerSummary:
      "पहली बार जीवन बीमा लेने वाले भारतीय परिवारों के लिए शैक्षिक सुरक्षा योजना। पारदर्शी फॉर्मूला, बहुभाषी जानकारी और निजी दस्तावेज उपकरण।",
    goalStripHeading: "आज अपनी जरूरतें समझें, स्पष्टता के साथ परिवार का कल संवारें",
    goalEducation: "बच्चों की शिक्षा",
    goalEducationSub: "आज के रुपये में शिक्षा लक्ष्य तय करें",
    goalRetirement: "चिंतामुक्त सेवानिवृत्ति",
    goalRetirementSub: "20+ वर्षों के घरेलू खर्च का अनुमान",
    goalSecurity: "वित्तीय सुरक्षा",
    goalSecuritySub: "संपादन योग्य अनुमानों से अंतर जानें",
    goalProtection: "परिवार की सुरक्षा",
    goalProtectionSub: "पॉलिसी और नॉमिनी विवरण सुरक्षित रखें",
    goalHome: "कर्जमुक्त घर",
    goalHomeSub: "सक्रिय होम लोन को स्पष्ट रूप से जोड़ें",
  },
  gu: {
    brandTagline: "શૈક્ષણિક સુરક્ષા આયોજન",
    navHome: "હોમ",
    navHomeSub: "સમીક્ષા અને લક્ષ્યો",
    navHowItWorks: "કેવી રીતે કામ કરે છે",
    navHowItWorksSub: "ફોર્મ્યુલા અને રોડમેપ",
    navLearn: "શીખો",
    navLearnSub: "જાગૃતિ એ જ સુરક્ષા છે",
    navSimulator: "સિમ્યુલેટર",
    navSimulatorSub: "પારિવારિક અવધિ તપાસો",
    navContact: "સંપર્ક",
    navContactSub: "પ્રતિભાવ અને પ્રશ્નો",
    navStartPlanner: "પ્લાનર શરૂ કરો",
    navSignIn: "સાઇન ઇન",
    navRegister: "ખાતું બનાવો",
    navOpenApp: "વર્કસ્પેસ ખોલો",
    demoBadge: "નમૂના ડેમો મોડ",
    independentNotice:
      "SBI Life IdeationX 3.0 માટે સ્વતંત્ર પ્રોટોટાઇપ. આ સત્તાવાર SBI Life ઉત્પાદન નથી.",
    heroEyebrow: "પ્રથમ વખત વીમો લેતા ભારતીય પરિવારો માટે સ્પષ્ટતા",
    heroTitle: "સાચી સુરક્ષા સ્પષ્ટતા સાથે પરિવારની દરેક ક્ષણ ઉજવો.",
    heroSubtitle:
      "અંદાજ અને 10 ગણી આવકના નિયમને બદલે પારદર્શક અને સુધારી શકાય તેવી સુરક્ષા અંતર ગણતરીનો ઉપયોગ કરો.",
    heroPrimaryCta: "સુરક્ષા પ્લાનર શરૂ કરો",
    heroSecondaryCta: "મોડેલ કેવી રીતે કામ કરે છે",
    appDashboard: "ડેશબોર્ડ",
    appPlanner: "સુરક્ષા પ્લાનર",
    appSimulator: "ફ્યુચરલાઈફ સિમ્યુલેટર",
    appAssistant: "ભાષા સહાયક",
    appDecoder: "પોલિસી ડિકોડર",
    appVault: "ફેમિલી વૉલ્ટ",
    appReports: "રિપોર્ટ્સ",
    appSignOut: "સાઇન આઉટ",
    footerProduct: "ઉત્પાદન",
    footerResources: "સંસાધનો",
    footerLegal: "નિયમો અને વ્યાપ",
    footerPrivacy: "ગોપનીયતા નીતિ",
    footerTerms: "નિયમો અને શરતો",
    footerDisclaimerTitle: "શૈક્ષણિક પ્રોટોટાઇપ અસ્વીકરણ",
    footerDisclaimerBody:
      "JEEVAN360 એ SBI Life IdeationX 3.0 સ્પર્ધા માટે બનાવેલ સ્વતંત્ર શૈક્ષણિક પ્રોટોટાઇપ છે. તે SBI Life નું સત્તાવાર ઉત્પાદન નથી. તમામ ગણતરીઓ માત્ર શૈક્ષણિક અંદાજો છે, HLV કે નિયમનકારી નાણાકીય સલાહ નથી. અહીં કોઈ વાસ્તવિક વીમા પોલિસી વેચવામાં આવતી નથી.",
    footerBottomLeft: "JEEVAN360 પ્રોટોટાઇપ. માત્ર શૈક્ષણિક પ્રદર્શન માટે.",
    footerBottomRight: "સંદર્ભ ધોરણો: IRDAI પોલિસીધારક શિક્ષણ પોર્ટલ",
    footerSummary:
      "પ્રથમ વખત જીવન વીમો લેતા ભારતીય પરિવારો માટે શૈક્ષણિક સુરક્ષા આયોજન. પારદર્શક ફોર્મ્યુલા, બહુભાષી માહિતી અને ખાનગી દસ્તાવેજ સાધનો.",
    goalStripHeading: "આજે તમારી જરૂરિયાતો સમજો, સ્પષ્ટતા સાથે પરિવારની આવતીકાલ સજાવો",
    goalEducation: "બાળકોનું શિક્ષણ",
    goalEducationSub: "આજના રૂપિયામાં શિક્ષણ લક્ષ્ય નક્કી કરો",
    goalRetirement: "ચિંતામુક્ત નિવૃત્તિ",
    goalRetirementSub: "20+ વર્ષના ઘરખર્ચનો અંદાજ",
    goalSecurity: "નાણાકીય સુરક્ષા",
    goalSecuritySub: "સુધારી શકાય તેવા અંદાજોથી અંતર જાણો",
    goalProtection: "પરિવારની સુરક્ષા",
    goalProtectionSub: "પોલિસી અને નોમિની વિગતો સાચવો",
    goalHome: "દેવામુક્ત ઘર",
    goalHomeSub: "સક્રિય હોમ લોન સ્પષ્ટ રીતે ઉમેરો",
  },
};

export function getDictionary(lang: SupportedLanguage): Dictionary {
  return DICTIONARIES[lang] ?? DICTIONARIES.en;
}
