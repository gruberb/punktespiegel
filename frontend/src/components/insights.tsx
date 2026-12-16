import type { ReactNode } from "react";
import { useHoverCard } from "./hover-card";
import type { StickerShape } from "@gruberb/fun-ui";
import { Crosshair, FormChip, LogoTile, Sticker } from "@gruberb/fun-ui";
import type { PopoverTeam } from "./match-popover";
import { MatchPopover } from "./match-popover";
import { PlayerPortrait } from "./player-identity";
import type { InsightCard as InsightCardData, InsightFact, InsightSubject, InsightVisual as InsightVisualData } from "../types/models";
import { formOutcome } from "../utils/football";
import { initialsOf } from "../utils/format";

export function InsightTile({ title, category, shape, children }: {
  title: string; category: string; shape: StickerShape; children: ReactNode;
}) {
  return <article className="insight-card">
    <header><h2>{title}</h2><span>{category}</span></header>
    {children}
    <Sticker shape={shape} />
    <Crosshair />
  </article>;
}

export function InsightCards({ cards, onTeam, onPlayer, onMatch }: { cards: InsightCardData[]; onMatch: (id: string) => void; onTeam: (id: string) => void; onPlayer: (id: string) => void }) {
  return (
    <div className="matchday-goals fui-grid-paper">
      {cards.map((card) => (
        <InsightTile key={card.id} title={card.title} category={card.category} shape={stickerShapes[card.kind] ?? "trophy"}>
          <div className="insight-subject">
            {card.subject && <SubjectMedia subject={card.subject} onTeam={onTeam} onPlayer={onPlayer} />}
            {card.subject ? <button className="text-link" onClick={() => (card.subject!.kind === "team" ? onTeam : onPlayer)(card.subject!.id)}>{card.answer}</button> : <span>{card.answer}</span>}
          </div>
          <dl>
            <div><dt>{card.detailLabel}</dt><dd>{card.detail}</dd></div>
            <div><dt>{card.visual.label}</dt><dd><InsightVisual visual={card.visual} onTeam={onTeam} onMatch={onMatch} /></dd></div>
          </dl>
        </InsightTile>
      ))}
    </div>
  );
}

function InsightVisual({ visual, onTeam, onMatch }: { visual: InsightVisualData; onTeam: (id: string) => void; onMatch: (id: string) => void }) {
  if (visual.type === "results") {
    return <>
      {visual.summary && <p className="insight-summary">{visual.summary}</p>}
      <ol className="insight-rows">{visual.rows.map((row) => (
        <li key={row.round}><span>ST {row.round}</span><FormChip outcome={formOutcome[row.outcome]}>{row.outcome}</FormChip><b>{row.matchId ? <button className="text-link" onClick={() => onMatch(row.matchId!)} aria-label={`Spieltag ${row.round}: Spielbericht öffnen`}>{row.score}</button> : row.score}</b><span>{row.home ? "gegen" : "bei"} {row.opponentId ? <button className="text-link" onClick={() => onTeam(row.opponentId!)}>{row.opponent}</button> : row.opponent}</span></li>
      ))}</ol>
    </>;
  }
  if (visual.type === "roundValues") {
    return <>
      {visual.summary && <p className="insight-summary">{visual.summary}</p>}
      <ol className="insight-rows">{visual.rows.map((row) => (
        <li key={row.round}><span>{row.matchId ? <button className="text-link" onClick={() => onMatch(row.matchId!)} aria-label={`Spieltag ${row.round}: Spielbericht öffnen`}>ST {row.round}</button> : `ST ${row.round}`}</span><b>{row.value}</b><small>{visual.unit}</small><span>{row.opponent && <>gegen {row.opponentId ? <button className="text-link" onClick={() => onTeam(row.opponentId!)}>{row.opponent}</button> : row.opponent}</>}</span></li>
      ))}</ol>
    </>;
  }
  if (visual.type !== "outcomes") return null;
  return <span className="insight-outcomes">{visual.values.map((value, index) => <OutcomeSquare key={index} value={value} match={visual.matches?.[index]} onMatch={onMatch} onTeam={onTeam} />)}</span>;
}

const outcomeName = { H: "Heimsieg", U: "Unentschieden", A: "Auswärtssieg" } as const;

function OutcomeSquare({ value, match, onMatch, onTeam }: { value: "H" | "U" | "A"; match?: { matchId?: string; home: InsightSubject; away: InsightSubject; score: string }; onMatch: (id: string) => void; onTeam: (id: string) => void }) {
  const hover = useHoverCard<HTMLElement>();
  const team = (subject: InsightSubject): PopoverTeam => ({ id: subject.id, name: subject.name, code: subject.short ?? initialsOf(subject.name), logoUrl: subject.imageUrl ?? null });
  if (!match) return <i className={`outcome-${value.toLowerCase()}`} title={outcomeName[value]}>{value}</i>;
  return (
    <i role={match.matchId ? "button" : undefined} onClick={() => match.matchId && onMatch(match.matchId)} onKeyDown={(event) => { if (event.target === event.currentTarget && match.matchId && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); onMatch(match.matchId); } }} ref={hover.ref} className={`outcome-${value.toLowerCase()}`} tabIndex={0} aria-label={`${outcomeName[value]}: ${match.home.name} ${match.score} ${match.away.name}`} {...hover.handlers}>
      {value}
      <MatchPopover hover={hover} title={outcomeName[value]} status="Spiel des Spieltags" home={team(match.home)} away={team(match.away)} score={match.score} onMatch={match.matchId ? () => onMatch(match.matchId!) : undefined} onTeam={onTeam} />
    </i>
  );
}

export function InsightFacts({ facts, onTeam, onPlayer }: { facts: InsightFact[]; onTeam: (id: string) => void; onPlayer: (id: string) => void }) {
  return (
      <div className="insight-facts">
        {facts.map((fact) => (
          <article className="insight-fact" key={fact.id}>
            <h3>{fact.title}</h3>
            <div className="insight-fact-value"><span className={fact.tone ? `tone-${fact.tone}` : undefined}>{fact.value}</span><small>{fact.context}</small></div>
            {fact.subjects && fact.subjects.length > 0 && <div className="insight-subjects">{fact.subjects.map((subject) => <SubjectMedia key={subject.id} subject={subject} onTeam={onTeam} onPlayer={onPlayer} />)}</div>}
            <p>{fact.text}</p>
          </article>
        ))}
      </div>
  );
}

function SubjectMedia({ subject, onTeam, onPlayer }: { subject: InsightSubject; onTeam: (id: string) => void; onPlayer: (id: string) => void }) {
  const isTeam = subject.kind === "team";
  const label = `${subject.name}: ${isTeam ? "Mannschaftsprofil" : "Spielerprofil"} öffnen`;
  return (
    <button className={`subject-media subject-${subject.kind}`} title={label} aria-label={label} onClick={() => (isTeam ? onTeam : onPlayer)(subject.id)}>
      {isTeam
        ? <LogoTile code={initialsOf(subject.name)} url={subject.imageUrl ?? null} />
        : <PlayerPortrait name={subject.name} url={subject.imageUrl ?? null} teamCode={initialsOf(subject.name)} teamLogoUrl={null} />}
    </button>
  );
}

const stickerShapes: Record<string, StickerShape> = { topPlayer: "ball", roundTopPlayer: "ball", roundGoals: "whistle", topScorer: "boot", value: "coin", form: "flame" };
