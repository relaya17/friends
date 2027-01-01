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
}
