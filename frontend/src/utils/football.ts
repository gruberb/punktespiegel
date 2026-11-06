import type { FormOutcome } from "@gruberb/fun-ui";

export type Outcome = "S" | "U" | "N";

export const formOutcome: Record<Outcome, FormOutcome> = { S: "win", U: "draw", N: "loss" };
export const outcomeLabel: Record<Outcome, string> = { S: "Sieg", U: "Unentschieden", N: "Niederlage" };

// Views that list only the opponent read the score from one team's side, so
// the own goals come first. Views showing both teams keep home:away.
export function teamResult(homeScore: number | null, awayScore: number | null, venue: "Home" | "Away"): { score: string; outcome: Outcome } | null {
  if (homeScore == null || awayScore == null) return null;
  const [own, other] = venue === "Home" ? [homeScore, awayScore] : [awayScore, homeScore];
  return { score: `${own}:${other}`, outcome: own > other ? "S" : own < other ? "N" : "U" };
}
