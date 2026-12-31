import { describe, expect, it } from "vitest";
import { AppError, err, ok, systemClock } from "./index.js";

describe("Core foundation", () => {
  it("creates successful results", () => {
    expect(ok(42)).toEqual({ success: true, value: 42 });
  });

  it("creates failed results", () => {
    expect(err("failure")).toEqual({
      success: false,
      error: "failure"
    });
  });

  it("creates application errors with status codes", () => {
    const error = new AppError("NOT_FOUND", "Resource not found", 404);

    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe("AppError");
    expect(error.code).toBe("NOT_FOUND");
    expect(error.statusCode).toBe(404);
    expect(error.message).toBe("Resource not found");
  });

  it("uses status 500 by default", () => {
    expect(new AppError("INTERNAL", "Unexpected error").statusCode).toBe(500);
  });

  it("provides a working system clock", () => {
    expect(systemClock.now()).toBeInstanceOf(Date);
  });
});