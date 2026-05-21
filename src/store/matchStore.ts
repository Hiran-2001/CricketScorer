import { create } from 'zustand';
import { Match, Team, Player, Ball, Innings, Wicket, BatsmanStats, BowlerStats, MatchFormat } from '../types';
import { getMatchResult } from '../utils/cricket';

interface MatchState {
  currentMatch: Match | null;
  allMatches: Match[];
  createMatch: (params: {
    title: string;
    team1Name: string;
    team2Name: string;
    format: MatchFormat;
    overs: number;
    venue?: string;
  }) => void;
  addPlayer: (teamId: string, name: string) => void;
  removePlayer: (teamId: string, playerId: string) => void;
  startInnings: (battingTeamId: string, openingBatsmanIds: [string, string], openingBowlerId: string) => void;
  endInnings: () => void;
  setBowler: (playerId: string) => void;
  setNextBatsman: (playerId: string) => void;
  rotateBatsmen: () => void;
  addBall: (data: {
    runs: number;
    isWide?: boolean;
    isNoBall?: boolean;
    isBye?: boolean;
    isLegBye?: boolean;
    wicket?: Omit<Wicket, 'bowlerId'>;
    batsmanId?: string;
  }) => void;
  undoBall: () => void;
  resetMatch: () => void;
  loadMatch: (matchId: string) => void;
}

function makeInnings(
  inningsNumber: number,
  battingTeamId: string,
  bowlingTeamId: string,
  openingBatsmen: [string, string],
  openingBowlerId: string,
  target?: number,
): Innings {
  const batsmen: BatsmanStats[] = [
    { playerId: openingBatsmen[0], runs: 0, balls: 0, fours: 0, sixes: 0, isStriker: true, isOut: false },
    { playerId: openingBatsmen[1], runs: 0, balls: 0, fours: 0, sixes: 0, isStriker: false, isOut: false },
  ];
  const bowlers: BowlerStats[] = [
    { playerId: openingBowlerId, legalBalls: 0, runs: 0, wickets: 0, wides: 0, noBalls: 0 },
  ];
  return {
    id: Date.now().toString(),
    inningsNumber,
    battingTeamId,
    bowlingTeamId,
    totalRuns: 0,
    totalWickets: 0,
    legalBallsBowled: 0,
    target,
    balls: [],
    batsmen,
    bowlers,
    currentBowlerId: openingBowlerId,
    extras: { wides: 0, noBalls: 0, byes: 0, legByes: 0, penalty: 0 },
    isCompleted: false,
    nextBallIsFreeHit: false,
  };
}

