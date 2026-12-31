
import React from "react";
import ReactDOM from "react-dom/client";
import { CssBaseline, ThemeProvider, createTheme } from "@mui/material";
import App from "./App";

const theme = createTheme({
  direction: "ltr",
  palette: {
    mode: "light",
    primary: {
      main: "#6750A4"
    },
    background: {
      default: "#F8F7FC"
    }
  },
  typography: {
    fontFamily: "Arial, sans-serif"
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        "html, body, #root": {
          scrollbarWidth: "none",
          msOverflowStyle: "none"
        },
        "html::-webkit-scrollbar, body::-webkit-scrollbar, #root::-webkit-scrollbar": {
          display: "none"
        }
      }
    }
  }
});

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <App />
    </ThemeProvider>
  </React.StrictMode>
);
