"use client";

import { useEffect, useState, type ReactNode } from "react";
import { LanguageContext, translate, type Language } from "@/lib/i18n";

const STORAGE_KEY = "dailyflow-lang";

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Language>("zh");

  // 从浏览器本地读取上次选择的语言（默认中文）
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "en" || saved === "zh") setLang(saved);
    } catch {
      // 忽略隐私模式等无法访问 localStorage 的情况
    }
  }, []);

  function changeLang(l: Language) {
    setLang(l);
    try {
      localStorage.setItem(STORAGE_KEY, l);
    } catch {
      // 忽略
    }
  }

  const t = (key: string, params?: Record<string, string | number>) =>
    translate(lang, key, params);

  return (
    <LanguageContext.Provider value={{ lang, setLang: changeLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}
