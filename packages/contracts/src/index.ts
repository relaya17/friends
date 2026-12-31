export type UserRole = "parent" | "admin";

export type ContentType =
  | "song"
  | "music"
  | "video"
  | "animation"
  | "story"
  | "game"
  | "learning-activity";

export type AgeGroup = "0-1" | "1-2" | "2-3";

export type SupportedDirection = "ltr" | "rtl";

export interface RequestContext {
  readonly requestId: string;
  readonly correlationId: string;
  readonly locale: string;
}

export interface HealthStatus {
  readonly status: "ok" | "degraded" | "unavailable";
  readonly service: string;
  readonly timestamp: string;
}

export interface ApiErrorResponse {
  readonly error: {
    readonly code: string;
    readonly message: string;
    readonly requestId: string;
  };
}

export interface PaginationInput {
  readonly limit: number;
  readonly cursor?: string;
}

export interface PaginatedResponse<T> {
  readonly items: readonly T[];
  readonly nextCursor: string | null;
}