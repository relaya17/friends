import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  Typography
} from "@mui/material";
import type {
  SupportedLocaleCode,
  TextDirection
} from "@friends/localization";
import GameExperience from "../games/GameExperience";
import SiteLayout from "./components/SiteLayout";
import {
  getHomeCategory,
  homeCategories,
  homeAnchors,
  type HomeCategoryKey
} from "./routes";
import { homeTranslations } from "./translations";

type CategoryPageProps = {
  readonly category: HomeCategoryKey;
  readonly locale: SupportedLocaleCode;
  readonly direction: TextDirection;
  readonly onLocaleChange: (locale: SupportedLocaleCode) => void;
  readonly onOpenAuth: () => void;
};

export default function CategoryPage({
  category,
  locale,
  direction,
  onLocaleChange,
  onOpenAuth
}: CategoryPageProps) {
  const copy = homeTranslations[locale];
  const categoryDefinition = getHomeCategory(category);
  const categoryCopy = copy.categories[category];

  return (
    <SiteLayout
      copy={copy}
      direction={direction}
      locale={locale}
      onLocaleChange={onLocaleChange}
      onOpenAuth={onOpenAuth}
    >
      <main id="main-content" tabIndex={-1} style={{ scrollMarginTop: 88 }}>
        <Box
          component="section"
          aria-labelledby="category-page-title"
          sx={{
            background:
              "radial-gradient(circle at 85% 15%, #FCE9D9 0, transparent 27%), radial-gradient(circle at 8% 30%, #EDE7FA 0, transparent 30%)"
          }}
        >
          <Container maxWidth="xl">
            <Box sx={{ pt: { xs: 3, md: 5 } }}>
              <Button href={`#${homeAnchors.home}`} sx={{ fontWeight: 700 }}>
                {copy.backHome}
              </Button>
            </Box>
            <Box
              sx={{
                minHeight: { xs: 360, md: 430 },
                display: "grid",
                gridTemplateColumns: { xs: "1fr", md: "1.1fr 0.9fr" },
                alignItems: "center",
                gap: 4,
                py: { xs: 5, md: 8 }
              }}
            >
              <Box sx={{ textAlign: { xs: "center", md: "start" } }}>
                <Chip
                  label={copy.categoryKicker}
                  sx={{
                    mb: 3,
                    bgcolor: "#F0EAFB",
                    color: "#7156B5",
                    fontWeight: 700,
                    px: 1
                  }}
                />
                <Typography
                  id="category-page-title"
                  component="h1"
                  sx={{
                    fontSize: { xs: 38, sm: 52, md: 64 },
                    lineHeight: 1.08,
                    fontWeight: 900,
                    color: "#342B4C"
                  }}
                >
                  {categoryCopy.title}
                </Typography>
                <Typography
                  sx={{
                    mt: 3,
                    fontSize: { xs: 17, md: 20 },
                    lineHeight: 1.8,
                    color: "#6D6578",
                    maxWidth: 560,
                    mx: { xs: "auto", md: 0 }
                  }}
                >
                  {categoryCopy.description}
                </Typography>
              </Box>

              <Box
                aria-hidden="true"
                sx={{
                  minHeight: 260,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center"
                }}
              >
                <Box
                  sx={{
                    width: { xs: 210, sm: 260 },
                    height: { xs: 210, sm: 260 },
                    borderRadius: "48% 52% 45% 55%",
                    background: "linear-gradient(145deg, #F8D9B9, #E7DDF8)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    transform: "rotate(-7deg)",
                    boxShadow: "0 25px 70px rgba(113,86,181,0.13)"
                  }}
                >
                  <Typography sx={{ fontSize: { xs: 90, sm: 115 }, transform: "rotate(7deg)" }}>
                    {categoryDefinition.icon}
                  </Typography>
                </Box>
              </Box>
            </Box>
          </Container>
        </Box>

        <Container maxWidth="xl">
          {category === "games" ? (
            <GameExperience
              locale={locale}
              direction={direction}
              onOpenAuth={onOpenAuth}
            />
          ) : (
            <Card
              component="section"
              aria-labelledby="category-coming-title"
              sx={{
                my: { xs: 5, md: 8 },
                borderRadius: 5,
                border: "1px solid #F0EAF2",
                boxShadow: "0 8px 35px rgba(56,42,85,0.06)"
              }}
            >
              <CardContent sx={{ p: { xs: 3, md: 5 }, textAlign: "center" }}>
                <Typography aria-hidden="true" sx={{ fontSize: 44 }}>
                  ✨
                </Typography>
                <Typography
                  id="category-coming-title"
                  component="h2"
                  sx={{
                    mt: 1,
                    fontSize: { xs: 24, md: 32 },
                    fontWeight: 900,
                    color: "#342B4C"
                  }}
                >
                  {copy.categoryComingTitle}
                </Typography>
                <Typography
                  sx={{
                    mt: 1.5,
                    mx: "auto",
                    maxWidth: 650,
                    color: "#6D6578",
                    lineHeight: 1.8
                  }}
                >
                  {copy.categoryComingText}
                </Typography>
              </CardContent>
            </Card>
          )}

          <Box
            component="section"
            aria-labelledby="category-explore-title"
            sx={{ pb: { xs: 8, md: 12 } }}
          >
            <Typography
              id="category-explore-title"
              component="h2"
              sx={{
                mb: 4,
                textAlign: "center",
                fontSize: { xs: 28, md: 38 },
                fontWeight: 900,
                color: "#342B4C"
              }}
            >
              {copy.exploreMoreTitle}
            </Typography>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", lg: "repeat(3, 1fr)" },
                gap: 3
              }}
            >
              {homeCategories
                .filter((item) => item.key !== category)
                .map((item) => {
                  const relatedCopy = copy.categories[item.key];

                  return (
                    <Card
                      key={item.key}
                      component="article"
                      sx={{
                        borderRadius: 4,
                        border: "1px solid #F0EAF2",
                        boxShadow: "0 8px 35px rgba(56,42,85,0.06)"
                      }}
                    >
                      <CardContent sx={{ p: 3 }}>
                        <Typography aria-hidden="true" sx={{ fontSize: 36 }}>
                          {item.icon}
                        </Typography>
                        <Typography component="h3" sx={{ mt: 1, fontWeight: 800, color: "#403653" }}>
                          {relatedCopy.title}
                        </Typography>
                        <Typography sx={{ mt: 1, color: "#6D6578", lineHeight: 1.7 }}>
                          {relatedCopy.description}
                        </Typography>
                        <Button
                          href={item.href}
                          aria-label={`${copy.discover} ${relatedCopy.title}`}
                          sx={{ mt: 1, px: 0, fontWeight: 800 }}
                        >
                          {copy.discover}
                        </Button>
                      </CardContent>
                    </Card>
                  );
                })}
            </Box>
          </Box>
        </Container>
      </main>
    </SiteLayout>
  );
}
