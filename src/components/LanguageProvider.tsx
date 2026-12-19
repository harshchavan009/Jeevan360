"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { getDictionary, type Dictionary } from "@/lib/i18n";
import type { SupportedLanguage } from "@/lib/knowledge-base";

interface LanguageContextValue {
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  t: Dictionary;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

function applyDocumentLanguage(lang: SupportedLanguage) {
  if (typeof document === "undefined") return;
  document.documentElement.lang = lang;
  document.documentElement.setAttribute("data-lang", lang);
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<SupportedLanguage>("en");

  useEffect(() => {
    const match = document.cookie.match(/(?:^|;\s*)jeevan360_lang=(en|hi|gu)/);
    if (match && (match[1] === "en" || match[1] === "hi" || match[1] === "gu")) {
      setLanguageState(match[1]);
      applyDocumentLanguage(match[1]);
    } else {
      applyDocumentLanguage("en");
    }
  }, []);

  const setLanguage = (lang: SupportedLanguage) => {
    setLanguageState(lang);
    applyDocumentLanguage(lang);
    document.cookie = `jeevan360_lang=${lang}; path=/; max-age=${60 * 60 * 24 * 365}; SameSite=Lax`;
    fetch("/api/auth/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ preferredLanguage: lang }),
    }).catch(() => {});
  };

  return (
    <LanguageContext.Provider
      value={{ language, setLanguage, t: getDictionary(language) }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within a LanguageProvider.");
  }
  return ctx;
}
