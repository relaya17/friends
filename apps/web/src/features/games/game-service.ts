import type { AgeGroup, ContentType } from "@friends/contracts";
import {
  evaluateContentAccess,
  getAgeGroupForBirthDate,
  isValidParentalControlSettings,
  type ContentAccessDecision,
  type ParentalControlSettings
} from "@friends/parental-controls";
import type { GameItem } from "@friends/games";

export interface ParentChildProfile {
  readonly id: string;
  readonly displayName: string;
  readonly birthDate: string | null;
  readonly isActive: boolean;
}

export const tapDiscoverGame: GameItem = {
  id: "friends-tap-discover-v1",
  title: "Tap & Discover",
  description: "A gentle first game for curious little fingers.",
  category: "discovery",
  ageGroups: ["0-1", "1-2", "2-3"],
  locale: "en",
  durationSeconds: 300,
  difficulty: "very-easy",
  status: "published"
};

const contentTypes: readonly ContentType[] = [
  "song",
  "music",
  "video",
  "animation",
  "story",
  "game",
  "learning-activity"
];

function isContentType(value: unknown): value is ContentType {
  return (
    typeof value === "string" &&
    contentTypes.some((contentType) => contentType === value)
  );
}

type GameAccessFailureReason =
  | "child-age-unavailable"
  | "parental-settings-unavailable";

export type GameAccessDecision =
  | ContentAccessDecision
  | { readonly allowed: false; readonly reason: GameAccessFailureReason };

export interface GameAccessEvaluation {
  readonly ageGroup: AgeGroup | null;
  readonly decision: GameAccessDecision;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function requiredString(
  value: unknown,
  fieldName: string,
  maxLength: number
): string {
  if (
    typeof value !== "string" ||
    value.trim().length === 0 ||
    value.length > maxLength
  ) {
    throw new Error(`INVALID_API_FIELD:${fieldName}`);
  }

  return value;
}

function parseChild(value: unknown): ParentChildProfile {
  if (!isRecord(value)) {
    throw new Error("INVALID_API_CHILD");
  }

  const birthDate = value.birthDate;
  if (birthDate !== null && typeof birthDate !== "string") {
    throw new Error("INVALID_API_FIELD:birthDate");
  }

  if (typeof value.isActive !== "boolean") {
    throw new Error("INVALID_API_FIELD:isActive");
  }

  return {
    id: requiredString(value.id, "child.id", 128),
    displayName: requiredString(value.displayName, "child.displayName", 120),
    birthDate,
    isActive: value.isActive
  };
}

function parseFamilyId(value: unknown): string {
  if (!isRecord(value)) {
    throw new Error("INVALID_API_FAMILY");
  }

  return requiredString(value.id, "family.id", 128);
}

function verifyParentAccount(value: unknown): void {
  if (!isRecord(value) || !isRecord(value.user)) {
    throw new Error("INVALID_API_AUTH_RESPONSE");
  }

  if (value.user.status !== "active") {
    throw new Error("ACCOUNT_NOT_ACTIVE");
  }

  if (value.user.role !== "parent") {
    throw new Error("PARENT_ACCOUNT_REQUIRED");
  }
}

async function requestJson(
  path: string,
  token: string,
  fetcher: typeof fetch
): Promise<unknown> {
  const response = await fetcher(`/api/v1${path}`, {
    headers: { Authorization: `Bearer ${token}` }
  });

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new Error("INVALID_API_RESPONSE");
  }

  if (!response.ok) {
    const message = isRecord(payload) && typeof payload.error === "string"
      ? payload.error
      : `API_REQUEST_FAILED:${response.status}`;
    throw new Error(message);
  }

  return payload;
}

export async function loadParentChildren(
  getIdToken: () => Promise<string>,
  fetcher: typeof fetch = fetch
): Promise<readonly ParentChildProfile[]> {
  const token = await getIdToken();
  const authResponse = await requestJson("/auth/me", token, fetcher);
  verifyParentAccount(authResponse);

  const familyResponse = await requestJson("/families", token, fetcher);
  if (!isRecord(familyResponse) || !Array.isArray(familyResponse.families)) {
    throw new Error("INVALID_API_FAMILIES_RESPONSE");
  }

  const familyIds = familyResponse.families.map(parseFamilyId);
  const childrenByFamily = await Promise.all(
    familyIds.map(async (familyId) => {
      const response = await requestJson(
        `/families/${encodeURIComponent(familyId)}/children`,
        token,
        fetcher
      );

      if (!isRecord(response) || !Array.isArray(response.children)) {
        throw new Error("INVALID_API_CHILDREN_RESPONSE");
      }

      return response.children.map(parseChild);
    })
  );

  return childrenByFamily.flat();
}

function parseSettings(value: unknown): ParentalControlSettings | null {
  if (value === null) {
    return null;
  }

  if (!isRecord(value)) {
    throw new Error("INVALID_PARENTAL_SETTINGS");
  }

  const allowedContentTypes = value.allowedContentTypes;
  if (
    !Array.isArray(allowedContentTypes) ||
    !allowedContentTypes.every(isContentType)
  ) {
    throw new Error("INVALID_PARENTAL_SETTINGS");
  }

  if (
    typeof value.childId !== "string" ||
    typeof value.dailyScreenTimeLimitMinutes !== "number" ||
    typeof value.contentBlocked !== "boolean" ||
    typeof value.requireParentApprovalForNewContent !== "boolean"
  ) {
    throw new Error("INVALID_PARENTAL_SETTINGS");
  }

  const settings: ParentalControlSettings = {
    childId: value.childId,
    allowedContentTypes,
    dailyScreenTimeLimitMinutes: value.dailyScreenTimeLimitMinutes,
    contentBlocked: value.contentBlocked,
    requireParentApprovalForNewContent:
      value.requireParentApprovalForNewContent
  };

  if (!isValidParentalControlSettings(settings)) {
    throw new Error("INVALID_PARENTAL_SETTINGS");
  }

  return settings;
}

export async function loadChildParentalSettings(
  childId: string,
  getIdToken: () => Promise<string>,
  fetcher: typeof fetch = fetch
): Promise<ParentalControlSettings | null> {
  if (!childId.trim()) {
    throw new Error("INVALID_CHILD_ID");
  }

  const token = await getIdToken();
  const response = await requestJson(
    `/parental-controls/children/${encodeURIComponent(childId)}`,
    token,
    fetcher
  );

  if (!isRecord(response) || !("settings" in response)) {
    throw new Error("INVALID_PARENTAL_SETTINGS_RESPONSE");
  }

  return parseSettings(response.settings);
}

export function evaluateTapDiscoverAccess(
  child: ParentChildProfile,
  settings: ParentalControlSettings | null,
  today = new Date()
): GameAccessEvaluation {
  const ageGroup = getAgeGroupForBirthDate(child.birthDate, today);

  if (!child.isActive) {
    return {
      ageGroup,
      decision: { allowed: false, reason: "inactive-child" }
    };
  }

  if (!ageGroup) {
    return {
      ageGroup,
      decision: { allowed: false, reason: "child-age-unavailable" }
    };
  }

  if (!settings) {
    return {
      ageGroup,
      decision: { allowed: false, reason: "parental-settings-unavailable" }
    };
  }

  return {
    ageGroup,
    decision: evaluateContentAccess({
      child: {
        childId: child.id,
        ageGroup,
        isActive: child.isActive
      },
      settings,
      contentType: "game",
      contentAgeGroups: tapDiscoverGame.ageGroups,
      contentPublished: true,
      requestedDurationMinutes: tapDiscoverGame.durationSeconds / 60,
      minutesUsedToday: null
    })
  };
}
