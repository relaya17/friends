import { describe, expect, it } from "vitest";
import {
  readEnvironment,
  readPort,
  readRequiredEnv
} from "./index.js";

describe("Runtime configuration", () => {
  it("reads required environment variables", () => {
    expect(
      readRequiredEnv({ API_KEY: " secret " }, "API_KEY")
    ).toBe("secret");
  });

  it("rejects missing required variables", () => {
    expect(() => readRequiredEnv({}, "API_KEY")).toThrow(
      "Missing required environment variable: API_KEY"
    );
  });

  it("uses the default port when no port is supplied", () => {
    expect(readPort({})).toBe(3001);
  });

  it("reads a valid port", () => {
    expect(readPort({ PORT: "4000" })).toBe(4000);
  });

  it("rejects invalid ports", () => {
    expect(() => readPort({ PORT: "70000" })).toThrow();
    expect(() => readPort({ PORT: "abc" })).toThrow();
    expect(() => readPort({ PORT: "0" })).toThrow();
  });

  it("defaults to development environment", () => {
    expect(readEnvironment({})).toBe("development");
  });

  it("accepts supported environments", () => {
    expect(readEnvironment({ NODE_ENV: "test" })).toBe("test");
    expect(readEnvironment({ NODE_ENV: "staging" })).toBe("staging");
    expect(readEnvironment({ NODE_ENV: "production" })).toBe("production");
  });

  it("rejects unsupported environments", () => {
    expect(() => readEnvironment({ NODE_ENV: "unknown" })).toThrow();
  });
});