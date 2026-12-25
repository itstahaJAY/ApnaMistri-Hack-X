import * as SecureStore from 'expo-secure-store';
import { useSyncExternalStore } from 'react';

import { romanUrdu } from './romanUrdu';

export type Language = 'en' | 'ur';

/** Each language is named in itself, so everyone can find their own. */
export const LANGUAGES: { id: Language; name: string }[] = [
  { id: 'en', name: 'English' },
  { id: 'ur', name: 'Roman Urdu' },
];

const KEY = 'language';

function readLanguage(): Language {
  try {
    return SecureStore.getItem(KEY) === 'ur' ? 'ur' : 'en';
  } catch {
    return 'en';
  }
}

let language = readLanguage();
const listeners = new Set<() => void>();

export const getLanguage = () => language;

/** Changes the language of the whole app and remembers it on this phone. */
export function setLanguage(next: Language) {
  if (next === language) return;
  language = next;
  listeners.forEach((listener) => listener());
  try {
    SecureStore.setItem(KEY, next);
  } catch (error) {
    console.warn('Could not save the language', error);
  }
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** The chosen language. Every route calls this, so its screen is redrawn when it changes. */
export const useLanguage = () => useSyncExternalStore(subscribe, getLanguage);

/**
 * The text in the chosen language. The English text is the key in `romanUrdu.ts`; a text that is
 * not in there, like a name or something a person typed, stays as it is.
 * t('Rate {name}', { name }) -> "Usman ko rating dein"
 */
export function t(text: string, values: Record<string, string | number> = {}) {
  const translated = language === 'ur' ? (romanUrdu[text] ?? text) : text;
  return translated.replace(/\{(\w+)\}/g, (all, name: string) => String(values[name] ?? all));
}

/** Translates the weekday in "Monday", "Today" or "Monday, Dec 15". */
export const tDay = (day: string) => day.replace(/^[A-Za-z]+/, (word) => t(word));
