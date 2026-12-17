import { useMantineTheme } from "@mantine/core";
import { useCallback, useMemo } from "react";

export const useGetGraphColor = () => {
  const { colors } = useMantineTheme();

  const graphColors = useMemo(() => {
    return [
      colors.teal[6],
      colors.orange[6],
      colors.lime[6],
      colors.red[6],
      colors.yellow[6],
      colors.pink[6],
      colors.indigo[6],
      colors.violet[6],
      colors.cyan[6],
      colors.blue[6],
    ];
  }, [colors]);

  return useCallback(
    (index: number) => {
      const lastIndex = String(index);
      return graphColors[Number(lastIndex[lastIndex.length - 1])];
    },
    [graphColors]
  );
};
