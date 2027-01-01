import type {
  AgeGroup,
  ContentType
} from "@friends/contracts";

export interface ChildControlProfile {
  readonly childId: string;
  readonly ageGroup: AgeGroup;
  readonly isActive: boolean;
}

export interface ParentalControlSettings {
  readonly childId: string;
  readonly allowedContentTypes: readonly ContentType[];
  readonly dailyScreenTimeLimitMinutes: number;
  readonly contentBlocked: boolean;
  readonly requireParentApprovalForNewContent: boolean;
}

export interface ContentAccessRequest {
  readonly child: ChildControlProfile;
  readonly settings: ParentalControlSettings;
  readonly contentType: ContentType;
  readonly contentAgeGroups: readonly AgeGroup[];
  readonly contentPublished: boolean;
  readonly requestedDurationMinutes: number;
  readonly minutesUsedToday: number | null;
}

export type ContentAccessDecision =
  | { readonly allowed: true; readonly reason: "approved" }
  | {
      readonly allowed: false;
      readonly reason:
        | "inactive-child"
        | "blocked"
        | "parent-approval-required"
        | "content-not-published"
        | "age-mismatch"
        | "content-type-not-allowed"
        | "invalid-duration"
        | "daily-usage-unavailable"
        | "daily-limit-reached"
        | "child-settings-mismatch";
    };

export function isValidChildControlProfile(
  child: ChildControlProfile
): boolean {
  return (
    child.childId.trim().length > 0 &&
    child.childId.length <= 128
  );
}

export function isValidParentalControlSettings(
  settings: ParentalControlSettings
): boolean {
  return (
    settings.childId.trim().length > 0 &&
    settings.childId.length <= 128 &&
    Number.isInteger(settings.dailyScreenTimeLimitMinutes) &&
    settings.dailyScreenTimeLimitMinutes >= 0 &&
    settings.dailyScreenTimeLimitMinutes <= 1440 &&
    settings.allowedContentTypes.every(
      (type) =>
        type === "song" ||
        type === "music" ||
        type === "video" ||
        type === "animation" ||
        type === "story" ||
        type === "game" ||
        type === "learning-activity"
    )
  );
}

export function getAgeGroupForBirthDate(
  birthDate: string | null | undefined,
  today = new Date()
): AgeGroup | null {
  if (!birthDate || !/^\d{4}-\d{2}-\d{2}$/.test(birthDate)) {
    return null;
  }

  const dateParts = birthDate.split("-");
  const year = Number(dateParts[0]);
  const month = Number(dateParts[1]);
  const day = Number(dateParts[2]);
  const birth = new Date(Date.UTC(year, month - 1, day));
  const current = new Date(Date.UTC(
    today.getUTCFullYear(),
    today.getUTCMonth(),
    today.getUTCDate()
  ));

  if (
    birth.getUTCFullYear() !== year ||
    birth.getUTCMonth() !== month - 1 ||
    birth.getUTCDate() !== day ||
    birth > current
  ) {
    return null;
  }

  let ageInMonths =
    (current.getUTCFullYear() - year) * 12 +
    current.getUTCMonth() -
    (month - 1);

  if (current.getUTCDate() < day) {
    ageInMonths -= 1;
  }

  if (ageInMonths < 0 || ageInMonths >= 36) {
    return null;
  }

  if (ageInMonths < 12) {
    return "0-1";
  }

  return ageInMonths < 24 ? "1-2" : "2-3";
}

export function evaluateContentAccess(
  request: ContentAccessRequest
): ContentAccessDecision {
  const {
    child,
    settings,
    contentType,
    contentAgeGroups,
    contentPublished,
    requestedDurationMinutes,
    minutesUsedToday
  } = request;

  if (!isValidChildControlProfile(child)) {
    return { allowed: false, reason: "inactive-child" };
  }

  if (!isValidParentalControlSettings(settings)) {
    return { allowed: false, reason: "blocked" };
  }

  if (child.childId !== settings.childId) {
    return { allowed: false, reason: "child-settings-mismatch" };
  }

  if (!child.isActive) {
    return { allowed: false, reason: "inactive-child" };
  }

  if (settings.contentBlocked) {
    return { allowed: false, reason: "blocked" };
  }

  if (settings.requireParentApprovalForNewContent) {
    return { allowed: false, reason: "parent-approval-required" };
  }

  if (!contentPublished) {
    return { allowed: false, reason: "content-not-published" };
  }

  if (!contentAgeGroups.includes(child.ageGroup)) {
    return { allowed: false, reason: "age-mismatch" };
  }

  if (!settings.allowedContentTypes.includes(contentType)) {
    return { allowed: false, reason: "content-type-not-allowed" };
  }

  if (
    !Number.isFinite(requestedDurationMinutes) ||
    requestedDurationMinutes <= 0
  ) {
    return { allowed: false, reason: "invalid-duration" };
  }

  if (minutesUsedToday === null) {
    return { allowed: false, reason: "daily-usage-unavailable" };
  }

  if (!Number.isFinite(minutesUsedToday) || minutesUsedToday < 0) {
    return { allowed: false, reason: "invalid-duration" };
  }

  if (
    minutesUsedToday + requestedDurationMinutes >
    settings.dailyScreenTimeLimitMinutes
  ) {
    return { allowed: false, reason: "daily-limit-reached" };
  }

  return { allowed: true, reason: "approved" };
}