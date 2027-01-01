import { useState } from "react";
import { useLocale } from "../hooks/useLocale";
import AuthDialog from "../features/auth/AuthDialog";
import CategoryPage from "../features/home/CategoryPage";
import HomePage from "../features/home/HomePage";
import { useSiteRoute } from "../features/home/useSiteRoute";
import AppProviders from "./AppProviders";

export default function App() {
  const { locale, direction, setLocale } = useLocale();
  const route = useSiteRoute();
  const [authOpen, setAuthOpen] = useState(false);

  return (
    <AppProviders direction={direction}>
      {route.type === "home" ? (
        <HomePage
          locale={locale}
          direction={direction}
          onLocaleChange={setLocale}
          onOpenAuth={() => setAuthOpen(true)}
        />
      ) : (
        <CategoryPage
          category={route.category}
          locale={locale}
          direction={direction}
          onLocaleChange={setLocale}
          onOpenAuth={() => setAuthOpen(true)}
        />
      )}
      <AuthDialog
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        locale={locale}
      />
    </AppProviders>
  );
}
