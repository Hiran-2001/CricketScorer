import { create } from 'zustand';
import { Match, Team, Player, Ball, Innings, Wicket } from '../types';

interface MatchState {
  currentMatch: Match | null;
  createMatch: (title: string, team1Name: string, team2Name: string, overs: number) => void;
  addPlayer: (teamId: string, name: string) => void;
  startInnings: (battingTeamId: string) => void;
  addBall: (data: { 
    runs: number; 
    isWide?: boolean; 
    isNoBall?: boolean; 
    isBye?: boolean; 
    isLegBye?: boolean; 
    wicket?: Omit<Wicket, 'bowlerId'> 
  }) => void;
  resetMatch: () => void;
}

export const useMatchStore = create<MatchState>((set, get) => ({
  currentMatch: null,

  createMatch: (title, team1Name, team2Name, overs) => {
    const team1: Team = { id: 't1', name: team1Name, players: [] };
    const team2: Team = { id: 't2', name: team2Name, players: [] };

    const newMatch: Match = {
      id: Date.now().toString(),
      title,
      team1,
      team2,
      oversPerInnings: overs,
      innings: [],
      currentInningsIndex: -1,
      status: 'not_started',
      createdAt: new Date().toISOString(),
    };
    set({ currentMatch: newMatch });
  },

  addPlayer: (teamId, name) => {
    const match = get().currentMatch;
    if (!match) return;

    const player: Player = { id: Date.now().toString(), name: name.trim(), teamId };

    if (teamId === 't1') match.team1.players.push(player);
    else match.team2.players.push(player);

    set({ currentMatch: { ...match } });
  },

  startInnings: (battingTeamId: string) => {
    const match = get().currentMatch;
    if (!match) return;

    const bowlingTeamId = battingTeamId === 't1' ? 't2' : 't1';
    const target = match.innings.length === 1 ? match.innings[0].totalRuns + 1 : undefined;

    const newInnings: Innings = {
      id: Date.now().toString(),
      battingTeamId,
      bowlingTeamId,
      totalRuns: 0,
      totalWickets: 0,
      oversCompleted: "0.0",
      legalBallsBowled: 0,
      target,
      balls: [],
      currentBatsmen: [],
      currentBowler: { playerId: '', overs: 0, runs: 0, wickets: 0 },
      extras: { wides: 0, noBalls: 0, byes: 0, legByes: 0 },
    };

    match.innings.push(newInnings);
    match.currentInningsIndex = match.innings.length - 1;
    match.status = 'live';
    set({ currentMatch: { ...match } });
  },

  addBall: (data) => {
    const match = get().currentMatch;
    if (!match || match.currentInningsIndex < 0) return;

    const innings = match.innings[match.currentInningsIndex];
    const isLegal = !data.isWide && !data.isNoBall;

    let legalBalls = innings.legalBallsBowled;
    if (isLegal) legalBalls += 1;

    const over = Math.floor(legalBalls / 6);
    const ballInOver = (legalBalls % 6) || 6;   // 1 to 6

    const newBall: Ball = {
      runs: data.runs,
      isWide: !!data.isWide,
      isNoBall: !!data.isNoBall,
      isBye: !!data.isBye,
      isLegBye: !!data.isLegBye,
      wicket: data.wicket ? { ...data.wicket, bowlerId: innings.currentBowler.playerId } : undefined,
      over,
      ballInOver,
      isLegal,
    };

    innings.balls.push(newBall);
    innings.totalRuns += data.runs;
    innings.legalBallsBowled = legalBalls;

    if (data.wicket) innings.totalWickets += 1;

    // Extras
    if (data.isWide) innings.extras.wides += 1;
    if (data.isNoBall) innings.extras.noBalls += 1;
    if (data.isBye) innings.extras.byes += data.runs;
    if (data.isLegBye) innings.extras.legByes += data.runs;

    // Update oversCompleted (e.g., 3.2)
    const oversCompleted = (over + (ballInOver / 6)).toFixed(1);
    innings.oversCompleted = oversCompleted;

    set({ currentMatch: { ...match } });
  },

  resetMatch: () => set({ currentMatch: null }),
}));