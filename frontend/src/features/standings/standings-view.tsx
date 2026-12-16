import { ResourcePanel } from "../../components/resource-panel";
import { useCallback } from "react";
import { Empty, ErrorState } from "../../components/feedback";
import { PageHeader } from "../../components/page-controls";
import { ScopeControls } from "../../components/scope-controls";
import { useResource } from "../../hooks/use-resource";
import { api } from "../../lib/data/api";
import type { Filters } from "../../lib/navigation/scope";
import type { Catalog } from "../../types/models";
import { BumpChartCard } from "./bump-chart";
import { CrossTableCard } from "./cross-table";
import { FormTableCard } from "./form-table";
import { Overview } from "./overview";
import { leagueZones } from "./zones";

export function StandingsView({ detailed, filters, leagues, seasons, onFilter, onTeam, onMatch }: { detailed: boolean; filters: Filters; leagues: Catalog["leagues"]; seasons: Catalog["seasons"]; onFilter: (key: keyof Filters, value: string) => void; onTeam: (id: string) => void; onMatch: (id: string) => void }) {
  const selectedSeason = seasons.find((season) => String(season.startYear) === filters.season);
  const maximumRound = Math.max(1, selectedSeason?.latestRound ?? 0);
  const round = Math.min(maximumRound, Math.max(1, Number(filters.round) || 1));
  const leagueName = leagues.find((league) => league.code === filters.league)?.name ?? "Bundesliga";

  const dashboard = useCallback(
    (signal: AbortSignal) => api.dashboard(new URLSearchParams({ league: filters.league, season: filters.season, round: String(round) }), signal),
    [filters.league, filters.season, round],
  );
  const playerResource = useResource(detailed ? null : dashboard);
  const standingsResource = useResource(useCallback(
    (signal: AbortSignal) => api.standings(new URLSearchParams({ league: filters.league, season: filters.season, round: String(round) }), signal),
    [filters.league, filters.season, round],
  ));

  return (
    <div className="tabelle-view">
      <PageHeader eyebrow={`${leagueName} · ${selectedSeason?.displayName ?? "Gewählte Saison"}`} title={detailed ? "Ligatabelle" : "Überblick"} description={`Stand nach Spieltag ${round}`} controls={<ScopeControls fields={[
        { label: "Liga", value: filters.league, options: leagues.map((league) => ({ value: league.code, label: league.name })), onChange: (value) => onFilter("league", value) },
        { label: "Saison", value: filters.season, options: [...seasons].reverse().map((season) => ({ value: String(season.startYear), label: season.displayName })), onChange: (value) => onFilter("season", value) },
        { label: "Spieltag", value: String(round), options: Array.from({ length: maximumRound }, (_, index) => ({ value: String(index + 1), label: `Spieltag ${index + 1}` })), onChange: (value) => onFilter("round", value) },
      ]} />} />
      <ResourcePanel resource={standingsResource} label="Tabellen und Saisonverlauf">{standings => standings.context.playedMatchCount < 1
        ? <section className="detail-section"><Empty message="Für diese Auswahl liegen noch keine gespielten Partien vor." /></section>
        : !detailed ? <Overview leaderboards={playerResource.data?.leaderboards ?? null} standings={standings} onTeam={onTeam} onMatch={onMatch} /> : <div className="tabelle-view">
          <FormTableCard standings={standings} league={filters.league} onTeam={onTeam} onMatch={onMatch} />
          <BumpChartCard standings={standings} onTeam={onTeam} zones={leagueZones[filters.league] ?? []} />
          <CrossTableCard standings={standings} onTeam={onTeam} onMatch={onMatch} />
        </div>}
      </ResourcePanel>
      {!detailed && playerResource.error && <ErrorState message={playerResource.error} />}
    </div>
  );
}
