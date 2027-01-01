import { describe, expect, it } from "vitest";
import {
  evaluateContentAccess,
  getAgeGroupForBirthDate,
  isValidChildControlProfile,
  isValidParentalControlSettings,
  type ChildControlProfile,
  type ContentAccessRequest,
  type ParentalControlSettings
} from "./index.js";

const child: ChildControlProfile = {
  childId: "child-001",
  ageGroup: "1-2",
  isActive: true
};

const settings: ParentalControlSettings = {
  childId: "child-001",
  allowedContentTypes: ["song", "music", "video", "game"],
  dailyScreenTimeLimitMinutes: 60,
  contentBlocked: false,
  requireParentApprovalForNewContent: false
};

const request: ContentAccessRequest = {
  child,
  settings,
  contentType: "song",
  contentAgeGroups: ["1-2"],
  contentPublished: true,
  requestedDurationMinutes: 10,
  minutesUsedToday: 20
};

describe("Parental controls", () => {
  it("accepts a valid child profile", () => {
    expect(isValidChildControlProfile(child)).toBe(true);
  });

  it("rejects an empty child identifier", () => {
    expect(
      isValidChildControlProfile({ ...child, childId: " " })
    ).toBe(false);
  });

  it("accepts valid parental settings", () => {
    expect(isValidParentalControlSettings(settings)).toBe(true);
  });

  it("rejects a negative daily limit", () => {
    expect(
      isValidParentalControlSettings({
        ...settings,
        dailyScreenTimeLimitMinutes: -1
      })
    ).toBe(false);
  });

  it("allows approved content for the child's age", () => {
    expect(evaluateContentAccess(request)).toEqual({
      allowed: true,
      reason: "approved"
    });
  });

  it("blocks inactive child profiles", () => {
    expect(
      evaluateContentAccess({
        ...request,
        child: { ...child, isActive: false }
      })
    ).toEqual({
      allowed: false,
      reason: "inactive-child"
    });
  });

  it("blocks content when parental blocking is enabled", () => {
    expect(
      evaluateContentAccess({
        ...request,
        settings: { ...settings, contentBlocked: true }
      })
    ).toEqual({
      allowed: false,
      reason: "blocked"
    });
  });

  it("requires approval when configured by the parent", () => {
    expect(
      evaluateContentAccess({
        ...request,
        settings: {
          ...settings,
          requireParentApprovalForNewContent: true
        }
      })
    ).toEqual({
      allowed: false,
      reason: "parent-approval-required"
    });
  });

  it("rejects unpublished content", () => {
    expect(
      evaluateContentAccess({
        ...request,
        contentPublished: false
      })
    ).toEqual({
      allowed: false,
      reason: "content-not-published"
    });
  });

  it("rejects content outside the child's age group", () => {
    expect(
      evaluateContentAccess({
        ...request,
        contentAgeGroups: ["2-3"]
      })
    ).toEqual({
      allowed: false,
      reason: "age-mismatch"
    });
  });

  it("rejects content types not allowed by the parent", () => {
    expect(
      evaluateContentAccess({
        ...request,
        contentType: "learning-activity",
      })
    ).toEqual({
      allowed: false,
      reason: "content-type-not-allowed"
    });
  });

  it("blocks access when the daily time limit is exceeded", () => {
    expect(
      evaluateContentAccess({
        ...request,
        requestedDurationMinutes: 15,
        minutesUsedToday: 50
      })
    ).toEqual({
      allowed: false,
      reason: "daily-limit-reached"
    });
  });

  it("blocks access instead of assuming missing daily usage is zero", () => {
    expect(
      evaluateContentAccess({
        ...request,
        minutesUsedToday: null
      })
    ).toEqual({
      allowed: false,
      reason: "daily-usage-unavailable"
    });
  });

  it("allows access exactly up to the daily limit", () => {
    expect(
      evaluateContentAccess({
        ...request,
        requestedDurationMinutes: 40,
        minutesUsedToday: 20
      })
    ).toEqual({
      allowed: true,
      reason: "approved"
    });
  });

  it("derives supported age groups from valid birth dates", () => {
    const today = new Date("2026-06-15T12:00:00.000Z");

    expect(getAgeGroupForBirthDate("2025-06-16", today)).toBe("0-1");
    expect(getAgeGroupForBirthDate("2025-06-15", today)).toBe("1-2");
    expect(getAgeGroupForBirthDate("2024-06-14", today)).toBe("2-3");
    expect(getAgeGroupForBirthDate("2023-06-15", today)).toBeNull();
    expect(getAgeGroupForBirthDate("2026-06-16", today)).toBeNull();
    expect(getAgeGroupForBirthDate("2025-02-30", today)).toBeNull();
    expect(getAgeGroupForBirthDate(null, today)).toBeNull();
  });

  it("rejects requests with invalid duration", () => {
    expect(
      evaluateContentAccess({
        ...request,
        requestedDurationMinutes: 0
      })
    ).toEqual({
      allowed: false,
      reason: "invalid-duration"
    });
  });

  it("rejects settings belonging to another child", () => {
    expect(
      evaluateContentAccess({
        ...request,
        settings: { ...settings, childId: "child-002" }
      })
    ).toEqual({
      allowed: false,
      reason: "child-settings-mismatch"
    });
  });
});