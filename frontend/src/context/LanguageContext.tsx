"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import enTranslations from "../locales/en.json";
import hiTranslations from "../locales/hi.json";
import teTranslations from "../locales/te.json";

export type LanguageType = "English" | "Hindi" | "Telugu";

interface TranslationDictionary {
  [key: string]: string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

interface LanguageContextType {
  currentLanguage: LanguageType;
  translations: TranslationDictionary;
  changeLanguage: (lang: LanguageType) => void;
  translate: (key: string, fallback?: string) => string;
}

// Flatten nested JSON objects to flat key-value pairs
const flattenObject = (obj: any, prefix = ""): Record<string, string> => {
  const result: Record<string, string> = {};
  for (const key in obj) {
    if (typeof obj[key] === "object" && obj[key] !== null) {
      Object.assign(result, flattenObject(obj[key], prefix + key + "."));
    } else {
      result[prefix + key] = String(obj[key]);
    }
  }
  return result;
};

const flatEn = flattenObject(enTranslations);
const flatHi = flattenObject(hiTranslations);
const flatTe = flattenObject(teTranslations);

// Pair English values directly to Translated values for the runtime DOM translation engine
const hindiDict: Record<string, string> = {};
const teluguDict: Record<string, string> = {};

// Populate dictionaries matching English labels to Hindi/Telugu
for (const key in flatEn) {
  const englishVal = flatEn[key];
  if (!englishVal) continue;

  const normalizedKey = englishVal.trim();
  const upperKey = normalizedKey.toUpperCase();

  if (flatHi[key]) {
    hindiDict[normalizedKey] = flatHi[key];
    hindiDict[upperKey] = flatHi[key];
  }
  if (flatTe[key]) {
    teluguDict[normalizedKey] = flatTe[key];
    teluguDict[upperKey] = flatTe[key];
  }
}

// Add common case variations manually for critical dashboard UI terms
const fallbackHindi: Record<string, string> = {
  "TODAY'S ATTENDANCE": "आज की उपस्थिति",
  "Bed Availability Form": "बिस्तर उपलब्धता फ़ॉर्म",
  "Patient Footfall Form": "मरीज आगमन फ़ॉर्म",
  "Attendance Verification": "उपस्थिति सत्यापन",
  "Quick Shortcuts": "त्वरित शॉर्टकट",
  "Mark Shift Attendance": "शिफ्ट उपस्थिति दर्ज करें",
  "Save Patient Registry Entry": "मरीज रजिस्ट्री प्रविष्टि सहेजें",
  "Save Wards Bed Status": "वार्ड बिस्तर स्थिति सहेजें",
  "Empty patient slots ready": "खाली मरीज स्लॉट तैयार हैं",
  "Check-in time": "चेक-इन का समय"
};

const fallbackTelugu: Record<string, string> = {
  "TODAY'S ATTENDANCE": "నేటి హాజరు",
  "Bed Availability Form": "పడకల అందుబాటు ఫారమ్",
  "Patient Footfall Form": "రోగుల సందర్శన ఫారమ్",
  "Attendance Verification": "హాజరు ధృవీకరణ",
  "Quick Shortcuts": "త్వరిత సత్వరమార్గాలు",
  "Mark Shift Attendance": "షిఫ్ట్ హాజరును నమోదు చేయండి",
  "Save Patient Registry Entry": "రోగి రిజిస్ట్రీ ఎంట్రీని సేవ్ చేయి",
  "Save Wards Bed Status": "వార్డుల పడకల స్థితిని సేవ్ చేయి",
  "Empty patient slots ready": "ఖాళీ రోగి స్లాట్లు సిద్ధంగా ఉన్నాయి",
  "Check-in time": "చెక్-ఇన్ సమయం"
};

Object.assign(hindiDict, fallbackHindi);
Object.assign(teluguDict, fallbackTelugu);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [currentLanguage, setCurrentLanguage] = useState<LanguageType>("English");
  
