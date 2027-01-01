import { useEffect, useState } from "react";
import {
  Alert, AppBar, Avatar, Box, Button, Card, CardContent, Checkbox,
  Chip, Container, Divider, Drawer, FormControlLabel, Grid, IconButton,
  List, ListItemButton, ListItemText, MenuItem, Stack, Switch, TextField,
  Toolbar, Typography
} from "@mui/material";
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import { auth } from "./firebase";
import AuthScreen from "./AuthScreen";

const sections = [
  ["overview", "📊", "סקירה כללית"],
  ["children", "👧", "פרופיל ילדים"],
  ["controls", "🛡️", "בקרת הורים"],
  ["subscription", "⭐", "מנוי"],
  ["settings", "⚙️", "הגדרות"]
] as const;

type Section = (typeof sections)[number][0];
type Family = { id: string; name: string };
type Child = { id: string; displayName: string; birthDate?: string | null };
type ContentType =
  | "song" | "music" | "video" | "animation"
  | "story" | "game" | "learning-activity";

type Controls = {
  allowedContentTypes: ContentType[];
  dailyScreenTimeLimitMinutes: number;
  contentBlocked: boolean;
  requireParentApprovalForNewContent: boolean;
};

const contentOptions: { value: ContentType; label: string }[] = [
  { value: "song", label: "שירים" },
  { value: "music", label: "מוזיקה" },
  { value: "video", label: "סרטונים" },
  { value: "animation", label: "אנימציות" },
  { value: "story", label: "סיפורים" },
  { value: "game", label: "משחקים" },
  { value: "learning-activity", label: "פעילויות למידה" }
];

const defaultControls: Controls = {
  allowedContentTypes: contentOptions.map((item) => item.value),
  dailyScreenTimeLimitMinutes: 60,
  contentBlocked: false,
  requireParentApprovalForNewContent: true
};

