export type RouteView =
  | "standings"
  | "overview"
  | "matchday"
  | "table"
  | "players"
  | "player"
  | "teams"
  | "team"
  | "match"
  | "about"
  | "methodology"
  | "sources"
  | "faq";

const routePaths: Record<RouteView, string> = {
  overview: "/",
  matchday: "/spieltag",
  standings: "/ligatabelle",
  table: "/wertungen",
  players: "/spieler",
  player: "/spieler",
  teams: "/mannschaften",
  team: "/mannschaften",
  match: "/spiel",
  about: "/ueber",
  methodology: "/daten-methodik",
  sources: "/quellen",
  faq: "/faq",
};

// The Historie page was folded into the Wertungen, Spieler and Überblick views;
// old links and the crawled /historie path keep resolving to the Wertungen page.
// The Fantasy-Team page was removed with the shift to a stats-first product;
// its crawled path resolves to the Mannschaften overview.
// Topspieler now uses the history columns of the shared Spieler table.
const legacyPaths: Record<string, RouteView> = {
  "/tabelle": "table",
  "/topspieler": "players",
  "/historie": "table",
  "/fantasy-team": "teams",
};

function normalizedPathname(pathname: string) {
  const normalized = `/${pathname.split("/").filter(Boolean).join("/")}`;
  return normalized === "/" ? normalized : normalized.replace(/\/$/, "");
}

export function pathForView(view: RouteView) {
  return routePaths[view];
}

export function hrefForView(view: RouteView, params: URLSearchParams) {
  const query = new URLSearchParams(params);
  let path = pathForView(view);
  if (view === "player" || view === "team" || view === "match") {
    const id = query.get(view);
    if (id) path += `/${encodeURIComponent(id)}`;
    query.delete(view);
  }
  // Directory redirects on static hosts discard history.state on reload.
  if (path !== "/") path += "/";
  return query.size ? `${path}?${query}` : path;
}

export function validDetailId(id: unknown): id is string {
  return typeof id === "string" && /^[a-zA-Z0-9_-]+$/.test(id);
}

export function routeLocation({ pathname, search }: Pick<Location, "pathname" | "search">) {
  const params = new URLSearchParams(search);
  const parts = normalizedPathname(pathname).split("/");
  if (parts.length === 3) {
    for (const kind of ["team", "match", "player"] as const) {
      if (pathForView(kind) === `/${parts[1]}` && validDetailId(parts[2])) {
        params.set(kind, parts[2]);
        return { pathname: pathForView(kind), params };
      }
    }
  }
  return { pathname, params };
}

export function viewFromPathname(pathname: string, playerId: string | null, teamId: string | null): RouteView | null {
  const normalized = normalizedPathname(pathname);
  if (normalized === "/") return "overview";
  if (normalized === "/spieler") return playerId ? "player" : "players";
  if (normalized === "/mannschaften") return teamId ? "team" : "teams";
  if (legacyPaths[normalized]) return legacyPaths[normalized];
  return (Object.entries(routePaths) as [RouteView, string][])
    .find(([view, path]) => view !== "player" && view !== "team" && path === normalized)?.[0] ?? null;
}

export type PlayerColumns = "season" | "history";

export function playerColumnsFromLocation(pathname: string, params: URLSearchParams): PlayerColumns {
  return normalizedPathname(pathname) === "/topspieler" || params.get("view") === "top" || params.get("columns") === "history"
    ? "history"
    : "season";
}
