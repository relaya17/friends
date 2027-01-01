
import { useEffect, useState } from "react";
import AuthDialog from "./AuthDialog";
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  Divider,
  Drawer,
  IconButton,
  Stack,
  Typography
} from "@mui/material";

type Language = "en" | "he";

const translations = {
  en: {
    nav: ["Home", "Music", "Videos", "Stories", "Games", "Sleep"],
    login: "For Parents",
    join: "Discover FRIENDS",
    eyebrow: "A little world full of wonder",
    heroTitle: "Big smiles for little listeners.",
    heroText:
      "A joyful world of music, stories and playful discovery, created especially for babies and toddlers.",
    explore: "Explore the world",
    parents: "Made for little ones. Designed with parents in mind.",
    parentsText:
      "A thoughtful entertainment experience for ages 0–3, with parent-managed profiles and a focus on safe, age-appropriate discovery.",
    exploreTitle: "A world of little adventures",
    exploreText: "Choose a moment. Find something wonderful.",
    categories: [
      ["??", "Music & Songs", "Sing, move and discover joyful melodies."],
      ["??", "Videos", "Colorful animated moments and gentle adventures."],
      ["??", "Musical Stories", "Little stories filled with sounds and imagination."],
      ["??", "Little Games", "Simple playful activities made for tiny hands."],
      ["??", "Sleep & Relax", "Gentle sounds and calming bedtime music."],
      ["??", "Play & Create", "Explore sounds, rhythm and first musical notes."]
    ],
    discover: "Discover",
    whyTitle: "A happy place to grow and explore",
    whyText:
      "FRIENDS brings music, imagination and discovery together in one welcoming place for little ones and their families.",
    features: [
      ["??", "Made for ages 0–3", "Content designed around the earliest years."],
      ["????????", "Parent-centered", "Parents manage accounts and child profiles."],
      ["??", "A world without borders", "A platform designed for languages and families around the world."],
      ["??", "Privacy matters", "Child safety and privacy are part of the foundation."]
    ],
    parentTitle: "Their little world. Your peace of mind.",
    parentText:
      "Parents are at the heart of FRIENDS. Manage your family experience and discover content together.",
    parentButton: "Explore the parents' area",
    ctaTitle: "Let the little adventures begin.",
    ctaText: "Come discover the world of FRIENDS.",
    ctaButton: "Explore FRIENDS",
    footerText: "A world of music, stories and joy for little ones.",
    footerExplore: "Explore",
    footerFamily: "For families",
    footerAbout: "About FRIENDS",
    footerSafety: "Safety & Privacy",
    footerParents: "Parents",
    footerCopyright: "© 2026 FRIENDS. All rights reserved.",
    menu: "Menu",
    close: "Close",
    language: "עברית"
  },
  he: {
    nav: ["בית", "מוזיקה", "סרטונים", "סיפורים", "משחקים", "שינה"],
    login: "להורים",
    join: "גלו את FRIENDS",
    eyebrow: "עולם קטן ומלא פלאים",
    heroTitle: "חיוכים גדולים לאוזניים קטנות.",
    heroText:
      "עולם שמח של מוזיקה, סיפורים וגילויים דרך משחק, שנוצר במיוחד לתינוקות ולפעוטות.",
    explore: "בואו לגלות",
    parents: "נוצר לקטנטנים. עם מחשבה על ההורים.",
    parentsText:
      "חוויית בידור לגילאי 0–3, עם פרופילים המנוהלים על ידי ההורים ודגש על תוכן מותאם גיל.",
    exploreTitle: "עולם של הרפתקאות קטנות",
    exploreText: "בחרו רגע קטן וגלו משהו נפלא.",
    categories: [
      ["??", "מוזיקה ושירים", "שירים שמחים, מנגינות וקצב."],
      ["??", "סרטונים", "רגעים מונפשים צבעוניים והרפתקאות עדינות."],
      ["??", "סיפורים מוזיקליים", "סיפורים קטנים מלאים בצלילים ודמיון."],
      ["??", "משחקים לקטנטנים", "פעילויות משחק פשוטות לידיים קטנות."],
      ["??", "שינה ורוגע", "צלילים נעימים ומוזיקה מרגיעה לפני השינה."],
      ["??", "מנגנים ויוצרים", "מגלים צלילים, קצב ותווים ראשונים."]
    ],
    discover: "לגלות",
    whyTitle: "מקום שמח לגדול ולגלות",
    whyText:
      "FRIENDS מחברת מוזיקה, דמיון וגילוי במקום אחד, עבור הקטנטנים והמשפחות שלהם.",
    features: [
      ["??", "מותאם לגילאי 0–3", "תוכן שנוצר מתוך מחשבה על שנות החיים הראשונות."],
      ["????????", "ההורים במרכז", "ההורים מנהלים את החשבון ואת פרופילי הילדים."],
      ["??", "עולם ללא גבולות", "פלטפורמה שנבנית עבור שפות ומשפחות בכל העולם."],
      ["??", "פרטיות חשובה", "בטיחות ילדים ופרטיות הן חלק מהיסודות שלנו."]
    ],
    parentTitle: "העולם הקטן שלהם. השקט הנפשי שלכם.",
    parentText:
      "ההורים נמצאים בלב FRIENDS. מנהלים את חוויית המשפחה ומגלים יחד תכנים.",
    parentButton: "לאזור ההורים",
    ctaTitle: "בואו נתחיל הרפתקה קטנה.",
    ctaText: "בואו לגלות את העולם של FRIENDS.",
    ctaButton: "גלו את FRIENDS",
    footerText: "עולם של מוזיקה, סיפורים ושמחה לקטנטנים.",
    footerExplore: "לגלות",
    footerFamily: "למשפחות",
    footerAbout: "על FRIENDS",
    footerSafety: "בטיחות ופרטיות",
    footerParents: "להורים",
    footerCopyright: "© 2026 FRIENDS. כל הזכויות שמורות.",
    menu: "תפריט",
    close: "סגירה",
    language: "English"
  }
} as const;

