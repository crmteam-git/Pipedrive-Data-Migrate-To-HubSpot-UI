"use client";

import { createTheme } from "@mui/material/styles";

// Sky palette: soft blue surfaces with sky-tinted shadows
const featureColor = "#20a0b1";
const sky = {
  50: "#f0f9ff", 100: "#e0f2fe", 200: "#bae6fd", 300: "#7dd3fc",
  400: featureColor, 500: featureColor, 600: featureColor, 700: "#167b88",
};

const shadow = {
  sm: "0 1px 3px rgba(56,189,248,0.06)",
  md: "0 2px 6px rgba(56,189,248,0.05), 0 8px 24px rgba(56,189,248,0.07)",
  lg: "0 4px 12px rgba(56,189,248,0.08), 0 16px 40px rgba(56,189,248,0.10)",
};

const theme = createTheme({
  palette: {
    mode: "light",
    primary: { main: featureColor, dark: sky[700], light: sky[200], contrastText: "#fff" },
    secondary: { main: featureColor },
    background: { default: "#fafdff", paper: "#ffffff" },
    text: { primary: "#383838", secondary: featureColor },
    divider: "#eef7fd",
  },
  shape: { borderRadius: 14 },
  typography: {
    fontFamily: '"Inter", "Segoe UI", Roboto, Arial, sans-serif',
    button: { textTransform: "none", fontWeight: 600 },
    h5: { fontWeight: 700 },  
    h6: { fontWeight: 600 },
  },
  components: {
    MuiPaper: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: {
          boxShadow: shadow.md,
          border: "1px solid #eef7fd",
          transition: "box-shadow .2s ease",
        },
      },
    },
    MuiDialog: { styleOverrides: { paper: { boxShadow: shadow.lg } } },
    MuiAppBar: { styleOverrides: { root: { boxShadow: shadow.sm, border: "none" } } },
    MuiDrawer: { styleOverrides: { paper: { boxShadow: shadow.sm, border: "none" } } },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { borderRadius: 10, paddingInline: 18 },
        contained: {
          background: `linear-gradient(135deg, ${sky[300]}, ${sky[400]})`,
          boxShadow: "0 3px 10px rgba(56,189,248,0.25)",
          "&:hover": { boxShadow: "0 5px 16px rgba(56,189,248,0.32)" },
        },
      },
    },
    MuiTextField: { defaultProps: { size: "small", fullWidth: true } },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          backgroundColor: "#fff",
          "&.Mui-focused": { boxShadow: `0 0 0 4px ${sky[50]}` },
        },
      },
    },
    MuiTableCell: {
        styleOverrides: { head: { fontWeight: 600, color: featureColor, backgroundColor: "#f7fcff" } },
    },
  },
});

export default theme;
