"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

export type LanguageType = "English" | "Hindi" | "Telugu";

interface TranslationDictionary {
  [key: string]: string;
}

interface LanguageContextType {
  currentLanguage: LanguageType;
  translations: TranslationDictionary;
  changeLanguage: (lang: LanguageType) => void;
  translate: (key: string, fallback?: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

// Core translation dictionary for Indian PHC/CHC operations
const localeTranslations: Record<LanguageType, TranslationDictionary> = {
  English: {
    "app.name": "UPAJ-AUSHADH",
    "nav.title": "Operational Command Center",
    "nav.facility": "Facility Depot",
    "nav.profile": "Authorized Profile",
    "nav.logout": "Logout Session",
    "sidebar.main": "Main Navigation",
    "sidebar.dashboard": "Dashboard Summary",
    "sidebar.inventory": "Medicine Inventory",
    "sidebar.requests": "Stock Requests",
    "sidebar.reports": "Reports Center",
    "sidebar.attendance": "Mark Attendance",
    "btn.save": "Save Data Records",
    "btn.reset": "Reset Form Fields",
    "btn.submit": "Submit Requisition",
    "btn.approve": "Approve Voucher",
    "btn.reject": "Reject Request",
    "btn.scan": "Scan Barcode",
    "auth.login": "Worker Login Portal",
    "auth.verify": "Verify Credentials",
    "auth.welcome": "Welcome back, Authorized Staff"
  },
  Hindi: {
    "app.name": "उपज-औषध",
    "nav.title": "संचालन कमान केंद्र",
    "nav.facility": "केंद्र डिपो",
    "nav.profile": "अधिकृत प्रोफ़ाइल",
    "nav.logout": "लॉगआउट सत्र",
    "sidebar.main": "मुख्य नेविगेशन",
    "sidebar.dashboard": "डैशबोर्ड सारांश",
    "sidebar.inventory": "दवा सूची",
    "sidebar.requests": "स्टॉक अनुरोध",
    "sidebar.reports": "रिपोर्ट केंद्र",
    "sidebar.attendance": "उपस्थिति दर्ज करें",
    "btn.save": "डेटा रिकॉर्ड सहेजें",
    "btn.reset": "फ़ॉर्म रीसेट करें",
    "btn.submit": "अनुरोध सबमिट करें",
    "btn.approve": "वाउचर स्वीकृत करें",
    "btn.reject": "अस्वीकृत करें",
    "btn.scan": "बारकोड स्कैन करें",
    "auth.login": "कर्मचारी लॉगिन पोर्टल",
    "auth.verify": "क्रेडेंशियल सत्यापित करें",
    "auth.welcome": "वापसी पर स्वागत है, अधिकृत कर्मचारी"
  },
  Telugu: {
    "app.name": "ఉపాజ్-ఔషధ్",
    "nav.title": "ఆపరేషనల్ కమాండ్ సెంటర్",
    "nav.facility": "సౌకర్య డిపో",
    "nav.profile": "అధికారిక ప్రొఫైల్",
    "nav.logout": "లాగౌట్ సెషన్",
    "sidebar.main": "ప్రధాన నావిగేషన్",
    "sidebar.dashboard": "డ్యాష్‌బోర్డ్ సారాంశం",
    "sidebar.inventory": "మందుల జాబితా",
    "sidebar.requests": "స్టాక్ అభ్యర్థనలు",
    "sidebar.reports": "నివేదికల కేంద్రం",
    "sidebar.attendance": "హాజరు నమోదు చేయండి",
    "btn.save": "డేటాను సేవ్ చేయండి",
    "btn.reset": "ఫారమ్‌ను రీసెట్ చేయి",
    "btn.submit": "సమర్పించు",
    "btn.approve": "ఆమోదించండి",
    "btn.reject": "తిరస్కరించండి",
    "btn.scan": "బార్‌కోడ్ స్కాన్ చేయి",
    "auth.login": "ఉద్యోగి లాగిన్ పోర్టల్",
    "auth.verify": "ధృవీకరించండి",
    "auth.welcome": "స్వాగతం, అధికారిక సిబ్బంది"
  }
};

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [currentLanguage, setCurrentLanguage] = useState<LanguageType>("English");
  const [translations, setTranslations] = useState<TranslationDictionary>(localeTranslations.English);

  // Load language settings on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedLang = localStorage.getItem("upaj_lang") as LanguageType;
      if (savedLang && localeTranslations[savedLang]) {
        setCurrentLanguage(savedLang);
        setTranslations(localeTranslations[savedLang]);
      }
    }
  }, []);

  const changeLanguage = (lang: LanguageType) => {
    if (localeTranslations[lang]) {
      setCurrentLanguage(lang);
      setTranslations(localeTranslations[lang]);
      if (typeof window !== "undefined") {
        localStorage.setItem("upaj_lang", lang);
      }
    }
  };

  const translate = (key: string, fallback?: string): string => {
    return translations[key] || fallback || key;
  };

  return (
    <LanguageContext.Provider value={{
      currentLanguage,
      translations,
      changeLanguage,
      translate
    }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error("useLanguage must be used inside a LanguageProvider scope");
  }
  return context;
}
