import type { AgeGroup } from "@friends/contracts";

export type GameCategory =
  | "music"
  | "movement"
  | "learning"
  | "discovery"
  | "sensory";

export type GameStatus =
  | "draft"
  | "in-review"
  | "approved"
  | "published"
  | "archived";

export type GameDifficulty = "very-easy" | "easy";

export interface GameItem {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly category: GameCategory;
  readonly ageGroups: readonly AgeGroup[];
  readonly locale: string;
  readonly durationSeconds: number;
  readonly difficulty: GameDifficulty;
  readonly status: GameStatus;
}

export interface GameFilter {
  readonly category?: GameCategory;
  readonly ageGroup?: AgeGroup;
  readonly locale?: string;
}

export interface GameCatalog {
  findById(id: string): Promise<GameItem | null>;
  list(filter: GameFilter): Promise<readonly GameItem[]>;
}

export interface GameSessionRequest {
  readonly sessionId: string;
  readonly gameId: string;
  readonly childAgeGroup: AgeGroup;
  readonly locale: string;
  readonly requestedAt: Date;
}

export type GameSessionStatus =
  | "requested"
  | "ready"
  | "playing"
  | "paused"
  | "completed"
  | "cancelled"
  | "failed";

export interface GameSession {
  readonly sessionId: string;
  readonly gameId: string;
  readonly status: GameSessionStatus;
  readonly startedAt: Date;
}

export interface GameRuntimeState extends GameSession {
  readonly childAgeGroup: AgeGroup;
  readonly locale: string;
  readonly completedActivityIds: readonly string[];
}

export function createGameRuntime(
  request: GameSessionRequest,
  game: GameItem
): GameRuntimeState {
  if (!isValidGameSessionRequest(request)) {
    throw new Error("INVALID_GAME_SESSION_REQUEST");
  }

  if (request.gameId !== game.id) {
    throw new Error("GAME_SESSION_ID_MISMATCH");
  }

  if (!canStartGameForAge(game, request.childAgeGroup)) {
    throw new Error("GAME_NOT_AVAILABLE_FOR_AGE");
  }

  return {
    sessionId: request.sessionId,
    gameId: request.gameId,
    status: "requested",
    startedAt: request.requestedAt,
    childAgeGroup: request.childAgeGroup,
    locale: request.locale,
    completedActivityIds: []
  };
}

export function transitionGameRuntime(
  state: GameRuntimeState,
  next: GameSessionStatus
): GameRuntimeState {
  if (!canTransitionGameSession(state.status, next)) {
    throw new Error(`INVALID_GAME_SESSION_TRANSITION:${state.status}:${next}`);
  }

  return { ...state, status: next };
}

export function completeGameActivity(
  state: GameRuntimeState,
  activityId: string
): GameRuntimeState {
  const normalizedActivityId = activityId.trim();

  if (state.status !== "playing") {
    throw new Error("GAME_SESSION_NOT_PLAYING");
  }

  if (!normalizedActivityId) {
    throw new Error("INVALID_GAME_ACTIVITY_ID");
  }

  if (state.completedActivityIds.includes(normalizedActivityId)) {
    return state;
  }

  return {
    ...state,
    completedActivityIds: [
      ...state.completedActivityIds,
      normalizedActivityId
    ]
  };
}

export function isValidGameItem(game: GameItem): boolean {
  return (
    game.id.trim().length > 0 &&
    game.id.length <= 128 &&
    game.title.trim().length > 0 &&
    game.description.trim().length > 0 &&
    game.ageGroups.length > 0 &&
    game.locale.trim().length > 0 &&
    Number.isInteger(game.durationSeconds) &&
    game.durationSeconds > 0 &&
    game.durationSeconds <= 1800
  );
}

export function isAvailableForPlay(game: GameItem): boolean {
  return isValidGameItem(game) && game.status === "published";
}

export function isValidGameSessionRequest(
  request: GameSessionRequest
): boolean {
  return (
    request.sessionId.trim().length > 0 &&
    request.sessionId.length <= 128 &&
    request.gameId.trim().length > 0 &&
    request.gameId.length <= 128 &&
    request.locale.trim().length > 0 &&
    !Number.isNaN(request.requestedAt.getTime())
  );
}

export function canStartGameForAge(
  game: GameItem,
  ageGroup: AgeGroup
): boolean {
  return isAvailableForPlay(game) && game.ageGroups.includes(ageGroup);
}

export function canTransitionGameSession(
  current: GameSessionStatus,
  next: GameSessionStatus
): boolean {
  const transitions: Readonly<
    Record<GameSessionStatus, readonly GameSessionStatus[]>
  > = {
    requested: ["ready", "cancelled", "failed"],
    ready: ["playing", "cancelled", "failed"],
    playing: ["paused", "completed", "cancelled", "failed"],
    paused: ["playing", "completed", "cancelled", "failed"],
    completed: [],
    cancelled: [],
    failed: []
  };

  return transitions[current].includes(next);
}