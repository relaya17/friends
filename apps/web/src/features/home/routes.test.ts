import { describe, expect, it } from "vitest";
import {
  homeCategories,
  isHomeCategoryKey,
  resolveSiteRoute
} from "./routes";

describe("FRIENDS site routes", () => {
  it("opens a category page for every category link", () => {
    for (const { key, href } of homeCategories) {
      expect(isHomeCategoryKey(key)).toBe(true);
      expect(resolveSiteRoute(href)).toEqual({
        type: "category",
        category: key
      });
    }
  });

  it("supports direct hash routes and resolves non-category anchors to home", () => {
    expect(resolveSiteRoute("#/music")).toEqual({
      type: "category",
      category: "music"
    });
    expect(resolveSiteRoute("#explore")).toEqual({ type: "home" });
    expect(resolveSiteRoute("#unknown")).toEqual({ type: "home" });
  });
});
