import { describe, expect, it } from "vitest";
import {
  CounterMetric,
  createTraceContext,
  InMemoryLogger
} from "./index.js";

describe("Observability", () => {
  it("records log entries with context", () => {
    const logger = new InMemoryLogger();

    logger.log("info", "User created", { userId: "user_1" });

    const entries = logger.getEntries();
    expect(entries).toHaveLength(1);
    expect(entries[0]?.message).toBe("User created");
    expect(entries[0]?.context.userId).toBe("user_1");
    expect(entries[0]?.timestamp).toBeInstanceOf(Date);
  });

  it("returns independent log snapshots", () => {
    const logger = new InMemoryLogger();
    logger.log("info", "Event");

    const snapshot = logger.getEntries();
    logger.clear();

    expect(snapshot).toHaveLength(1);
    expect(logger.getEntries()).toHaveLength(0);
  });

  it("increments and resets counters", () => {
    const metric = new CounterMetric();

    expect(metric.increment()).toBe(1);
    expect(metric.increment(3)).toBe(4);
    expect(metric.value()).toBe(4);

    metric.reset();
    expect(metric.value()).toBe(0);
  });

  it("rejects invalid metric increments", () => {
    const metric = new CounterMetric();

    expect(() => metric.increment(0)).toThrow();
    expect(() => metric.increment(-1)).toThrow();
    expect(() => metric.increment(Number.NaN)).toThrow();
  });

  it("creates unique trace identifiers", () => {
    const first = createTraceContext();
    const second = createTraceContext();

    expect(first.traceId).not.toBe(second.traceId);
    expect(first.spanId).not.toBe(second.spanId);
  });
});