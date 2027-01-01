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
import {
  resolveDirection,
  type SupportedLocaleCode
} from "@friends/localization";
import { auth } from "../../services/firebase";
import { syncWithServer } from "./auth-service";
import { authTranslations } from "./translations";

type AuthDialogProps = {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly locale: SupportedLocaleCode;
};

function getErrorMessage(error: unknown, locale: SupportedLocaleCode): string {
  const copy = authTranslations[locale];
  const code = error instanceof Error ? error.message : "";

  if (code === "ACCOUNT_NOT_ACTIVE") return copy.accountInactive;
  if (code === "EMAIL_ALREADY_IN_USE") return copy.emailInUse;
  if (code.includes("auth/email-already-in-use")) return copy.emailAlreadyUsed;
  if (
    code.includes("auth/invalid-credential") ||
    code.includes("auth/wrong-password") ||
    code.includes("auth/user-not-found")
  ) {
    return copy.invalidCredentials;
  }
  if (code.includes("auth/weak-password")) return copy.weakPassword;
  if (code.includes("auth/popup-closed-by-user")) return copy.popupClosed;

  return copy.genericError;
}

export default function AuthDialog({
  open,
  onClose,
  locale
}: AuthDialogProps) {
  const copy = authTranslations[locale];
  const [mode, setMode] = useState<"login" | "register" | "reset">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  async function completeSignIn() {
    await syncWithServer(auth.currentUser, () => signOut(auth));
    setSuccess(true);
    setMessage(copy.loginSuccess);
    onClose();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setBusy(true);

    try {
      if (mode === "reset") {
        await sendPasswordResetEmail(auth, email);
        setSuccess(true);
        setMessage(copy.resetSent);
      } else if (mode === "register") {
        await createUserWithEmailAndPassword(auth, email, password);
        await completeSignIn();
      } else {
        await signInWithEmailAndPassword(auth, email, password);
        await completeSignIn();
      }
    } catch (error) {
      setSuccess(false);
      setMessage(getErrorMessage(error, locale));
    } finally {
      setBusy(false);
    }
  }

  async function handleGoogleSignIn() {
    setMessage("");
    setBusy(true);
    try {
      await signInWithPopup(auth, new GoogleAuthProvider());
      await completeSignIn();
    } catch (error) {
      setSuccess(false);
      setMessage(getErrorMessage(error, locale));
    } finally {
      setBusy(false);
    }
  }

  function changeMode(next: "login" | "register" | "reset") {
    setMode(next);
    setMessage("");
    setSuccess(false);
  }

  const submitLabel = mode === "login"
    ? copy.submitLogin
    : mode === "register"
      ? copy.submitRegister
      : copy.submitReset;

  return (
    <Dialog
      open={open}
      onClose={busy ? undefined : onClose}
      fullWidth
      maxWidth="xs"
      dir={resolveDirection(locale)}
      aria-labelledby="auth-dialog-title"
    >
      <DialogContent sx={{ p: { xs: 3, sm: 4 } }}>
        <Stack spacing={2.5}>
          <Box sx={{ textAlign: "center" }}>
            <Typography sx={{ color: "#7156B5", fontSize: 27, fontWeight: 900 }}>
              FRIENDS<span aria-hidden="true" style={{ color: "#F5A65B" }}>.</span>
            </Typography>
            <Typography
              id="auth-dialog-title"
              component="h2"
              variant="h5"
              sx={{ fontWeight: 800, mt: 1, color: "#302B42" }}
            >
              {copy.title}
            </Typography>
            <Typography color="text.secondary" sx={{ mt: 0.5 }}>
              {copy.subtitle}
            </Typography>
          </Box>

          {message && (
            <Alert severity={success ? "success" : "error"} role="status">
              {message}
            </Alert>
          )}

          {mode !== "reset" && (
            <>
              <Button
                variant="outlined"
                fullWidth
                onClick={() => void handleGoogleSignIn()}
                disabled={busy}
                sx={{ py: 1.3, borderRadius: 3, textTransform: "none", fontWeight: 700 }}
              >
                {copy.google}
              </Button>
              <Divider>{locale === "en" ? "or with email" : locale === "he" ? "או באמצעות אימייל" : "أو عبر البريد الإلكتروني"}</Divider>
            </>
          )}

          <Box component="form" onSubmit={(event) => void handleSubmit(event)}>
            <Stack spacing={2}>
              <TextField
                label={copy.email}
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                fullWidth
                autoComplete="email"
              />
              {mode !== "reset" && (
                <TextField
                  label={copy.password}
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
                {busy ? copy.working : submitLabel}
              </Button>
            </Stack>
          </Box>

          {mode === "login" && (
            <Button color="inherit" onClick={() => changeMode("reset")}>
              {copy.forgot}
            </Button>
          )}
          {mode === "reset" ? (
            <Button color="inherit" onClick={() => changeMode("login")}>
              {copy.back}
            </Button>
          ) : (
            <Button
              color="inherit"
              onClick={() => changeMode(mode === "login" ? "register" : "login")}
            >
              {mode === "login" ? copy.switchRegister : copy.switchLogin}
            </Button>
          )}
          <Button color="inherit" onClick={onClose} disabled={busy}>
            {copy.close}
          </Button>
        </Stack>
      </DialogContent>
    </Dialog>
  );
}
