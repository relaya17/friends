import {
  Box,
  Button,
  Card,
  CardContent,
  Container,
  Typography
} from "@mui/material";
import { homeAnchors, homeCategories } from "../routes";
import type { HomeCopy } from "../translations";

export function ExploreSection({ copy }: { readonly copy: HomeCopy }) {
  return (
    <Box
      id={homeAnchors.explore}
      component="section"
      aria-labelledby="home-explore-title"
      sx={{ py: { xs: 8, md: 12 }, scrollMarginTop: 88 }}
    >
      <Box sx={{ textAlign: "center", mb: 5 }}>
        <Typography
          id="home-explore-title"
          component="h2"
          sx={{
            fontSize: { xs: 29, sm: 36, md: 44 },
            fontWeight: 900,
            color: "#342B4C"
          }}
        >
          {copy.exploreTitle}
        </Typography>
        <Typography sx={{ mt: 1.5, color: "#6D6578", fontSize: 17 }}>
          {copy.exploreText}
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
        {homeCategories.map(({ key, href, icon }) => {
          const category = copy.categories[key];
          const titleId = `category-${key}-title`;

          return (
            <Card
              key={key}
              component="article"
              aria-labelledby={titleId}
              sx={{
                minHeight: 235,
                borderRadius: 5,
                boxShadow: "0 8px 35px rgba(56,42,85,0.06)",
                border: "1px solid #F0EAF2",
                transition: "transform .2s, box-shadow .2s",
                scrollMarginTop: 88,
                "&:hover": {
                  transform: "translateY(-6px)",
                  boxShadow: "0 16px 40px rgba(56,42,85,0.12)"
                }
              }}
            >
              <CardContent sx={{ p: 3.5 }}>
                <Typography aria-hidden="true" sx={{ fontSize: 43 }}>
                  {icon}
                </Typography>
                <Typography
                  id={titleId}
                  component="h3"
                  sx={{ mt: 2, fontSize: 22, fontWeight: 800, color: "#403653" }}
                >
                  {category.title}
                </Typography>
                <Typography sx={{ mt: 1, color: "#6D6578", lineHeight: 1.7 }}>
                  {category.description}
                </Typography>
                <Button
                  href={href}
                  aria-label={`${copy.discover} ${category.title}`}
                  sx={{ mt: 2, px: 0, fontWeight: 800 }}
                >
                  {copy.discover} <span aria-hidden="true">✨</span>
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </Box>
    </Box>
  );
}

export function BenefitsSection({ copy }: { readonly copy: HomeCopy }) {
  return (
    <Box
      component="section"
      aria-labelledby="home-benefits-title"
      sx={{ py: { xs: 7, md: 10 } }}
    >
      <Box sx={{ textAlign: "center", maxWidth: 700, mx: "auto", mb: 5 }}>
        <Typography
          id="home-benefits-title"
          component="h2"
          sx={{ fontSize: { xs: 30, md: 42 }, fontWeight: 900 }}
        >
          {copy.whyTitle}
        </Typography>
        <Typography sx={{ mt: 2, color: "#6D6578", lineHeight: 1.8, fontSize: 17 }}>
          {copy.whyText}
        </Typography>
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "repeat(4, 1fr)" },
          gap: 2
        }}
      >
        {copy.features.map((feature) => (
          <Box
            key={feature.title}
            component="article"
            sx={{
              textAlign: "center",
              p: { xs: 2, md: 3 },
              borderRadius: 4,
              bgcolor: "#FFFFFF"
            }}
          >
            <Typography aria-hidden="true" sx={{ fontSize: 38 }}>
              {feature.icon}
            </Typography>
            <Typography component="h3" sx={{ mt: 1.5, fontWeight: 800, color: "#403653" }}>
              {feature.title}
            </Typography>
            <Typography sx={{ mt: 1, fontSize: 14, color: "#6D6578", lineHeight: 1.7 }}>
              {feature.description}
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
}

export function ParentsSection({ copy }: { readonly copy: HomeCopy }) {
  return (
    <Box
      id={homeAnchors.parents}
      component="section"
      aria-labelledby="home-parents-title"
      sx={{
        my: { xs: 5, md: 9 },
        p: { xs: 2.5, sm: 4, md: 7 },
        borderRadius: 6,
        background: "linear-gradient(120deg, #EEE8FA, #FCEBDD)",
        display: "grid",
        gridTemplateColumns: { xs: "1fr", md: "1fr auto" },
        alignItems: "center",
        gap: 3,
        scrollMarginTop: 88
      }}
    >
      <Box>
        <Typography
          id="home-parents-title"
          component="h2"
          sx={{ fontSize: { xs: 29, md: 40 }, fontWeight: 900 }}
        >
          {copy.parentTitle}
        </Typography>
        <Typography sx={{ mt: 2, color: "#6D6578", maxWidth: 650, lineHeight: 1.8 }}>
          {copy.parentText}
        </Typography>
      </Box>
      <Button
        href={`#${homeAnchors.footer}`}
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
        {copy.parentButton}
      </Button>
    </Box>
  );
}

export function CallToActionSection({ copy }: { readonly copy: HomeCopy }) {
  return (
    <Box
      component="section"
      aria-labelledby="home-cta-title"
      sx={{ textAlign: "center", py: { xs: 8, md: 12 } }}
    >
      <Typography
        id="home-cta-title"
        component="h2"
        sx={{ fontSize: { xs: 34, md: 48 }, fontWeight: 900 }}
      >
        {copy.ctaTitle}
      </Typography>
      <Typography sx={{ mt: 2, color: "#6D6578", fontSize: 18 }}>
        {copy.ctaText}
      </Typography>
      <Button
        href={`#${homeAnchors.explore}`}
        variant="contained"
        size="large"
        sx={{ mt: 4, borderRadius: 99, px: 4, py: 1.7, bgcolor: "#7156B5", fontWeight: 800 }}
      >
        {copy.ctaButton} <span aria-hidden="true">✨</span>
      </Button>
    </Box>
  );
}

export function HomeContent({ copy }: { readonly copy: HomeCopy }) {
  return (
    <Container maxWidth="xl">
      <ExploreSection copy={copy} />
      <BenefitsSection copy={copy} />
      <ParentsSection copy={copy} />
      <CallToActionSection copy={copy} />
    </Container>
  );
}
