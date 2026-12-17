import { createTheme, type MantineColorsTuple } from "@mantine/core";

const teal: MantineColorsTuple = [
  "#f0fdfa",
  "#ccfbf1",
  "#99f6e4",
  "#5eead4",
  "#2dd4bf",
  "#14b8a6",
  "#0d9488",
  "#0f766e",
  "#115e59",
  "#134e4a",
];

export const theme = createTheme({
  primaryColor: "teal",
  primaryShade: 7,
  fontFamily: "Inter, Segoe UI, system-ui, sans-serif",
  headings: {
    fontFamily: "Inter, Segoe UI, system-ui, sans-serif",
    fontWeight: "600",
  },
  defaultRadius: "md",
  cursorType: "pointer",
  colors: {
    teal,
  },
});
