import { Lang } from '../types/models';
import enTranslations from './en.json';
import arTranslations from './ar.json';

const translations = {
  en: enTranslations,
  ar: arTranslations,
};

const STORAGE_KEY = 'sales-mini-language';

export const getLang = (): Lang => {
  const stored = localStorage.getItem(STORAGE_KEY);
  return (stored as Lang) || 'en';
};

export const setLang = (lang: Lang): void => {
  localStorage.setItem(STORAGE_KEY, lang);
  document.documentElement.dir = dir();
};

export const t = (key: string): string => {
  const currentLang = getLang();
  const translation = translations[currentLang][key as keyof typeof translations[typeof currentLang]];
  return translation || key;
};

export const dir = (): 'ltr' | 'rtl' => {
  return getLang() === 'ar' ? 'rtl' : 'ltr';
};

// Initialize document direction
document.documentElement.dir = dir();
