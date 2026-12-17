import { DatesProvider } from "@mantine/dates";
import dayjs from "dayjs";
import "dayjs/locale/de";
import "dayjs/locale/es";
import "dayjs/locale/fr";
import "dayjs/locale/it";
import { ReactNode, useEffect } from "react";
import { useAppLanguage } from "../hooks/useTranslation";

type AppLocaleProps = {
  children: ReactNode;
};

/**
 * Applies the saved language to the document, to dayjs, and to the date controls.
 * Monday stays the first day of the week in every language.
 */
export const AppLocale = ({ children }: AppLocaleProps) => {
  const language = useAppLanguage();

  useEffect(() => {
    dayjs.locale(language);
    document.documentElement.lang = language;
  }, [language]);

  return (
    <DatesProvider settings={{ locale: language, consistentWeeks: true, firstDayOfWeek: 1 }}>
      {children}
    </DatesProvider>
  );
};
