import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  Modal, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useMatchStore } from '../store/matchStore';
import { Colors, Spacing, Radius, Typography } from '../theme';
import { CButton, RunButton, Badge } from '../components/ui';
import {
  formatOvers, calcCRR, calcRRR, ballsRemaining,
  getPlayerName, getStriker, getNonStriker, getCurrentBowler,
  strikeRate, economy,
} from '../utils/cricket';
import { WicketType } from '../types';
import WicketModal from '../components/WicketModal';

// ─── Bowler Select Modal ──────────────────────────────────────────────────────
type BowlerSelectModalProps = {
  visible: boolean;
  match: ReturnType<typeof useMatchStore>['currentMatch'];
  bowlingTeamId: string;
  onSelect: (id: string) => void;
  onDismiss: () => void;
};
function BowlerSelectModal({ visible, match, bowlingTeamId, onSelect, onDismiss }: BowlerSelectModalProps) {
  if (!match) return null;
  const bowlingTeam = bowlingTeamId === 't1' ? match.team1 : match.team2;
  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onDismiss}>
      <View style={{ flex: 1, backgroundColor: Colors.bg0 }}>
        <View style={bsStyles.header}>
          <Text style={bsStyles.title}>Select Next Bowler</Text>
        </View>
        <ScrollView contentContainerStyle={{ padding: Spacing.base }}>
          {bowlingTeam.players.map(( p : any) => (
            <TouchableOpacity
              key={p.id}
              onPress={() => onSelect(p.id)}
              style={bsStyles.row}
              activeOpacity={0.8}
            >
              <Text style={bsStyles.name}>{p.name}</Text>
              <Text style={{ color: Colors.text3, fontSize: Typography.xs }}>›</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    </Modal>
  );
}

// ─── Next Batsman Select Modal ────────────────────────────────────────────────
type NextBatsmanModalProps = {
  visible: boolean;
  match: ReturnType<typeof useMatchStore>['currentMatch'];
  battingTeamId: string;
  usedPlayerIds: string[];
  onSelect: (id: string) => void;
};
function NextBatsmanModal({ visible, match, battingTeamId, usedPlayerIds, onSelect }: NextBatsmanModalProps) {
  if (!match) return null;
  const battingTeam = battingTeamId === 't1' ? match.team1 : match.team2;
  const available = battingTeam.players.filter(p => !usedPlayerIds.includes(p.id));
  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={{ flex: 1, backgroundColor: Colors.bg0 }}>
        <View style={bsStyles.header}>
          <Text style={bsStyles.title}>🏏 Next Batsman</Text>
          <Text style={[bsStyles.name, { color: Colors.text3, fontSize: Typography.sm, marginTop: 4 }]}>
            Select the incoming batsman
          </Text>
        </View>
        <ScrollView contentContainerStyle={{ padding: Spacing.base }}>
          {available.length === 0 ? (
            <View style={{ alignItems: 'center', marginTop: 40 }}>
              <Text style={{ color: Colors.text2, fontSize: Typography.base }}>
                No more batsmen available.
              </Text>
            </View>
          ) : (
            available.map((p : any, i : any) => (
              <TouchableOpacity
                key={p.id}
                onPress={() => onSelect(p.id)}
                style={bsStyles.row}
                activeOpacity={0.8}
              >
                <View style={bsStyles.playerNum}>
                  <Text style={bsStyles.playerNumText}>{i + 1}</Text>
                </View>
                <Text style={bsStyles.name}>{p.name}</Text>
                <Text style={{ color: Colors.primary, fontSize: Typography.xs, fontWeight: '700' }}>
                  Select ›
                </Text>
              </TouchableOpacity>
            ))
          )}
        </ScrollView>
      </View>
    </Modal>
  );
}

