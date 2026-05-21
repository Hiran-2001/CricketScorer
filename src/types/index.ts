export type WicketType =
  | 'bowled'
  | 'caught'
  | 'lbw'
  | 'runout'
  | 'stumped'
  | 'hitwicket'
  | 'retired_hurt'
  | 'handled_ball'
  | 'obstructing_field';

export type MatchFormat = 'T10' | 'T20' | 'ODI' | 'TEST' | 'CUSTOM';

export interface Player {
  id: string;
  name: string;
  teamId: string;
}

export interface Team {
  id: string;
  name: string;
  players: Player[];
}

export interface Ball {
  id: string;
  runs: number;           // runs off bat (does NOT include extras)
  totalRuns: number;      // total runs credited to innings (bat + extras if applicable)
  isWide: boolean;
  isNoBall: boolean;
  isBye: boolean;
  isLegBye: boolean;
  isFreeHit: boolean;
  wicket?: Wicket;
  over: number;           // 0-indexed over number
  ballInOver: number;     // 1-indexed ball in over (legal balls only)
  isLegal: boolean;
  batsmanId: string;
  bowlerId: string;
  timestamp: string;
}

export interface Wicket {
  type: WicketType;
  batsmanId: string;
  bowlerId: string;
  fielderId?: string;
}

export interface BatsmanStats {
  playerId: string;
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  isStriker: boolean;
  isOut: boolean;
  wicket?: Wicket;
}

export interface BowlerStats {
  playerId: string;
  legalBalls: number;     // for over counting
  runs: number;           // runs conceded (not extras like wides/noballs? depends on format – here we add all)
  wickets: number;
  wides: number;
  noBalls: number;
}

export interface Innings {
  id: string;
  inningsNumber: number;
  battingTeamId: string;
  bowlingTeamId: string;
  totalRuns: number;
  totalWickets: number;
  legalBallsBowled: number;   // for accurate over count
  target?: number;
  balls: Ball[];
  batsmen: BatsmanStats[];    // all batsmen who have batted, including current
  bowlers: BowlerStats[];     // all bowlers used
  currentBowlerId: string;
  extras: { wides: number; noBalls: number; byes: number; legByes: number; penalty: number };
  isCompleted: boolean;
  nextBallIsFreeHit: boolean;
}

export interface Match {
  id: string;
  title: string;
  format: MatchFormat;
  venue?: string;
  team1: Team;
  team2: Team;
  oversPerInnings: number;
  tossWinner?: string;      // teamId
  tossDecision?: 'bat' | 'field';
  innings: Innings[];
  currentInningsIndex: number;
  status: 'not_started' | 'toss' | 'innings_break' | 'live' | 'completed';
  result?: string;
  createdAt: string;
}