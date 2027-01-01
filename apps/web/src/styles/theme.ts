import { createTheme } from "@mui/material/styles";
import type { TextDirection } from "@friends/localization";

export function createFriendsTheme(direction: TextDirection) {
  return createTheme({
    direction,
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
          "*:focus-visible": {
            outline: "3px solid currentColor",
            outlineOffset: "3px"
          },
          "@media (prefers-reduced-motion: reduce)": {
            "*, *::before, *::after": {
              scrollBehavior: "auto !important",
              animationDuration: "0.01ms !important",
              animationIterationCount: "1 !important",
              transitionDuration: "0.01ms !important"
            }
          }
        }
      },
      MuiButton: {
        styleOverrides: {
          root: { minHeight: 44 }
        }
      },
      MuiIconButton: {
        styleOverrides: {
          root: { minHeight: 44, minWidth: 44 }
        }
      }
    }
  });
}