// ─── Innings Break Setup Modal ────────────────────────────────────────────────
// This replaces the separate SecondInningsSetup screen entirely.
// It shows inline when innings 1 ends, with teams swapped correctly.
type InningsBreakModalProps = {
  visible: boolean;
  match: ReturnType<typeof useMatchStore>['currentMatch'];
  onStart: (battingTeamId: string, openers: [string, string], bowlerId: string) => void;
};
function InningsBreakModal({ visible, match, onStart }: InningsBreakModalProps) {
  const [step, setStep] = useState<'openers' | 'bowler'>('openers');
  const [opener1, setOpener1] = useState<string | null>(null);
  const [opener2, setOpener2] = useState<string | null>(null);
  const [bowler, setBowler] = useState<string | null>(null);

  // Reset local state each time the modal opens
  useEffect(() => {
    if (visible) {
      setStep('openers');
      setOpener1(null);
      setOpener2(null);
      setBowler(null);
    }
  }, [visible]);

  if (!match || !visible) return null;

  // In innings 1, team A batted. In innings 2, the OTHER team bats.
  // The team that bowled in innings 1 now bats, and vice-versa.
  const firstInnings = match.innings[0];
  // The 2nd innings batting team is whoever was BOWLING in innings 1
  const battingTeamId = firstInnings.bowlingTeamId;
  const bowlingTeamId = firstInnings.battingTeamId;

  const battingTeam = battingTeamId === 't1' ? match.team1 : match.team2;
  const bowlingTeam = bowlingTeamId === 't1' ? match.team1 : match.team2;
  const firstInningsScore = firstInnings.totalRuns;
  const target = firstInningsScore + 1;

  const handleOpenerSelect = (playerId: string) => {
    if (!opener1) {
      setOpener1(playerId);
    } else if (!opener2 && playerId !== opener1) {
      setOpener2(playerId);
    }
  };

  const handleConfirmOpeners = () => {
    if (opener1 && opener2) setStep('bowler');
  };

  const handleConfirmBowler = () => {
    if (opener1 && opener2 && bowler) {
      onStart(battingTeamId, [opener1, opener2], bowler);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={{ flex: 1, backgroundColor: Colors.bg0 }}>
        {/* Header */}
        <View style={ibStyles.header}>
          <Text style={ibStyles.badge}>INNINGS BREAK</Text>
          <Text style={ibStyles.title}>2nd Innings Setup</Text>
          <View style={ibStyles.targetRow}>
            <Text style={ibStyles.targetLabel}>Target</Text>
            <Text style={ibStyles.targetScore}>{target}</Text>
          </View>
          <Text style={ibStyles.subtitle}>
            {battingTeam.name} need {target} runs to win
          </Text>
        </View>

        <ScrollView contentContainerStyle={{ padding: Spacing.base }}>
          {step === 'openers' ? (
            <>
              <Text style={ibStyles.sectionTitle}>
                Opening Batsmen — {battingTeam.name}
              </Text>
              <Text style={ibStyles.hint}>
                {!opener1
                  ? 'Select Striker (Batsman 1)'
                  : !opener2
                  ? 'Select Non-Striker (Batsman 2)'
                  : `${battingTeam.players.find((p: any) => p.id === opener1)?.name} & ${battingTeam.players.find((p: any) => p.id === opener2)?.name} selected`}
              </Text>
              {battingTeam.players.map((p: any, i: any) => {
                const isSelected = p.id === opener1 || p.id === opener2;
                const label = p.id === opener1 ? '① Striker' : p.id === opener2 ? '② Non-striker' : null;
                return (
                  <TouchableOpacity
                    key={p.id}
                    onPress={() => handleOpenerSelect(p.id)}
                    style={[bsStyles.row, isSelected && ibStyles.selectedRow]}
                    activeOpacity={0.8}
                  >
                    <View style={bsStyles.playerNum}>
                      <Text style={bsStyles.playerNumText}>{i + 1}</Text>
                    </View>
                    <Text style={[bsStyles.name, isSelected && { color: Colors.primary }]}>{p.name}</Text>
                    {label && (
                      <Text style={{ color: Colors.primary, fontSize: Typography.xs, fontWeight: '700' }}>
                        {label}
                      </Text>
                    )}
                  </TouchableOpacity>
                );
              })}
              <CButton
                label="Next: Pick Opening Bowler →"
                onPress={handleConfirmOpeners}
                variant="primary"
                disabled={!opener1 || !opener2}
                style={{ marginTop: Spacing.md }}
              />
            </>
          ) : (
            <>
              <Text style={ibStyles.sectionTitle}>
                Opening Bowler — {bowlingTeam.name}
              </Text>
              <Text style={ibStyles.hint}>
                {bowler
                  ? `${bowlingTeam.players.find((p: any) => p.id === bowler)?.name} will open the bowling`
                  : 'Select the opening bowler'}
              </Text>
              {bowlingTeam.players.map((p: any, i: any) => {
                const isSelected = p.id === bowler;
                return (
                  <TouchableOpacity
                    key={p.id}
                    onPress={() => setBowler(p.id)}
                    style={[bsStyles.row, isSelected && ibStyles.selectedRow]}
                    activeOpacity={0.8}
                  >
                    <View style={bsStyles.playerNum}>
                      <Text style={bsStyles.playerNumText}>{i + 1}</Text>
                    </View>
                    <Text style={[bsStyles.name, isSelected && { color: Colors.primary }]}>{p.name}</Text>
                    {isSelected && (
                      <Text style={{ color: Colors.primary, fontSize: Typography.xs, fontWeight: '700' }}>
                        ✓ Selected
                      </Text>
                    )}
                  </TouchableOpacity>
                );
              })}
              <View style={{ flexDirection: 'row', gap: 10, marginTop: Spacing.md }}>
                <CButton
                  label="← Back"
                  onPress={() => setStep('openers')}
                  variant="secondary"
                  style={{ flex: 1 }}
                />
                <CButton
                  label="Start 2nd Innings 🏏"
                  onPress={handleConfirmBowler}
                  variant="primary"
                  disabled={!bowler}
                  style={{ flex: 2 }}
                />
              </View>
            </>
          )}
        </ScrollView>
      </View>
    </Modal>
  );
}

const ibStyles = StyleSheet.create({
  header: {
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    backgroundColor: Colors.bg1,
    alignItems: 'center',
  },
  badge: {
    color: Colors.accent,
    fontSize: Typography.xs,
    fontWeight: '800',
    letterSpacing: 1.5,
    backgroundColor: Colors.accentMuted,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: Radius.full,
    marginBottom: Spacing.sm,
    overflow: 'hidden',
  },
  title: { color: Colors.text1, fontSize: Typography.xl, fontWeight: '900' },
  targetRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: Spacing.md },
  targetLabel: { color: Colors.text3, fontSize: Typography.sm, fontWeight: '700' },
  targetScore: { color: Colors.danger, fontSize: Typography.xxxl, fontWeight: '900' },
  subtitle: { color: Colors.text2, fontSize: Typography.sm, marginTop: 4 },
  sectionTitle: {
    color: Colors.text1, fontSize: Typography.md, fontWeight: '800',
    marginBottom: Spacing.xs,
  },
  hint: {
    color: Colors.text3, fontSize: Typography.sm,
    marginBottom: Spacing.md,
  },
  selectedRow: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryMuted,
  },
});

