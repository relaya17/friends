export interface TestClock {
  now(): Date;
  advance(milliseconds: number): void;
  set(value: Date): void;
}

export function createTestClock(initialTime: Date): TestClock {
  if (!Number.isFinite(initialTime.getTime())) {
    throw new RangeError("Initial clock time must be a valid date");
  }

  let currentTime = initialTime.getTime();

  return {
    now(): Date {
      return new Date(currentTime);
    },

    advance(milliseconds: number): void {
      if (!Number.isFinite(milliseconds) || milliseconds < 0) {
        throw new RangeError("Clock advance must be a non-negative finite number");
      }

      currentTime += milliseconds;
    },

    set(value: Date): void {
      const timestamp = value.getTime();

      if (!Number.isFinite(timestamp)) {
        throw new RangeError("Clock value must be a valid date");
      }

      currentTime = timestamp;
    }
  };
}

export interface Deferred<T> {
  readonly promise: Promise<T>;
  resolve(value: T): void;
  reject(reason: unknown): void;
}

export function createDeferred<T>(): Deferred<T> {
  let resolvePromise: ((value: T) => void) | undefined;
  let rejectPromise: ((reason: unknown) => void) | undefined;

  const promise = new Promise<T>((resolve, reject) => {
    resolvePromise = resolve;
    rejectPromise = reject;
  });

  return {
    promise,

    resolve(value: T): void {
      if (resolvePromise === undefined) {
        throw new Error("Deferred promise is not initialized");
      }

      resolvePromise(value);
    },

    reject(reason: unknown): void {
      if (rejectPromise === undefined) {
        throw new Error("Deferred promise is not initialized");
      }

      rejectPromise(reason);
    }
  };
}