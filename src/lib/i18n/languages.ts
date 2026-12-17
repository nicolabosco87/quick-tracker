import { APP_LANGUAGES, AppLanguage } from "../../state/types";

/** English stays the language of a new install and of any saved value we do not recognize. */
export const DEFAULT_LANGUAGE: AppLanguage = "en";

/**
 * Names are written in each language so the control stays readable before the app switches.
 */
export const LANGUAGE_OPTIONS: { value: AppLanguage; label: string }[] = [
  { value: "en", label: "English" },
  { value: "it", label: "Italiano" },
  { value: "fr", label: "Français" },
  { value: "es", label: "Español" },
  { value: "de", label: "Deutsch" },
];

export const isAppLanguage = (value: unknown): value is AppLanguage => {
  return typeof value === "string" && (APP_LANGUAGES as readonly string[]).includes(value);
};

/** Unknown or missing values stay on English. */
export const resolveLanguage = (value: unknown): AppLanguage => {
  return isAppLanguage(value) ? value : DEFAULT_LANGUAGE;
};
