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
          width: "100%",
          overflow: "hidden",
          overflowX: "clip",
          position: "relative",
          bgcolor: "#FFF8FC"
        }}
      >
        <style>{`
          @keyframes friendsLiquidMotion {
            0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
            50% { transform: translate3d(35px, -25px, 0) scale(1.12); }
          }

          @keyframes friendsBalloonFloat {
            0% { transform: translate3d(0, 0, 0) rotate(-6deg); opacity: 0; }
            10% { opacity: 1; }
            50% { transform: translate3d(22px, -420px, 0) rotate(5deg); }
            90% { opacity: 1; }
            100% { transform: translate3d(-12px, -900px, 0) rotate(-4deg); opacity: 0; }
          }

          @media (prefers-reduced-motion: reduce) {
            .friends-liquid-motion .liquid-blob,
            .friends-liquid-motion .friends-balloon {
              animation: none !important;
            }
          }
        `}</style>

        {/* Full image stage: image keeps its original proportions */}
        <Box
          sx={{
            width: "100%",
            position: "relative",
            overflow: "hidden",
            lineHeight: 0,
            background: "transparent"
          }}
        >
          <Box
            component="img"
            src="/images/backgrounds/one/Gemini_Generated_Image_3be4385770a63766.png"
            alt=""
            aria-hidden="true"
            sx={{
              display: "block",
              width: "100%",
              height: "auto",
              position: "relative",
              zIndex: 0
            }}
          />

          <Box
            className="friends-liquid-motion"
            aria-hidden="true"
            sx={{
              position: "absolute",
              inset: 0,
              overflow: "hidden",
              pointerEvents: "none",
              zIndex: 1,
              "& .liquid-blob": {
                position: "absolute",
                borderRadius: "50%",
                filter: "blur(35px)",
                opacity: 0,
                animation: "friendsLiquidMotion 18s ease-in-out infinite"
              },
              "& .friends-balloon": {
                position: "absolute",
                bottom: -120,
                border: "1px solid rgba(255,255,255,.85)",
                borderRadius: "50% 50% 48% 48% / 42% 42% 58% 58%",
                boxShadow:
                  "inset -9px -10px 15px rgba(60,30,80,.18), inset 8px 8px 14px rgba(255,255,255,.65), 0 8px 18px rgba(60,40,80,.16)",
                animationName: "friendsBalloonFloat",
                animationTimingFunction: "ease-in-out",
                animationIterationCount: "infinite",
                "&::before": {
                  content: '""',
                  position: "absolute",
                  bottom: -8,
                  left: "calc(50% - 6px)",
                  width: 12,
                  height: 10,
                  background: "inherit",
                  clipPath: "polygon(0 0, 100% 0, 50% 100%)"
                },
                "&::after": {
                  content: '""',
                  position: "absolute",
                  top: "13%",
                  left: "17%",
                  width: "19%",
                  height: "31%",
                  borderRadius: "50%",
                  background: "rgba(255,255,255,.68)",
                  transform: "rotate(22deg)",
                  filter: "blur(1px)"
                }
              },
              "& .balloon-string": {
                position: "absolute",
                top: "99%",
                left: "50%",
                height: 78,
                borderLeft: "1.5px solid rgba(100,80,110,.55)",
                transform: "rotate(4deg)",
                transformOrigin: "top"
              }
            }}
          >
            <Box className="liquid-blob" sx={{
              width: 260, height: 260, bgcolor: "#F7CDE4",
              top: "5%", left: "-70px"
            }} />
            <Box className="liquid-blob" sx={{
              width: 320, height: 320, bgcolor: "#D9D1FA",
              bottom: "-100px", right: "-80px", animationDelay: "-6s"
            }} />
            <Box className="liquid-blob" sx={{
              width: 190, height: 190, bgcolor: "#C9EDE5",
              top: "38%", right: "35%", animationDelay: "-10s"
            }} />

            <Box className="friends-balloon" sx={{
              width: 52, height: 70, left: "9%",
              background: "linear-gradient(135deg, #FFB5D0, #F04487 65%, #C92D70)",
              animationDuration: "18s", animationDelay: "0s"
            }}>
              <Box className="balloon-string" />
            </Box>

            <Box className="friends-balloon" sx={{
              width: 62, height: 82, left: "25%",
              background: "linear-gradient(135deg, #DCCBFF, #9670E8 65%, #6842B8)",
              animationDuration: "21s", animationDelay: "3.5s"
            }}>
              <Box className="balloon-string" />
            </Box>

            <Box className="friends-balloon" sx={{
              width: 48, height: 66, left: "43%",
              background: "linear-gradient(135deg, #B9F4E9, #35C6B0 65%, #159681)",
              animationDuration: "19s", animationDelay: "7s"
            }}>
              <Box className="balloon-string" />
            </Box>

            <Box className="friends-balloon" sx={{
              width: 58, height: 78, right: "28%",
              background: "linear-gradient(135deg, #FFF0A8, #FFC83D 65%, #E99A18)",
              animationDuration: "22s", animationDelay: "10.5s"
            }}>
              <Box className="balloon-string" />
            </Box>

            <Box className="friends-balloon" sx={{
              width: 50, height: 68, right: "12%",
              background: "linear-gradient(135deg, #FFD0A8, #FF874D 65%, #E65B32)",
              animationDuration: "20s", animationDelay: "14s"
            }}>
              <Box className="balloon-string" />
            </Box>

            <Box className="friends-balloon" sx={{
              width: 44, height: 60, right: "48%",
              background: "linear-gradient(135deg, #FFC4E8, #DB70C5 65%, #AD4397)",
              animationDuration: "23s", animationDelay: "17.5s"
            }}>
              <Box className="balloon-string" />
            </Box>
          </Box>
        </Box>

        {/* Separate content panel below the characters */}
        <Box
          sx={{
            position: "relative",
            zIndex: 2,
            width: "100%",
            px: 2,
            py: { xs: 3, sm: 4, md: 5 },
            background: "linear-gradient(180deg, rgba(255,255,255,0.96), rgba(255,248,252,0.98))",
            borderTop: "1px solid rgba(235,220,245,0.8)"
          }}
        >
          <Container maxWidth="md">
            <Stack
              spacing={{ xs: 1.5, sm: 2 }}
              sx={{ alignItems: "center", textAlign: "center" }}
            >
              <Chip
                label={copy.eyebrow}
                sx={{
                  bgcolor: "#F1EAFE",
                  color: "#7156B5",
                  fontWeight: 700,
                  px: 1
                }}
              />

              <Typography
                id="home-hero-title"
                component="h1"
                sx={{
                  color: "#49366F",
                  fontWeight: 900,
                  fontSize: { xs: 25, sm: 32, md: 40 },
                  lineHeight: 1.2,
                  maxWidth: 720
                }}
              >
                {copy.heroTitle}
              </Typography>

              <Typography
                sx={{
                  color: "#766D85",
                  fontSize: { xs: 15, sm: 17, md: 19 },
                  lineHeight: 1.7,
                  maxWidth: 650
                }}
              >
                {copy.heroText}
              </Typography>

              <Button
                href={`#${homeAnchors.explore}`}
                variant="contained"
                size="large"
                sx={{
                  mt: 1,
                  borderRadius: 99,
                  px: { xs: 3, sm: 4 },
                  py: 1.7,
                  bgcolor: "#7156B5",
                  fontWeight: 800,
                  fontSize: { xs: 14, sm: 16 },
                  boxShadow: "0 10px 25px rgba(113,86,181,0.22)",
                  "&:hover": { bgcolor: "#5D449C" }
                }}
              >
                {copy.explore} <span aria-hidden="true">{"\u2728"}</span>
              </Button>
            </Stack>
          </Container>
        </Box>
      </Box>

      <Box
        component="section"
        aria-label={copy.heroTrustline}
        sx={{
          bgcolor: "#FFFFFF",
          py: { xs: 2.5, md: 3 },
          px: 2,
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
              fontSize: { xs: 13, sm: 15, md: 17 },
              lineHeight: 1.6
            }}
          >
            {copy.parentsText}
          </Typography>
        </Container>
      </Box>
    </>
  );
}
