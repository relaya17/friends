import { describe, expect, it } from "vitest";
import {
  createRandomToken,
  createSha256,
  constantTimeEqual,
  verifySha256
} from "./index.js";

describe("Security utilities", () => {
  it("creates unique random tokens", () => {
    const first = createRandomToken();
    const second = createRandomToken();

    expect(first).not.toBe(second);
    expect(first.length).toBeGreaterThan(20);
  });

  it("rejects unsafe token lengths", () => {
    expect(() => createRandomToken(8)).toThrow();
    expect(() => createRandomToken(129)).toThrow();
  });

  it("creates a SHA-256 digest", () => {
    expect(createSha256("abc")).toBe(
      "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"
    );
  });

  it("verifies a matching digest", () => {
    const digest = createSha256("friends");
    expect(verifySha256("friends", digest)).toBe(true);
    expect(verifySha256("different", digest)).toBe(false);
  });

  it("compares equal-length strings safely", () => {
    expect(constantTimeEqual("same", "same")).toBe(true);
    expect(constantTimeEqual("same", "diff")).toBe(false);
    expect(constantTimeEqual("short", "longer")).toBe(false);
  });
});