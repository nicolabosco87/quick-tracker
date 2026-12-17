import { ComboboxItem } from "@mantine/core";
import { useMemo } from "react";
import { Translate } from "../lib/i18n";
import { useTranslation } from "./useTranslation";

const frequencyLabel = (t: Translate, value: string): string => {
  if (value === "1") {
    return t("frequency.oneMinute");
  }

  if (value === "60") {
    return t("frequency.oneHour");
  }

  return t("frequency.minutes", { count: Number(value) });
};

export const useFrequenciesOptions = (): ComboboxItem[] => {
  const { t } = useTranslation();

  return useMemo(() => {
    const items = ["15", "30", "60"];

    if (!import.meta.env.PROD) {
      items.unshift("1");
    }

    return items.map((value) => ({
      value,
      label: frequencyLabel(t, value),
    }));
  }, [t]);
};
