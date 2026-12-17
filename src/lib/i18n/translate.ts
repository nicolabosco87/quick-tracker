import { AppLanguage } from "../../state/types";
import { de } from "./de";
import { en, MessageKey } from "./en";
import { es } from "./es";
import { fr } from "./fr";
import { it } from "./it";
import { resolveLanguage } from "./languages";

const catalogs: Record<AppLanguage, Record<MessageKey, string>> = {
  en,
  it,
  fr,
  es,
  de,
};

export type TranslateParams = Record<string, string | number>;

export type Translate = (key: MessageKey, params?: TranslateParams) => string;

const applyParams = (template: string, params?: TranslateParams): string => {
  if (!params) {
    return template;
  }

  return template.replace(/\{(\w+)\}/g, (token, name: string) => {
    const value = params[name];
    return value == null ? token : String(value);
  });
};

/**
 * Looks up a message in the active language.
 * A missing entry falls back to English, then to the key itself.
 */
export const translate = (language: AppLanguage, key: MessageKey, params?: TranslateParams): string => {
  const template = catalogs[resolveLanguage(language)][key] ?? en[key] ?? key;
  return applyParams(template, params);
};

/** Short weekday plus a numeric date, in the active language. */
export const localeDate = (date: Date, language: AppLanguage): string => {
  return date.toLocaleDateString(resolveLanguage(language), {
    weekday: "short",
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
  });
};
