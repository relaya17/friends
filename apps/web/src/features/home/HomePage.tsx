import type {
  SupportedLocaleCode,
  TextDirection
} from "@friends/localization";
import HeroSection from "./components/HeroSection";
import { HomeContent } from "./components/HomeSections";
import SiteLayout from "./components/SiteLayout";
import { homeTranslations } from "./translations";

type HomePageProps = {
  readonly locale: SupportedLocaleCode;
  readonly direction: TextDirection;
  readonly onLocaleChange: (locale: SupportedLocaleCode) => void;
  readonly onOpenAuth: () => void;
};

export default function HomePage({
  locale,
  direction,
  onLocaleChange,
  onOpenAuth
}: HomePageProps) {
  const copy = homeTranslations[locale];

  return (
    <SiteLayout
      copy={copy}
      direction={direction}
      locale={locale}
      onLocaleChange={onLocaleChange}
      onOpenAuth={onOpenAuth}
    >
      <main id="main-content" tabIndex={-1} style={{ scrollMarginTop: 88 }}>
        <HeroSection copy={copy} />
        <HomeContent copy={copy} />
      </main>
    </SiteLayout>
  );
}
