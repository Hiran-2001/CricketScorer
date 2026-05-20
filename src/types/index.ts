export type WicketType = 'bowled' | 'caught' | 'lbw' | 'runout' | 'stumped' | 'hitwicket';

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
  runs: number;
  isWide: boolean;
  isNoBall: boolean;
  isBye: boolean;
  isLegBye: boolean;
  wicket?: Wicket;
  over: number;
  ballInOver: number;
  isLegal: boolean;
}

export interface Wicket {
  type: WicketType;
  batsmanId: string;
  bowlerId: string;
  fielderId?: string;
}

export interface Innings {
  id: string;
  battingTeamId: string;
  bowlingTeamId: string;
  totalRuns: number;
  totalWickets: number;
  oversCompleted: string;   // e.g. "2.3"
  legalBallsBowled: number; // Important for accurate over calculation
  target?: number;
  balls: Ball[];
  currentBatsmen: Array<{ playerId: string; runs: number; balls: number; isStriker: boolean }>;
  currentBowler: { playerId: string; overs: number; runs: number; wickets: number };
  extras: { wides: number; noBalls: number; byes: number; legByes: number };
}

export interface Match {
  id: string;
  title: string;
  team1: Team;
  team2: Team;
  oversPerInnings: number;
  innings: Innings[];
  currentInningsIndex: number;
  status: 'not_started' | 'live' | 'completed';
  createdAt: string;
}