import type { InsightCard, InsightSubject, LeagueTableTeam, MatchdayFixture, RoundInsights } from "../../types/models";
import type { SeasonIndex } from "./contracts";

// Older generated insights omit navigation IDs. Resolve them from canonical
// fixtures, never from abbreviated display names or the order of match tiles.
export function linkInsights(insights: RoundInsights, index: SeasonIndex): RoundInsights {
  return { ...insights, cards: insights.cards.map((card) => {
    const visual = card.visual;
    if (visual.type === "outcomes") return { ...card, visual: { ...visual, matches: visual.matches?.map((entry) => {
      const matches = index.season.matches.filter((match) => match.round === insights.round && match.homeTeamId === entry.home.id && match.awayTeamId === entry.away.id);
      return { ...entry, matchId: matches.length === 1 ? matches[0].id : undefined };
    }) } };
    const subject = card.subject;
    const playerMatches = subject?.kind === "player"
        ? new Set(index.season.scores.filter((score) => score.playerId === subject.id).map((score) => score.matchId))
        : null;
    const linkRow = <T extends { round: number }>(row: T): T & { matchId?: string; opponentId?: string } => {
      const matches = index.season.matches.filter((match) => match.round === row.round && (playerMatches
        ? playerMatches.has(match.id)
        : subject?.kind === "team" && (match.homeTeamId === subject.id || match.awayTeamId === subject.id)));
      if (matches.length !== 1) return row;
      const match = matches[0];
      const teamId = subject?.kind === "team" ? subject.id : index.season.scores.find((score) => score.matchId === match.id && score.playerId === subject?.id)?.teamId;
      return { ...row, matchId: match.id, opponentId: teamId === match.homeTeamId ? match.awayTeamId : match.homeTeamId };
    };
    return visual.type === "results"
      ? { ...card, visual: { ...visual, rows: visual.rows.map(linkRow) } }
      : { ...card, visual: { ...visual, rows: visual.rows.map(linkRow) } };
  }) };
}

// Generated insights are optional, and their selection can omit the goals card.
export function roundGoals(fixtures: MatchdayFixture[]): InsightCard | null {
  const team = ({ id, name, code, logoUrl }: LeagueTableTeam): InsightSubject =>
    ({ kind: "team", id, name, short: code, imageUrl: logoUrl ?? undefined });
  let goals = 0;
  const matches = [];
  const values: ("H" | "U" | "A")[] = [];
  for (const { id, home, away, homeScore, awayScore } of fixtures) {
    if (homeScore == null || awayScore == null) continue;
    goals += homeScore + awayScore;
    values.push(homeScore > awayScore ? "H" : homeScore === awayScore ? "U" : "A");
    matches.push({ matchId: id, home: team(home.team), away: team(away.team), score: `${homeScore}:${awayScore}` });
  }
  if (!matches.length) return null;
  const average = (goals / matches.length).toLocaleString("de-DE", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  return {
    id: "round-goals", kind: "roundGoals", title: "Tore", category: "Spieltag", question: "",
    answer: `${goals} · Ø ${average}`, detailLabel: "Heim / Remis / Auswärts",
    detail: ["H", "U", "A"].map(result => values.filter(value => value === result).length).join(" / "),
    visual: { type: "outcomes", label: "Ausgang je Spiel", values, matches },
  };
}
