export const homeAnchors = {
  home: "home",
  explore: "explore",
  parents: "parents",
  footer: "footer"
} as const;

export const primaryNavigation = [
  { key: "home", href: `#${homeAnchors.home}` },
  { key: "music", href: "#music" },
  { key: "videos", href: "#videos" },
  { key: "stories", href: "#stories" },
  { key: "games", href: "#games" },
  { key: "sleep", href: "#sleep" }
] as const;

export type HomeNavigationKey = (typeof primaryNavigation)[number]["key"];

export const homeCategories = [
  { key: "music", href: "#music", icon: "🎵" },
  { key: "videos", href: "#videos", icon: "🎬" },
  { key: "stories", href: "#stories", icon: "📖" },
  { key: "games", href: "#games", icon: "🎮" },
  { key: "sleep", href: "#sleep", icon: "🌙" },
  { key: "play", href: "#play", icon: "🎹" }
] as const;

export type HomeCategoryKey = (typeof homeCategories)[number]["key"];

export type SiteRoute =
  | { readonly type: "home" }
  | { readonly type: "category"; readonly category: HomeCategoryKey };

export function isHomeCategoryKey(value: string): value is HomeCategoryKey {
  return homeCategories.some(({ key }) => key === value);
}

export function resolveSiteRoute(hash: string): SiteRoute {
  const route = hash.startsWith("#/")
    ? hash.slice(2)
    : hash.startsWith("#")
      ? hash.slice(1)
      : "";

  return isHomeCategoryKey(route)
    ? { type: "category", category: route }
    : { type: "home" };
}

export function getHomeCategory(category: HomeCategoryKey) {
  const definition = homeCategories.find((item) => item.key === category);

  if (!definition) {
    throw new Error(`Unknown FRIENDS category route: ${category}`);
  }

  return definition;
}
