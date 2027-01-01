import { useEffect, useMemo, useState } from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Container,
  MenuItem,
  Stack,
  TextField,
  Typography
} from "@mui/material";
import type { SupportedLocaleCode, TextDirection } from "@friends/localization";
import { auth } from "../../services/firebase";
import {
  evaluateTapDiscoverAccess,
  loadChildParentalSettings,
  loadParentChildren,
  type ParentChildProfile
} from "./game-service";
import { gameExperienceTranslations, getGameAccessMessage } from "./translations";
import TapDiscoverGame from "./TapDiscoverGame";

type GameExperienceProps = {
  readonly locale: SupportedLocaleCode;
  readonly direction: TextDirection;
  readonly onOpenAuth: () => void;
};

type LoadState = "idle" | "loading" | "loaded" | "error";

export default function GameExperience({
  locale,
  direction,
  onOpenAuth
}: GameExperienceProps) {
  const copy = gameExperienceTranslations[locale];
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [children, setChildren] = useState<readonly ParentChildProfile[]>([]);
  const [childrenState, setChildrenState] = useState<LoadState>("idle");
  const [selectedChildId, setSelectedChildId] = useState("");
  const [settings, setSettings] = useState<
    Awaited<ReturnType<typeof loadChildParentalSettings>> | null
  >(null);
  const [settingsState, setSettingsState] = useState<LoadState>("idle");
  const [gameStarted, setGameStarted] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      setChildren([]);
      setSelectedChildId("");
      setSettings(null);
      setChildrenState("idle");
      setSettingsState("idle");
      setGameStarted(false);
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!user) {
      setChildren([]);
      setChildrenState("idle");
      return;
    }

    let active = true;
    setChildrenState("loading");
    setSelectedChildId("");
    setSettings(null);
    setSettingsState("idle");
    setGameStarted(false);

    void loadParentChildren(() => user.getIdToken())
      .then((loadedChildren) => {
        if (active) {
          setChildren(loadedChildren);
          if (loadedChildren.length === 1) {
            const [onlyChild] = loadedChildren;
            if (onlyChild) {
              setSelectedChildId(onlyChild.id);
            }
          }
          setChildrenState("loaded");
        }
      })
      .catch(() => {
        if (active) {
          setChildren([]);
          setChildrenState("error");
        }
      });

    return () => {
      active = false;
    };
  }, [user]);

  useEffect(() => {
    if (!user || !selectedChildId) {
      setSettings(null);
      setSettingsState("idle");
      setGameStarted(false);
      return;
    }

    let active = true;
    setSettings(null);
    setSettingsState("loading");
    setGameStarted(false);

    void loadChildParentalSettings(selectedChildId, () => user.getIdToken())
      .then((loadedSettings) => {
        if (active) {
          setSettings(loadedSettings);
          setSettingsState("loaded");
        }
      })
      .catch(() => {
        if (active) {
          setSettings(null);
          setSettingsState("error");
        }
      });

    return () => {
      active = false;
    };
  }, [user, selectedChildId]);

  const selectedChild = children.find((child) => child.id === selectedChildId);
  const evaluation = useMemo(
    () =>
      selectedChild && settingsState === "loaded"
        ? evaluateTapDiscoverAccess(selectedChild, settings)
        : null,
    [selectedChild, settings, settingsState]
  );

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 4, md: 7 } }}>
      <Box
        dir={direction}
        component="section"
        aria-labelledby="games-experience-title"
      >
        <Typography
          id="games-experience-title"
          component="h1"
          sx={{
            color: "#342B4C",
            fontSize: { xs: 30, sm: 42, md: 50 },
            fontWeight: 900,
            textAlign: "center"
          }}
        >
          {copy.title}
        </Typography>
        <Typography
          sx={{
            mt: 1.5,
            mx: "auto",
            maxWidth: 720,
            color: "#746D80",
            fontSize: { xs: 16, md: 18 },
            lineHeight: 1.8,
            textAlign: "center"
          }}
        >
          {copy.description}
        </Typography>

        <Alert severity="info" sx={{ mt: 3, borderRadius: 3 }}>
          {copy.parentNotice}
        </Alert>

        {!authReady && (
          <Card sx={{ mt: 3, borderRadius: 4 }}>
            <CardContent>
              <Typography role="status">{copy.loading}</Typography>
            </CardContent>
          </Card>
        )}

        {authReady && !user && (
          <Card sx={{ mt: 3, borderRadius: 4 }}>
            <CardContent>
              <Stack spacing={2} sx={{ alignItems: "center", py: 2 }}>
                <Typography>{copy.signInPrompt}</Typography>
                <Button
                  variant="contained"
                  onClick={onOpenAuth}
                  sx={{ minHeight: 52, borderRadius: 3, px: 3 }}
                >
                  {copy.signIn}
                </Button>
              </Stack>
            </CardContent>
          </Card>
        )}

        {user && (
          <Card sx={{ mt: 3, borderRadius: 4 }}>
            <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
              {childrenState === "loading" && (
                <Typography role="status">{copy.loading}</Typography>
              )}
              {childrenState === "error" && (
                <Alert severity="error">{copy.loadError}</Alert>
              )}
              {childrenState === "loaded" && children.length === 0 && (
                <Alert severity="info">{copy.noChildren}</Alert>
              )}
              {childrenState === "loaded" && children.length === 1 && (
                <Typography color="text.secondary">
                  {copy.selectedChild}: {children[0]?.displayName}
                </Typography>
              )}
              {childrenState === "loaded" && children.length > 1 && (
                <TextField
                  select
                  fullWidth
                  label={copy.childLabel}
                  value={selectedChildId}
                  onChange={(event) => {
                    setSelectedChildId(event.target.value);
                    setGameStarted(false);
                  }}
                  sx={{ maxWidth: 560 }}
                >
                  <MenuItem value="">{copy.childPlaceholder}</MenuItem>
                  {children.map((child) => (
                    <MenuItem key={child.id} value={child.id}>
                      {child.displayName}
                      {!child.isActive ? ` — ${copy.inactiveChild}` : ""}
                    </MenuItem>
                  ))}
                </TextField>
              )}

              {selectedChild && settingsState === "loading" && (
                <Typography role="status" sx={{ mt: 2 }}>
                  {copy.loading}
                </Typography>
              )}
              {selectedChild && settingsState === "error" && (
                <Alert severity="error" sx={{ mt: 2 }}>
                  {copy.loadError}
                </Alert>
              )}
              {!selectedChild && childrenState === "loaded" && children.length > 1 && (
                <Typography color="text.secondary" sx={{ mt: 2 }}>
                  {copy.chooseChild}
                </Typography>
              )}
              {evaluation && !evaluation.decision.allowed && (
                <Alert severity="warning" sx={{ mt: 2 }}>
                  {getGameAccessMessage(evaluation.decision.reason, copy)}
                </Alert>
              )}
              {evaluation?.decision.allowed && !gameStarted && (
                <Button
                  variant="contained"
                  onClick={() => setGameStarted(true)}
                  sx={{ mt: 2, minHeight: 56, borderRadius: 3, px: 4 }}
                >
                  {copy.startGame}
                </Button>
              )}
            </CardContent>
          </Card>
        )}

        {gameStarted && evaluation?.decision.allowed && evaluation.ageGroup && (
          <Box sx={{ mt: 3 }}>
            <TapDiscoverGame
              ageGroup={evaluation.ageGroup}
              locale={locale}
              onExit={() => setGameStarted(false)}
            />
          </Box>
        )}
      </Box>
    </Container>
  );
}
