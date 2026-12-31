import { describe, expect, it } from "vitest";
import {
  canStartGameForAge,
  canTransitionGameSession,
  isAvailableForPlay,
  isValidGameItem,
  isValidGameSessionRequest,
  type GameItem,
  type GameSessionRequest
} from "./index.js";

const game: GameItem = {
  id: "game-001",
  title: "צלילים וצבעים",
  description: "משחק היכרות עם צלילים וצבעים",
  category: "learning",
  ageGroups: ["1-2", "2-3"],
  locale: "he-IL",
  durationSeconds: 180,
  difficulty: "very-easy",
  status: "published"
};

const request: GameSessionRequest = {
  sessionId: "session-001",
  gameId: "game-001",
  childAgeGroup: "1-2",
  locale: "he-IL",
  requestedAt: new Date("2026-01-01T10:00:00Z")
};

describe("Games contracts", () => {
  it("accepts a valid game", () => {
    expect(isValidGameItem(game)).toBe(true);
  });

  it("rejects an empty game identifier", () => {
    expect(isValidGameItem({ ...game, id: " " })).toBe(false);
  });

  it("rejects an empty title", () => {
    expect(isValidGameItem({ ...game, title: " " })).toBe(false);
  });

  it("rejects a game without age groups", () => {
    expect(isValidGameItem({ ...game, ageGroups: [] })).toBe(false);
  });

  it("rejects a game with an invalid duration", () => {
    expect(isValidGameItem({ ...game, durationSeconds: 0 })).toBe(false);
  });

  it("allows published games to be played", () => {
    expect(isAvailableForPlay(game)).toBe(true);
  });

  it("does not allow draft games to be played", () => {
    expect(isAvailableForPlay({ ...game, status: "draft" })).toBe(false);
  });

  it("allows a game for a supported age group", () => {
    expect(canStartGameForAge(game, "1-2")).toBe(true);
  });

  it("rejects a game for an unsupported age group", () => {
    expect(canStartGameForAge(game, "0-1")).toBe(false);
  });

  it("accepts a valid game session request", () => {
    expect(isValidGameSessionRequest(request)).toBe(true);
  });

  it("rejects an invalid session date", () => {
    expect(
      isValidGameSessionRequest({
        ...request,
        requestedAt: new Date(Number.NaN)
      })
    ).toBe(false);
  });

  it("allows a game to start after becoming ready", () => {
    expect(canTransitionGameSession("ready", "playing")).toBe(true);
  });

  it("allows paused games to resume", () => {
    expect(canTransitionGameSession("paused", "playing")).toBe(true);
  });

  it("does not allow completed games to restart", () => {
    expect(canTransitionGameSession("completed", "playing")).toBe(false);
  });
});