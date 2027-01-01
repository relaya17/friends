import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User
} from "firebase/auth";
import {
  Alert,
  AppBar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  Drawer,
  Grid,
  List,
  ListItemButton,
  ListItemText,
  Stack,
  TextField,
  Toolbar,
  Typography
} from "@mui/material";
import {
  AdminApiError,
  fetchAdminSession,
  fetchApiHealth,
  type AdminDashboard,
  type AdminIdentity
} from "./admin-api";
import { auth, missingFirebaseConfig } from "./firebase";

const sections = [
  { id: "dashboard", label: "לוח בקרה", icon: "📊" },
  { id: "himi", label: "חימי - מנהלת AI", icon: "✨" },
  { id: "parents", label: "הורים ומשפחות", icon: "👨‍👩‍👧" },
  { id: "children", label: "ילדים ופרופילים", icon: "🧒" },
  { id: "content", label: "ניהול תוכן", icon: "📚" },
  { id: "music", label: "מוזיקה", icon: "🎵" },
  { id: "video", label: "וידאו וסיפורים", icon: "🎬" },
  { id: "games", label: "משחקים", icon: "🎮" },
  { id: "marketing", label: "שיווק וצמיחה", icon: "📣" },
  { id: "finance", label: "כספים ומנויים", icon: "💳" },
  { id: "security", label: "אבטחה והרשאות", icon: "🛡️" },
  { id: "reports", label: "דוחות וניתוחים", icon: "📈" },
  { id: "settings", label: "הגדרות מערכת", icon: "⚙️" }
] as const;

type SessionState =
  | { readonly status: "loading" }
  | { readonly status: "configuration-missing" }
  | { readonly status: "signed-out" }
  | { readonly status: "authorizing" }
  | { readonly status: "denied"; readonly message: string }
  | { readonly status: "error"; readonly message: string }
  | {
      readonly status: "authorized";
      readonly user: AdminIdentity;
      readonly dashboard: AdminDashboard;
    };

type HealthState =
  | { readonly status: "not-checked" }
  | { readonly status: "checking" }
  | { readonly status: "ok" | "degraded"; readonly database: string }
  | { readonly status: "error"; readonly message: string };

function getAuthorizationMessage(error: unknown): string {
  if (error instanceof AdminApiError && error.status === 403) {
    return "החשבון מחובר, אך השרת לא אישר הרשאת מנהל פעילה. יש להשלים ולהתאים את הקצאת ה־Admin.";
  }

  if (error instanceof AdminApiError && error.status === 401) {
    return "השרת לא קיבל את אסימון ההתחברות. יש להתחבר מחדש.";
  }

  if (error instanceof Error) {
    return `לא ניתן לאמת הרשאות מול השרת (${error.message}).`;
  }

  return "לא ניתן לאמת הרשאות מול השרת.";
}

function getSignInError(error: unknown): string {
  const code = error instanceof Error ? error.message : "";

  if (code.includes("auth/invalid-credential") || code.includes("auth/user-not-found")) {
    return "כתובת האימייל או הסיסמה אינן נכונות.";
  }

  if (code.includes("auth/popup-closed-by-user")) {
    return "חלון Google נסגר לפני השלמת ההתחברות.";
  }

  return "לא ניתן להתחבר. בדקי את הפרטים ונסי שוב.";
}

function getHealthMessage(health: HealthState): string {
  switch (health.status) {
    case "not-checked":
    case "checking":
      return "בודקת את מצב ה־API ומסד הנתונים...";
    case "ok":
      return `ה־API ומסד הנתונים זמינים (${health.database}).`;
    case "degraded":
      return `ה־API זמין במצב מוגבל; מסד הנתונים: ${health.database}.`;
    case "error":
      return `בדיקת הבריאות נכשלה (${health.message}).`;
  }
}

