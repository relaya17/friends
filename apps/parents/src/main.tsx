import React from "react";
import ReactDOM from "react-dom/client";
import { CssBaseline, ThemeProvider, createTheme } from "@mui/material";
import App from "./App";

const theme = createTheme({
  direction: "rtl",
  palette: {
    primary: { main: "#7156B5" },
    secondary: { main: "#F5A65B" },
    background: { default: "#F8F6FC" }
  },
  typography: { fontFamily: "Arial, sans-serif" },
  shape: { borderRadius: 14 }
});

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <App />
    </ThemeProvider>
  </React.StrictMode>
);