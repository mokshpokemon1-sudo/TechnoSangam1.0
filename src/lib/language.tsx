import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { translations } from './translations';

export type Language = 'English' | 'Hindi' | 'Marathi';
const preferenceKey = 'technosangam_language';

interface LanguageContextValue {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (text: string) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  language: 'English',
  setLanguage: () => {},
  t: (text) => text,
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(preferenceKey);
      return saved === 'Hindi' || saved === 'Marathi' ? saved : 'English';
    } catch {
      return 'English';
    }
  });

  useEffect(() => {
    document.documentElement.lang = language === 'Hindi' ? 'hi' : language === 'Marathi' ? 'mr' : 'en';
    try { localStorage.setItem(preferenceKey, language); } catch { /* Preference storage is optional. */ }
  }, [language]);

  const t = (text: string) => {
    const entry = Object.prototype.hasOwnProperty.call(translations, text) ? translations[text] : undefined;
    if (!entry && language !== 'English') {
      const report = /^Report ([A-Z0-9-]+) saved on this device only\. It did not notify staff or emergency services\.$/.exec(text);
      if (report) return language === 'Hindi'
        ? `रिपोर्ट ${report[1]} केवल इस डिवाइस पर सहेजी गई। कर्मचारियों या आपात सेवाओं को सूचना नहीं दी गई।`
        : `अहवाल ${report[1]} फक्त या उपकरणावर जतन केला. कर्मचारी किंवा आपत्कालीन सेवांना सूचना दिली नाही.`;
      const incident = /^Incident ([A-Z0-9-]+) recorded locally; no responders were notified\.$/.exec(text);
      if (incident) return language === 'Hindi'
        ? `घटना ${incident[1]} स्थानीय रूप से दर्ज हुई। किसी सहायता दल को सूचना नहीं दी गई।`
        : `घटना ${incident[1]} स्थानिक पातळीवर नोंदवली. कोणत्याही प्रतिसाद पथकाला सूचना दिली नाही.`;
    }
    return !entry || language === 'English' ? text : entry[language === 'Hindi' ? 0 : 1];
  };

  return <LanguageContext.Provider value={{ language, setLanguage, t }}>{children}</LanguageContext.Provider>;
}

export const useLanguage = () => useContext(LanguageContext);

export function LocalizedText({ text }: { text: string }) {
  return <>{useLanguage().t(text)}</>;
}

export function LanguagePicker() {
  const { language, setLanguage, t } = useLanguage();
  return (
    <label className="workspace-language-picker">
      <span>{t('Language')}</span>
      <select value={language} onChange={(event) => setLanguage(event.currentTarget.value as Language)}>
        <option value="English">English</option>
        <option value="Hindi">हिन्दी</option>
        <option value="Marathi">मराठी</option>
      </select>
    </label>
  );
}
