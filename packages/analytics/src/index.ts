export type AnalyticsEventName =
  | "content.viewed"
  | "music.played"
  | "music.completed"
  | "video.played"
  | "video.completed"
  | "game.started"
  | "game.completed"
  | "session.started"
  | "session.ended";

export type AnalyticsPlatform =
  | "web"
  | "mobile"
  | "desktop";

export interface AnalyticsEvent {
  readonly eventId: string;
  readonly eventName: AnalyticsEventName;
  readonly anonymousSessionId: string;
  readonly platform: AnalyticsPlatform;
  readonly contentId?: string;
  readonly occurredAt: string;
}

export interface AnalyticsEventFilter {
  readonly eventName?: AnalyticsEventName;
  readonly platform?: AnalyticsPlatform;
  readonly from?: string;
  readonly to?: string;
}

export interface AnalyticsEventRepository {
  record(event: AnalyticsEvent): Promise<void>;
  recordMany(events: readonly AnalyticsEvent[]): Promise<void>;
  count(filter: AnalyticsEventFilter): Promise<number>;
}

export interface AnalyticsMetric {
  readonly metricId: string;
  readonly name: string;
  readonly value: number;
  readonly unit: "count" | "seconds" | "percentage";
  readonly calculatedAt: string;
}

export interface AnalyticsReport {
  readonly reportId: string;
  readonly title: string;
  readonly periodStart: string;
  readonly periodEnd: string;
  readonly metrics: readonly AnalyticsMetric[];
  readonly generatedAt: string;
}

export interface AnalyticsMetricsRepository {
  save(metric: AnalyticsMetric): Promise<void>;
  findByPeriod(
    periodStart: string,
    periodEnd: string
  ): Promise<readonly AnalyticsMetric[]>;
}

export interface AnalyticsReportRepository {
  save(report: AnalyticsReport): Promise<void>;
  findById(reportId: string): Promise<AnalyticsReport | null>;
}

export function isValidAnalyticsId(value: string): boolean {
  return value.trim().length > 0 && value.length <= 128;
}

export function isValidAnalyticsEvent(
  event: AnalyticsEvent
): boolean {
  return (
    isValidAnalyticsId(event.eventId) &&
    isValidAnalyticsId(event.anonymousSessionId) &&
    (event.contentId === undefined ||
      isValidAnalyticsId(event.contentId)) &&
    Number.isFinite(Date.parse(event.occurredAt))
  );
}

export function isValidAnalyticsMetric(
  metric: AnalyticsMetric
): boolean {
  return (
    isValidAnalyticsId(metric.metricId) &&
    metric.name.trim().length > 0 &&
    Number.isFinite(metric.value) &&
    metric.value >= 0 &&
    Number.isFinite(Date.parse(metric.calculatedAt))
  );
}

export function isValidAnalyticsReport(
  report: AnalyticsReport
): boolean {
  const start = Date.parse(report.periodStart);
  const end = Date.parse(report.periodEnd);
  const generated = Date.parse(report.generatedAt);

  return (
    isValidAnalyticsId(report.reportId) &&
    report.title.trim().length > 0 &&
    Number.isFinite(start) &&
    Number.isFinite(end) &&
    Number.isFinite(generated) &&
    start <= end &&
    report.metrics.every(isValidAnalyticsMetric)
  );
}

export function isValidAnalyticsEventFilter(
  filter: AnalyticsEventFilter
): boolean {
  const from = filter.from === undefined ? undefined : Date.parse(filter.from);
  const to = filter.to === undefined ? undefined : Date.parse(filter.to);

  if (from !== undefined && !Number.isFinite(from)) {
    return false;
  }

  if (to !== undefined && !Number.isFinite(to)) {
    return false;
  }

  if (from !== undefined && to !== undefined && from > to) {
    return false;
  }

  return true;
}

export function calculateCompletionRate(
  completed: number,
  started: number
): number {
  if (
    !Number.isFinite(completed) ||
    !Number.isFinite(started) ||
    completed < 0 ||
    started < 0 ||
    completed > started
  ) {
    throw new Error("Invalid analytics completion values");
  }

  if (started === 0) {
    return 0;
  }

  return Number(((completed / started) * 100).toFixed(2));
}