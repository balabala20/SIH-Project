import React, { createContext, useContext, useState } from "react";

type Language = "en" | "hi" | "te";

type LanguageContextType = {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
};

const translations = {
  en: {
    "app.name": "Civic Sphere",
    "nav.login": "Login",
    "nav.register": "Register",
    "hero.title": "Report. Track. Resolve.",
    "hero.subtitle": "Join thousands of citizens making their communities better by reporting civic issues and tracking their resolution in real-time.",
    "hero.start": "Start Reporting Issues",
    "hero.learn": "Learn More",
    "footer.home": "Home",
    "footer.upload": "Report",
    "footer.leaderboard": "Leaderboard",
    "footer.profile": "Profile",
    "issue.pending": "Pending",
    "issue.progress": "In Progress",
    "issue.resolved": "Resolved",
    "auth.login": "Login",
    "auth.register": "Register",
    "auth.email": "Email",
    "auth.password": "Password",
    "auth.fullName": "Full Name",
    "auth.phone": "Phone Number",
    "auth.confirmPassword": "Confirm Password",
  },
  hi: {
    "app.name": "नागरिक-समस्या",
    "nav.login": "लॉगिन",
    "nav.register": "पंजीकरण",
    "hero.title": "रिपोर्ट करें। ट्रैक करें। हल करें।",
    "hero.subtitle": "हजारों नागरिकों के साथ जुड़ें जो नागरिक समस्याओं की रिपोर्ट करके और उनके समाधान को ट्रैक करके अपने समुदायों को बेहतर बना रहे हैं।",
    "hero.start": "समस्याएं रिपोर्ट करना शुरू करें",
    "hero.learn": "और जानें",
    "footer.home": "होम",
    "footer.upload": "रिपोर्ट",
    "footer.leaderboard": "लीडरबोर्ड",
    "footer.profile": "प्रोफाइल",
    "issue.pending": "लंबित",
    "issue.progress": "प्रगति में",
    "issue.resolved": "हल हो गया",
    "auth.login": "लॉगिन",
    "auth.register": "पंजीकरण",
    "auth.email": "ईमेल",
    "auth.password": "पासवर्ड",
    "auth.fullName": "पूरा नाम",
    "auth.phone": "फोन नंबर",
    "auth.confirmPassword": "पासवर्ड की पुष्टि करें",
  },
  te: {
    "app.name": "పౌర-సమస్య",
    "nav.login": "లాగిన్",
    "nav.register": "నమోదు",
    "hero.title": "రిపోర్ట్ చేయండి. ట్రాక్ చేయండి. పరిష్కరించండి.",
    "hero.subtitle": "పౌర సమస్యలను రిపోర్ట్ చేసి వాటి పరిష్కారాన్ని ట్రాక్ చేయడం ద్వారా తమ కమ్యూనిటీలను మెరుగుపరుచుకుంటున్న వేలాది మంది పౌరులతో చేరండి.",
    "hero.start": "సమస్యలను రిపోర్ట్ చేయడం ప్రారంభించండి",
    "hero.learn": "మరింత తెలుసుకోండి",
    "footer.home": "హోమ్",
    "footer.upload": "రిపోర్ట్",
    "footer.leaderboard": "లీడర్‌బోర్డ్",
    "footer.profile": "ప్రొఫైల్",
    "issue.pending": "పెండింగ్",
    "issue.progress": "పురోగతిలో",
    "issue.resolved": "పరిష్కరించబడింది",
    "auth.login": "లాగిన్",
    "auth.register": "నమోదు",
    "auth.email": "ఇమెయిల్",
    "auth.password": "పాస్‌వర్డ్",
    "auth.fullName": "పూర్తి పేరు",
    "auth.phone": "ఫోన్ నంబర్",
    "auth.confirmPassword": "పాస్‌వర్డ్ ధృవీకరించండి",
  },
};

const LanguageContext = createContext<LanguageContextType | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>("en");

  const t = (key: string): string => {
    return (translations[language] as any)[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
