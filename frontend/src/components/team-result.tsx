import { FormChip } from "@gruberb/fun-ui";
import { formOutcome, outcomeLabel, teamResult } from "../utils/football";

// Score from the profile team's side plus an S/U/N chip. The hidden text and
// button label spell out the outcome so it does not rely on color alone.
export function TeamResult({ homeScore, awayScore, venue, opponent, onMatch }: { homeScore: number | null; awayScore: number | null; venue: "Home" | "Away"; opponent: string; onMatch?: () => void }) {
  const result = teamResult(homeScore, awayScore, venue);
  if (!result) return <span className="team-result">—</span>;
  const label = `${outcomeLabel[result.outcome]}, ${result.score} ${venue === "Home" ? "gegen" : "bei"} ${opponent}`;
  return (
    <span className="team-result">
      <FormChip outcome={formOutcome[result.outcome]} aria-hidden="true">{result.outcome}</FormChip>
      {onMatch
        ? <button className="text-link" onClick={onMatch} aria-label={`${label}: Spielbericht öffnen`}>{result.score}</button>
        : <><b aria-hidden="true">{result.score}</b><span className="sr-only">{label}</span></>}
    </span>
  );
}
