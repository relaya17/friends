import { Box, Container, Divider, Stack, Typography } from "@mui/material";
import { homeAnchors, primaryNavigation } from "../routes";
import type { HomeCopy } from "../translations";

export default function SiteFooter({ copy }: { readonly copy: HomeCopy }) {
  return (
    <Box
      id={homeAnchors.footer}
      component="footer"
      sx={{ bgcolor: "#302942", color: "#FFFFFF", pt: 7, pb: 3, scrollMarginTop: 88 }}
    >
      <Container maxWidth="xl">
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "2fr 1fr 1fr" },
            gap: 4,
            pb: 5
          }}
        >
          <Box sx={{ gridColumn: { xs: "1 / -1", md: "auto" } }}>
            <Typography sx={{ fontSize: 32, fontWeight: 900, letterSpacing: 1.5 }}>
              FRIENDS<span aria-hidden="true" style={{ color: "#F5A65B" }}>.</span>
            </Typography>
            <Typography sx={{ mt: 2, color: "#C8C0D3", maxWidth: 330, lineHeight: 1.8 }}>
              {copy.footerText}
            </Typography>
          </Box>

          <Box component="nav" aria-label={copy.footerExplore}>
            <Typography component="h2" sx={{ fontWeight: 800, mb: 2 }}>
              {copy.footerExplore}
            </Typography>
            <Stack spacing={1.5}>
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
                    color: "#C8C0D3",
                    textDecoration: "none",
                    fontSize: 14,
                    "&:hover": { color: "#FFFFFF" }
                  }}
                >
                  {copy.nav[key]}
                </Typography>
              ))}
            </Stack>
          </Box>

          <Box component="nav" aria-label={copy.footerFamily}>
            <Typography component="h2" sx={{ fontWeight: 800, mb: 2 }}>
              {copy.footerFamily}
            </Typography>
            <Stack spacing={1.5}>
              {[copy.footerParents, copy.footerAbout, copy.footerSafety].map((label) => (
                <Typography
                  key={label}
                  component="a"
                  href={`#${homeAnchors.parents}`}
                  sx={{
                    display: "inline-flex",
                    alignItems: "center",
                    minHeight: 44,
                    minWidth: 44,
                    color: "#C8C0D3",
                    textDecoration: "none",
                    fontSize: 14
                  }}
                >
                  {label}
                </Typography>
              ))}
            </Stack>
          </Box>
        </Box>

        <Divider sx={{ borderColor: "rgba(255,255,255,0.15)" }} />
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={2}
          sx={{ justifyContent: "space-between", alignItems: "center", pt: 3 }}
        >
          <Typography sx={{ color: "#AFA6BD", fontSize: 13 }}>
            {copy.footerCopyright}
          </Typography>
          <Typography sx={{ color: "#AFA6BD", fontSize: 12 }}>
            {copy.footerSafety}
          </Typography>
        </Stack>
      </Container>
    </Box>
  );
}
