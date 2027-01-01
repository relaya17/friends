import { Button } from "@mui/material";
import {
  supportedLocales,
  type SupportedLocaleCode
} from "@friends/localization";

const nextLocale: Record<SupportedLocaleCode, SupportedLocaleCode> = {
  en: "he",
  he: "ar",
  ar: "en"
};

export default function LanguageSwitcher({
  locale,
  label,
  onChange
}: {
  readonly locale: SupportedLocaleCode;
  readonly label: string;
  readonly onChange: (locale: SupportedLocaleCode) => void;
}) {
  const next = nextLocale[locale];
  const nextName = supportedLocales.find(({ code }) => code === next)?.name;

  return (
    <Button
      onClick={() => onChange(next)}
      color="inherit"
      aria-label={label}
      sx={{ fontWeight: 700, minWidth: 65 }}
    >
      {nextName ?? next}
    </Button>
  );
}
