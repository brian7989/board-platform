import { createTheme } from "@mantine/core";

// One look for every widget in this repo. Overmind pages use the same values (overmind-client/src/theme.ts).
export const theme = createTheme({
  primaryColor: "indigo",
  defaultRadius: "md",
  fontFamily: "Inter, system-ui, sans-serif",
  headings: { fontFamily: "Inter, system-ui, sans-serif" },
});