  // Track flat translations dictionary for key-based translations
  const [translations, setTranslations] = useState<TranslationDictionary>(flatEn);

  // Load language settings on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedLang = localStorage.getItem("upaj_lang") as LanguageType;
      if (savedLang) {
        setCurrentLanguage(savedLang);
        if (savedLang === "Hindi") setTranslations(flatHi);
        else if (savedLang === "Telugu") setTranslations(flatTe);
        else setTranslations(flatEn);
      }
    }
  }, []);

  // Universal dynamic client-side translator that traverses text nodes and placeholder properties in the DOM
  useEffect(() => {
    if (typeof window === "undefined") return;

    if (currentLanguage === "English") {
      // If we previously translated to Hindi/Telugu, reload the page to cleanly restore the English DOM structure
      if (window.sessionStorage.getItem("translated") === "true") {
        window.sessionStorage.removeItem("translated");
        window.location.reload();
      }
      return;
    }

    window.sessionStorage.setItem("translated", "true");

    const dict = currentLanguage === "Hindi" ? hindiDict : teluguDict;
    if (!dict) return;

    // Build the sorted list of English phrases from longest string to shortest string to avoid substring conflicts
    const keys = Object.keys(dict).sort((a, b) => b.length - a.length);

    const translateText = (text: string): string => {
      let result = text;
      // Replace matching phrases/words
      for (const key of keys) {
        if (!key) continue;
        const escapedKey = key.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
        const regex = new RegExp(escapedKey, 'gi');
        if (regex.test(result)) {
          result = result.replace(regex, dict[key]);
        }
      }
      return result;
    };

    const translateNode = (node: Node) => {
      // Avoid translating contents inside script/style tags or text areas
      if (node.parentElement) {
        const tagName = node.parentElement.tagName.toLowerCase();
        if (tagName === 'script' || tagName === 'style' || tagName === 'textarea' || tagName === 'input') return;
      }

      if (node.nodeType === Node.TEXT_NODE) {
        const originalText = node.nodeValue || "";
        if (originalText.trim() === "") return;
        
        const translated = translateText(originalText);
        if (translated !== originalText) {
          node.nodeValue = translated;
        }
      } else {
        // Translate placeholders of input elements
        if (node instanceof HTMLInputElement || node instanceof HTMLTextAreaElement) {
          const placeholder = node.placeholder;
          if (placeholder) {
            const translated = translateText(placeholder);
            if (translated !== placeholder) {
              node.placeholder = translated;
            }
          }
        }
        
        node.childNodes.forEach(translateNode);
      }
    };

    // Translate the initial DOM body
    translateNode(document.body);

    // MutationObserver to translate client-side transitions and dynamic modals
    const observer = new MutationObserver((mutations) => {
      observer.disconnect(); // Disable listener temporarily to prevent loop trigger
      
      mutations.forEach((mutation) => {
        if (mutation.type === "childList") {
          mutation.addedNodes.forEach(translateNode);
        } else if (mutation.type === "characterData") {
          translateNode(mutation.target);
        }
      });
      
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true
      });
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true
    });

    return () => {
      observer.disconnect();
    };
  }, [currentLanguage]);

  const changeLanguage = (lang: LanguageType) => {
    setCurrentLanguage(lang);
    if (lang === "Hindi") setTranslations(flatHi);
    else if (lang === "Telugu") setTranslations(flatTe);
    else setTranslations(flatEn);

    if (typeof window !== "undefined") {
      localStorage.setItem("upaj_lang", lang);
    }
  };

  const translate = (key: string, fallback?: string): string => {
    if (currentLanguage === "English") return fallback || key;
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

export function t(key: string, fallback?: string): string {
  if (typeof window === "undefined") return fallback || key;
  const currentLanguage = (localStorage.getItem("upaj_lang") as LanguageType) || "English";
  if (currentLanguage === "Hindi") {
    return hindiDict[key] || fallback || key;
  }
  if (currentLanguage === "Telugu") {
    return teluguDict[key] || fallback || key;
  }
  return fallback || key;
}
