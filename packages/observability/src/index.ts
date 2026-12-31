import { randomUUID } from "node:crypto";

export type LogLevel = "debug" | "info" | "warn" | "error";

export interface LogEntry {
  readonly level: LogLevel;
  readonly message: string;
  readonly timestamp: Date;
  readonly context: Readonly<Record<string, unknown>>;
}

export interface Logger {
  log(
    level: LogLevel,
    message: string,
    context?: Readonly<Record<string, unknown>>
  ): void;
}

export class InMemoryLogger implements Logger {
  private readonly entries: LogEntry[] = [];

  public log(
    level: LogLevel,
    message: string,
    context: Readonly<Record<string, unknown>> = {}
  ): void {
    this.entries.push({
      level,
      message,
      timestamp: new Date(),
      context: { ...context }
    });
  }

  public getEntries(): readonly LogEntry[] {
    return this.entries.map((entry) => ({
      ...entry,
      timestamp: new Date(entry.timestamp),
      context: { ...entry.context }
    }));
  }

  public clear(): void {
    this.entries.length = 0;
  }
}

export class CounterMetric {
  private count = 0;

  public increment(amount = 1): number {
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new RangeError("Metric increment must be a positive finite number");
    }

    this.count += amount;
    return this.count;
  }

  public value(): number {
    return this.count;
  }

  public reset(): void {
    this.count = 0;
  }
}

export interface TraceContext {
  readonly traceId: string;
  readonly spanId: string;
}

export function createTraceContext(): TraceContext {
  return {
    traceId: randomUUID(),
    spanId: randomUUID()
  };
}