const bsStyles = StyleSheet.create({
  header: {
    padding: Spacing.base,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    backgroundColor: Colors.bg1,
  },
  title: { color: Colors.text1, fontSize: Typography.xl, fontWeight: '800' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.base,
    marginBottom: 8,
    backgroundColor: Colors.bg1,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  name: { color: Colors.text1, fontSize: Typography.base, fontWeight: '500', flex: 1, marginLeft: 10 },
  playerNum: {
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: Colors.bg3,
    alignItems: 'center', justifyContent: 'center',
  },
  playerNumText: { color: Colors.text3, fontSize: Typography.xs, fontWeight: '700' },
});

// ─── Match Over Overlay ───────────────────────────────────────────────────────
type MatchOverOverlayProps = {
  visible: boolean;
  result: string;
  onDone: () => void;
};
function MatchOverOverlay({ visible, result, onDone }: MatchOverOverlayProps) {
  if (!visible) return null;
  return (
    <Modal visible={visible} animationType="fade" transparent>
      <View style={moStyles.backdrop}>
        <View style={moStyles.card}>
          <Text style={moStyles.trophy}>🏆</Text>
          <Text style={moStyles.title}>Match Over</Text>
          <Text style={moStyles.result}>{result}</Text>
          <CButton label="View Scorecard" onPress={onDone} variant="primary" style={{ marginTop: Spacing.lg }} />
        </View>
      </View>
    </Modal>
  );
}
const moStyles = StyleSheet.create({
  backdrop: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.85)',
    alignItems: 'center', justifyContent: 'center', padding: Spacing.xl,
  },
  card: {
    backgroundColor: Colors.bg1, borderRadius: Radius.lg,
    padding: Spacing.xl, alignItems: 'center', width: '100%',
    borderWidth: 1, borderColor: Colors.border,
  },
  trophy: { fontSize: 64, marginBottom: Spacing.md },
  title: { color: Colors.text1, fontSize: Typography.xxl, fontWeight: '900', marginBottom: Spacing.sm },
  result: { color: Colors.primary, fontSize: Typography.md, fontWeight: '700', textAlign: 'center' },
});

