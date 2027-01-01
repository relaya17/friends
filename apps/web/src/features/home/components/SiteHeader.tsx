import { useState } from "react";
import {
  Box,
  Button,
  Container,
  Drawer,
  IconButton,
  Stack,
  Typography
} from "@mui/material";
import type {
  SupportedLocaleCode,
  TextDirection
} from "@friends/localization";
import LanguageSwitcher from "../../../components/LanguageSwitcher";
import { homeAnchors, primaryNavigation } from "../routes";
import type { HomeCopy } from "../translations";

type SiteHeaderProps = {
  readonly copy: HomeCopy;
  readonly direction: TextDirection;
  readonly locale: SupportedLocaleCode;
  readonly onLocaleChange: (locale: SupportedLocaleCode) => void;
  readonly onOpenAuth: () => void;
};

export default function SiteHeader({
  copy,
  direction,
  locale,
  onLocaleChange,
  onOpenAuth
}: SiteHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const closeMenu = () => setMobileOpen(false);

  return (
    <Box
      component="header"
      sx={{
        position: "sticky",
        top: 0,
        zIndex: 20,
        bgcolor: "rgba(255,252,248,0.94)",
        backdropFilter: "blur(14px)",
        borderBottom: "1px solid #F0EAF2"
      }}
    >
      <Container maxWidth="xl">
        <Stack
          direction="row"
          sx={{
            alignItems: "center",
            justifyContent: "space-between",
            minHeight: 78,
            gap: { xs: 1, sm: 2 }
          }}
        >
          <Typography
            component="a"
            href={`#${homeAnchors.home}`}
            aria-label="FRIENDS"
            sx={{
              display: "inline-flex",
              alignItems: "center",
              minHeight: 44,
              textDecoration: "none",
              color: "#7156B5",
              fontSize: { xs: 24, sm: 30 },
              fontWeight: 900,
              letterSpacing: 1.5
            }}
          >
            FRIENDS<span aria-hidden="true" style={{ color: "#F5A65B" }}>.</span>
          </Typography>

          <Box
            component="nav"
            aria-label={copy.navigationLabel}
            sx={{ display: { xs: "none", lg: "block" } }}
          >
            <Stack direction="row" spacing={3}>
              {primaryNavigation.map(({ key, href }) => (
                <Typography
                  key={key}
                  component="a"
                  href={href}
                  sx={{
                    display: "inline-flex",
                    alignItems: "center",
                    minHeight: 44,
                    minWidth: 44,
                    color: "#514A61",
                    textDecoration: "none",
                    fontWeight: 600,
                    fontSize: 14,
                    "&:hover": { color: "#7156B5" }
                  }}
                >
                  {copy.nav[key]}
                </Typography>
              ))}
            </Stack>
          </Box>

          <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
            <LanguageSwitcher
              locale={locale}
              label={copy.switchLanguage}
              onChange={onLocaleChange}
            />
            <Button
              onClick={onOpenAuth}
              variant="outlined"
              sx={{
                display: { xs: "none", sm: "inline-flex" },
                borderRadius: 99,
                borderColor: "#D9CDEE",
                color: "#7156B5",
                px: 2.5
              }}
            >
              {copy.login}
            </Button>
            <IconButton
              aria-label={copy.menuLabel}
              aria-controls={mobileOpen ? "mobile-home-navigation" : undefined}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen(true)}
              sx={{ display: { xs: "inline-flex", lg: "none" } }}
            >
              <span aria-hidden="true" style={{ fontSize: 25 }}>☰</span>
            </IconButton>
          </Stack>
        </Stack>
      </Container>

      <Drawer
        anchor={direction === "rtl" ? "right" : "left"}
        open={mobileOpen}
        onClose={closeMenu}
      >
        <Box
          id="mobile-home-navigation"
          dir={direction}
          sx={{ width: 280, p: 3 }}
        >
          <Stack
            direction="row"
            sx={{ justifyContent: "space-between", alignItems: "center" }}
          >
            <Typography sx={{ fontWeight: 900, color: "#7156B5", fontSize: 24 }}>
              FRIENDS
            </Typography>
            <IconButton
              aria-label={copy.closeLabel}
              onClick={closeMenu}
              size="small"
            >
              <span aria-hidden="true" style={{ fontSize: 24 }}>×</span>
            </IconButton>
          </Stack>
          <Box
            component="nav"
            aria-label={copy.navigationLabel}
            sx={{ mt: 2 }}
          >
            <Stack spacing={1}>
              {primaryNavigation.map(({ key, href }) => (
                <Button
                  key={key}
                  href={href}
                  onClick={closeMenu}
                  sx={{ justifyContent: "flex-start", py: 1.2 }}
                >
                  {copy.nav[key]}
                </Button>
              ))}
              <LanguageSwitcher
                locale={locale}
                label={copy.switchLanguage}
                onChange={onLocaleChange}
              />
              <Button
                onClick={() => {
                  closeMenu();
                  onOpenAuth();
                }}
                sx={{ justifyContent: "flex-start", py: 1.2 }}
              >
                {copy.login}
              </Button>
            </Stack>
          </Box>
        </Box>
      </Drawer>
    </Box>
  );
}
