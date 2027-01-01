import { useState, type FormEvent } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Container,
  Divider,
  Stack,
  TextField,
  Typography
} from "@mui/material";
import { FirebaseError } from "firebase/app";
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup
} from "firebase/auth";
import { auth } from "./firebase";

type Mode = "login" | "register" | "reset";

function getErrorMessage(error: unknown): string {
  if (!(error instanceof FirebaseError)) {
    return "אירעה שגיאה. נסו שוב.";
  }

  const messages: Record<string, string> = {
    "auth/invalid-email": "כתובת האימייל אינה תקינה.",
    "auth/user-not-found": "לא נמצא חשבון עם כתובת זו.",
    "auth/wrong-password": "הסיסמה אינה נכונה.",
    "auth/invalid-credential": "פרטי ההתחברות אינם נכונים.",
    "auth/email-already-in-use": "כבר קיים חשבון עם כתובת האימייל הזו.",
    "auth/weak-password": "הסיסמה חייבת להכיל לפחות 6 תווים.",
    "auth/popup-closed-by-user": "חלון ההתחברות נסגר לפני השלמת התהליך.",
    "auth/network-request-failed": "אין חיבור לרשת. בדקו את החיבור ונסו שוב."
  };

  return messages[error.code] ?? "לא ניתן להשלים את הפעולה כרגע. נסו שוב.";
}

export default function AuthScreen() {
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      if (mode === "register") {
        await createUserWithEmailAndPassword(auth, email.trim(), password);
      } else if (mode === "reset") {
        await sendPasswordResetEmail(auth, email.trim());
        setSuccess("נשלח אליך אימייל עם קישור לאיפוס הסיסמה.");
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password);
      }
    } catch (caught) {
      setError(getErrorMessage(caught));
    } finally {
      setLoading(false);
    }
  };

  const signInWithGoogle = async () => {
    setError("");
    setLoading(true);

    try {
      await signInWithPopup(auth, new GoogleAuthProvider());
    } catch (caught) {
      setError(getErrorMessage(caught));
    } finally {
      setLoading(false);
    }
  };

  const title =
    mode === "register"
      ? "יצירת חשבון הורה"
      : mode === "reset"
        ? "איפוס סיסמה"
        : "ברוכים הבאים ל-FRIENDS";

  return (
    <Box
      dir="rtl"
      sx={{
        minHeight: "100vh",
        bgcolor: "#F7F8FC",
        display: "flex",
        alignItems: "center",
        py: 4
      }}
    >
      <Container maxWidth="sm">
        <Card sx={{ borderRadius: 4, boxShadow: 3 }}>
          <CardContent sx={{ p: { xs: 3, sm: 5 } }}>
            <Stack spacing={3}>
              <Box sx={{ textAlign: "center" }}>
                <Typography
                  variant="h4"
                  color="primary"
                  sx={{ fontWeight: 900 }}
                >
                  FRIENDS.
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 800, mt: 2 }}>
                  {title}
                </Typography>
                <Typography color="text.secondary" sx={{ mt: 1 }}>
                  סביבת הניהול והבקרה של המשפחה
                </Typography>
              </Box>

              {error && <Alert severity="error">{error}</Alert>}
              {success && <Alert severity="success">{success}</Alert>}

              <Box component="form" onSubmit={submit}>
                <Stack spacing={2}>
                  <TextField
                    fullWidth
                    required
                    type="email"
                    label="כתובת אימייל"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    autoComplete="email"
                  />

                  {mode !== "reset" && (
                    <TextField
                      fullWidth
                      required
                      type="password"
                      label="סיסמה"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      autoComplete={
                        mode === "register"
                          ? "new-password"
                          : "current-password"
                      }
                      slotProps={{ htmlInput: { minLength: 6 } }}
                    />
                  )}

                  <Button
                    type="submit"
                    variant="contained"
                    size="large"
                    disabled={loading}
                    sx={{ py: 1.4, fontWeight: 800 }}
                  >
                    {loading
                      ? "מתחברים..."
                      : mode === "register"
                        ? "יצירת חשבון"
                        : mode === "reset"
                          ? "שליחת קישור לאיפוס"
                          : "התחברות"}
                  </Button>
                </Stack>
              </Box>

              {mode !== "reset" && (
                <>
                  <Divider>או</Divider>
                  <Button
                    variant="outlined"
                    size="large"
                    disabled={loading}
                    onClick={signInWithGoogle}
                  >
                    המשך עם Google
                  </Button>
                </>
              )}

              <Stack spacing={1} sx={{ alignItems: "center" }}>
                {mode === "login" && (
                  <>
                    <Button onClick={() => setMode("register")}>
                      עדיין אין לך חשבון? הרשמה
                    </Button>
                    <Button
                      color="inherit"
                      size="small"
                      onClick={() => setMode("reset")}
                    >
                      שכחתי סיסמה
                    </Button>
                  </>
                )}

                {mode === "register" && (
                  <Button onClick={() => setMode("login")}>
                    כבר יש לך חשבון? התחברות
                  </Button>
                )}

                {mode === "reset" && (
                  <Button onClick={() => setMode("login")}>
                    חזרה להתחברות
                  </Button>
                )}
              </Stack>
            </Stack>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
}
