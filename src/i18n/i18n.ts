import { Lang } from '../types/models';
import enTranslations from './en.json';
import arTranslations from './ar.json';
import { useSyncExternalStore } from 'react';

const langKey = 'fatora-language';

const storedLang = localStorage.getItem(langKey) as Lang;
let currentLang: Lang = 'en';
if (storedLang === 'en' || storedLang === 'ar') {
  currentLang = storedLang;
}

const translations = { en: enTranslations, ar: arTranslations };

const subscribers = new Set<() => void>();

// Returns the current language
export const getLang = (): Lang => {
  return currentLang;
};

// Updates the language and notifies subscribers
export const setLang = (lang: Lang) => {
  if (currentLang === lang) {
    return;
  }
  
  currentLang = lang;
  localStorage.setItem(langKey, lang);
  document.documentElement.dir = dir();
  document.documentElement.lang = lang;
  
  const subscribersArray = Array.from(subscribers);
  for (let subscriberIndex = 0; subscriberIndex < subscribersArray.length; subscriberIndex++) {
    subscribersArray[subscriberIndex]();
  }
};

// Looks up a translation for a given key
export const translate = (key: string): string => {
  const table = translations[currentLang] as any;
  if (table[key]) {
    return table[key];
  } else {
    return key;
  }
};

// Hook that returns a translate() function and re-renders on language change
export const useTranslate = () => {
  const lang = useSyncExternalStore(
    (callback) => { 
      subscribers.add(callback); 
      return () => subscribers.delete(callback); 
    },
    () => currentLang,
    () => currentLang
  );
  
  return (key: string): string => {
    const table = translations[lang] as any;
    if (table[key]) {
      return table[key];
    } else {
      return key;
    }
  };
};

// Returns page direction based on language (ar -> rtl, en -> ltr)
export const dir = (): 'ltr' | 'rtl' => {
  if (currentLang === 'ar') {
    return 'rtl';
  } else {
    return 'ltr';
  }
};

// Hook that returns the current language and subscribes to changes
export const useLang = () => {
  return useSyncExternalStore(
    (callback) => { 
      subscribers.add(callback); 
      return () => subscribers.delete(callback); 
    },
    () => currentLang,
    () => currentLang
  );
};

document.documentElement.dir = dir();
document.documentElement.lang = currentLang;
