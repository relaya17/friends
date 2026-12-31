
import { useState } from "react";
import {
  AppBar,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  Divider,
  Drawer,
  Grid,
  IconButton,
  List,
  ListItemButton,
  ListItemText,
  Stack,
  Switch,
  Toolbar,
  Typography,
  TextField,
} from "@mui/material";

const sections = [
  ["overview", "📊", "סקירה כללית"],
  ["children", "👧", "פרופיל ילדים"],
  ["controls", "🛡️", "בקרת הורים"],
  ["subscription", "⭐", "מנוי"],
  ["settings", "⚙️", "הגדרות"],
] as const;

type Section = (typeof sections)[number][0];

const controlLabels = [
  "אישור לפני פתיחת תוכן חדש",
  "הגבלת זמן מסך יומית",
  "מצב שקט והפחתת גירויים",
  "שיתוף התקדמות עם הורה",
];

export default function App() {
  const [section, setSection] = useState<Section>("overview");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [childName, setChildName] = useState("");
  const [children, setChildren] = useState<string[]>(["נועה / ילד ראשון"]);
  const [controls, setControls] = useState([true, true, false, true]);

  const currentSection = sections.find(([id]) => id === section);
  const title = currentSection?.[2] ?? "לוח בקרה להורים — FRIENDS";

  const panel = (
    <Box sx={{ p: 2, width: 250 }}>
      <Typography variant="h5" sx={{ fontWeight: 900, p: 2 }} color="primary">
        FRIENDS.
      </Typography>

      <Typography color="text.secondary" sx={{ px: 2, mb: 2 }}>
        ניהול פרופילים, גבולות והתאמות
      </Typography>

      <List>
        {sections.map(([id, emoji, label]) => (
          <ListItemButton
            key={id}
            selected={section === id}
            onClick={() => {
              setSection(id);
              setMobileOpen(false);
            }}
            sx={{ borderRadius: 3, mb: 0.5 }}
          >
            <ListItemText primary={`${emoji}  ${label}`} />
          </ListItemButton>
        ))}
      </List>
    </Box>
  );

  return (
    <Box dir="rtl" sx={{ minHeight: "100vh", bgcolor: "#F7F8FC" }}>
      <AppBar position="sticky" color="inherit" elevation={0}>
        <Toolbar sx={{ justifyContent: "space-between" }}>
          <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
            <IconButton
              sx={{ display: { md: "none" } }}
              onClick={() => setMobileOpen(true)}
              aria-label="פתח תפריט"
            >
              ☰
            </IconButton>

            <Typography sx={{ fontWeight: 900 }} color="primary">
              FRIENDS.
            </Typography>
          </Stack>

          <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
            <Typography variant="body2">פרופיל הורה</Typography>
            <Avatar sx={{ bgcolor: "primary.main" }}>ה</Avatar>
          </Stack>
        </Toolbar>
      </AppBar>

      <Box sx={{ display: "flex" }}>
        <Box
          sx={{
            width: 250,
            flexShrink: 0,
            display: { xs: "none", md: "block" },
            bgcolor: "white",
            minHeight: "calc(100vh - 64px)",
          }}
        >
          {panel}
        </Box>

        <Drawer
          variant="temporary"
          anchor="right"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          sx={{ display: { xs: "block", md: "none" } }}
        >
          {panel}
        </Drawer>

        <Container maxWidth="lg" sx={{ py: 4 }}>
          <Typography variant="h4" sx={{ fontWeight: 900, mb: 1 }}>
            {title}
          </Typography>

          <Typography color="text.secondary" sx={{ mb: 4 }}>
            הגדרות וניהול עבור סביבת הלמידה והמשחק של FRIENDS.
          </Typography>

          {section === "overview" && (
            <Grid container spacing={2}>
              {[
                ["👶", "פרופילים פעילים", `${children.length} ילדים`],
                ["⭐", "סטטוס מנוי", "פעיל"],
                ["🎯", "מיקוד למידה", "חוויות חורף, רגשות ושיתוף"],
                [
                  "🛡️",
                  "בקרת הורים",
                  `${controls.filter(Boolean).length} מתוך ${controls.length} פעילים`,
                ],
              ].map(([emoji, label, value]) => (
                <Grid key={label} size={{ xs: 12, sm: 6 }}>
                  <Card>
                    <CardContent>
                      <Typography sx={{ fontSize: 32 }}>{emoji}</Typography>
                      <Typography sx={{ fontWeight: 800, mt: 1 }}>
                        {label}
                      </Typography>
                      <Typography color="text.secondary">{value}</Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}

          {section === "children" && (
            <Stack spacing={2}>
              <Card>
                <CardContent>
                  <Typography sx={{ fontWeight: 800, mb: 2 }}>
                    הוספת פרופיל ילד
                  </Typography>

                  <Stack
                    direction={{ xs: "column", sm: "row" }}
                    spacing={2}
                    sx={{ alignItems: { xs: "stretch", sm: "center" } }}
                  >
                    <TextField
                      fullWidth
                      label="שם הילד/ה"
                      value={childName}
                      onChange={(e) => setChildName(e.target.value)}
                    />

                    <Button
                      variant="contained"
                      onClick={() => {
                        if (childName.trim()) {
                          setChildren((current) => [
                            ...current,
                            childName.trim(),
                          ]);
                          setChildName("");
                        }
                      }}
                    >
                      הוספה
                    </Button>
                  </Stack>
                </CardContent>
              </Card>

              {children.map((name, index) => (
                <Card key={`${name}-${index}`}>
                  <CardContent>
                    <Stack
                      direction="row"
                      spacing={2}
                      sx={{ alignItems: "center" }}
                    >
                      <Avatar sx={{ bgcolor: "#EDE7FA", color: "primary.main" }}>
                        {name.slice(0, 1)}
                      </Avatar>

                      <Box sx={{ flex: 1 }}>
                        <Typography sx={{ fontWeight: 800 }}>
                          {name}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          פרופיל פעיל
                        </Typography>
                      </Box>

                      <Button
                        color="error"
                        onClick={() =>
                          setChildren((current) =>
                            current.filter((_, i) => i !== index)
                          )
                        }
                      >
                        הסרה
                      </Button>
                    </Stack>
                  </CardContent>
                </Card>
              ))}
            </Stack>
          )}

          {section === "controls" && (
            <Card>
              <CardContent>
                <Typography sx={{ fontWeight: 800, mb: 2 }}>
                  העדפות בקרה
                </Typography>

                {controlLabels.map((label, index) => (
                  <Box key={label}>
                    <Stack
                      direction="row"
                      sx={{
                        justifyContent: "space-between",
                        alignItems: "center",
                        py: 1,
                      }}
                    >
                      <Typography>{label}</Typography>

                      <Switch
                        checked={controls[index] ?? false}
                        onChange={(e) =>
                          setControls((current) =>
                            current.map((value, i) =>
                              i === index ? e.target.checked : value
                            )
                          )
                        }
                      />
                    </Stack>

                    <Divider />
                  </Box>
                ))}

                <Chip label="מוכן לחיבור ל-API" sx={{ mt: 2 }} />
              </CardContent>
            </Card>
          )}

          {section === "subscription" && (
            <Card>
              <CardContent>
                <Typography variant="h5" sx={{ fontWeight: 800 }}>
                  מסלול FRIENDS
                </Typography>

                <Typography color="text.secondary" sx={{ mt: 1 }}>
                  גישה לכל הפרקים האינטראקטיביים והתאמות ההורים.
                </Typography>

                <Chip
                  label="מצב תצוגה מקדימה"
                  color="warning"
                  sx={{ mt: 2 }}
                />
              </CardContent>
            </Card>
          )}

          {section === "settings" && (
            <Card>
              <CardContent>
                <Typography sx={{ fontWeight: 800, mb: 2 }}>
                  הגדרות חשבון
                </Typography>

                <TextField
                  fullWidth
                  label="אימייל"
                  type="email"
                  sx={{ mb: 2 }}
                />

                <TextField
                  fullWidth
                  label="שפה מועדפת"
                  defaultValue="עברית"
                />

                <Chip label="שמירה מקומית פעילה" sx={{ mt: 2 }} />
              </CardContent>
            </Card>
          )}
        </Container>
      </Box>
    </Box>
  );
}
