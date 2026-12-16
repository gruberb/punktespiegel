import assert from "node:assert/strict";
import test from "node:test";
import { routeLocation, hrefForView, pathForView, playerColumnsFromLocation, viewFromPathname } from "./routes.ts";

test("maps primary views to stable clean paths", () => {
  assert.equal(pathForView("teams"), "/mannschaften");
  assert.equal(pathForView("players"), "/spieler");
  assert.equal(pathForView("methodology"), "/daten-methodik");
});

test("reads clean paths with or without a trailing slash", () => {
  assert.equal(viewFromPathname("/spieler", null, null), "players");
  assert.equal(viewFromPathname("/spieler/", null, null), "players");
  assert.equal(viewFromPathname("/tabelle", null, null), "table");
  assert.equal(viewFromPathname("/unknown", null, null), null);
});

test("opens former Topspieler links in the combined player's history columns", () => {
  for (const path of ["/topspieler", "/topspieler/"]) {
    assert.equal(viewFromPathname(path, null, null), "players");
    assert.equal(playerColumnsFromLocation(path, new URLSearchParams()), "history");
  }
  assert.equal(playerColumnsFromLocation("/", new URLSearchParams("view=top")), "history");
  assert.equal(playerColumnsFromLocation("/spieler", new URLSearchParams("columns=history")), "history");
  assert.equal(playerColumnsFromLocation("/spieler", new URLSearchParams("columns=unknown")), "season");
  assert.equal(hrefForView("players", new URLSearchParams({ league: "0002", season: "2026", columns: "history" })), "/spieler/?league=0002&season=2026&columns=history");
});

test("keeps resolving the retired Historie path to Wertungen", () => {
  assert.equal(viewFromPathname("/historie", null, null), "table");
  assert.equal(viewFromPathname("/historie/", null, null), "table");
  assert.equal(pathForView("table"), "/wertungen");
});

test("keeps resolving the retired Fantasy-Team path to the Mannschaften", () => {
  assert.equal(viewFromPathname("/fantasy-team", null, null), "teams");
  assert.equal(viewFromPathname("/fantasy-team/", null, null), "teams");
});

test("uses the shared collection path for player and team details", () => {
  assert.equal(viewFromPathname("/spieler", null, null), "players");
  assert.equal(viewFromPathname("/spieler", "pl-1", null), "player");
  assert.equal(viewFromPathname("/mannschaften", null, "tm-1"), "team");
});

test("builds a clean href with filter parameters", () => {
  assert.equal(
    hrefForView("teams", new URLSearchParams({ league: "0002", season: "2026" })),
    "/mannschaften/?league=0002&season=2026",
  );
});

test("opens the match report on its own path", () => {
  assert.equal(pathForView("match"), "/spiel");
  assert.equal(viewFromPathname("/spiel", null, null), "match");
  assert.equal(hrefForView("match", new URLSearchParams({ league: "0001", season: "2026", match: "mt-1" })), "/spiel/mt-1/?league=0001&season=2026");
});

test("gives the matchday report its own path", () => {
  assert.equal(pathForView("matchday"), "/spieltag");
  assert.equal(viewFromPathname("/spieltag/", null, null), "matchday");
});

test("detail routes round-trip the ID and selected round without changing the caller's parameters", () => {
  for (const kind of ["player", "team", "match"] as const) {
    const params = new URLSearchParams({ [kind]: "id-123", round: "12" });
    const url = new URL(hrefForView(kind, params), "https://example.org");
    assert.equal(url.pathname, `${pathForView(kind)}/id-123/`);
    assert.equal(url.search, "?round=12");
    const result = routeLocation(url);
    assert.equal(result.params.get(kind), "id-123");
    assert.equal(result.params.get("round"), "12");
    assert.equal(viewFromPathname(result.pathname, result.params.get("player"), result.params.get("team")), kind);
  }
  assert.equal(routeLocation({ pathname: "/spiel", search: "?match=old" }).params.get("match"), "old");
  assert.equal(routeLocation({ pathname: "/spiel/x%2Fy", search: "" }).params.has("match"), false);
  assert.equal(viewFromPathname("/ligatabelle", null, null), "standings");
  assert.equal(viewFromPathname("/wertungen", null, null), "table");
});
