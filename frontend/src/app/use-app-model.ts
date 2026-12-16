import { useEffect, useRef, useState } from "react";
import { useResource } from "../hooks/use-resource";
import { api } from "../lib/data/api";
import { initialAvailableRound, latestAvailableRound, latestImportedRound, latestPlayedSeason } from "../lib/data/rounds";
import type { PlayerColumns } from "../lib/navigation/routes";
import { hrefForView, routeLocation, playerColumnsFromLocation } from "../lib/navigation/routes";
import type { Filters, InfoView, NavView, View } from "../lib/navigation/scope";
import { isInfoView } from "../lib/navigation/scope";
import { initialFilters, initialView, playerSeasonMembership, requestedInitialRound, seasonsForLeague, seasonsForPlayer, seasonsForTeam, viewBackLabel } from "./navigation";
import { nav } from "./navigation-items";
import { usePageMetadata } from "./use-page-metadata";

export function useAppModel() {
  const { data: catalog, error: catalogError } = useResource(api.catalog);
  const [filters, setFilters] = useState(initialFilters);
  const [view, setViewState] = useState<View>(initialView);
  const [playerColumns, setPlayerColumns] = useState<PlayerColumns>(() => playerColumnsFromLocation(window.location.pathname, new URLSearchParams(window.location.search)));
  const [playerId, setPlayerId] = useState<string | null>(() => routeLocation(window.location).params.get("player"));
  const [teamId, setTeamId] = useState<string | null>(() => routeLocation(window.location).params.get("team"));
  const [matchId, setMatchId] = useState<string | null>(() => routeLocation(window.location).params.get("match"));
  const detailId = view === "player" ? playerId : view === "team" ? teamId : matchId;
  const [previousView, setPreviousView] = useState<View | null>(() => history.state?.previousView ?? null);
  const [overviewScope, setScope] = useState<"through" | "matchday">(() => routeLocation(window.location).params.get("scope") === "matchday" ? "matchday" : "through");
  const navigationToken = useRef(0);
  const initialSeasonRequest = useRef(routeLocation(window.location).params.get("season"));
  const initialRoundRequest = useRef(requestedInitialRound());
  const initialSelectionResolved = useRef(false);

  useEffect(() => {
    function restore(event: PopStateEvent) {
      const { pathname, params } = routeLocation(window.location);
      setViewState(initialView());
      setFilters(event.state?.filters ?? initialFilters());
      setPlayerId(params.get("player"));
      setTeamId(params.get("team"));
      setMatchId(params.get("match"));
      setPlayerColumns(playerColumnsFromLocation(pathname, params));
      setScope(params.get("scope") === "matchday" ? "matchday" : "through");
      setPreviousView(event.state?.previousView ?? null);
      restoreScrollPosition(event.state?.scrollY ?? 0);
    }
    const original = history.scrollRestoration;
    history.scrollRestoration = "manual";
    window.addEventListener("popstate", restore);
    return () => {
      window.removeEventListener("popstate", restore);
      history.scrollRestoration = original;
    };
  }, []);

  const seasons = seasonsForLeague(catalog, filters.league);
  const teamSeasons = seasonsForTeam(catalog, teamId);
  const playerSeasons = seasonsForPlayer(catalog, playerId);
  const playerSeasonCandidates = catalog?.seasons.filter((season) => playerId && playerSeasonMembership(season, playerId)) ?? [];
  const newestSeason = seasons[0];
  const latestPublishedSeason = latestPlayedSeason(seasons);
  const requestedSeason = seasons.find((season) => String(season.startYear) === filters.season);
  const selectedTeamSeason = teamSeasons.find((season) => String(season.startYear) === filters.season) ?? teamSeasons[0];
  const selectedPlayerSeason = playerSeasonCandidates.find((season) => season.leagueCode === filters.league && String(season.startYear) === filters.season)
    ?? playerSeasons.find((season) => String(season.startYear) === filters.season)
    ?? playerSeasons[0];
  const selectedSeason = view === "team" ? selectedTeamSeason : view === "player" ? selectedPlayerSeason : requestedSeason ?? latestPublishedSeason;
  const latestRound = selectedSeason ? latestImportedRound(selectedSeason) : 0;
  const hasSeasonPoints = latestRound > 0;
  const hasPreviousSeason = Boolean(selectedSeason && catalog?.seasons.some((season) => season.startYear === selectedSeason.startYear - 1));
  const overviewRound = Math.min(Math.max(1, Number(filters.round) || 1), Math.max(1, latestRound));

  usePageMetadata({ catalog, filters, matchId, playerId, teamId, view, seasonName: selectedSeason?.displayName });

  useEffect(() => {
    if (initialSelectionResolved.current) return;
    const useLatestPlayedSeason = initialSeasonRequest.current === null
      && view !== "players"
      && view !== "team"
      && view !== "player"
      && !isInfoView(view);
    const initialSeason = initialSeasonRequest.current === null && view === "players"
      ? newestSeason
      : useLatestPlayedSeason ? latestPublishedSeason : selectedSeason;
    if (!initialSeason) return;
    initialSelectionResolved.current = true;
    const season = String(initialSeason.startYear);
    const round = String(initialAvailableRound(initialSeason, initialRoundRequest.current));

    const next = { ...filters, season, round };
    setFilters(next);
    replaceUrl(next, view, detailId);
  }, [latestPublishedSeason?.id, newestSeason?.id, selectedSeason?.id]);

  useEffect(() => {
    if (view !== "team" || !teamId || !selectedTeamSeason) return;
    const season = String(selectedTeamSeason.startYear);
    if (filters.league === selectedTeamSeason.leagueCode && filters.season === season) return;
    const next = {
      ...filters,
      league: selectedTeamSeason.leagueCode,
      season,
      round: String(Math.max(1, selectedTeamSeason.latestRound)),
    };
    setFilters(next);
    replaceUrl(next, "team", teamId);
  }, [view, teamId, filters.league, filters.season, selectedTeamSeason?.id, selectedTeamSeason?.latestRound]);

  useEffect(() => {
    if (view !== "player" || !playerId || !selectedPlayerSeason) return;
    const season = String(selectedPlayerSeason.startYear);
    if (filters.league === selectedPlayerSeason.leagueCode && filters.season === season) return;
    const next = {
      ...filters,
      league: selectedPlayerSeason.leagueCode,
      season,
      round: String(Math.max(1, selectedPlayerSeason.latestRound)),
    };
    setFilters(next);
    replaceUrl(next, "player", playerId);
  }, [view, playerId, filters.league, filters.season, selectedPlayerSeason?.id, selectedPlayerSeason?.latestRound]);

  function navigate(nextFilters: Filters, nextView: View, options?: RouteOptions) {
    const href = urlFor(nextFilters, nextView, options);
    if (href === window.location.pathname + window.location.search) return;
    history.replaceState({ ...history.state, filters, scrollY: window.scrollY }, "");
    history.pushState({ previousView: view, filters: nextFilters }, "", href);
    setPreviousView(view);
  }

  type RouteOptions = { id?: string | null; columns?: PlayerColumns; scope?: "through" | "matchday" };

  function replaceUrl(nextFilters: Filters, nextView: View, id: string | null) {
    history.replaceState({ ...history.state, filters: nextFilters }, "", urlFor(nextFilters, nextView, { id }));
  }

  function urlFor(nextFilters: Filters, nextView: View, { id, columns = playerColumns, scope = overviewScope }: RouteOptions = {}) {
    const params = isInfoView(nextView) ? new URLSearchParams() : new URLSearchParams(nextFilters);
    if (nextView === "players" && columns === "history") params.set("columns", "history");
    if (id && (nextView === "player" || nextView === "team" || nextView === "match")) params.set(nextView, id);
    if (nextView === "table" && scope === "matchday") params.set("scope", scope);
    return hrefForView(nextView, params);
  }

  function setOverviewScope(scope: "through" | "matchday") {
    setScope(scope);
    navigate(filters, "table", { scope });
  }

  function updatePlayerColumns(columns: PlayerColumns) {
    setPlayerColumns(columns);
    navigate(filters, "players", { columns });
  }

  function scrollToTop() {
    navigationToken.current += 1;
    window.scrollTo({ top: 0 });
  }

  function restoreScrollPosition(top: number) {
    const token = ++navigationToken.current;
    const attempt = (remaining: number) => {
      if (navigationToken.current !== token) return;
      const available = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      if (available >= top || remaining <= 0) {
        window.scrollTo({ top: Math.min(top, available) });
        return;
      }
      window.requestAnimationFrame(() => attempt(remaining - 1));
    };
    window.requestAnimationFrame(() => attempt(180));
  }

  function updateFilter(key: keyof Filters, value: string) {
    const next = { ...filters, [key]: value };
    if (key === "league") {
      const available = seasonsForLeague(catalog, value);
      const defaultSeason = view === "players" ? available[0] : latestPlayedSeason(available);
      if (defaultSeason) next.season = String(defaultSeason.startYear);
    }
    const season = catalog?.seasons.find((item) => item.leagueCode === next.league && String(item.startYear) === next.season);
    if (season) next.round = key === "league" || key === "season"
      ? String(latestAvailableRound(season))
      : String(Math.min(Number(next.round), season.roundCount));
    setFilters(next);
    navigate(next, view, { id: detailId });
  }

  function updateTeamSeason(value: string) {
    const season = teamSeasons.find((item) => String(item.startYear) === value);
    if (!season || !teamId) return;
    const next = {
      ...filters,
      league: season.leagueCode,
      season: String(season.startYear),
      round: String(Math.max(1, season.latestRound)),
    };
    setFilters(next);
    navigate(next, "team", { id: teamId });
  }

  function updatePlayerSeason(value: string) {
    const season = playerSeasons.find((item) => String(item.startYear) === value);
    if (!season || !playerId) return;
    const next = {
      ...filters,
      league: season.leagueCode,
      season: String(season.startYear),
      round: String(Math.max(1, season.latestRound)),
    };
    setFilters(next);
    navigate(next, "player", { id: playerId });
  }

  function setView(next: NavView) {
    const fallback = requestedSeason && latestImportedRound(requestedSeason) === 0 && latestPublishedSeason;
    const nextFilters = fallback && ["table", "overview", "standings", "matchday"].includes(next)
      ? { ...filters, season: String(fallback.startYear), round: String(latestAvailableRound(fallback)) }
      : filters;
    if (nextFilters !== filters) setFilters(nextFilters);
    setViewState(next);
    setPlayerId(null);
    setTeamId(null);
    setMatchId(null);
    navigate(nextFilters, next);
    scrollToTop();
  }

  function openPlayer(id: string) {
    setMatchId(null);
    setPlayerId(id);
    setTeamId(null);
    setViewState("player");
    navigate(filters, "player", { id });
    scrollToTop();
  }

  function openMatch(id: string) {
    setPlayerId(null);
    setTeamId(null);
    setMatchId(id);
    setViewState("match");
    navigate(filters, "match", { id });
    scrollToTop();
  }

  function openTeam(id: string) {
    setMatchId(null);
    setPlayerId(null);
    setTeamId(id);
    setViewState("team");
    navigate(filters, "team", { id });
    scrollToTop();
  }

  function goBack(fallback: NavView) {
    if (previousView) history.back();
    else setView(fallback);
  }

  const infoTitle: Record<InfoView, string> = {
    about: "Über Punktespiegel",
    methodology: "Daten & Methodik",
    sources: "Quellen",
    faq: "Häufige Fragen",
  };
  const title = isInfoView(view) ? infoTitle[view] : view === "overview" ? "Überblick" : view === "player" ? "Spielerprofil" : view === "team" ? "Mannschaftsprofil" : view === "match" ? "Spielbericht" : nav.find((item) => item.id === view)?.label;
  const description = view === "table"
    ? latestRound > 0
      ? overviewScope === "matchday" ? `Nur Spieltag ${overviewRound}` : `Kumuliert bis Spieltag ${overviewRound}`
      : "Noch ohne abgeschlossenen Spieltag"
    : view === "teams"
      ? "Gesamte Saison"
      : view === "players"
        ? latestRound > 0
          ? `Kumuliert bis Spieltag ${latestRound}`
          : "Saisonkader vor dem ersten Spieltag"
      : view === "team"
        ? "Kader und Saisonverlauf"
      : view === "overview"
        ? "Tabellenstand, Verlauf und Form"
        : `${selectedSeason?.displayName ?? "Gewählte Saison"} · Spieltag ${filters.round}`;
  const navActive: NavView | null = isInfoView(view) ? null : view === "player" ? "players" : view === "team" ? "teams" : view === "match" ? "matchday" : view;
  const backLabel = previousView ? `Zurück ${viewBackLabel(previousView)}` : view === "team" ? "Zurück zu den Mannschaften" : view === "match" ? "Zurück zum Überblick" : "Zurück zu den Spielern";
  return {
    view, navActive, setView, filters, title,
    description, catalog, updateFilter, selectedTeamSeason, teamSeasons,
    updateTeamSeason, selectedPlayerSeason, playerSeasons, updatePlayerSeason, seasons,
    latestRound, overviewScope, setOverviewScope, overviewRound, catalogError,
    selectedSeason, openPlayer, openTeam, hasSeasonPoints, hasPreviousSeason,
    playerColumns, updatePlayerColumns, playerId, backLabel,
    goBack, teamId, openMatch, matchId,
  };
}