async function apiRequest<T>(
  path: string,
  token: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(`/api/v1${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...options.headers
    }
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message =
      data?.message || data?.error || `שגיאת שרת (${response.status})`;
    throw new Error(message);
  }

  return data as T;
}

export default function App() {
  const [section, setSection] = useState<Section>("overview");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [families, setFamilies] = useState<Family[]>([]);
  const [family, setFamily] = useState<Family | null>(null);
  const [familyName, setFamilyName] = useState("");
  const [children, setChildren] = useState<Child[]>([]);
  const [childName, setChildName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [selectedChildId, setSelectedChildId] = useState("");
  const [controls, setControls] = useState<Controls>(defaultControls);
  const [controlsLoading, setControlsLoading] = useState(false);

  const tokenFor = async () => {
    if (!user) throw new Error("נדרשת התחברות מחדש.");
    return user.getIdToken();
  };

  const loadChildren = async (familyId: string, token: string) => {
    const result = await apiRequest<{ children: Child[] }>(
      `/families/${familyId}/children`, token
    );
    setChildren(result.children);
    setSelectedChildId((current) =>
      result.children.some((child) => child.id === current)
        ? current
        : result.children[0]?.id ?? ""
    );
  };

  const loadAccount = async (currentUser: User) => {
    setLoading(true);
    setError("");
    try {
      const token = await currentUser.getIdToken();

      await apiRequest("/auth/me", token);

      const result = await apiRequest<{ families: Family[] }>(
        "/families", token
      );
      setFamilies(result.families);

      const firstFamily = result.families[0];
      if (firstFamily) {
        setFamily(firstFamily);
        await loadChildren(firstFamily.id, token);
      } else {
        setFamily(null);
        setChildren([]);
      }
    } catch (caught) {
      const message = caught instanceof Error
        ? caught.message
        : "לא ניתן לטעון את החשבון.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthLoading(false);
      setError("");
      setNotice("");
      if (nextUser) {
        void loadAccount(nextUser);
      } else {
        setFamilies([]);
        setFamily(null);
        setChildren([]);
      }
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!user || !selectedChildId) {
      setControls(defaultControls);
      return;
    }

    let active = true;
    const load = async () => {
      setControlsLoading(true);
      try {
        const token = await user.getIdToken();
        const result = await apiRequest<{ settings: Controls | null }>(
          `/parental-controls/children/${selectedChildId}`, token
        );
        if (active) {
          setControls(result.settings
            ? { ...defaultControls, ...result.settings }
            : defaultControls);
        }
      } catch (caught) {
        if (active) {
          setError(caught instanceof Error ? caught.message : "טעינת הבקרה נכשלה.");
        }
      } finally {
        if (active) setControlsLoading(false);
      }
    };

    void load();
    return () => { active = false; };
  }, [user, selectedChildId]);

  const createFamily = async () => {
    if (!familyName.trim() || !user) return;
    setLoading(true);
    setError("");
    try {
      const token = await tokenFor();
      const result = await apiRequest<{ family: Family }>(
        "/families", token,
        { method: "POST", body: JSON.stringify({ name: familyName.trim() }) }
      );
      setFamilies([result.family]);
      setFamily(result.family);
      setChildren([]);
      setFamilyName("");
      setNotice("המשפחה נוצרה בהצלחה.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "יצירת המשפחה נכשלה.");
    } finally {
      setLoading(false);
    }
  };

  const addChild = async () => {
    if (!childName.trim() || !family || !user) return;
    setLoading(true);
    setError("");
    try {
      const token = await tokenFor();
      await apiRequest<{ child: Child }>(
        `/families/${family.id}/children`, token,
        {
          method: "POST",
          body: JSON.stringify({
            displayName: childName.trim(),
            ...(birthDate ? { birthDate } : {})
          })
        }
      );
      await loadChildren(family.id, token);
      setChildName("");
      setBirthDate("");
      setNotice("פרופיל הילד נוסף בהצלחה.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "הוספת הילד נכשלה.");
    } finally {
      setLoading(false);
    }
  };

  const saveControls = async () => {
    if (!user || !selectedChildId) return;
    setLoading(true);
    setError("");
    try {
      const token = await tokenFor();
      await apiRequest(
        `/parental-controls/children/${selectedChildId}`, token,
        { method: "PUT", body: JSON.stringify(controls) }
      );
      setNotice("הגדרות בקרת ההורים נשמרו.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "שמירת ההגדרות נכשלה.");
    } finally {
      setLoading(false);
    }
  };

  const currentSection = sections.find(([id]) => id === section);
  const title = currentSection?.[2] ?? "לוח בקרה להורים";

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
            onClick={() => { setSection(id); setMobileOpen(false); }}
            sx={{ borderRadius: 3, mb: 0.5 }}
          >
            <ListItemText primary={`${emoji}  ${label}`} />
          </ListItemButton>
        ))}
      </List>
    </Box>
  );

  if (authLoading) {
    return <Box dir="rtl" sx={{ p: 5, textAlign: "center" }}>טוענים...</Box>;
  }

  if (!user) return <AuthScreen />;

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
            <Typography sx={{ fontWeight: 900 }} color="primary">FRIENDS.</Typography>
          </Stack>
          <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
            <Typography variant="body2">{user.email}</Typography>
            <Avatar sx={{ bgcolor: "primary.main" }}>
              {(user.displayName || user.email || "ה").slice(0, 1).toUpperCase()}
            </Avatar>
            <Button color="inherit" onClick={() => void signOut(auth)}>
              יציאה
            </Button>
          </Stack>
        </Toolbar>
      </AppBar>

      <Box sx={{ display: "flex" }}>
        <Box sx={{
          width: 250, flexShrink: 0, display: { xs: "none", md: "block" },
          bgcolor: "white", minHeight: "calc(100vh - 64px)"
        }}>
          {panel}
        </Box>

        <Drawer
          variant="temporary" anchor="right" open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          sx={{ display: { xs: "block", md: "none" } }}
        >
          {panel}
        </Drawer>

        <Container maxWidth="lg" sx={{ py: 4 }}>
          <Typography variant="h4" sx={{ fontWeight: 900, mb: 1 }}>
            {title}
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 3 }}>
            הגדרות וניהול עבור סביבת הלמידה והמשחק של FRIENDS.
          </Typography>

          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          {notice && <Alert severity="success" sx={{ mb: 2 }}>{notice}</Alert>}
          {loading && <Chip label="מבצע פעולה..." sx={{ mb: 2 }} />}

          {!family ? (
            <Card>
              <CardContent>
                <Typography sx={{ fontWeight: 800, mb: 2 }}>
                  יצירת סביבת המשפחה
                </Typography>
                <Typography color="text.secondary" sx={{ mb: 2 }}>
                  כדי להתחיל, יש ליצור משפחה שאליה ישויכו פרופילי הילדים.
                </Typography>
                <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                  <TextField
                    fullWidth label="שם המשפחה"
                    value={familyName}
                    onChange={(event) => setFamilyName(event.target.value)}
                  />
                  <Button
                    variant="contained" disabled={loading || !familyName.trim()}
                    onClick={() => void createFamily()}
                  >
                    יצירת משפחה
                  </Button>
                </Stack>
              </CardContent>
            </Card>
          ) : (
            <>
              {families.length > 1 && (
                <TextField
                  select label="בחירת משפחה" value={family.id}
                  sx={{ mb: 3, minWidth: 220 }}
                  onChange={async (event) => {
                    const selected = families.find((item) => item.id === event.target.value);
                    if (!selected || !user) return;
                    setFamily(selected);
                    try {
                      await loadChildren(selected.id, await user.getIdToken());
                    } catch (caught) {
                      setError(caught instanceof Error ? caught.message : "טעינת הילדים נכשלה.");
                    }
                  }}
                >
                  {families.map((item) => (
                    <MenuItem key={item.id} value={item.id}>{item.name}</MenuItem>
                  ))}
                </TextField>
              )}

              {section === "overview" && (
                <Grid container spacing={2}>
                  {[
                    ["👶", "פרופילים פעילים", `${children.length} ילדים`],
                    ["⭐", "סטטוס מנוי", "תצוגה מקדימה"],
                    ["🎯", "מיקוד למידה", "חוויות למידה ומשחק"],
                    ["🛡️", "בקרת הורים", selectedChildId ? "הגדרות זמינות" : "אין פרופיל נבחר"]
                  ].map(([emoji, label, value]) => (
                    <Grid key={label} size={{ xs: 12, sm: 6 }}>
                      <Card><CardContent>
                        <Typography sx={{ fontSize: 32 }}>{emoji}</Typography>
                        <Typography sx={{ fontWeight: 800, mt: 1 }}>{label}</Typography>
                        <Typography color="text.secondary">{value}</Typography>
                      </CardContent></Card>
                    </Grid>
                  ))}
                </Grid>
              )}

              {section === "children" && (
                <Stack spacing={2}>
                  <Card><CardContent>
                    <Typography sx={{ fontWeight: 800, mb: 2 }}>הוספת פרופיל ילד</Typography>
                    <Stack spacing={2}>
                      <TextField
                        fullWidth label="שם הילד/ה" value={childName}
                        onChange={(event) => setChildName(event.target.value)}
                      />
                      <TextField
                        fullWidth type="date" label="תאריך לידה (לא חובה)"
                        value={birthDate}
                        onChange={(event) => setBirthDate(event.target.value)}
                        slotProps={{ inputLabel: { shrink: true } }}
                      />
                      <Button
                        variant="contained" disabled={loading || !childName.trim()}
                        onClick={() => void addChild()}
                      >
                        הוספת פרופיל
                      </Button>
                    </Stack>
                  </CardContent></Card>

                  {children.length === 0 && (
                    <Alert severity="info">עדיין לא הוספת פרופילי ילדים למשפחה.</Alert>
                  )}
                  {children.map((child) => (
                    <Card key={child.id}><CardContent>
                      <Stack direction="row" spacing={2} sx={{ alignItems: "center" }}>
                        <Avatar sx={{ bgcolor: "#EDE7FA", color: "primary.main" }}>
                          {child.displayName.slice(0, 1)}
                        </Avatar>
                        <Box sx={{ flex: 1 }}>
                          <Typography sx={{ fontWeight: 800 }}>{child.displayName}</Typography>
                          <Typography variant="body2" color="text.secondary">
                            {child.birthDate ? `תאריך לידה: ${child.birthDate}` : "פרופיל ילד"}
                          </Typography>
                        </Box>
                        <Button
                          variant={selectedChildId === child.id ? "contained" : "outlined"}
                          onClick={() => { setSelectedChildId(child.id); setSection("controls"); }}
                        >
                          בקרת הורים
                        </Button>
                      </Stack>
                    </CardContent></Card>
                  ))}
                </Stack>
              )}

              {section === "controls" && (
                <Stack spacing={2}>
                  {children.length === 0 ? (
                    <Alert severity="info">יש להוסיף פרופיל ילד לפני הגדרת בקרת הורים.</Alert>
                  ) : (
                    <Card><CardContent>
                      <Typography sx={{ fontWeight: 800, mb: 2 }}>בחירת פרופיל</Typography>
                      <TextField
                        select fullWidth label="ילד/ה"
                        value={selectedChildId}
                        onChange={(event) => setSelectedChildId(event.target.value)}
                      >
                        {children.map((child) => (
                          <MenuItem key={child.id} value={child.id}>{child.displayName}</MenuItem>
                        ))}
                      </TextField>
                    </CardContent></Card>
                  )}

                  {selectedChildId && (
                    <Card><CardContent>
                      <Typography sx={{ fontWeight: 800, mb: 2 }}>העדפות בקרת הורים</Typography>
                      {controlsLoading ? (
                        <Typography>טוענים הגדרות...</Typography>
                      ) : (
                        <>
                          <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", py: 1 }}>
                            <Typography>דרישת אישור הורה לתוכן חדש</Typography>
                            <Switch
                              checked={controls.requireParentApprovalForNewContent}
                              onChange={(event) => setControls((current) => ({
                                ...current, requireParentApprovalForNewContent: event.target.checked
                              }))}
                            />
                          </Stack>
                          <Divider />
                          <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", py: 1 }}>
                            <Typography>חסימת כל התוכן</Typography>
                            <Switch
                              checked={controls.contentBlocked}
                              onChange={(event) => setControls((current) => ({
                                ...current, contentBlocked: event.target.checked
                              }))}
                            />
                          </Stack>
                          <Divider />
                          <Typography sx={{ fontWeight: 700, mt: 2 }}>
                            סוגי תוכן מותרים
                          </Typography>
                          {contentOptions.map((option) => (
                            <FormControlLabel
                              key={option.value}
                              label={option.label}
                              control={
                                <Checkbox
                                  checked={controls.allowedContentTypes.includes(option.value)}
                                  onChange={(event) => setControls((current) => ({
                                    ...current,
                                    allowedContentTypes: event.target.checked
                                      ? [...current.allowedContentTypes, option.value]
                                      : current.allowedContentTypes.filter((item) => item !== option.value)
                                  }))}
                                />
                              }
                            />
                          ))}
                          <Divider sx={{ my: 2 }} />
                          <TextField
                            fullWidth type="number" label="מגבלת זמן מסך יומית (בדקות)"
                            value={controls.dailyScreenTimeLimitMinutes}
                            slotProps={{ htmlInput: { min: 0, max: 1440 } }}
                            onChange={(event) => setControls((current) => ({
                              ...current,
                              dailyScreenTimeLimitMinutes: Math.min(1440, Math.max(0, Number(event.target.value)))
                            }))}
                          />
                          <Button
                            variant="contained" sx={{ mt: 3 }}
                            disabled={loading || controlsLoading}
                            onClick={() => void saveControls()}
                          >
                            שמירת הגדרות
                          </Button>
                        </>
                      )}
                    </CardContent></Card>
                  )}
                </Stack>
              )}

              {section === "subscription" && (
                <Card><CardContent>
                  <Typography variant="h5" sx={{ fontWeight: 800 }}>מסלול FRIENDS</Typography>
                  <Typography color="text.secondary" sx={{ mt: 1 }}>
                    פרטי המנוי יוצגו כאן לאחר חיבור מערכת התשלומים.
                  </Typography>
                  <Chip label="מצב תצוגה מקדימה" color="warning" sx={{ mt: 2 }} />
                </CardContent></Card>
              )}

              {section === "settings" && (
                <Card><CardContent>
                  <Typography sx={{ fontWeight: 800, mb: 2 }}>הגדרות חשבון</Typography>
                  <TextField
                    fullWidth label="אימייל חשבון" type="email"
                    value={user.email ?? ""} disabled sx={{ mb: 2 }}
                  />
                  <TextField fullWidth label="שפה מועדפת" value="עברית" disabled />
                  <Typography variant="caption" color="text.secondary" sx={{ mt: 2, display: "block" }}>
                    כתובת האימייל מנוהלת באמצעות חשבון Firebase.
                  </Typography>
                </CardContent></Card>
              )}
            </>
          )}
        </Container>
      </Box>
    </Box>
  );
}
