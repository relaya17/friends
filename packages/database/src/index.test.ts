import { describe, expect, it } from "vitest";
import {
  DatabaseError,
  isValidEntityId,
  normalizePageSize
} from "./index.js";

describe("Database contracts", () => {
  it("creates a typed database error", () => {
    const error = new DatabaseError(
      "CONNECTION_FAILED",
      "Database unavailable"
    );

    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe("DatabaseError");
    expect(error.code).toBe("CONNECTION_FAILED");
  });

  it("preserves the original error cause", () => {
    const cause = new Error("Network failure");
    const error = new DatabaseError(
      "QUERY_FAILED",
      "Query failed",
      cause
    );

    expect(error.causeValue).toBe(cause);
  });

  it("accepts valid page sizes", () => {
    expect(normalizePageSize(20)).toBe(20);
    expect(normalizePageSize(100)).toBe(100);
  });

  it("limits page sizes to the configured maximum", () => {
    expect(normalizePageSize(500, 50)).toBe(50);
  });

  it("rejects invalid page sizes", () => {
    expect(() => normalizePageSize(0)).toThrow();
    expect(() => normalizePageSize(-1)).toThrow();
    expect(() => normalizePageSize(1.5)).toThrow();
    expect(() => normalizePageSize(10, 0)).toThrow();
  });

  it("validates entity identifiers", () => {
    expect(isValidEntityId("parent_123")).toBe(true);
    expect(isValidEntityId("")).toBe(false);
    expect(isValidEntityId("   ")).toBe(false);
    expect(isValidEntityId("x".repeat(129))).toBe(false);
  });
});