// ─── Main Scoring Screen ──────────────────────────────────────────────────────
export default function ScoringScreen() {
  const navigation = useNavigation();
  const {
    currentMatch, addBall, undoBall, setBowler,
    setNextBatsman, endInnings, rotateBatsmen, startInnings,
  } = useMatchStore();

  const [showWicket, setShowWicket] = useState(false);
  const [showBowlerSelect, setShowBowlerSelect] = useState(false);
  const [showNextBatsman, setShowNextBatsman] = useState(false);
  const [pendingExtras, setPendingExtras] = useState<{
    isWide?: boolean; isNoBall?: boolean; isBye?: boolean; isLegBye?: boolean;
  }>({});

  // Innings break — show setup modal when status transitions to innings_break
  // and the 2nd innings hasn't started yet (only 1 innings exists)
  const showInningsBreak =
    !!currentMatch &&
    currentMatch.status === 'innings_break' &&
    currentMatch.innings.length === 1;

  // Match over — show overlay
  const showMatchOver =
    !!currentMatch &&
    currentMatch.status === 'completed' &&
    !!currentMatch.result;

  // Guard: no live innings
  if (!currentMatch || currentMatch.currentInningsIndex < 0) {
    return (
      <View style={{ flex: 1, backgroundColor: Colors.bg0, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: Colors.text2, fontSize: Typography.base }}>No live match.</Text>
        <CButton label="Go Home" onPress={() => navigation.navigate('Home' as never)} variant="ghost" style={{ marginTop: 16 }} />
      </View>
    );
  }

  const innings = currentMatch.innings[currentMatch.currentInningsIndex];
  const battingTeam = innings.battingTeamId === 't1' ? currentMatch.team1 : currentMatch.team2;
  const striker = getStriker(innings);
  const nonStriker = getNonStriker(innings);
  const currentBowler = getCurrentBowler(innings);
  const bRemaining = ballsRemaining(currentMatch.oversPerInnings, innings.legalBallsBowled);
  const crr = calcCRR(innings.totalRuns, innings.legalBallsBowled);
  const rrr = innings.target ? calcRRR(innings.target, innings.totalRuns, bRemaining) : null;

  const usedBatsmanIds = innings.batsmen.map(b => b.playerId);

  const needsNewBatsman =
    !innings.isCompleted &&
    innings.totalWickets > 0 &&
    (striker === null || nonStriker === null);

  useEffect(() => {
    if (needsNewBatsman) setShowNextBatsman(true);
  }, [needsNewBatsman]);

  // Show bowler select at end of each over
  useEffect(() => {
    if (
      innings.legalBallsBowled > 0 &&
      innings.legalBallsBowled % 6 === 0 &&
      !innings.isCompleted
    ) {
      setShowBowlerSelect(true);
    }
  }, [innings.legalBallsBowled]);

  const currentOverBalls = innings.balls.filter(
    b => b.over === Math.floor(innings.legalBallsBowled / 6) ||
      (innings.legalBallsBowled % 6 === 0 && b.over === Math.floor(innings.legalBallsBowled / 6) - 1)
  ).slice(-6);

  const anyExtraActive = pendingExtras.isWide || pendingExtras.isNoBall || pendingExtras.isBye || pendingExtras.isLegBye;

  const toggleExtra = (key: 'isWide' | 'isNoBall' | 'isBye' | 'isLegBye') => {
    if (key === 'isWide') setPendingExtras(e => e.isWide ? {} : { isWide: true });
    else if (key === 'isNoBall') setPendingExtras(e => e.isNoBall ? {} : { isNoBall: true });
    else if (key === 'isBye') setPendingExtras(e => ({ ...e, isWide: false, isNoBall: false, isBye: !e.isBye }));
    else if (key === 'isLegBye') setPendingExtras(e => ({ ...e, isWide: false, isNoBall: false, isLegBye: !e.isLegBye }));
  };

  const handleRun = (runs: number) => {
    if (needsNewBatsman) { setShowNextBatsman(true); return; }
    addBall({ runs, ...pendingExtras });
    setPendingExtras({});
  };

  const handleWicket = (data: { type: WicketType; batsmanId: string; fielderId?: string; runs?: number }) => {
    addBall({
      runs: data.runs ?? 0,
      ...pendingExtras,
      wicket: { type: data.type, batsmanId: data.batsmanId, bowlerId: innings.currentBowlerId, fielderId: data.fielderId },
    });
    setPendingExtras({});
    setShowWicket(false);
  };

  const handleSelectNextBatsman = (playerId: string) => {
    setNextBatsman(playerId);
    setShowNextBatsman(false);
  };

  const handleUndo = () => {
    Alert.alert('Undo Last Ball', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Undo', style: 'destructive', onPress: undoBall },
    ]);
  };

  const handleEndInnings = () => {
    Alert.alert('End Innings', 'End the current innings?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'End Innings', style: 'destructive', onPress: () => {
          endInnings();
          // ScoringScreen stays mounted; showInningsBreak will become true
          // automatically via the store status change → modal appears
        }
      },
    ]);
  };

  // Called from InningsBreakModal once openers & bowler are chosen
  const handleStartSecondInnings = (
    battingTeamId: string,
    openers: [string, string],
    bowlerId: string,
  ) => {
    startInnings(battingTeamId, openers, bowlerId);
    // Store sets status back to 'live' and currentInningsIndex to 1
    // ScoringScreen re-renders with new innings data automatically
  };

  const ballLabel = (b: typeof innings.balls[0]) => {
    if (b.wicket) return 'W';
    if (b.isWide) return 'Wd';
    if (b.isNoBall) return 'Nb';
    if (b.isBye) return `${b.runs}b`;
    if (b.isLegBye) return `${b.runs}lb`;
    return String(b.runs);
  };

  const ballColor = (b: typeof innings.balls[0]) => {
    if (b.wicket) return Colors.wicket;
    if (b.isWide) return Colors.wide;
    if (b.isNoBall) return Colors.noBall;
    if (b.runs === 4) return Colors.four;
    if (b.runs === 6) return Colors.six;
    return Colors.text2;
  };

  const ballBg = (b: typeof innings.balls[0]) => {
    if (b.wicket) return Colors.dangerMuted;
    if (b.runs === 4) return Colors.infoMuted;
    if (b.runs === 6) return Colors.accentMuted;
    return Colors.bg3;
  };

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right', 'bottom']}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

        {/* ── Wicket-fell banner ── */}
        {needsNewBatsman && (
          <TouchableOpacity
            style={styles.needBatsmanBanner}
            onPress={() => setShowNextBatsman(true)}
            activeOpacity={0.85}
          >
            <Text style={styles.needBatsmanText}>🏏 Wicket fell! Tap to select next batsman</Text>
          </TouchableOpacity>
        )}

        {/* ─── Scoreboard ─── */}
        <View style={styles.scoreBoard}>
          {innings.nextBallIsFreeHit && (
            <View style={styles.freeHitBadge}>
              <Text style={styles.freeHitText}>⚡ FREE HIT</Text>
            </View>
          )}
          {/* Innings label */}
          <Text style={styles.inningsLabel}>
            {innings.inningsNumber === 1 ? '1st Innings' : '2nd Innings'}
          </Text>
          <Text style={styles.teamName}>{battingTeam.name}</Text>
          <View style={styles.mainScore}>
            <Text style={styles.runs}>{innings.totalRuns}</Text>
            <Text style={styles.slash}>/</Text>
            <Text style={styles.wickets}>{innings.totalWickets}</Text>
          </View>
          <Text style={styles.overs}>
            {formatOvers(innings.legalBallsBowled)} / {currentMatch.oversPerInnings} ov
          </Text>
          {innings.target && (
            <View style={styles.targetBanner}>
              <Text style={styles.targetText}>
                Target {innings.target} • Need {Math.max(0, innings.target - innings.totalRuns)} from {bRemaining} balls
              </Text>
            </View>
          )}
          <View style={styles.rateRow}>
            <View style={styles.rateBox}>
              <Text style={styles.rateValue}>{crr}</Text>
              <Text style={styles.rateLabel}>CRR</Text>
            </View>
            {rrr && (
              <View style={styles.rateBox}>
                <Text style={[styles.rateValue, { color: parseFloat(rrr) > parseFloat(crr) ? Colors.danger : Colors.primary }]}>{rrr}</Text>
                <Text style={styles.rateLabel}>RRR</Text>
              </View>
            )}
            <View style={styles.rateBox}>
              <Text style={styles.rateValue}>{bRemaining}</Text>
              <Text style={styles.rateLabel}>Balls Left</Text>
            </View>
          </View>
        </View>

        {/* ─── Current Over ─── */}
        <View style={styles.overRow}>
          <Text style={styles.overLabel}>This Over</Text>
          <View style={styles.ballsRow}>
            {Array.from({ length: 6 }).map((_, i) => {
              const b = currentOverBalls[i];
              if (!b) return (
                <View key={i} style={styles.ballEmpty}>
                  <Text style={{ color: Colors.text3, fontSize: 10 }}>·</Text>
                </View>
              );
              return (
                <View key={i} style={[styles.ballCircle, { backgroundColor: ballBg(b), borderColor: ballColor(b) }]}>
                  <Text style={{ color: ballColor(b), fontWeight: '800', fontSize: Typography.xs }}>{ballLabel(b)}</Text>
                </View>
              );
            })}
          </View>
          <Text style={styles.overRuns}>
            {currentOverBalls.reduce((sum, b) => sum + b.totalRuns, 0)} runs
          </Text>
        </View>

        {/* ─── Batsmen ─── */}
        <View style={styles.card}>
          <Text style={styles.tableHeader}>Batsman</Text>
          {[striker, nonStriker].filter(Boolean).map(b => b && (
            <View key={b.playerId} style={styles.batsmanRow}>
              <View style={styles.batsmanNameCol}>
                {b.isStriker && <Text style={styles.strikerDot}>●</Text>}
                <Text style={[styles.batsmanName, b.isStriker && { color: Colors.primary }]}>
                  {getPlayerName(currentMatch, b.playerId)}
                </Text>
              </View>
              <Text style={styles.batsmanRuns}>{b.runs}</Text>
              <Text style={styles.batsmanBalls}>({b.balls})</Text>
              <Text style={styles.batsmanSR}>{strikeRate(b.runs, b.balls)}</Text>
            </View>
          ))}
          {needsNewBatsman && (
            <TouchableOpacity
              style={styles.waitingBatsmanRow}
              onPress={() => setShowNextBatsman(true)}
              activeOpacity={0.8}
            >
              <Text style={styles.strikerDot}>●</Text>
              <Text style={[styles.batsmanName, { color: Colors.wide, flex: 1 }]}>
                Waiting for next batsman...
              </Text>
              <Text style={{ color: Colors.wide, fontSize: Typography.xs, fontWeight: '700' }}>
                Select ›
              </Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity onPress={rotateBatsmen} style={styles.rotateBtn}>
            <Text style={styles.rotateText}>⇄ Rotate Strike</Text>
          </TouchableOpacity>
        </View>

        {/* ─── Bowler ─── */}
        {currentBowler && (
          <View style={styles.card}>
            <Text style={styles.tableHeader}>Bowler</Text>
            <View style={styles.batsmanRow}>
              <Text style={[styles.batsmanName, { flex: 1 }]}>
                {getPlayerName(currentMatch, currentBowler.playerId)}
              </Text>
              <Text style={styles.batsmanRuns}>{formatOvers(currentBowler.legalBalls)}</Text>
              <Text style={styles.batsmanBalls}>ov</Text>
              <Text style={styles.batsmanRuns}>{currentBowler.runs}</Text>
              <Text style={styles.batsmanBalls}>runs</Text>
              <Text style={styles.batsmanRuns}>{currentBowler.wickets}</Text>
              <Text style={styles.batsmanBalls}>wkts</Text>
            </View>
          </View>
        )}

        {/* ─── Extras ─── */}
        <View style={styles.extrasRow}>
          {[
            { key: 'isWide' as const, label: 'Wide', color: Colors.wide },
            { key: 'isNoBall' as const, label: 'No Ball', color: Colors.noBall },
            { key: 'isBye' as const, label: 'Bye', color: Colors.text2 },
            { key: 'isLegBye' as const, label: 'Leg Bye', color: Colors.text2 },
          ].map(ex => (
            <TouchableOpacity
              key={ex.key}
              onPress={() => toggleExtra(ex.key)}
              style={[
                styles.extraBtn,
                pendingExtras[ex.key] && { backgroundColor: ex.color + '33', borderColor: ex.color },
              ]}
              activeOpacity={0.8}
            >
              <Text style={[styles.extraLabel, pendingExtras[ex.key] && { color: ex.color }]}>
                {ex.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {anyExtraActive && (
          <View style={styles.extraHint}>
            <Text style={styles.extraHintText}>Extra selected — tap a run to confirm</Text>
          </View>
        )}

        {/* ─── Run Buttons ─── */}
        <View style={[styles.runGrid, needsNewBatsman && { opacity: 0.35 }]}>
          {[0, 1, 2, 3, 4, 6].map(r => (
            <RunButton
              key={r}
              runs={r}
              onPress={() => handleRun(r)}
              color={r === 4 ? Colors.four : r === 6 ? Colors.six : Colors.text1}
              bgColor={r === 4 ? Colors.infoMuted : r === 6 ? Colors.accentMuted : Colors.bg3}
              borderColor={r === 4 ? Colors.four : r === 6 ? Colors.six : Colors.border}
            />
          ))}
          <RunButton
            runs={5}
            onPress={() => handleRun(5)}
            color={Colors.text2}
            bgColor={Colors.bg3}
            borderColor={Colors.border}
          />
        </View>

        {/* ─── Wicket ─── */}
        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={[styles.wicketBtn, needsNewBatsman && { opacity: 0.35 }]}
            onPress={() => !needsNewBatsman && setShowWicket(true)}
            activeOpacity={0.85}
          >
            <Text style={styles.wicketBtnText}>🚨 Wicket</Text>
          </TouchableOpacity>
        </View>

        {/* ─── Utility Controls ─── */}
        <View style={styles.controlsRow}>
          <CButton
            label="↩ Undo"
            onPress={handleUndo}
            variant="secondary"
            size="sm"
            disabled={innings.balls.length === 0}
            style={{ flex: 1 }}
          />
          <CButton
            label="New Bowler"
            onPress={() => setShowBowlerSelect(true)}
            variant="accent"
            size="sm"
            style={{ flex: 1, marginHorizontal: 8 }}
          />
          <CButton
            label="End Innings"
            onPress={handleEndInnings}
            variant="ghost"
            size="sm"
            style={{ flex: 1 }}
          />
        </View>

        {/* ─── Extras Summary ─── */}
        <View style={styles.card}>
          <Text style={styles.tableHeader}>Extras</Text>
          <View style={styles.extrasTotal}>
            <View style={styles.extraStat}>
              <Text style={styles.extraStatVal}>{innings.extras.wides}</Text>
              <Text style={styles.extraStatLabel}>Wd</Text>
            </View>
            <View style={styles.extraStat}>
              <Text style={styles.extraStatVal}>{innings.extras.noBalls}</Text>
              <Text style={styles.extraStatLabel}>Nb</Text>
            </View>
            <View style={styles.extraStat}>
              <Text style={styles.extraStatVal}>{innings.extras.byes}</Text>
              <Text style={styles.extraStatLabel}>B</Text>
            </View>
            <View style={styles.extraStat}>
              <Text style={styles.extraStatVal}>{innings.extras.legByes}</Text>
              <Text style={styles.extraStatLabel}>Lb</Text>
            </View>
            <View style={[styles.extraStat, { borderLeftWidth: 1, borderLeftColor: Colors.border, paddingLeft: 16 }]}>
              <Text style={[styles.extraStatVal, { color: Colors.primary }]}>
                {innings.extras.wides + innings.extras.noBalls + innings.extras.byes + innings.extras.legByes}
              </Text>
              <Text style={styles.extraStatLabel}>Total</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* ─── Wicket Modal ─── */}
      <WicketModal
        visible={showWicket}
        match={currentMatch}
        innings={innings}
        onConfirm={handleWicket}
        onDismiss={() => setShowWicket(false)}
      />

      {/* ─── Bowler Select Modal ─── */}
      <BowlerSelectModal
        visible={showBowlerSelect}
        match={currentMatch}
        bowlingTeamId={innings.bowlingTeamId}
        onSelect={(id) => { setBowler(id); setShowBowlerSelect(false); }}
        onDismiss={() => setShowBowlerSelect(false)}
      />

      {/* ─── Next Batsman Modal ─── */}
      <NextBatsmanModal
        visible={showNextBatsman}
        match={currentMatch}
        battingTeamId={innings.battingTeamId}
        usedPlayerIds={usedBatsmanIds}
        onSelect={handleSelectNextBatsman}
      />

      {/* ─── Innings Break Setup Modal (replaces SecondInningsSetup screen) ─── */}
      <InningsBreakModal
        visible={showInningsBreak}
        match={currentMatch}
        onStart={handleStartSecondInnings}
      />

      {/* ─── Match Over Overlay ─── */}
      <MatchOverOverlay
        visible={showMatchOver}
        result={currentMatch.result ?? ''}
        onDone={() => navigation.navigate('Home' as never)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.bg0 },
  scroll: { flex: 1 },
  content: { padding: Spacing.base, paddingBottom: 48 },
  needBatsmanBanner: {
    backgroundColor: Colors.wide + '22',
    borderRadius: Radius.md,
    borderWidth: 1.5,
    borderColor: Colors.wide,
    paddingVertical: 12,
    paddingHorizontal: Spacing.base,
    marginBottom: Spacing.md,
    alignItems: 'center',
  },
  needBatsmanText: {
    color: Colors.wide,
    fontSize: Typography.sm,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  waitingBatsmanRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  scoreBoard: {
    backgroundColor: Colors.bg1,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    alignItems: 'center',
    marginBottom: Spacing.md,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 10,
  },
  inningsLabel: {
    color: Colors.text3,
    fontSize: Typography.xs,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  freeHitBadge: {
    backgroundColor: Colors.accentMuted,
    borderRadius: Radius.full,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderWidth: 1.5,
    borderColor: Colors.accent,
    marginBottom: Spacing.sm,
  },
  freeHitText: { color: Colors.accent, fontWeight: '800', fontSize: Typography.xs, letterSpacing: 1 },
  teamName: { color: Colors.text2, fontSize: Typography.sm, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1 },
  mainScore: { flexDirection: 'row', alignItems: 'flex-end', marginTop: 4 },
  runs: { color: Colors.text1, fontSize: Typography.jumbo, fontWeight: '900', lineHeight: Typography.jumbo + 8 },
  slash: { color: Colors.text3, fontSize: Typography.xxxl, fontWeight: '300', marginBottom: 8, marginHorizontal: 4 },
  wickets: { color: Colors.text2, fontSize: Typography.xxxl, fontWeight: '700', marginBottom: 6 },
  overs: { color: Colors.text3, fontSize: Typography.base, marginTop: 4 },
  targetBanner: {
    backgroundColor: Colors.dangerMuted, borderRadius: Radius.sm, borderWidth: 1,
    borderColor: Colors.danger, paddingHorizontal: 14, paddingVertical: 6, marginTop: 10,
  },
  targetText: { color: Colors.danger, fontSize: Typography.sm, fontWeight: '700' },
  rateRow: { flexDirection: 'row', gap: 20, marginTop: 14 },
  rateBox: { alignItems: 'center' },
  rateValue: { color: Colors.primary, fontSize: Typography.lg, fontWeight: '800' },
  rateLabel: { color: Colors.text3, fontSize: Typography.xs, marginTop: 1 },
  overRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bg1,
    borderRadius: Radius.md,
    borderWidth: 1, borderColor: Colors.border,
    padding: Spacing.sm,
    marginBottom: Spacing.md,
    gap: Spacing.sm,
  },
  overLabel: { color: Colors.text3, fontSize: Typography.xs, fontWeight: '700', width: 44 },
  ballsRow: { flex: 1, flexDirection: 'row', gap: 6 },
  ballCircle: {
    width: 34, height: 34, borderRadius: 17,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5,
  },
  ballEmpty: {
    width: 34, height: 34, borderRadius: 17,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: Colors.border,
    borderStyle: 'dashed',
  },
  overRuns: { color: Colors.text3, fontSize: Typography.xs, fontWeight: '700', width: 44, textAlign: 'right' },
  card: {
    backgroundColor: Colors.bg1,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  tableHeader: { color: Colors.text3, fontSize: Typography.xs, fontWeight: '700', letterSpacing: 0.8, textTransform: 'uppercase', marginBottom: Spacing.sm },
  batsmanRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6 },
  batsmanNameCol: { flex: 1, flexDirection: 'row', alignItems: 'center' },
  strikerDot: { color: Colors.primary, marginRight: 6, fontSize: 10 },
  batsmanName: { color: Colors.text1, fontSize: Typography.sm, fontWeight: '500' },
  batsmanRuns: { color: Colors.text1, fontSize: Typography.base, fontWeight: '700', minWidth: 32, textAlign: 'right' },
  batsmanBalls: { color: Colors.text3, fontSize: Typography.xs, minWidth: 24 },
  batsmanSR: { color: Colors.text3, fontSize: Typography.xs, minWidth: 36, textAlign: 'right' },
  rotateBtn: { marginTop: 8, alignSelf: 'flex-end' },
  rotateText: { color: Colors.primary, fontSize: Typography.xs, fontWeight: '700' },
  extrasRow: { flexDirection: 'row', gap: 8, marginBottom: Spacing.sm },
  extraBtn: {
    flex: 1, paddingVertical: 10, borderRadius: Radius.md,
    borderWidth: 1.5, borderColor: Colors.border, backgroundColor: Colors.bg1,
    alignItems: 'center',
  },
  extraLabel: { color: Colors.text3, fontSize: Typography.xs, fontWeight: '700' },
  extraHint: {
    backgroundColor: Colors.accentMuted, borderRadius: Radius.sm, borderWidth: 1,
    borderColor: Colors.accent, paddingHorizontal: 12, paddingVertical: 6, marginBottom: Spacing.md,
  },
  extraHintText: { color: Colors.accent, fontSize: Typography.xs, fontWeight: '600', textAlign: 'center' },
  runGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'center',
    marginBottom: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  actionsRow: { marginBottom: Spacing.md },
  wicketBtn: {
    backgroundColor: Colors.dangerMuted,
    borderRadius: Radius.md,
    borderWidth: 2,
    borderColor: Colors.danger,
    paddingVertical: 16,
    alignItems: 'center',
  },
  wicketBtnText: { color: Colors.danger, fontSize: Typography.md, fontWeight: '800', letterSpacing: 0.5 },
  controlsRow: { flexDirection: 'row', marginBottom: Spacing.md },
  extrasTotal: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  extraStat: { alignItems: 'center' },
  extraStatVal: { color: Colors.text1, fontSize: Typography.lg, fontWeight: '800' },
  extraStatLabel: { color: Colors.text3, fontSize: Typography.xs },
});