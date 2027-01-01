import { useState, type FormEvent } from "react";
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut
} from "firebase/auth";
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogContent,
  Divider,
  Stack,
  TextField,
  Typography
} from "@mui/material";
import { auth } from "./firebase";

type AuthDialogProps = {
  open: boolean;
  onClose: () => void;
  language: "he" | "en";
};

export default function AuthDialog({
  open,
  onClose,
  language
}: AuthDialogProps) {
  const he = language === "he";
  const [mode, setMode] = useState<"login" | "register" | "reset">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  const t = {
    title: he ? "ברוכים הבאים ל-FRIENDS" : "Welcome to FRIENDS",
    subtitle: he ? "האזור האישי של ההורים" : "Your parents' personal area",
    login: he ? "התחברות" : "Sign in",
    register: he ? "יצירת חשבון הורים" : "Create parent account",
    reset: he ? "איפוס סיסמה" : "Reset password",
    email: he ? "כתובת אימייל" : "Email address",
    password: he ? "סיסמה" : "Password",
    google: he ? "המשך באמצעות Google" : "Continue with Google",
    forgot: he ? "שכחתי סיסמה" : "Forgot password?",
    switchLogin: he ? "כבר יש לך חשבון? התחברות" : "Already have an account? Sign in",
    switchRegister: he ? "אין לך חשבון? הרשמה" : "No account? Create one",
    submit: mode === "login" ? (he ? "כניסה לחשבון" : "Sign in")
      : mode === "register" ? (he ? "יצירת חשבון" : "Create account")
      : (he ? "שליחת קישור לאיפוס" : "Send reset link"),
    back: he ? "חזרה להתחברות" : "Back to sign in",
    working: he ? "נא להמתין..." : "Please wait...",
    resetSent: he ? "אם הכתובת רשומה, נשלח אליה קישור לאיפוס סיסמה." : "If the address is registered, a password reset link has been sent.",
    registered: he ? "החשבון נוצר בהצלחה." : "Your account was created successfully.",
    generic: he ? "לא ניתן להשלים את הפעולה. בדקו את הפרטים ונסו שוב." : "Unable to complete the request. Check your details and try again."
  };

  const syncWithServer = async () => {
    const user = auth.currentUser;
    if (!user) throw new Error("AUTHENTICATION_REQUIRED");

    const token = await user.getIdToken();
    const response = await fetch("/api/v1/auth/me", {
      headers: { Authorization: `Bearer ${token}` }
    });

    if (!response.ok) {
      const result: { error?: string } = await response.json().catch(() => ({}));
      await signOut(auth);

      if (response.status === 403) {
        throw new Error("ACCOUNT_NOT_ACTIVE");
      }
      if (response.status === 409) {
        throw new Error("EMAIL_ALREADY_IN_USE");
      }
      throw new Error(result.error ?? "SERVER_AUTH_FAILED");
    }
  };

  const errorMessage = (error: unknown) => {
    const code = error instanceof Error ? error.message : "";
    if (code.includes("ACCOUNT_NOT_ACTIVE")) {
      return he ? "החשבון אינו פעיל. יש לפנות לתמיכה." : "This account is not active. Please contact support.";
    }
    if (code.includes("EMAIL_ALREADY_IN_USE")) {
      return he ? "כתובת האימייל משויכת לחשבון אחר." : "This email is linked to another account.";
    }
    if (code.includes("auth/email-already-in-use")) {
      return he ? "כתובת האימייל כבר רשומה. נסו להתחבר." : "This email is already registered. Try signing in.";
    }
    if (code.includes("auth/invalid-credential") || code.includes("auth/wrong-password") || code.includes("auth/user-not-found")) {
      return he ? "האימייל או הסיסמה אינם נכונים." : "The email or password is incorrect.";
    }
    if (code.includes("auth/weak-password")) {
      return he ? "הסיסמה חייבת להכיל לפחות 6 תווים." : "Password must contain at least 6 characters.";
    }
    if (code.includes("auth/popup-closed-by-user")) {
      return he ? "חלון Google נסגר לפני השלמת ההתחברות." : "The Google sign-in window was closed.";
    }
    return t.generic;
  };

  const completeSignIn = async () => {
    await syncWithServer();
    setSuccess(true);
    setMessage(he ? "התחברת בהצלחה!" : "You are signed in!");
    onClose();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage("");
    setBusy(true);

    try {
      if (mode === "reset") {
        await sendPasswordResetEmail(auth, email);
        setSuccess(true);
        setMessage(t.resetSent);
      } else if (mode === "register") {
        await createUserWithEmailAndPassword(auth, email, password);
        await completeSignIn();
      } else {
        await signInWithEmailAndPassword(auth, email, password);
        await completeSignIn();
      }
    } catch (error) {
      setSuccess(false);
      setMessage(errorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  const handleGoogle = async () => {
    setMessage("");
    setBusy(true);
    try {
      await signInWithPopup(auth, new GoogleAuthProvider());
      await completeSignIn();
    } catch (error) {
      setSuccess(false);
      setMessage(errorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  const changeMode = (next: "login" | "register" | "reset") => {
    setMode(next);
    setMessage("");
    setSuccess(false);
  };

  return (
    <Dialog
      open={open}
      onClose={busy ? undefined : onClose}
      fullWidth
      maxWidth="xs"
      dir={he ? "rtl" : "ltr"}
    >
      <DialogContent sx={{ p: { xs: 3, sm: 4 } }}>
        <Stack spacing={2.5}>
          <Box sx={{ textAlign: "center" }}>
            <Typography sx={{ color: "#7156B5", fontSize: 27, fontWeight: 900 }}>
              FRIENDS<span style={{ color: "#F5A65B" }}>.</span>
            </Typography>
            <Typography variant="h5" sx={{ fontWeight: 800, mt: 1, color: "#302B42" }}>
              {t.title}
            </Typography>
            <Typography color="text.secondary" sx={{ mt: 0.5 }}>
              {t.subtitle}
            </Typography>
          </Box>

          {message && (
            <Alert severity={success ? "success" : "error"}>{message}</Alert>
          )}

          {mode !== "reset" && (
            <>
              <Button
                variant="outlined"
                fullWidth
                onClick={handleGoogle}
                disabled={busy}
                sx={{ py: 1.3, borderRadius: 3, textTransform: "none", fontWeight: 700 }}
              >
                {t.google}
              </Button>
              <Divider>{he ? "או באמצעות אימייל" : "or with email"}</Divider>
            </>
          )}

          <Box component="form" onSubmit={handleSubmit}>
            <Stack spacing={2}>
              <TextField
                label={t.email}
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                fullWidth
                autoComplete="email"
              />

              {mode !== "reset" && (
                <TextField
                  label={t.password}
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  fullWidth
                  slotProps={{ htmlInput: { minLength: 6 } }}
                  autoComplete={mode === "register" ? "new-password" : "current-password"}
                />
              )}

              <Button
                type="submit"
                variant="contained"
                disabled={busy}
                fullWidth
                sx={{
                  py: 1.3,
                  borderRadius: 3,
                  bgcolor: "#7156B5",
                  fontWeight: 800,
                  "&:hover": { bgcolor: "#5E459D" }
                }}
              >
                {busy ? t.working : t.submit}
              </Button>
            </Stack>
          </Box>

          {mode === "login" && (
            <Button color="inherit" onClick={() => changeMode("reset")}>
              {t.forgot}
            </Button>
          )}

          {mode === "reset" ? (
            <Button color="inherit" onClick={() => changeMode("login")}>
              {t.back}
            </Button>
          ) : (
            <Button color="inherit" onClick={() => changeMode(mode === "login" ? "register" : "login")}>
              {mode === "login" ? t.switchRegister : t.switchLogin}
            </Button>
          )}

          <Button color="inherit" onClick={onClose} disabled={busy}>
            {he ? "סגירה" : "Close"}
          </Button>
        </Stack>
      </DialogContent>
    </Dialog>
  );
}
