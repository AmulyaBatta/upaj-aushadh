"use client";

import { useLanguage as useLangContext } from "../context/LanguageContext";

export function useLanguage() {
  const { currentLanguage, changeLanguage, translate } = useLangContext();

  return {
    language: currentLanguage,
    setLanguage: changeLanguage,
    translate,
    availableLanguages: ["English", "Hindi", "Telugu"]
  };
}

export default useLanguage;
