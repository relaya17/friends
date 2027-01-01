import { useState } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  Stack,
  Typography
} from "@mui/material";
import type { AgeGroup } from "@friends/contracts";
import type { SupportedLocaleCode } from "@friends/localization";
import {
  completeGameActivity,
  createGameRuntime,
  transitionGameRuntime,
  type GameRuntimeState
} from "@friends/games";
import { resolveDirection } from "@friends/localization";
import { tapDiscoverGame } from "./game-service";
import { gameExperienceTranslations } from "./translations";

type TapDiscoverGameProps = {
  readonly ageGroup: AgeGroup;
  readonly locale: SupportedLocaleCode;
  readonly onExit: () => void;
};

const discoveries = [
  { id: "sun", icon: "☀️", color: "#FFE39A" },
  { id: "rainbow", icon: "🌈", color: "#F8DDE8" },
  { id: "star", icon: "⭐", color: "#E8E1FA" },
  { id: "flower", icon: "🌼", color: "#DFF1DC" },
  { id: "moon", icon: "🌙", color: "#DDEBFA" },
  { id: "cloud", icon: "☁️", color: "#E8EEF3" }
] as const;

function createPlayingSession(
  ageGroup: AgeGroup,
  locale: SupportedLocaleCode
): GameRuntimeState {
  const sessionId = typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const requested = createGameRuntime(
    {
      sessionId: `tap-discover-${sessionId}`,
      gameId: tapDiscoverGame.id,
      childAgeGroup: ageGroup,
      locale,
      requestedAt: new Date()
    },
    tapDiscoverGame
  );
  const ready = transitionGameRuntime(requested, "ready");
  return transitionGameRuntime(ready, "playing");
}

export default function TapDiscoverGame({
  ageGroup,
  locale,
  onExit
}: TapDiscoverGameProps) {
  const copy = gameExperienceTranslations[locale];
  const [session, setSession] = useState(() =>
    createPlayingSession(ageGroup, locale)
  );
  const isPaused = session.status === "paused";
  const isCompleted = session.status === "completed";
  const found = session.completedActivityIds.length;

  function discover(id: string) {
    if (session.status !== "playing") {
      return;
    }

    const updated = completeGameActivity(session, id);
    setSession(
      updated.completedActivityIds.length === discoveries.length
        ? transitionGameRuntime(updated, "completed")
        : updated
    );
  }

  function togglePaused() {
    setSession((current) =>
      transitionGameRuntime(
        current,
        current.status === "paused" ? "playing" : "paused"
      )
    );
  }

  return (
    <Card
      component="section"
      aria-labelledby="tap-discover-title"
      sx={{
        borderRadius: 5,
        background:
          "radial-gradient(circle at 12% 8%, #FFF2D7 0, transparent 33%), linear-gradient(145deg, #FFFFFF, #F8F5FF)",
        boxShadow: "0 16px 48px rgba(56,42,85,0.10)"
      }}
    >
      <CardContent sx={{ p: { xs: 2, sm: 4 } }}>
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={2}
          sx={{ alignItems: { sm: "center" }, justifyContent: "space-between" }}
        >
          <Box>
            <Typography
              id="tap-discover-title"
              component="h2"
              sx={{ color: "#342B4C", fontSize: { xs: 24, md: 32 }, fontWeight: 900 }}
            >
              {copy.gameTitle}
            </Typography>
            <Typography sx={{ mt: 1, color: "#746D80", lineHeight: 1.7 }}>
              {copy.gameIntro}
            </Typography>
          </Box>
          <Stack
            direction="row"
            spacing={1}
            useFlexGap
            sx={{ flexWrap: "wrap" }}
          >
            {!isCompleted && (
              <Button
                variant="outlined"
                onClick={togglePaused}
                aria-pressed={isPaused}
                sx={{ minHeight: 48, borderRadius: 3 }}
              >
                {isPaused ? copy.resume : copy.pause}
              </Button>
            )}
            {isCompleted && (
              <Button
                variant="contained"
                onClick={() => setSession(createPlayingSession(ageGroup, locale))}
                sx={{ minHeight: 48, borderRadius: 3 }}
              >
                {copy.replay}
              </Button>
            )}
            <Button
              color="inherit"
              onClick={onExit}
              sx={{ minHeight: 48, borderRadius: 3 }}
            >
              {copy.exit}
            </Button>
          </Stack>
        </Stack>

        <Typography
          aria-live="polite"
          sx={{ mt: 2, color: "#7156B5", fontWeight: 800, textAlign: "center" }}
        >
          {isCompleted
            ? copy.completed
            : copy.progress(found, discoveries.length)}
        </Typography>

        <Box
          dir={resolveDirection(locale)}
          sx={{
            mt: 2,
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 112px), 1fr))",
            gap: { xs: 1.5, sm: 2 },
            opacity: isPaused ? 0.55 : 1,
            pointerEvents: isPaused || isCompleted ? "none" : "auto"
          }}
        >
          {discoveries.map((item, index) => {
            const isFound = session.completedActivityIds.includes(item.id);
            return (
              <Button
                key={item.id}
                type="button"
                aria-label={copy.itemAriaLabel(copy.itemLabels[index] ?? "")}
                aria-pressed={isFound}
                disabled={isPaused || isFound || isCompleted}
                onClick={() => discover(item.id)}
                sx={{
                  minHeight: { xs: 112, sm: 136 },
                  borderRadius: "35% 45% 36% 42%",
                  bgcolor: item.color,
                  color: "#342B4C",
                  fontSize: { xs: 48, sm: 60 },
                  boxShadow: "0 8px 18px rgba(56,42,85,0.10)",
                  touchAction: "manipulation",
                  transition: "transform 180ms ease, box-shadow 180ms ease",
                  "&:hover": {
                    bgcolor: item.color,
                    transform: "translateY(-4px) scale(1.03)",
                    boxShadow: "0 14px 26px rgba(56,42,85,0.15)"
                  },
                  "&:active": { transform: "scale(0.94)" },
                  "&:disabled": { bgcolor: item.color, opacity: isFound ? 0.65 : 0.8 },
                  "@media (prefers-reduced-motion: reduce)": {
                    transition: "none",
                    "&:hover": { transform: "none" },
                    "&:active": { transform: "none" }
                  }
                }}
              >
                {isFound ? "✨" : item.icon}
              </Button>
            );
          })}
        </Box>
      </CardContent>
    </Card>
  );
}
