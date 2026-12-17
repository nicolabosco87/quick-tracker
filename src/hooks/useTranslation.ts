import { useCallback } from "react";
import { useSnapshot } from "valtio";
import { Translate, translate } from "../lib/i18n";
import { resolveLanguage } from "../lib/i18n/languages";
import { state } from "../state/state";
import { AppLanguage } from "../state/types";

/**
 * The language stored in settings, or English when the file has no usable value.
 */
export const useAppLanguage = (): AppLanguage => {
  return resolveLanguage(useSnapshot(state).settings.language);
};

/** Messages for the language currently stored in settings. */
export const useTranslation = (): { language: AppLanguage; t: Translate } => {
  const language = useAppLanguage();

  const t: Translate = useCallback((key, params) => translate(language, key, params), [language]);

  return { language, t };
};
