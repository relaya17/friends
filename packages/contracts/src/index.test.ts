import { describe, expect, it } from "vitest";
import type {
  AgeGroup,
  ApiErrorResponse,
  ContentType,
  HealthStatus,
  PaginatedResponse,
  RequestContext,
  SupportedDirection,
  UserRole
} from "./index.js";

describe("Shared contracts", () => {
  it("supports the defined user roles", () => {
    const parent: UserRole = "parent";
    const admin: UserRole = "admin";

    expect([parent, admin]).toEqual(["parent", "admin"]);
  });

  it("supports content and age categories", () => {
    const content: ContentType = "song";
    const age: AgeGroup = "0-1";

    expect(content).toBe("song");
    expect(age).toBe("0-1");
  });

  it("supports text direction", () => {
    const direction: SupportedDirection = "rtl";
    expect(direction).toBe("rtl");
  });

  it("describes a healthy service", () => {
    const health = {
      status: "ok",
      service: "FRIENDS API",
      timestamp: "2026-12-31T10:00:00.000Z"
    } satisfies HealthStatus;

    expect(health.status).toBe("ok");
    expect(health.service).toBe("FRIENDS API");
  });

  it("describes request context", () => {
    const context = {
      requestId: "request-1",
      correlationId: "correlation-1",
      locale: "he-IL"
    } satisfies RequestContext;

    expect(context.locale).toBe("he-IL");
  });

  it("describes paginated responses", () => {
    const response = {
      items: ["first", "second"],
      nextCursor: "cursor-2"
    } satisfies PaginatedResponse<string>;

    expect(response.items).toHaveLength(2);
    expect(response.nextCursor).toBe("cursor-2");
  });

  it("describes API errors", () => {
    const response = {
      error: {
        code: "UNAUTHORIZED",
        message: "Authentication required",
        requestId: "request-2"
      }
    } satisfies ApiErrorResponse;

    expect(response.error.code).toBe("UNAUTHORIZED");
  });
});