function SignInScreen({
  busy,
  error,
  onEmailSignIn,
  onGoogleSignIn
}: {
  readonly busy: boolean;
  readonly error: string;
  readonly onEmailSignIn: (email: string, password: string) => Promise<void>;
  readonly onGoogleSignIn: () => Promise<void>;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void onEmailSignIn(email.trim(), password);
  }

  return (
    <Box
      dir="rtl"
      sx={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        p: 2,
        bgcolor: "#F7F5FB"
      }}
    >
      <Card sx={{ width: "100%", maxWidth: 440, borderRadius: 4 }}>
        <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
          <Stack spacing={2.5}>
            <Box sx={{ textAlign: "center" }}>
              <Typography variant="h4" sx={{ fontWeight: 900, color: "#7156B5" }}>
                FRIENDS
              </Typography>
              <Typography variant="h6" sx={{ mt: 1, fontWeight: 800 }}>
                כניסה מאובטחת למרכז הניהול
              </Typography>
              <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                רק חשבון שהשרת אישר כמנהל פעיל יקבל גישה.
              </Typography>
            </Box>

            {error && <Alert severity="error">{error}</Alert>}

            <Button
              variant="outlined"
              onClick={() => void onGoogleSignIn()}
              disabled={busy}
              fullWidth
            >
              התחברות באמצעות Google
            </Button>

            <Divider>או באמצעות אימייל</Divider>

            <Box component="form" onSubmit={handleSubmit}>
              <Stack spacing={2}>
                <TextField
                  label="כתובת אימייל"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                  fullWidth
                />
                <TextField
                  label="סיסמה"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  fullWidth
                />
                <Button
                  type="submit"
                  variant="contained"
                  disabled={busy}
                  fullWidth
                  sx={{ py: 1.2, bgcolor: "#7156B5", fontWeight: 800 }}
                >
                  {busy ? "מתחברת..." : "התחברות"}
                </Button>
              </Stack>
            </Box>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ textAlign: "center" }}
            >
              אין אפשרות ליצור חשבון מנהל מתוך מסך זה.
            </Typography>
          </Stack>
        </CardContent>
      </Card>
    </Box>
  );
}

function ConfigurationScreen() {
  return (
    <Box dir="rtl" sx={{ maxWidth: 720, mx: "auto", p: { xs: 2, md: 5 } }}>
      <Alert severity="warning">
        <Typography sx={{ fontWeight: 800 }}>חיבור Firebase לא הוגדר</Typography>
        <Typography sx={{ mt: 1 }}>
          הוסיפי את משתני Firebase הציבוריים החסרים ל־environment של Vite:
        </Typography>
        <Typography component="div" sx={{ mt: 1, fontFamily: "monospace" }}>
          {missingFirebaseConfig.join(", ")}
        </Typography>
      </Alert>
    </Box>
  );
}

function AccessDeniedScreen({
  message,
  onSignOut
}: {
  readonly message: string;
  readonly onSignOut: () => void;
}) {
  return (
    <Box dir="rtl" sx={{ maxWidth: 640, mx: "auto", p: { xs: 2, md: 5 } }}>
      <Card sx={{ borderRadius: 3 }}>
        <CardContent>
          <Stack spacing={2}>
            <Typography variant="h5" sx={{ fontWeight: 900 }}>
              אין גישה למרכז הניהול
            </Typography>
            <Alert severity="warning">{message}</Alert>
            <Button variant="outlined" onClick={onSignOut} sx={{ alignSelf: "flex-start" }}>
              יציאה מהחשבון
            </Button>
          </Stack>
        </CardContent>
      </Card>
    </Box>
  );
}

