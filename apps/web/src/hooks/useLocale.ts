import { useEffect, useState } from "react";
import {
  DEFAULT_LOCALE,
  resolveDirection,
  resolveLocale,
  type SupportedLocaleCode
} from "@friends/localization";

export function useLocale() {
  const [locale, setLocaleState] =
    useState<SupportedLocaleCode>(DEFAULT_LOCALE);
  const direction = resolveDirection(locale);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = direction;
  }, [direction, locale]);

  function setLocale(requestedLocale: SupportedLocaleCode) {
    setLocaleState(resolveLocale(requestedLocale));
  }

  return { locale, direction, setLocale };
}
