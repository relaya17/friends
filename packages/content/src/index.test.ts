import { describe, expect, it } from "vitest";
import {
  canTransitionContentStatus,
  isReadyForPublication,
  isValidContentItem,
  type ContentItem
} from "./index.js";

const validItem: ContentItem = {
  id: "song-001",
  type: "song",
  ageGroups: ["0-1", "1-2"],
  locale: "he-IL",
  title: "שיר ראשון",
  status: "approved",
  createdAt: new Date("2026-01-01T10:00:00Z"),
  updatedAt: new Date("2026-01-02T10:00:00Z")
};

describe("Content contracts", () => {
  it("accepts valid content", () => {
    expect(isValidContentItem(validItem)).toBe(true);
  });

  it("rejects an empty title", () => {
    expect(
      isValidContentItem({ ...validItem, title: "   " })
    ).toBe(false);
  });

  it("rejects content without an age group", () => {
    expect(
      isValidContentItem({ ...validItem, ageGroups: [] })
    ).toBe(false);
  });

  it("requires approval before publication", () => {
    expect(isReadyForPublication(validItem)).toBe(true);
    expect(
      isReadyForPublication({ ...validItem, status: "draft" })
    ).toBe(false);
  });

  it("allows a draft to enter review", () => {
    expect(canTransitionContentStatus("draft", "in-review")).toBe(true);
  });

  it("does not allow a draft to be published directly", () => {
    expect(canTransitionContentStatus("draft", "published")).toBe(false);
  });

  it("allows approved content to be published", () => {
    expect(canTransitionContentStatus("approved", "published")).toBe(true);
  });

  it("does not allow published content to return to draft", () => {
    expect(canTransitionContentStatus("published", "draft")).toBe(false);
  });

  it("does not allow archived content to transition", () => {
    expect(canTransitionContentStatus("archived", "draft")).toBe(false);
  });
});