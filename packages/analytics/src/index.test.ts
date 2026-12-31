import { describe, expect, it } from "vitest";
import {
  calculateCompletionRate,
  isValidAnalyticsEvent,
  isValidAnalyticsEventFilter,
  isValidAnalyticsId,
  isValidAnalyticsMetric,
  isValidAnalyticsReport
} from "./index.js";
import type {
  AnalyticsEvent,
  AnalyticsMetric,
  AnalyticsReport
} from "./index.js";

const event: AnalyticsEvent = {
  eventId: "event-1",
  eventName: "music.played",
  anonymousSessionId: "session-1",
  platform: "web",
  contentId: "song-1",
  occurredAt: "2026-12-31T10:00:00.000Z"
};

const metric: AnalyticsMetric = {
  metricId: "metric-1",
  name: "completed-sessions",
  value: 25,
  unit: "count",
  calculatedAt: "2026-12-31T10:00:00.000Z"
};

const report: AnalyticsReport = {
  reportId: "report-1",
  title: "Weekly usage",
  periodStart: "2026-12-01T00:00:00.000Z",
  periodEnd: "2026-12-31T23:59:59.000Z",
  metrics: [metric],
  generatedAt: "2026-12-31T10:00:00.000Z"
};

describe("Analytics", () => {
  it("accepts a valid identifier", () => {
    expect(isValidAnalyticsId("event-1")).toBe(true);
  });

  it("rejects an empty identifier", () => {
    expect(isValidAnalyticsId(" ")).toBe(false);
  });

  it("rejects identifiers longer than 128 characters", () => {
    expect(isValidAnalyticsId("a".repeat(129))).toBe(false);
  });

  it("validates an analytics event", () => {
    expect(isValidAnalyticsEvent(event)).toBe(true);
  });

  it("rejects an invalid event date", () => {
    expect(isValidAnalyticsEvent({
      ...event,
      occurredAt: "invalid"
    })).toBe(false);
  });

  it("rejects an empty anonymous session identifier", () => {
    expect(isValidAnalyticsEvent({
      ...event,
      anonymousSessionId: ""
    })).toBe(false);
  });

  it("validates a metric", () => {
    expect(isValidAnalyticsMetric(metric)).toBe(true);
  });

  it("rejects a negative metric value", () => {
    expect(isValidAnalyticsMetric({
      ...metric,
      value: -1
    })).toBe(false);
  });

  it("rejects a non-finite metric value", () => {
    expect(isValidAnalyticsMetric({
      ...metric,
      value: Number.NaN
    })).toBe(false);
  });

  it("validates a report", () => {
    expect(isValidAnalyticsReport(report)).toBe(true);
  });

  it("rejects a report with reversed dates", () => {
    expect(isValidAnalyticsReport({
      ...report,
      periodStart: "2026-12-31T00:00:00.000Z",
      periodEnd: "2026-12-01T00:00:00.000Z"
    })).toBe(false);
  });

  it("rejects a report with an invalid metric", () => {
    expect(isValidAnalyticsReport({
      ...report,
      metrics: [{ ...metric, value: -1 }]
    })).toBe(false);
  });

  it("accepts a valid event filter", () => {
    expect(isValidAnalyticsEventFilter({
      from: "2026-12-01T00:00:00.000Z",
      to: "2026-12-31T00:00:00.000Z"
    })).toBe(true);
  });

  it("rejects a filter with reversed dates", () => {
    expect(isValidAnalyticsEventFilter({
      from: "2026-12-31T00:00:00.000Z",
      to: "2026-12-01T00:00:00.000Z"
    })).toBe(false);
  });

  it("calculates a completion percentage", () => {
    expect(calculateCompletionRate(8, 10)).toBe(80);
  });

  it("returns zero when no sessions started", () => {
    expect(calculateCompletionRate(0, 0)).toBe(0);
  });

  it("rejects completed sessions greater than started sessions", () => {
    expect(() => calculateCompletionRate(11, 10)).toThrow();
  });
});