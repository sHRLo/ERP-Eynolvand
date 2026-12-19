"use client";

import * as React from "react";
import { CssBaseline, ThemeProvider } from "@mui/material";
import theme from "../theme/theme";

export default function AppTheme({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  );
}