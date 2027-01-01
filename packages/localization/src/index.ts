export type TextDirection = "ltr" | "rtl";
export type SupportedLocaleCode = "en" | "he" | "ar";

export interface LocaleDefinition {
  readonly code: SupportedLocaleCode;
  readonly name: string;
  readonly direction: TextDirection;
}

export type MessageValues = Readonly<Record<string, string | number>>;
export type MessageDictionary = Readonly<Record<string, string>>;

export interface TranslationCatalog {
  readonly locale: string;
  readonly messages: MessageDictionary;
}

export const DEFAULT_LOCALE: SupportedLocaleCode = "en";

export const supportedLocales: readonly LocaleDefinition[] = [
  { code: "en", name: "English", direction: "ltr" },
  { code: "he", name: "עברית", direction: "rtl" },
  { code: "ar", name: "العربية", direction: "rtl" }
];

export function isValidLocaleCode(code: string): boolean {
  return /^[a-z]{2,3}(?:-[A-Z]{2})?$/.test(code);
}

export function normalizeLocale(locale: string): string {
  const normalized = locale.trim().replace(/_/g, "-").toLowerCase();
  const parts = normalized.split("-");

  if (parts.length < 1 || parts.length > 2) {
    throw new Error(`Invalid locale code: ${locale}`);
  }

  const language = parts[0];
  const region = parts[1];

  if (
    language === undefined ||
    !/^[a-z]{2,3}$/.test(language) ||
    (region !== undefined && !/^[a-z]{2}$/.test(region))
  ) {
    throw new Error(`Invalid locale code: ${locale}`);
  }

  return region === undefined
    ? language
    : `${language}-${region.toUpperCase()}`;
}

export function isSupportedLocale(
  locale: string
): locale is SupportedLocaleCode {
  let normalized: string;

  try {
    normalized = normalizeLocale(locale);
  } catch {
    return false;
  }

  return supportedLocales.some(
    (supported) => supported.code === normalized
  );
}

export function resolveDirection(locale: string): TextDirection {
  const normalized = normalizeLocale(locale);
  const language = normalized.split("-")[0];

  const definition = supportedLocales.find(
    (supported) => supported.code === language
  );

  return definition?.direction ?? "ltr";
}

export function resolveLocale(
  requestedLocale: string,
  fallbackLocale = DEFAULT_LOCALE
): SupportedLocaleCode {
  const requested = normalizeLocale(requestedLocale);
  const fallback = normalizeLocale(fallbackLocale);

  if (isSupportedLocale(requested)) {
    return requested;
  }

  const requestedLanguage = requested.split("-")[0];

  if (
    requestedLanguage !== undefined &&
    isSupportedLocale(requestedLanguage)
  ) {
    return requestedLanguage;
  }

  if (!isSupportedLocale(fallback)) {
    throw new Error(`Unsupported fallback locale: ${fallbackLocale}`);
  }

  return fallback;
}

export function translate(
  catalog: TranslationCatalog,
  key: string,
  values: MessageValues = {}
): string {
  const message = catalog.messages[key];

  if (message === undefined) {
    return key;
  }

  return message.replace(
    /\{([a-zA-Z][a-zA-Z0-9_]*)\}/g,
    (placeholder, name: string) => {
      const value = values[name];
      return value === undefined ? placeholder : String(value);
    }
  );
}

export function createCatalog(
  locale: string,
  messages: MessageDictionary
): TranslationCatalog {
  return {
    locale: normalizeLocale(locale),
    messages
  };
}