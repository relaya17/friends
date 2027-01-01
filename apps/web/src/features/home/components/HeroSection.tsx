import { Box, Button, Chip, Container, Stack, Typography } from "@mui/material";
import { homeAnchors } from "../routes";
import type { HomeCopy } from "../translations";

export default function HeroSection({ copy }: { readonly copy: HomeCopy }) {
  return (
    <>
      <Box
        id={homeAnchors.home}
        component="section"
        aria-labelledby="home-hero-title"
        sx={{
          background:
            "radial-gradient(circle at 85% 15%, #FCE9D9 0, transparent 27%), radial-gradient(circle at 8% 30%, #EDE7FA 0, transparent 30%)"
        }}
      >
        <Container maxWidth="xl">
          <Box
            sx={{
              minHeight: { xs: 570, md: 620 },
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "1.05fr 0.95fr" },
              alignItems: "center",
              gap: 4,
              py: { xs: 7, md: 10 }
            }}
          >
            <Box sx={{ textAlign: { xs: "center", md: "start" } }}>
              <Chip
                label={copy.eyebrow}
                sx={{
                  mb: 3,
                  bgcolor: "#F0EAFB",
                  color: "#7156B5",
                  fontWeight: 700,
                  px: 1
                }}
              />
              <Typography
                id="home-hero-title"
                component="h1"
                sx={{
                  fontSize: { xs: 36, sm: 50, md: 68 },
                  lineHeight: 1.08,
                  letterSpacing: { xs: -1, sm: -1.5, md: -2 },
                  fontWeight: 900,
                  color: "#342B4C",
                  maxWidth: 650,
                  mx: { xs: "auto", md: 0 }
                }}
              >
                {copy.heroTitle}
              </Typography>
              <Typography
                sx={{
                  mt: 3,
                  fontSize: { xs: 17, md: 19 },
                  lineHeight: 1.8,
                  color: "#6D6578",
                  maxWidth: 540,
                  mx: { xs: "auto", md: 0 }
                }}
              >
                {copy.heroText}
              </Typography>
              <Stack direction="row" sx={{ justifyContent: "center", mt: 4 }}>
                <Button
                  href={`#${homeAnchors.explore}`}
                  variant="contained"
                  size="large"
                  sx={{
                    borderRadius: 99,
                    px: 4,
                    py: 1.7,
                    bgcolor: "#7156B5",
                    fontWeight: 800,
                    boxShadow: "0 10px 25px rgba(113,86,181,0.22)",
                    "&:hover": { bgcolor: "#5D449C" }
                  }}
                >
                  {copy.explore} <span aria-hidden="true">✨</span>
                </Button>
              </Stack>
              <Typography sx={{ mt: 3, color: "#6D6578", fontSize: 13 }}>
                {copy.heroTrustline}
              </Typography>
            </Box>

            <Box
              aria-hidden="true"
              sx={{
                minHeight: { xs: 300, md: 430 },
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                position: "relative"
              }}
            >
              <Box
                sx={{
                  width: { xs: 270, md: 390 },
                  height: { xs: 270, md: 390 },
                  borderRadius: "48% 52% 45% 55%",
                  background: "linear-gradient(145deg, #F8D9B9, #E7DDF8)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transform: "rotate(-7deg)",
                  boxShadow: "0 25px 70px rgba(113,86,181,0.13)"
                }}
              >
                <Typography
                  sx={{
                    fontSize: { xs: 110, md: 160 },
                    transform: "rotate(7deg)"
                  }}
                >
                  🧸
                </Typography>
              </Box>
              <Box sx={{ position: "absolute", top: "8%", insetInlineStart: "12%", fontSize: 45 }}>✨</Box>
              <Box sx={{ position: "absolute", bottom: "9%", insetInlineEnd: "9%", fontSize: 48 }}>🎵</Box>
              <Box sx={{ position: "absolute", top: "18%", insetInlineEnd: "7%", fontSize: 35 }}>⭐</Box>
              <Box sx={{ position: "absolute", bottom: "14%", insetInlineStart: "12%", fontSize: 37 }}>🌈</Box>
            </Box>
          </Box>
        </Container>
      </Box>

      <Box
        component="section"
        aria-label={copy.heroTrustline}
        sx={{
          bgcolor: "#FFFFFF",
          py: 3,
          borderTop: "1px solid #F2EDF4",
          borderBottom: "1px solid #F2EDF4"
        }}
      >
        <Container maxWidth="xl">
          <Typography
            sx={{
              textAlign: "center",
              color: "#766D85",
              fontWeight: 700,
              fontSize: { xs: 14, md: 17 }
            }}
          >
            {copy.parentsText}
          </Typography>
        </Container>
      </Box>
    </>
  );
}
