import { describe, expect, it } from "vitest";
import {
  DEFAULT_LOCALE,
  createCatalog,
  isSupportedLocale,
  isValidLocaleCode,
  normalizeLocale,
  resolveDirection,
  resolveLocale,
  translate
} from "./index.js";

describe("Localization", () => {
  it("defines English as the default locale", () => {
    expect(DEFAULT_LOCALE).toBe("en");
  });

  it("accepts valid locale codes", () => {
    expect(isValidLocaleCode("en")).toBe(true);
    expect(isValidLocaleCode("he-IL")).toBe(true);
    expect(isValidLocaleCode("ar")).toBe(true);
  });

  it("rejects invalid locale codes", () => {
    expect(isValidLocaleCode("english")).toBe(false);
    expect(isValidLocaleCode("en-US-extra")).toBe(false);
    expect(isValidLocaleCode("")).toBe(false);
  });

  it("normalizes locale codes", () => {
    expect(normalizeLocale("HE_il")).toBe("he-IL");
  });

  it("rejects malformed locale codes", () => {
    expect(() => normalizeLocale("invalid_locale_code")).toThrow();
  });

  it("recognizes supported languages", () => {
    expect(isSupportedLocale("en")).toBe(true);
    expect(isSupportedLocale("he")).toBe(true);
    expect(isSupportedLocale("ar")).toBe(true);
    expect(isSupportedLocale("he-IL")).toBe(false);
    expect(isSupportedLocale("fr")).toBe(false);
  });

  it("resolves right-to-left direction", () => {
    expect(resolveDirection("he")).toBe("rtl");
    expect(resolveDirection("ar")).toBe("rtl");
  });

  it("resolves left-to-right direction", () => {
    expect(resolveDirection("en")).toBe("ltr");
    expect(resolveDirection("fr")).toBe("ltr");
  });

  it("uses a supported requested locale", () => {
    expect(resolveLocale("he")).toBe("he");
  });

  it("falls back to a supported language", () => {
    expect(resolveLocale("he-IL")).toBe("he");
  });

  it("uses the default locale for unsupported languages", () => {
    expect(resolveLocale("fr")).toBe("en");
  });

  it("supports a custom fallback locale", () => {
    expect(resolveLocale("fr", "he")).toBe("he");
  });

  it("rejects an unsupported fallback locale", () => {
    expect(() => resolveLocale("fr", "xx")).toThrow();
  });

  it("creates a normalized translation catalog", () => {
    const catalog = createCatalog("HE_il", { greeting: "שלום" });
    expect(catalog.locale).toBe("he-IL");
    expect(catalog.messages.greeting).toBe("שלום");
  });

  it("translates a message", () => {
    const catalog = createCatalog("en", { greeting: "Hello" });
    expect(translate(catalog, "greeting")).toBe("Hello");
  });

  it("replaces message placeholders", () => {
    const catalog = createCatalog("en", {
      greeting: "Hello {name}, you have {count} songs"
    });

    expect(translate(catalog, "greeting", {
      name: "Alex",
      count: 3
    })).toBe("Hello Alex, you have 3 songs");
  });

  it("preserves missing placeholders", () => {
    const catalog = createCatalog("en", { greeting: "Hello {name}" });
    expect(translate(catalog, "greeting")).toBe("Hello {name}");
  });

  it("returns the key when a translation is missing", () => {
    const catalog = createCatalog("en", {});
    expect(translate(catalog, "missing.key")).toBe("missing.key");
  });
});