import { Innings, Match } from '../types';

/** Format legal balls → "X.Y" overs string, e.g. 13 balls → "2.1" */
export function formatOvers(legalBalls: number): string {
  const completedOvers = Math.floor(legalBalls / 6);
  const ballsInOver = legalBalls % 6;
  return `${completedOvers}.${ballsInOver}`;
}

/** Parse "2.3" overs string to total legal balls */
export function parsedOvers(oversStr: string): number {
  const [o, b] = oversStr.split('.').map(Number);
  return o * 6 + (b || 0);
}

/** Current run rate */
export function calcCRR(runs: number, legalBalls: number): string {
  if (legalBalls === 0) return '0.00';
  return ((runs / legalBalls) * 6).toFixed(2);
}

/** Required run rate */
export function calcRRR(target: number, currentRuns: number, ballsRemaining: number): string {
  if (ballsRemaining <= 0) return '∞';
  const runsNeeded = target - currentRuns;
  if (runsNeeded <= 0) return '0.00';
  return ((runsNeeded / ballsRemaining) * 6).toFixed(2);
}

/** Balls remaining in innings */
export function ballsRemaining(totalOvers: number, legalBallsBowled: number): number {
  return totalOvers * 6 - legalBallsBowled;
}

/** Get current innings */
export function getCurrentInnings(match: Match): Innings | null {
  if (match.currentInningsIndex < 0 || match.currentInningsIndex >= match.innings.length) return null;
  return match.innings[match.currentInningsIndex];
}

/** Get player name from team */
export function getPlayerName(match: Match, playerId: string): string {
  const all = [...match.team1.players, ...match.team2.players];
  return all.find(p => p.id === playerId)?.name ?? 'Unknown';
}

/** Striker batsman stats */
export function getStriker(innings: Innings) {
  return innings.batsmen.find(b => b.isStriker && !b.isOut) ?? null;
}

/** Non-striker batsman stats */
export function getNonStriker(innings: Innings) {
  return innings.batsmen.find(b => !b.isStriker && !b.isOut) ?? null;
}

/** Current bowler stats */
export function getCurrentBowler(innings: Innings) {
  return innings.bowlers.find(b => b.playerId === innings.currentBowlerId) ?? null;
}

/** Strike rate */
export function strikeRate(runs: number, balls: number): string {
  if (balls === 0) return '0.00';
  return ((runs / balls) * 100).toFixed(1);
}

/** Economy rate */
export function economy(runs: number, legalBalls: number): string {
  if (legalBalls === 0) return '0.00';
  return ((runs / legalBalls) * 6).toFixed(2);
}

/** Format match result string */
export function getMatchResult(match: Match): string {
  if (match.innings.length < 2) return '';
  const inn1 = match.innings[0];
  const inn2 = match.innings[1];
  const team1 = match.team1;
  const team2 = match.team2;
  const battingTeam1 = inn1.battingTeamId === 't1' ? team1 : team2;
  const battingTeam2 = inn2.battingTeamId === 't1' ? team1 : team2;

  if (inn2.totalRuns >= (inn2.target ?? Infinity)) {
    const wicketsLeft = 10 - inn2.totalWickets;
    return `${battingTeam2.name} won by ${wicketsLeft} wicket${wicketsLeft !== 1 ? 's' : ''}`;
  }
  if (inn2.isCompleted && inn2.totalRuns < (inn2.target ?? 0)) {
    const margin = inn1.totalRuns - inn2.totalRuns;
    return `${battingTeam1.name} won by ${margin} run${margin !== 1 ? 's' : ''}`;
  }
  return '';
}