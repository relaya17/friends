import { useEffect, useState } from "react";
import { resolveSiteRoute } from "./routes";

export function useSiteRoute() {
  const [hash, setHash] = useState(() => window.location.hash);
  const route = resolveSiteRoute(hash);

  useEffect(() => {
    const handleHashChange = () => setHash(window.location.hash);
    window.addEventListener("hashchange", handleHashChange);

    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  useEffect(() => {
    if (route.type === "category") {
      if (window.scrollY > 0) {
        window.scrollTo({ top: 0, behavior: "auto" });
      }
      return;
    }

    if (hash === "#home" && window.scrollY > 0) {
      window.scrollTo({ top: 0, behavior: "auto" });
      return;
    }

    const anchor = hash.startsWith("#") ? hash.slice(1) : "";
    const target = anchor ? document.getElementById(anchor) : null;

    if (target && typeof target.scrollIntoView === "function") {
      target.scrollIntoView({ behavior: "auto", block: "start" });
    }
  }, [hash, route.type]);

  return route;
}
