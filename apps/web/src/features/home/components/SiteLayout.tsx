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
        width: "calc(100% - 40px)",
        maxWidth: "1280px",
        marginInline: "auto",
        boxSizing: "border-box",
        borderRadius: { xs: 0, md: 4 },
        overflow: "hidden",
        minHeight: "100vh",
        color: "#302B42",
        bgcolor: "#FFFCF8",
        fontFamily: "Arial, sans-serif"
      }}
    >
      <Box
        component="a"
        href="#main-content"
        sx={{
          position: "fixed",
          top: 8,
          insetInlineStart: 8,
          zIndex: 30,
          transform: "translateY(calc(-100% - 16px))",
          borderRadius: 2,
          bgcolor: "#FFFFFF",
          color: "#342B4C",
          px: 2,
          py: 1.5,
          fontWeight: 700,
          textDecoration: "none",
          "&:focus": { transform: "translateY(0)" }
        }}
      >
        {copy.skipToContent}
      </Box>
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