export const useMatchStore = create<MatchState>((set, get) => ({
  currentMatch: null,
  allMatches: [],

  createMatch: ({ title, team1Name, team2Name, format, overs, venue }) => {
    const team1: Team = { id: 't1', name: team1Name, players: [] };
    const team2: Team = { id: 't2', name: team2Name, players: [] };
    const newMatch: Match = {
      id: Date.now().toString(),
      title,
      format,
      venue,
      team1,
      team2,
      oversPerInnings: overs,
      innings: [],
      currentInningsIndex: -1,
      status: 'not_started',
      createdAt: new Date().toISOString(),
    };
    set(s => ({ currentMatch: newMatch, allMatches: [newMatch, ...s.allMatches] }));
  },

  addPlayer: (teamId, name) => {
    const match = get().currentMatch;
    if (!match) return;
    const player: Player = { id: Date.now().toString() + Math.random(), name: name.trim(), teamId };
    const updated = { ...match };
    if (teamId === 't1') updated.team1 = { ...match.team1, players: [...match.team1.players, player] };
    else updated.team2 = { ...match.team2, players: [...match.team2.players, player] };
    set({ currentMatch: updated });
  },

  removePlayer: (teamId, playerId) => {
    const match = get().currentMatch;
    if (!match) return;
    const updated = { ...match };
    if (teamId === 't1') updated.team1 = { ...match.team1, players: match.team1.players.filter(p => p.id !== playerId) };
    else updated.team2 = { ...match.team2, players: match.team2.players.filter(p => p.id !== playerId) };
    set({ currentMatch: updated });
  },

  startInnings: (battingTeamId, openingBatsmanIds, openingBowlerId) => {
    const match = get().currentMatch;
    if (!match) return;
    const bowlingTeamId = battingTeamId === 't1' ? 't2' : 't1';
    // Target = first innings total + 1 when starting innings 2
    const target = match.innings.length === 1 ? match.innings[0].totalRuns + 1 : undefined;
    const newInnings = makeInnings(
      match.innings.length + 1,
      battingTeamId,
      bowlingTeamId,
      openingBatsmanIds,
      openingBowlerId,
      target,
    );
    const updated: Match = {
      ...match,
      innings: [...match.innings, newInnings],
      currentInningsIndex: match.innings.length,
      status: 'live',
    };
    set({ currentMatch: updated });
  },

  endInnings: () => {
    const match = get().currentMatch;
    if (!match || match.currentInningsIndex < 0) return;
    const innings = [...match.innings];
    innings[match.currentInningsIndex] = { ...innings[match.currentInningsIndex], isCompleted: true };
    const isSecondInnings = match.currentInningsIndex === 1;
    set({
      currentMatch: {
        ...match,
        innings,
        // 'innings_break' means first innings done, awaiting 2nd innings setup
        // 'completed' means the whole match is over
        status: isSecondInnings ? 'completed' : 'innings_break',
        result: isSecondInnings ? getMatchResult({ ...match, innings }) : undefined,
      }
    });
  },

  setBowler: (playerId) => {
    const match = get().currentMatch;
    if (!match || match.currentInningsIndex < 0) return;
    const innings = [...match.innings];
    const current = { ...innings[match.currentInningsIndex] };
    const bowlerExists = current.bowlers.some(b => b.playerId === playerId);
    if (!bowlerExists) {
      current.bowlers = [...current.bowlers, { playerId, legalBalls: 0, runs: 0, wickets: 0, wides: 0, noBalls: 0 }];
    }
    current.currentBowlerId = playerId;
    innings[match.currentInningsIndex] = current;
    set({ currentMatch: { ...match, innings } });
  },

  setNextBatsman: (playerId) => {
    const match = get().currentMatch;
    if (!match || match.currentInningsIndex < 0) return;
    const innings = [...match.innings];
    const cur = { ...innings[match.currentInningsIndex] };
    const newBatsman: BatsmanStats = {
      playerId,
      runs: 0,
      balls: 0,
      fours: 0,
      sixes: 0,
      isStriker: true,
      isOut: false,
    };
    cur.batsmen = [...cur.batsmen, newBatsman];
    innings[match.currentInningsIndex] = cur;
    set({ currentMatch: { ...match, innings } });
  },

  rotateBatsmen: () => {
    const match = get().currentMatch;
    if (!match || match.currentInningsIndex < 0) return;
    const innings = [...match.innings];
    const current = { ...innings[match.currentInningsIndex] };
    current.batsmen = current.batsmen.map(b =>
      b.isOut ? b : { ...b, isStriker: !b.isStriker }
    );
    innings[match.currentInningsIndex] = current;
    set({ currentMatch: { ...match, innings } });
  },

  addBall: (data) => {
    const match = get().currentMatch;
    if (!match || match.currentInningsIndex < 0) return;
    const innings = [...match.innings];
    const cur = { ...innings[match.currentInningsIndex] };

    const isLegal = !data.isWide && !data.isNoBall;
    let totalRuns = data.runs;
    if (data.isWide) totalRuns += 1;
    if (data.isNoBall) totalRuns += 1;

    const newLegalBalls = isLegal ? cur.legalBallsBowled + 1 : cur.legalBallsBowled;
    const over = Math.floor(cur.legalBallsBowled / 6);
    const ballInOver = (cur.legalBallsBowled % 6) + 1;

    const strikerIdx = cur.batsmen.findIndex(b => b.isStriker && !b.isOut);
    const striker = strikerIdx >= 0 ? cur.batsmen[strikerIdx] : null;
    const batsmanId = data.batsmanId ?? striker?.playerId ?? '';

    const newBall: Ball = {
      id: Date.now().toString() + Math.random(),
      runs: data.runs,
      totalRuns,
      isWide: !!data.isWide,
      isNoBall: !!data.isNoBall,
      isBye: !!data.isBye,
      isLegBye: !!data.isLegBye,
      isFreeHit: cur.nextBallIsFreeHit,
      wicket: data.wicket ? { ...data.wicket, bowlerId: cur.currentBowlerId } : undefined,
      over,
      ballInOver,
      isLegal,
      batsmanId,
      bowlerId: cur.currentBowlerId,
      timestamp: new Date().toISOString(),
    };

    cur.balls = [...cur.balls, newBall];
    cur.totalRuns += totalRuns;
    cur.legalBallsBowled = newLegalBalls;
    cur.nextBallIsFreeHit = !!data.isNoBall;

    if (data.isWide) cur.extras = { ...cur.extras, wides: cur.extras.wides + 1 };
    if (data.isNoBall) cur.extras = { ...cur.extras, noBalls: cur.extras.noBalls + 1 };
    if (data.isBye) cur.extras = { ...cur.extras, byes: cur.extras.byes + data.runs };
    if (data.isLegBye) cur.extras = { ...cur.extras, legByes: cur.extras.legByes + data.runs };

    if (!data.isWide && striker) {
      const updatedBatsmen = [...cur.batsmen];
      const updated = { ...updatedBatsmen[strikerIdx] };
      if (!data.isBye && !data.isLegBye) {
        updated.runs += data.runs;
        if (data.runs === 4) updated.fours += 1;
        if (data.runs === 6) updated.sixes += 1;
      }
      updated.balls += 1;
      if (data.wicket && data.wicket.batsmanId === striker.playerId) {
        updated.isOut = true;
        updated.isStriker = false;
        updated.wicket = { ...data.wicket, bowlerId: cur.currentBowlerId };
      }
      updatedBatsmen[strikerIdx] = updated;
      cur.batsmen = updatedBatsmen;
    }

    // Handle non-striker run-out
    if (data.wicket && data.wicket.batsmanId !== batsmanId) {
      cur.batsmen = cur.batsmen.map(b =>
        b.playerId === data.wicket!.batsmanId
          ? { ...b, isOut: true, isStriker: false, wicket: { ...data.wicket!, bowlerId: cur.currentBowlerId } }
          : b
      );
    }

    if (data.wicket) {
      cur.totalWickets += 1;
      cur.bowlers = cur.bowlers.map(b =>
        b.playerId === cur.currentBowlerId ? { ...b, wickets: b.wickets + 1 } : b
      );
    }

    cur.bowlers = cur.bowlers.map(b => {
      if (b.playerId !== cur.currentBowlerId) return b;
      return {
        ...b,
        legalBalls: isLegal ? b.legalBalls + 1 : b.legalBalls,
        runs: b.runs + totalRuns,
        wides: data.isWide ? b.wides + 1 : b.wides,
        noBalls: data.isNoBall ? b.noBalls + 1 : b.noBalls,
      };
    });

    if (isLegal && !data.wicket) {
      if (data.runs % 2 === 1) {
        cur.batsmen = cur.batsmen.map(b => b.isOut ? b : { ...b, isStriker: !b.isStriker });
      }
      if (newLegalBalls % 6 === 0 && newLegalBalls > 0) {
        cur.batsmen = cur.batsmen.map(b => b.isOut ? b : { ...b, isStriker: !b.isStriker });
      }
    }

    if (isLegal && data.wicket && data.runs % 2 === 1) {
      cur.batsmen = cur.batsmen.map(b => b.isOut ? b : { ...b, isStriker: !b.isStriker });
    }

    const maxBalls = match.oversPerInnings * 6;
    const isAllOut = cur.totalWickets >= 10;
    const isOversDone = newLegalBalls >= maxBalls;
    if (isAllOut || isOversDone) cur.isCompleted = true;

    // Check if chasing team has reached the target
    if (cur.inningsNumber === 2 && cur.target && cur.totalRuns >= cur.target) {
      cur.isCompleted = true;
    }

    innings[match.currentInningsIndex] = cur;
    const isMatchOver = cur.isCompleted && cur.inningsNumber === 2;

    set({
      currentMatch: {
        ...match,
        innings,
        status: isMatchOver ? 'completed' : cur.isCompleted ? 'innings_break' : 'live',
        result: isMatchOver ? getMatchResult({ ...match, innings }) : undefined,
      }
    });
  },

  undoBall: () => {
    const match = get().currentMatch;
    if (!match || match.currentInningsIndex < 0) return;
    const innings = [...match.innings];
    const cur = { ...innings[match.currentInningsIndex] };
    if (cur.balls.length === 0) return;

    const lastBall = cur.balls[cur.balls.length - 1];
    cur.balls = cur.balls.slice(0, -1);
    cur.totalRuns -= lastBall.totalRuns;
    if (lastBall.isLegal) cur.legalBallsBowled -= 1;
    if (lastBall.wicket) cur.totalWickets -= 1;
    if (lastBall.isWide) cur.extras = { ...cur.extras, wides: cur.extras.wides - 1 };
    if (lastBall.isNoBall) cur.extras = { ...cur.extras, noBalls: cur.extras.noBalls - 1 };
    if (lastBall.isBye) cur.extras = { ...cur.extras, byes: cur.extras.byes - lastBall.runs };
    if (lastBall.isLegBye) cur.extras = { ...cur.extras, legByes: cur.extras.legByes - lastBall.runs };
    cur.isCompleted = false;
    cur.nextBallIsFreeHit = lastBall.isNoBall ? false : cur.nextBallIsFreeHit;
    innings[match.currentInningsIndex] = cur;
    set({ currentMatch: { ...match, innings, status: 'live' } });
  },

  resetMatch: () => set({ currentMatch: null }),

  loadMatch: (matchId) => {
    const match = get().allMatches.find(m => m.id === matchId);
    if (match) set({ currentMatch: match });
  },
}));