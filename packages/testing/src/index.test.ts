import { describe, expect, it } from "vitest";
import { createDeferred, createTestClock } from "./index.js";

describe("Testing utilities", () => {
  it("returns the initial clock time", () => {
    const initial = new Date("2026-01-01T00:00:00Z");
    const clock = createTestClock(initial);

    expect(clock.now().toISOString()).toBe(initial.toISOString());
  });

  it("advances the clock without changing previous dates", () => {
    const clock = createTestClock(new Date("2026-01-01T00:00:00Z"));
    const previous = clock.now();

    clock.advance(5000);

    expect(clock.now().getTime() - previous.getTime()).toBe(5000);
    expect(previous.toISOString()).toBe("2026-01-01T00:00:00.000Z");
  });

  it("sets the clock to a specific date", () => {
    const clock = createTestClock(new Date("2026-01-01T00:00:00Z"));
    clock.set(new Date("2027-01-01T00:00:00Z"));

    expect(clock.now().toISOString()).toBe("2027-01-01T00:00:00.000Z");
  });

  it("rejects invalid clock operations", () => {
    const clock = createTestClock(new Date("2026-01-01T00:00:00Z"));

    expect(() => clock.advance(-1)).toThrow();
    expect(() => clock.advance(Number.NaN)).toThrow();
    expect(() => clock.set(new Date("invalid"))).toThrow();
    expect(() => createTestClock(new Date("invalid"))).toThrow();
  });

  it("resolves deferred promises", async () => {
    const deferred = createDeferred<string>();

    deferred.resolve("completed");

    await expect(deferred.promise).resolves.toBe("completed");
  });

  it("rejects deferred promises", async () => {
    const deferred = createDeferred<string>();

    deferred.reject(new Error("failed"));

    await expect(deferred.promise).rejects.toThrow("failed");
  });
});