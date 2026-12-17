import { ComboboxItem } from "@mantine/core";
import { useMemo } from "react";

const frequencyLabels: Record<string, string> = {
  "1": "1 minute",
  "15": "15 minutes",
  "30": "30 minutes",
  "60": "1 hour",
};

export const useFrequenciesOptions = (): ComboboxItem[] => {
  return useMemo(() => {
    const items = ["15", "30", "60"];

    if (!import.meta.env.PROD) {
      items.unshift("1");
    }

    return items.map((value) => ({
      value,
      label: frequencyLabels[value] ?? `${value} minutes`,
    }));
  }, []);
};
