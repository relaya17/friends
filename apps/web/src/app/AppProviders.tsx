import { useMemo, type PropsWithChildren } from "react";
import { CacheProvider } from "@emotion/react";
import createCache from "@emotion/cache";
import { prefixer } from "stylis";
import rtlPlugin from "@mui/stylis-plugin-rtl";
import { CssBaseline, ThemeProvider } from "@mui/material";
import type { TextDirection } from "@friends/localization";
import { createFriendsTheme } from "../styles/theme";

type AppProvidersProps = PropsWithChildren<{
  readonly direction: TextDirection;
}>;

export default function AppProviders({
  children,
  direction
}: AppProvidersProps) {
  const cache = useMemo(
    () =>
      createCache({
        key: direction === "rtl" ? "friends-rtl" : "friends-ltr",
        stylisPlugins: direction === "rtl" ? [prefixer, rtlPlugin] : [prefixer]
      }),
    [direction]
  );
  const theme = useMemo(() => createFriendsTheme(direction), [direction]);

  return (
    <CacheProvider value={cache}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </CacheProvider>
  );
}