const categoryLinks = [
  "#music",
  "#videos",
  "#stories",
  "#games",
  "#sleep",
  "#play"
];

export default function App() {
  const [language, setLanguage] = useState<Language>("en");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);

  const isHebrew = language === "he";
  const t = translations[language];

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = isHebrew ? "rtl" : "ltr";
  }, [language, isHebrew]);

  const navLinks = t.nav.map((label, index) => ({
    label,
    href: ["#home", "#music", "#videos", "#stories", "#games", "#sleep"][index]
  }));

  const closeMenu = () => setMobileOpen(false);

  return (
    <Box
      dir={isHebrew ? "rtl" : "ltr"}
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
      <AuthDialog open={authOpen} onClose={() => setAuthOpen(false)} language={language} />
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
              gap: 2
            }}
          >
            <Typography
              component="a"
              href="#home"
              sx={{
                textDecoration: "none",
                color: "#7156B5",
                fontSize: 30,
                fontWeight: 900,
                letterSpacing: 1.5
              }}
            >
              FRIENDS<span style={{ color: "#F5A65B" }}>.</span>
            </Typography>

            <Stack
              direction="row"
              spacing={3}
              sx={{ display: { xs: "none", md: "flex" } }}
            >
              {navLinks.map((link) => (
                <Typography
                  key={link.href}
                  component="a"
                  href={link.href}
                  sx={{
                    color: "#514A61",
                    textDecoration: "none",
                    fontWeight: 600,
                    fontSize: 14,
                    "&:hover": { color: "#7156B5" }
                  }}
                >
                  {link.label}
                </Typography>
              ))}
            </Stack>

            <Stack
              direction="row"
              spacing={1}
              sx={{ alignItems: "center" }}
            >
              <Button
                onClick={() => setLanguage(isHebrew ? "en" : "he")}
                color="inherit"
                sx={{ fontWeight: 700, minWidth: 65 }}
              >
                {t.language}
              </Button>

              <Button
                onClick={() => setAuthOpen(true)}
                variant="outlined"
                sx={{
                  display: { xs: "none", sm: "inline-flex" },
                  borderRadius: 99,
                  borderColor: "#D9CDEE",
                  color: "#7156B5",
                  px: 2.5
                }}
              >
                {t.login}
              </Button>

              <IconButton
                aria-label={t.menu}
                onClick={() => setMobileOpen(true)}
                sx={{ display: { xs: "inline-flex", md: "none" } }}
              >
                <span style={{ fontSize: 25 }}>?</span>
              </IconButton>
            </Stack>
          </Stack>
        </Container>
      </Box>

      <Drawer
        anchor={isHebrew ? "right" : "left"}
        open={mobileOpen}
        onClose={closeMenu}
      >
        <Box sx={{ width: 280, p: 3 }}>
          <Stack
            direction="row"
            sx={{
              justifyContent: "space-between",
              alignItems: "center"
            }}
          >
            <Typography
              sx={{
                fontWeight: 900,
                color: "#7156B5",
                fontSize: 24
              }}
            >
              FRIENDS
            </Typography>
            <Button onClick={closeMenu}>{t.close} ?</Button>
          </Stack>
          <Divider sx={{ my: 2 }} />
          <Stack spacing={1}>
            {navLinks.map((link) => (
              <Button
                key={link.href}
                href={link.href}
                onClick={closeMenu}
                sx={{ justifyContent: "flex-start", py: 1.2 }}
              >
                {link.label}
              </Button>
            ))}
            <Button onClick={() => { closeMenu(); setAuthOpen(true); }}>
              {t.login}
            </Button>
          </Stack>
        </Box>
      </Drawer>

      <Box
        component="main"
        sx={{
          background:
            "radial-gradient(circle at 85% 15%, #FCE9D9 0, transparent 27%), radial-gradient(circle at 8% 30%, #EDE7FA 0, transparent 30%)"
        }}
      >
        <Container maxWidth="xl">
          <Box
            id="home"
            component="section"
            sx={{
              minHeight: { xs: 570, md: 620 },
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "1.05fr 0.95fr" },
              alignItems: "center",
              gap: 4,
              py: { xs: 7, md: 10 }
            }}
          >
            <Box
              sx={{
                textAlign: {
                  xs: "center",
                  md: isHebrew ? "right" : "left"
                }
              }}
            >
              <Chip
                label={t.eyebrow}
                sx={{
                  mb: 3,
                  bgcolor: "#F0EAFB",
                  color: "#7156B5",
                  fontWeight: 700,
                  px: 1
                }}
              />
              <Typography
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
                {t.heroTitle}
              </Typography>
              <Typography
                sx={{
                  mt: 3,
                  fontSize: { xs: 17, md: 19 },
                  lineHeight: 1.8,
                  color: "#746D80",
                  maxWidth: 540,
                  mx: { xs: "auto", md: 0 }
                }}
              >
                {t.heroText}
              </Typography>
              <Stack
                direction="row"
                sx={{
                  justifyContent: "center",
                  mt: 4
                }}
              >
                <Button
                  href="#explore"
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
                  {t.explore} ?
                </Button>
              </Stack>
              <Typography sx={{ mt: 3, color: "#9B92A7", fontSize: 13 }}>
                {t.parents}
              </Typography>
            </Box>

            <Box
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
                  ??
                </Typography>
              </Box>
              <Box sx={{ position: "absolute", top: "8%", left: "12%", fontSize: 45 }}>?</Box>
              <Box sx={{ position: "absolute", bottom: "9%", right: "9%", fontSize: 48 }}>??</Box>
              <Box sx={{ position: "absolute", top: "18%", right: "7%", fontSize: 35 }}>??</Box>
              <Box sx={{ position: "absolute", bottom: "14%", left: "12%", fontSize: 37 }}>??</Box>
            </Box>
          </Box>
        </Container>

        <Box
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
              {t.parentsText}
            </Typography>
          </Container>
        </Box>

        <Container maxWidth="xl">
          <Box id="explore" component="section" sx={{ py: { xs: 8, md: 12 } }}>
            <Box sx={{ textAlign: "center", mb: 5 }}>
              <Typography
                component="h2"
                sx={{
                  fontSize: { xs: 29, sm: 36, md: 44 },
                  fontWeight: 900,
                  color: "#342B4C"
                }}
              >
                {t.exploreTitle}
              </Typography>
              <Typography sx={{ mt: 1.5, color: "#81798C", fontSize: 17 }}>
                {t.exploreText}
              </Typography>
            </Box>

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr",
                  sm: "1fr 1fr",
                  lg: "repeat(3, 1fr)"
                },
                gap: 3
              }}
            >
              {t.categories.map((item, index) => (
                <Card
                  key={item[1]}
                  id={["music", "videos", "stories", "games", "sleep", "play"][index]}
                  sx={{
                    minHeight: 235,
                    borderRadius: 5,
                    boxShadow: "0 8px 35px rgba(56,42,85,0.06)",
                    border: "1px solid #F0EAF2",
                    transition: "transform .2s, box-shadow .2s",
                    "&:hover": {
                      transform: "translateY(-6px)",
                      boxShadow: "0 16px 40px rgba(56,42,85,0.12)"
                    }
                  }}
                >
                  <CardContent sx={{ p: 3.5 }}>
                    <Typography sx={{ fontSize: 43 }}>{item[0]}</Typography>
                    <Typography
                      sx={{
                        mt: 2,
                        fontSize: 22,
                        fontWeight: 800,
                        color: "#403653"
                      }}
                    >
                      {item[1]}
                    </Typography>
                    <Typography sx={{ mt: 1, color: "#827A8D", lineHeight: 1.7 }}>
                      {item[2]}
                    </Typography>
                    <Button href={categoryLinks[index]} sx={{ mt: 2, px: 0, fontWeight: 800 }}>
                      {t.discover} ?
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </Box>
          </Box>

          <Box component="section" sx={{ py: { xs: 7, md: 10 } }}>
            <Box
              sx={{
                textAlign: "center",
                maxWidth: 700,
                mx: "auto",
                mb: 5
              }}
            >
              <Typography
                component="h2"
                sx={{
                  fontSize: { xs: 30, md: 42 },
                  fontWeight: 900
                }}
              >
                {t.whyTitle}
              </Typography>
              <Typography sx={{ mt: 2, color: "#81798C", lineHeight: 1.8, fontSize: 17 }}>
                {t.whyText}
              </Typography>
            </Box>

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr",
                  sm: "1fr 1fr",
                  md: "repeat(4, 1fr)"
                },
                gap: 2
              }}
            >
              {t.features.map((feature) => (
                <Box
                  key={feature[1]}
                  sx={{
                    textAlign: "center",
                    p: { xs: 2, md: 3 },
                    borderRadius: 4,
                    bgcolor: "#FFFFFF"
                  }}
                >
                  <Typography sx={{ fontSize: 38 }}>{feature[0]}</Typography>
                  <Typography sx={{ mt: 1.5, fontWeight: 800, color: "#403653" }}>
                    {feature[1]}
                  </Typography>
                  <Typography sx={{ mt: 1, fontSize: 14, color: "#827A8D", lineHeight: 1.7 }}>
                    {feature[2]}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Box>

          <Box
            id="parents"
            component="section"
            sx={{
              my: { xs: 5, md: 9 },
              p: { xs: 2.5, sm: 4, md: 7 },
              borderRadius: 6,
              background: "linear-gradient(120deg, #EEE8FA, #FCEBDD)",
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "1fr auto" },
              alignItems: "center",
              gap: 3
            }}
          >
            <Box>
              <Typography
                component="h2"
                sx={{
                  fontSize: { xs: 29, md: 40 },
                  fontWeight: 900
                }}
              >
                {t.parentTitle}
              </Typography>
              <Typography
                sx={{
                  mt: 2,
                  color: "#71687F",
                  maxWidth: 650,
                  lineHeight: 1.8
                }}
              >
                {t.parentText}
              </Typography>
            </Box>
            <Button
              href="#footer"
              variant="contained"
              sx={{
                borderRadius: 99,
                px: 3,
                py: 1.5,
                bgcolor: "#7156B5",
                fontWeight: 800,
                whiteSpace: { xs: "normal", sm: "nowrap" },
                width: { xs: "100%", sm: "auto" }
              }}
            >
              {t.parentButton}
            </Button>
          </Box>

          <Box
            component="section"
            sx={{
              textAlign: "center",
              py: { xs: 8, md: 12 }
            }}
          >
            <Typography
              component="h2"
              sx={{
                fontSize: { xs: 34, md: 48 },
                fontWeight: 900
              }}
            >
              {t.ctaTitle}
            </Typography>
            <Typography sx={{ mt: 2, color: "#81798C", fontSize: 18 }}>
              {t.ctaText}
            </Typography>
            <Button
              href="#explore"
              variant="contained"
              size="large"
              sx={{
                mt: 4,
                borderRadius: 99,
                px: 4,
                py: 1.7,
                bgcolor: "#7156B5",
                fontWeight: 800
              }}
            >
              {t.ctaButton} ?
            </Button>
          </Box>
        </Container>
      </Box>

      <Box
        id="footer"
        component="footer"
        sx={{
          bgcolor: "#302942",
          color: "#FFFFFF",
          pt: 7,
          pb: 3
        }}
      >
        <Container maxWidth="xl">
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "1fr 1fr",
                md: "2fr 1fr 1fr"
              },
              gap: 4,
              pb: 5
            }}
          >
            <Box sx={{ gridColumn: { xs: "1 / -1", md: "auto" } }}>
              <Typography sx={{ fontSize: 32, fontWeight: 900, letterSpacing: 1.5 }}>
                FRIENDS<span style={{ color: "#F5A65B" }}>.</span>
              </Typography>
              <Typography
                sx={{
                  mt: 2,
                  color: "#C8C0D3",
                  maxWidth: 330,
                  lineHeight: 1.8
                }}
              >
                {t.footerText}
              </Typography>
            </Box>

            <Box>
              <Typography sx={{ fontWeight: 800, mb: 2 }}>
                {t.footerExplore}
              </Typography>
              <Stack spacing={1.5}>
                {navLinks.map((link) => (
                  <Typography
                    key={link.href}
                    component="a"
                    href={link.href}
                    sx={{
                      color: "#C8C0D3",
                      textDecoration: "none",
                      fontSize: 14,
                      "&:hover": { color: "#FFFFFF" }
                    }}
                  >
                    {link.label}
                  </Typography>
                ))}
              </Stack>
            </Box>

            <Box>
              <Typography sx={{ fontWeight: 800, mb: 2 }}>
                {t.footerFamily}
              </Typography>
              <Stack spacing={1.5}>
                <Typography
                  component="a"
                  href="#parents"
                  sx={{
                    color: "#C8C0D3",
                    textDecoration: "none",
                    fontSize: 14
                  }}
                >
                  {t.footerParents}
                </Typography>
                <Typography
                  component="a"
                  href="#parents"
                  sx={{
                    color: "#C8C0D3",
                    textDecoration: "none",
                    fontSize: 14
                  }}
                >
                  {t.footerAbout}
                </Typography>
                <Typography
                  component="a"
                  href="#parents"
                  sx={{
                    color: "#C8C0D3",
                    textDecoration: "none",
                    fontSize: 14
                  }}
                >
                  {t.footerSafety}
                </Typography>
              </Stack>
            </Box>
          </Box>

          <Divider sx={{ borderColor: "rgba(255,255,255,0.15)" }} />
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={2}
            sx={{
              justifyContent: "space-between",
              alignItems: "center",
              pt: 3
            }}
          >
            <Typography sx={{ color: "#AFA6BD", fontSize: 13 }}>
              {t.footerCopyright}
            </Typography>
            <Typography sx={{ color: "#AFA6BD", fontSize: 12 }}>
              {t.footerSafety}
            </Typography>
          </Stack>
        </Container>
      </Box>
    </Box>
  );
}
