import type { PropsWithChildren } from "react";
import { Box } from "@mui/material";
import type {
  SupportedLocaleCode,
  TextDirection
} from "@friends/localization";
import type { HomeCopy } from "../translations";
import SiteFooter from "./SiteFooter";
import SiteHeader from "./SiteHeader";

type SiteLayoutProps = PropsWithChildren<{
  readonly copy: HomeCopy;
  readonly direction: TextDirection;
  readonly locale: SupportedLocaleCode;
  readonly onLocaleChange: (locale: SupportedLocaleCode) => void;
  readonly onOpenAuth: () => void;
}>;

export default function SiteLayout({
  children,
  copy,
  direction,
  locale,
  onLocaleChange,
  onOpenAuth
}: SiteLayoutProps) {
  return (
    <Box
      dir={direction}
      sx={{
        width: "calc(100% - 24px)",
        maxWidth: "1600px",
        marginInline: "auto",
        boxSizing: "border-box",
        minHeight: "100vh",
        overflowX: "clip",
        color: "#302B42",
        bgcolor: "#FFFCF8",
        fontFamily: "Arial, sans-serif"
      }}
    >
      <SiteHeader
        copy={copy}
        direction={direction}
        locale={locale}
        onLocaleChange={onLocaleChange}
        onOpenAuth={onOpenAuth}
      />
      {children}
      <SiteFooter copy={copy} />
    </Box>
  );
}
