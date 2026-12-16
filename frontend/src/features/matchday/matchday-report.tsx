import { TeamRanking } from "../../components/team-scores";
import { OverviewPlayerTable } from "../../components/player-ranking";
import { ResourcePanel } from "../../components/resource-panel";
import { OverviewBestEleven } from "../../components/best-eleven-card";
import { EntityLink } from "../../components/entity-link";
import { useCallback } from "react";
import { PlayerPortrait, positionName } from "../../components/player-identity";
import { useResource } from "../../hooks/use-resource";
import { api } from "../../lib/data/api";
import type { Filters } from "../../lib/navigation/scope";
import type { Dashboard, Player } from "../../types/models";
import { formatCardCounts } from "../../utils/format";

export function MatchdayReport({ filters, round, onTeam, onPlayer }: { filters: Filters; round: number; onTeam: (id: string) => void; onPlayer: (id: string) => void }) {
  const resource = useResource(useCallback(
    (signal: AbortSignal) => api.dashboard(new URLSearchParams({ league: filters.league, season: filters.season, round: String(round) }), signal),
    [filters.league, filters.season, round],
  ));
  return <section className="tabelle-block matchday-report">
    <div className="section-copy"><p className="fui-kicker">Spieltag {round} · Noten und Ranglisten</p><h2>Spieltag kompakt</h2></div>
    <div className="report-top">
      <ResourcePanel resource={resource} label="Spieltag-Wertungen">{dashboard => <ReportData dashboard={dashboard} round={round} onPlayer={onPlayer} section="side" />}</ResourcePanel>
      <OverviewBestEleven league={filters.league} season={filters.season} round={round} scope="matchday" onPlayer={onPlayer} />
    </div>
    <ResourcePanel resource={resource} label="Spieltagsranglisten">{dashboard => (
      <div className="day-rankings">
        <article className="dashboard-card rank-list">
          <header><h3>Spieltagsrangliste</h3><span>Managerpunkte · Spieltag {round}</span></header>
          <OverviewPlayerTable players={dashboard.matchdayLeaderboards.overall} metric="points" scope="matchday" onPlayer={onPlayer} />
        </article>
        <article className="dashboard-card rank-list team-pulse-card">
          <header><h3>Mannschaftswertung</h3><span>Managerpunkte · Spieltag {round}</span></header>
          <TeamRanking expanded teams={dashboard.matchdayTeams} matchday={round} scope="matchday" onTeam={onTeam} />
        </article>
      </div>
    )}</ResourcePanel>
    <ResourcePanel resource={resource} label="Spieltag-Statistiken">{dashboard => <ReportData dashboard={dashboard} round={round} onPlayer={onPlayer} section="lists" />}</ResourcePanel>
  </section>;
}

function ReportData({ dashboard, round, onPlayer, section }: { dashboard: Dashboard; round: number; onPlayer: (id: string) => void; section: "side" | "lists" }) {
  const day = dashboard.matchdayLeaderboards;
  const spotlight = day.grades[0];
  const graded = day.grades;
  const keepers = graded.filter((player) => player.position === "GK").slice(0, 8);
  const outfield = graded.filter((player) => player.position !== "GK").slice(0, 8);
  const scorers = [...new Map([...day.goals, ...day.assists].map((player) => [player.id, player])).values()]
    .sort((left, right) => right.roundGoals + right.roundAssists - (left.roundGoals + left.roundAssists) || right.roundGoals - left.roundGoals || left.name.localeCompare(right.name, "de"))
    .slice(0, 8);
  const sentOff = day.cardDeductions.filter(player => player.roundRedCards || player.roundYellowRedCards);
  return (
    <>
        {section === "side" && <div className="report-side">
          {spotlight && <div className="report-spotlight" onClick={() => onPlayer(spotlight.id)}>
            <span className="fui-kicker">Spieler des Tages</span>
            <PlayerPortrait name={spotlight.name} url={spotlight.photoUrl} teamCode={spotlight.teamCode} teamLogoUrl={spotlight.logoUrl} large />
            <strong><EntityLink kind="player" id={spotlight.id}>{spotlight.name}</EntityLink></strong>
            <small><EntityLink kind="team" id={spotlight.teamId}>{spotlight.team}</EntityLink> · {positionName[spotlight.position]}</small>
            <dl>
              <div><dt>Note</dt><dd>{spotlight.roundGrade?.toLocaleString("de-DE", { minimumFractionDigits: 1, maximumFractionDigits: 2 }) ?? "—"}</dd></div>
              <div><dt>Punkte</dt><dd>{spotlight.roundPoints}</dd></div>
              <div><dt>Tore</dt><dd>{spotlight.roundGoals}</dd></div>
              <div><dt>Vorl.</dt><dd>{spotlight.roundAssists}</dd></div>
            </dl>
          </div>}
          <div className="report-cards">
            <span className="fui-kicker">Platzverweise · Spieltag {round}</span>
            {sentOff.length ? <ol>{sentOff.map((player) => <li key={player.id}><div className="entity-row" onClick={() => onPlayer(player.id)}><strong><EntityLink kind="player" id={player.id}>{player.name}</EntityLink></strong><small><EntityLink kind="team" id={player.teamId}>{player.team}</EntityLink> · {formatCardCounts(player.roundRedCards, player.roundYellowRedCards)}</small></div></li>)}</ol> : <p>niemand</p>}
          </div>
        </div>}
      {section === "lists" && <div className="report-lists">
        <RankList title="Torschützen" note="Tore am Spieltag" rows={day.goals.slice(0, 8).map((player) => ({ player, value: String(player.roundGoals), extra: "" }))} onPlayer={onPlayer} />
        <RankList title="Scorer" note="Tore + Vorlagen" rows={scorers.map((player) => ({ player, value: String(player.roundGoals + player.roundAssists), extra: `${player.roundGoals}+${player.roundAssists}` }))} onPlayer={onPlayer} />
        <RankList title="Top-Torhüter" note="Note am Spieltag" rows={keepers.map((player) => ({ player, value: player.roundGrade!.toFixed(2).replace(".", ","), extra: `${player.roundPoints} Pkt.` }))} onPlayer={onPlayer} />
        <RankList title="Top-Feldspieler" note="Note am Spieltag" rows={outfield.map((player) => ({ player, value: player.roundGrade!.toFixed(2).replace(".", ","), extra: `${player.roundPoints} Pkt.` }))} onPlayer={onPlayer} />
      </div>}
    </>
  );
}

function RankList({ title, note, rows, onPlayer }: { title: string; note: string; rows: { player: Player; value: string; extra: string }[]; onPlayer: (id: string) => void }) {
  return (
    <article className="rank-list dashboard-card">
      <header><h3>{title}</h3><span>{note}</span></header>
      {rows.length ? <ol>{rows.map(({ player, value, extra }, index) => (
        <li key={player.id}><div className="entity-row" onClick={() => onPlayer(player.id)}>
          <span className="rank">{index + 1}</span>
          <PlayerPortrait name={player.name} url={player.photoUrl} teamCode={player.teamCode} teamLogoUrl={player.logoUrl} />
          <span className="player-identity"><strong><EntityLink kind="player" id={player.id}>{player.name}</EntityLink></strong><small><EntityLink kind="team" id={player.teamId}>{player.team}</EntityLink></small></span>
          <span className="rank-list-value"><b>{value}</b><small>{extra}</small></span>
        </div></li>
      ))}</ol> : <p className="rank-list-empty">Noch keine Einträge.</p>}
    </article>
  );
}