export default function App() {
  const [session, setSession] = useState<SessionState>({ status: "loading" });
  const [health, setHealth] = useState<HealthState>({ status: "not-checked" });
  const [signInError, setSignInError] = useState("");
  const [busy, setBusy] = useState(false);

  const refreshHealth = useCallback(async () => {
    setHealth({ status: "checking" });
    try {
      const result = await fetchApiHealth();
      setHealth({
        status: result.status,
        database: result.database
      });
    } catch (error) {
      setHealth({
        status: "error",
        message: error instanceof Error
          ? error.message
          : "לא ניתן לבדוק את מצב השרת."
      });
    }
  }, []);

  useEffect(() => {
    if (!auth) {
      setSession({ status: "configuration-missing" });
      return;
    }

    let active = true;
    let requestId = 0;
    const unsubscribe = onAuthStateChanged(auth, (user: User | null) => {
      const currentRequestId = ++requestId;
      setSignInError("");

      if (!user) {
        setSession({ status: "signed-out" });
        setHealth({ status: "not-checked" });
        return;
      }

      setSession({ status: "authorizing" });
      void (async () => {
        try {
          const token = await user.getIdToken();
          const result = await fetchAdminSession(token);

          if (!active || currentRequestId !== requestId) {
            return;
          }

          setSession({
            status: "authorized",
            user: result.user,
            dashboard: result.dashboard
          });
          await refreshHealth();
        } catch (error) {
          if (!active || currentRequestId !== requestId) {
            return;
          }

          if (error instanceof AdminApiError && error.status === 403) {
            setSession({
              status: "denied",
              message: getAuthorizationMessage(error)
            });
            return;
          }

          setSession({
            status: "error",
            message: getAuthorizationMessage(error)
          });
        }
      })();
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [refreshHealth]);

  async function handleEmailSignIn(email: string, password: string) {
    if (!auth) {
      setSession({ status: "configuration-missing" });
      return;
    }

    setBusy(true);
    setSignInError("");
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (error) {
      setSignInError(getSignInError(error));
    } finally {
      setBusy(false);
    }
  }

  async function handleGoogleSignIn() {
    if (!auth) {
      setSession({ status: "configuration-missing" });
      return;
    }

    setBusy(true);
    setSignInError("");
    try {
      await signInWithPopup(auth, new GoogleAuthProvider());
    } catch (error) {
      setSignInError(getSignInError(error));
    } finally {
      setBusy(false);
    }
  }

  async function handleSignOut() {
    if (!auth) {
      return;
    }

    try {
      await signOut(auth);
    } catch (error) {
      setSession({
        status: "error",
        message: error instanceof Error
          ? `לא ניתן לצאת מהחשבון (${error.message}).`
          : "לא ניתן לצאת מהחשבון."
      });
    }
  }

  if (session.status === "configuration-missing") {
    return <ConfigurationScreen />;
  }

  if (session.status === "loading" || session.status === "authorizing") {
    return (
      <Box
        dir="rtl"
        sx={{ minHeight: "100vh", display: "grid", placeItems: "center" }}
      >
        <Stack sx={{ alignItems: "center" }} spacing={2}>
          <CircularProgress />
          <Typography>
            {session.status === "loading"
              ? "בודקת מצב התחברות..."
              : "מאמתת הרשאת מנהל מול השרת..."}
          </Typography>
        </Stack>
      </Box>
    );
  }

  if (session.status === "signed-out") {
    return (
      <SignInScreen
        busy={busy}
        error={signInError}
        onEmailSignIn={handleEmailSignIn}
        onGoogleSignIn={handleGoogleSignIn}
      />
    );
  }

  if (session.status === "denied") {
    return (
      <AccessDeniedScreen
        message={session.message}
        onSignOut={() => void handleSignOut()}
      />
    );
  }

  if (session.status === "error") {
    return (
      <Box dir="rtl" sx={{ maxWidth: 640, mx: "auto", p: { xs: 2, md: 5 } }}>
        <Stack spacing={2}>
          <Alert severity="error">{session.message}</Alert>
          <Button variant="outlined" onClick={() => void handleSignOut()}>
            יציאה מהחשבון
          </Button>
        </Stack>
      </Box>
    );
  }

  return (
    <Box dir="rtl" sx={{ display: "flex", minHeight: "100vh", bgcolor: "#F7F5FB" }}>
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          bgcolor: "#fff",
          color: "#29213D",
          borderBottom: "1px solid #EAE5F1",
          zIndex: 1201
        }}
      >
        <Toolbar sx={{ minHeight: 72 }}>
          <Typography variant="h5" sx={{ fontWeight: 900 }} color="#7156B5">
            FRIENDS
          </Typography>
          <Typography sx={{ mx: 2, color: "#9188A2" }}>|</Typography>
          <Typography sx={{ fontWeight: 700 }}>מרכז הניהול</Typography>
          <Box sx={{ flexGrow: 1 }} />
          <Chip
            label="ADMIN · מאומת בשרת"
            size="small"
            color="success"
            sx={{ fontWeight: 800, ml: 2 }}
          />
          <Button color="inherit" onClick={() => void handleSignOut()}>
            יציאה
          </Button>
        </Toolbar>
      </AppBar>

      <Drawer
        variant="permanent"
        anchor="right"
        sx={{
          width: 260,
          flexShrink: 0,
          "& .MuiDrawer-paper": {
            width: 260,
            boxSizing: "border-box",
            top: 72,
            height: "calc(100% - 72px)",
            bgcolor: "#fff",
            borderLeft: "1px solid #EAE5F1",
            borderRight: 0
          }
        }}
      >
        <Box sx={{ p: 2 }}>
          <Typography variant="overline" color="text.secondary">
            ניהול הפלטפורמה
          </Typography>
        </Box>
        <List sx={{ px: 1 }}>
          {sections.map((item) => (
            <ListItemButton
              key={item.id}
              selected={item.id === "dashboard"}
              disabled={item.id !== "dashboard"}
              sx={{
                borderRadius: 2,
                mb: 0.5,
                minHeight: 46,
                "&.Mui-selected": { bgcolor: "#F0EAFB", color: "#6547A8" }
              }}
            >
              <Typography sx={{ ml: 1.5, fontSize: 19 }}>{item.icon}</Typography>
              <ListItemText
                primary={item.label}
                slotProps={{
                  primary: {
                    sx: { fontSize: 14, fontWeight: item.id === "dashboard" ? 800 : 500 }
                  }
                }}
              />
            </ListItemButton>
          ))}
        </List>
        <Box sx={{ mt: "auto", p: 2 }}>
          <Divider sx={{ mb: 2 }} />
          <Typography variant="caption" color="text.secondary">
            FRIENDS Admin · גרסת פיתוח
          </Typography>
        </Box>
      </Drawer>

      <Box component="main" sx={{ flexGrow: 1, p: { xs: 2, md: 4 }, mt: "72px", minWidth: 0 }}>
        <Stack
          direction="row"
          sx={{ alignItems: "center", justifyContent: "space-between", mb: 3 }}
        >
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 900 }} color="#302644">
              📊 לוח בקרה
            </Typography>
            <Typography color="text.secondary" sx={{ mt: 0.5 }}>
              תמונת מצב מאומתת של חיבורי FRIENDS.
            </Typography>
          </Box>
          <Chip label="הרשאת מנהל אומתה" color="success" />
        </Stack>

        <Stack spacing={3}>
          <Alert
            severity={
              health.status === "ok"
                ? "success"
                : health.status === "degraded" || health.status === "error"
                  ? "warning"
                  : "info"
            }
            action={
              <Button
                color="inherit"
                size="small"
                onClick={() => void refreshHealth()}
                disabled={health.status === "checking"}
              >
                בדיקה חוזרת
              </Button>
            }
          >
            {getHealthMessage(health)}
          </Alert>

          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6, lg: 4 }}>
              <Card sx={{ borderRadius: 3, height: "100%" }}>
                <CardContent>
                  <Typography sx={{ fontSize: 28 }}>🛡️</Typography>
                  <Typography sx={{ fontWeight: 800, mt: 1 }}>גישה לאדמין</Typography>
                  <Chip size="small" label="אושרה על ידי השרת" color="success" sx={{ mt: 1 }} />
                  <Typography color="text.secondary" sx={{ mt: 1 }}>
                    {session.user.displayName ?? session.user.email ?? "חשבון מנהל"}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, lg: 4 }}>
              <Card sx={{ borderRadius: 3, height: "100%" }}>
                <CardContent>
                  <Typography sx={{ fontSize: 28 }}>🔌</Typography>
                  <Typography sx={{ fontWeight: 800, mt: 1 }}>Admin API</Typography>
                  <Chip
                    size="small"
                    label={session.dashboard.status === "available" ? "מחובר ומאומת" : "לא זמין"}
                    color={session.dashboard.status === "available" ? "success" : "error"}
                    sx={{ mt: 1 }}
                  />
                </CardContent>
              </Card>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, lg: 4 }}>
              <Card sx={{ borderRadius: 3, height: "100%" }}>
                <CardContent>
                  <Typography sx={{ fontSize: 28 }}>✨</Typography>
                  <Typography sx={{ fontWeight: 800, mt: 1 }}>חימי AI</Typography>
                  <Chip size="small" label="טרם חוברה למודל או לכלים" sx={{ mt: 1 }} />
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          <Card sx={{ borderRadius: 3 }}>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 800 }}>
                חשבון מנהלת
              </Typography>
              <Typography color="text.secondary" sx={{ mt: 1 }}>
                {session.user.email ?? "לא הוחזרה כתובת אימייל"}
              </Typography>
              <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                {session.dashboard.message}
              </Typography>
              <Typography color="text.secondary" sx={{ mt: 2 }}>
                מסכי ניהול משפחות, תוכן, כספים והרשאות נשארים נעולים עד למימוש APIs והרשאות ייעודיים.
              </Typography>
            </CardContent>
          </Card>
        </Stack>
      </Box>
    </Box>
  );
}
