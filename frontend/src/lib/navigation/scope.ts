import type { RouteView } from "./routes";
import { hrefForView } from "./routes";

export type InfoView = "about" | "methodology" | "sources" | "faq";

export type View = RouteView;

export type NavView = Exclude<View, "player" | "team" | "match">;

export type Filters = { league: string; season: string; round: string };

export const infoViews: InfoView[] = ["about", "methodology", "sources", "faq"];

export function isInfoView(view: View): view is InfoView {
  return infoViews.includes(view as InfoView);
}

export function viewHref(view: NavView, filters: Filters) {
  const params = isInfoView(view) ? new URLSearchParams() : new URLSearchParams(filters);
  return hrefForView(view, params);
}
