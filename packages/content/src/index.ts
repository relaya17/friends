import type {
  AgeGroup,
  ContentType
} from "@friends/contracts";

export type ContentStatus =
  | "draft"
  | "in-review"
  | "approved"
  | "published"
  | "archived";

export interface ContentItem {
  readonly id: string;
  readonly type: ContentType;
  readonly ageGroups: readonly AgeGroup[];
  readonly locale: string;
  readonly title: string;
  readonly description?: string;
  readonly status: ContentStatus;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface ContentFilter {
  readonly types?: readonly ContentType[];
  readonly ageGroups?: readonly AgeGroup[];
  readonly locale?: string;
  readonly statuses?: readonly ContentStatus[];
}

export interface ContentRepository {
  findById(id: string): Promise<ContentItem | null>;
  list(filter: ContentFilter): Promise<readonly ContentItem[]>;
  save(item: ContentItem): Promise<ContentItem>;
}

export function isValidContentItem(item: ContentItem): boolean {
  return (
    item.id.trim().length > 0 &&
    item.id.length <= 128 &&
    item.title.trim().length > 0 &&
    item.locale.trim().length > 0 &&
    item.ageGroups.length > 0 &&
    !Number.isNaN(item.createdAt.getTime()) &&
    !Number.isNaN(item.updatedAt.getTime()) &&
    item.updatedAt.getTime() >= item.createdAt.getTime()
  );
}

export function isReadyForPublication(item: ContentItem): boolean {
  return (
    isValidContentItem(item) &&
    item.status === "approved"
  );
}

export function canTransitionContentStatus(
  current: ContentStatus,
  next: ContentStatus
): boolean {
  const transitions: Readonly<Record<ContentStatus, readonly ContentStatus[]>> = {
    draft: ["in-review", "archived"],
    "in-review": ["draft", "approved", "archived"],
    approved: ["in-review", "published", "archived"],
    published: ["archived"],
    archived: []
  };

  return transitions[current].includes(next);
}