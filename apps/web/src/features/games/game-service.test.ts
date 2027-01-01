import { describe, expect, it } from "vitest";
import {
  evaluateTapDiscoverAccess,
  loadParentChildren,
  type ParentChildProfile
} from "./game-service";
import type { ParentalControlSettings } from "@friends/parental-controls";

const child: ParentChildProfile = {
  id: "child-1",
  displayName: "Sam",
  birthDate: "2025-06-15",
  isActive: true
};

const settings: ParentalControlSettings = {
  childId: child.id,
  allowedContentTypes: ["game"],
  dailyScreenTimeLimitMinutes: 45,
  contentBlocked: false,
  requireParentApprovalForNewContent: false
};

describe("Tap & Discover access", () => {
  it("fails closed when the child is inactive or age cannot be verified", () => {
    const today = new Date("2026-06-15T12:00:00.000Z");

    expect(
      evaluateTapDiscoverAccess(
        { ...child, isActive: false },
        settings,
        today
      ).decision
    ).toEqual({ allowed: false, reason: "inactive-child" });

    expect(
      evaluateTapDiscoverAccess(
        { ...child, birthDate: null },
        settings,
        today
      ).decision
    ).toEqual({ allowed: false, reason: "child-age-unavailable" });
  });

  it("requires saved parental settings and game permission", () => {
    const today = new Date("2026-06-15T12:00:00.000Z");

    expect(
      evaluateTapDiscoverAccess(child, null, today).decision
    ).toEqual({ allowed: false, reason: "parental-settings-unavailable" });

    expect(
      evaluateTapDiscoverAccess(
        child,
        { ...settings, allowedContentTypes: ["song"] },
        today
      ).decision
    ).toEqual({ allowed: false, reason: "content-type-not-allowed" });
  });

  it("blocks configured daily limits when trusted usage is unavailable", () => {
    const evaluation = evaluateTapDiscoverAccess(
      child,
      settings,
      new Date("2026-06-15T12:00:00.000Z")
    );

    expect(evaluation.ageGroup).toBe("1-2");
    expect(evaluation.decision).toEqual({
      allowed: false,
      reason: "daily-usage-unavailable"
    });
  });
});

describe("Parent profile loading", () => {
  it("requires an active parent account and loads only server-verified children", async () => {
    const calls: string[] = [];
    const fetcher: typeof fetch = async (input, init) => {
      const path = String(input);
      calls.push(`${path}:${new Headers(init?.headers).get("Authorization")}`);

      if (path === "/api/v1/auth/me") {
        return new Response(JSON.stringify({
          user: { role: "parent", status: "active" }
        }));
      }

      if (path === "/api/v1/families") {
        return new Response(JSON.stringify({
          families: [{ id: "family-1" }]
        }));
      }

      return new Response(JSON.stringify({
        children: [{
          id: child.id,
          displayName: child.displayName,
          birthDate: child.birthDate,
          isActive: child.isActive
        }]
      }));
    };

    const profiles = await loadParentChildren(
      async () => "firebase-token",
      fetcher
    );

    expect(profiles).toEqual([child]);
    expect(calls).toEqual([
      "/api/v1/auth/me:Bearer firebase-token",
      "/api/v1/families:Bearer firebase-token",
      "/api/v1/families/family-1/children:Bearer firebase-token"
    ]);
  });

  it("rejects accounts that are not parents", async () => {
    const fetcher: typeof fetch = async () =>
      new Response(JSON.stringify({
        user: { role: "admin", status: "active" }
      }));

    await expect(
      loadParentChildren(async () => "firebase-token", fetcher)
    ).rejects.toThrow("PARENT_ACCOUNT_REQUIRED");
  });
});
