import { FormChips, LogoTile } from "@gruberb/fun-ui";
import { EntityLink } from "../../components/entity-link";
import { PlayerPortrait } from "../../components/player-identity";
import type { Dashboard, LeagueStandings, LeagueTableRow, Player } from "../../types/models";
import { CompactTable, FormEntryChip } from "./form-table";
import { InsightTile } from "../../components/insights";
import { zoneForRank } from "./zones";

const seasonUnits = {
  observedPoints: ["Pkt.", "Pkt."], goals: ["Tor", "Tore"],
  assists: ["Vorl.", "Vorl."], cleanSheets: ["Spiel", "Spiele"],
};

function PlayerCard({ title, players, metric }: {
  title: string; players: Player[]; metric: keyof typeof seasonUnits;
}) {
  return <InsightTile title={title} category="Saison" shape={metric === "goals" ? "boot" : "ball"}>
    {!players.length && <p className="insight-summary">Noch keine Wertungen.</p>}
    <ol className="insight-list">{players.slice(0, 5).map((player, index) =>
      <li key={player.id}>
        <span>{index + 1}.</span>
        <PlayerPortrait name={player.name} url={player.photoUrl} teamCode={player.teamCode} teamLogoUrl={player.logoUrl} />
        <EntityLink kind="player" id={player.id}>{player.name}</EntityLink>
        <EntityLink kind="team" id={player.teamId}><LogoTile code={player.teamCode} url={player.logoUrl} /><span className="sr-only">{player.team}</span></EntityLink>
        <b>{player[metric]} {seasonUnits[metric][player[metric] === 1 ? 0 : 1]}</b>
      </li>)}</ol>
  </InsightTile>;
}

export function Overview({ standings, leaderboards, onTeam, onMatch }: {
  standings: LeagueStandings; leaderboards: Dashboard["leaderboards"] | null;
  onTeam: (id: string) => void; onMatch: (id: string) => void;
}) {
  const { rows, context: { league, leagueName, round } } = standings;
  const form = rows.filter(row => row.played > 0).sort((a, b) => b.formPoints - a.formPoints || a.rank - b.rank);
  function goalsCard(metric: "goalsFor" | "goalsAgainst") {
    const attack = metric === "goalsFor";
    const teams = rows.filter(row => row.played > 0).sort((a, b) =>
      (attack ? b[metric] - a[metric] : a[metric] - b[metric]) || a.rank - b.rank);
    return <InsightTile title={attack ? "Angriff" : "Abwehr"} category={attack ? "Tore" : "Gegentore"} shape={attack ? "boot" : "whistle"}>
      <ol className="insight-list insight-places">
        {teams.slice(0, 5).map((row, index) => <li key={row.team.id}>
          <span>{index + 1}.</span>
          <LogoTile code={row.team.code} url={row.team.logoUrl} />
          <EntityLink kind="team" id={row.team.id}>{row.team.name}</EntityLink>
          <b>{row[metric]}</b>
        </li>)}
      </ol>
    </InsightTile>;
  }

  function tableCard(title: string, teams: LeagueTableRow[]) {
    return <InsightTile title={title} category="Tabelle" shape={teams.at(-1)?.rank === rows.length ? "whistle" : "trophy"}>
      <ol className="insight-list insight-places">{teams.map(({ team, rank, points }) =>
        <li key={team.id}>
          <span>{rank}.</span>
          <LogoTile code={team.code} url={team.logoUrl} />
          <div><EntityLink kind="team" id={team.id}>{team.name}</EntityLink>
            <small>{league === "0001" && rank === 1 ? "Meisterplatz · Champions League" : zoneForRank(league, rank)?.label.split(" (")[0]}</small>
          </div>
          <b>{points} Pkt.</b>
        </li>)}</ol>
    </InsightTile>;
  }

  function formCard(title: string, teams: LeagueTableRow[]) {
    return <InsightTile title={title} category="Letzte 5" shape="flame">
      <ol className="insight-list insight-form">{teams.map(({ team, form, formPoints }) =>
        <li key={team.id}>
          <LogoTile code={team.code} url={team.logoUrl} />
          <EntityLink kind="team" id={team.id}>{team.code}</EntityLink>
          <FormChips>{form.map(entry => {
            const key = entry.home ? `${team.id}|${entry.opponent.id}` : `${entry.opponent.id}|${team.id}`;
            return <FormEntryChip key={key} entry={entry} team={team} matchId={standings.cross.cells[key]?.matchId} onTeam={onTeam} onMatch={onMatch} />;
          })}</FormChips>
          <b>{formPoints}<span> Pkt.</span></b>
        </li>)}</ol>
    </InsightTile>;
  }

  return <>
    <section className="overview-group" aria-label="Mannschaften">
      <div className="section-copy"><h2>Mannschaften</h2></div>
      <div className="insight-band fui-grid-paper">
        {tableCard("Spitze", rows.slice(0, 5))}
        {tableCard("Keller", rows.slice(-5))}
        {formCard("Hochform", form.slice(0, 5))}
        {formCard("Formtief", form.slice(-5).reverse())}
        {goalsCard("goalsFor")}
        {goalsCard("goalsAgainst")}
      </div>
    </section>
    {leaderboards && <section className="overview-group" aria-label="Spieler">
      <div className="section-copy"><h2>Spieler</h2></div>
      <div className="insight-band insight-players fui-grid-paper">
        <PlayerCard title="Punkte" players={leaderboards.overall} metric="observedPoints" />
        <PlayerCard title="Torjäger" players={leaderboards.goals} metric="goals" />
        <PlayerCard title="Vorlagen" players={leaderboards.assists} metric="assists" />
        <PlayerCard title="Weiße Weste" players={leaderboards.cleanSheets} metric="cleanSheets" />
      </div>
    </section>}
    <section className="tabelle-block overview-table">
      <div className="section-copy"><p className="fui-kicker">Stand nach Spieltag {round}</p><h2>Ligatabelle</h2></div>
      <CompactTable rows={rows} league={league} leagueName={leagueName} onTeam={onTeam} />
    </section>
  </>;
}
