import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  Alert, FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useMatchStore } from '../store/matchStore';
import { Colors, Spacing, Radius, Typography } from '../theme';
import { CButton, CInput, Badge } from '../components/ui';

export default function TeamSetupScreen() {
  const navigation = useNavigation();
  const { currentMatch, addPlayer, removePlayer, startInnings } = useMatchStore();
  const [activeTab, setActiveTab] = useState<'t1' | 't2'>('t1');
  const [playerName, setPlayerName] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Toss / innings start state
  const [tossWinner, setTossWinner] = useState<'t1' | 't2' | null>(null);
  const [tossDecision, setTossDecision] = useState<'bat' | 'field' | null>(null);
  const [battingFirst, setBattingFirst] = useState<'t1' | 't2' | null>(null);
  const [step, setStep] = useState<'squad' | 'toss' | 'openers'>('squad');

  // Openers selection
  const [striker, setStriker] = useState<string | null>(null);
  const [nonStriker, setNonStriker] = useState<string | null>(null);
  const [openingBowler, setOpeningBowler] = useState<string | null>(null);

  if (!currentMatch) return (
    <View style={{ flex: 1, backgroundColor: Colors.bg0, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ color: Colors.text2 }}>No match found.</Text>
    </View>
  );

  const team = activeTab === 't1' ? currentMatch.team1 : currentMatch.team2;
  const bowlingTeam = battingFirst === 't1' ? currentMatch.team2 : currentMatch.team1;

  const handleAddPlayer = () => {
    if (!playerName.trim()) {
      setErrors({ player: 'Enter a player name' });
      return;
    }
    addPlayer(activeTab, playerName.trim());
    setPlayerName('');
    setErrors({});
  };

  const handleRemovePlayer = (teamId: string, playerId: string, name: string) => {
    Alert.alert('Remove Player', `Remove ${name} from the squad?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => removePlayer(teamId, playerId) },
    ]);
  };

  const canProceedToToss =
    currentMatch.team1.players.length >= 2 &&
    currentMatch.team2.players.length >= 2;

  const canStartInnings = striker && nonStriker && openingBowler && striker !== nonStriker;

  const handleStartInnings = () => {
    if (!battingFirst || !striker || !nonStriker || !openingBowler) return;
    startInnings(battingFirst, [striker, nonStriker], openingBowler);
    navigation.navigate('Scoring' as never);
  };

  // ─── Squad Tab ───────────────────────────────────────────────────────────
  if (step === 'squad') {
    return (
      <SafeAreaView style={styles.safe} edges={['left', 'right', 'bottom']}>
        <ScrollView style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">

          {/* Tab Switcher */}
          <View style={styles.tabRow}>
            {(['t1', 't2'] as const).map(t => {
              const tm = t === 't1' ? currentMatch.team1 : currentMatch.team2;
              const active = activeTab === t;
              return (
                <TouchableOpacity
                  key={t}
                  onPress={() => setActiveTab(t)}
                  style={[styles.tab, active && styles.tabActive]}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.tabText, active && styles.tabTextActive]}>{tm.name}</Text>
                  <Badge
                    label={String(tm.players.length)}
                    color={active ? Colors.bg0 : Colors.text3}
                    bgColor={active ? Colors.primary : Colors.bg3}
                  />
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Add Player */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Add Player to {team.name}</Text>
            <View style={styles.addRow}>
              <CInput
                placeholder="Player name"
                value={playerName}
                onChangeText={t => { setPlayerName(t); setErrors({}); }}
                error={errors.player}
                containerStyle={{ flex: 1, marginBottom: 0 }}
                onSubmitEditing={handleAddPlayer}
                returnKeyType="done"
              />
              <CButton
                label="Add"
                onPress={handleAddPlayer}
                variant="primary"
                style={{ marginLeft: 10, paddingHorizontal: 20 }}
              />
            </View>
          </View>

          {/* Player List */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>{team.name} Squad</Text>
              <Badge label={`${team.players.length} players`} color={Colors.text2} bgColor={Colors.bg3} />
            </View>
            {team.players.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyText}>No players yet.</Text>
                <Text style={styles.emptyHint}>Add at least 2 to start.</Text>
              </View>
            ) : (
              team.players.map((p, i) => (
                <View key={p.id} style={styles.playerRow}>
                  <View style={styles.playerNum}>
                    <Text style={styles.playerNumText}>{i + 1}</Text>
                  </View>
                  <Text style={styles.playerName}>{p.name}</Text>
                  <TouchableOpacity
                    onPress={() => handleRemovePlayer(team.id, p.id, p.name)}
                    style={styles.removeBtn}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <Text style={{ color: Colors.danger, fontSize: 18 }}>×</Text>
                  </TouchableOpacity>
                </View>
              ))
            )}
          </View>

          {/* Both teams summary */}
          <View style={styles.summaryRow}>
            <View style={[styles.teamSummary, !canProceedToToss && currentMatch.team1.players.length < 2 && styles.teamSummaryWarn]}>
              <Text style={styles.teamSummaryName}>{currentMatch.team1.name}</Text>
              <Text style={styles.teamSummaryCount}>{currentMatch.team1.players.length} players</Text>
            </View>
            <View style={[styles.teamSummary, !canProceedToToss && currentMatch.team2.players.length < 2 && styles.teamSummaryWarn]}>
              <Text style={styles.teamSummaryName}>{currentMatch.team2.name}</Text>
              <Text style={styles.teamSummaryCount}>{currentMatch.team2.players.length} players</Text>
            </View>
          </View>

          {!canProceedToToss && (
            <Text style={styles.hint}>⚠ Add at least 2 players to each team to continue.</Text>
          )}

          <CButton
            label="Proceed to Toss →"
            onPress={() => setStep('toss')}
            variant="primary"
            size="lg"
            fullWidth
            disabled={!canProceedToToss}
            style={{ marginTop: 8 }}
          />
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ─── Toss Step ───────────────────────────────────────────────────────────
  if (step === 'toss') {
    const winner = tossWinner === 't1' ? currentMatch.team1 : tossWinner === 't2' ? currentMatch.team2 : null;
    return (
      <SafeAreaView style={styles.safe} edges={['left', 'right', 'bottom']}>
        <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>

          <View style={styles.tossHeader}>
            <Text style={styles.tossEmoji}>🪙</Text>
            <Text style={styles.tossTitle}>Toss</Text>
            <Text style={styles.tossSub}>Who won the toss?</Text>
          </View>

          <View style={styles.tossTeams}>
            {(['t1', 't2'] as const).map(t => {
              const tm = t === 't1' ? currentMatch.team1 : currentMatch.team2;
              return (
                <TouchableOpacity
                  key={t}
                  onPress={() => { setTossWinner(t); setTossDecision(null); setBattingFirst(null); }}
                  activeOpacity={0.8}
                  style={[styles.tossTeamBtn, tossWinner === t && styles.tossTeamBtnActive]}
                >
                  <Text style={[styles.tossTeamName, tossWinner === t && { color: Colors.bg0 }]}>{tm.name}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {tossWinner && (
            <>
              <Text style={styles.decisionLabel}>{winner?.name} chose to...</Text>
              <View style={styles.decisionRow}>
                <TouchableOpacity
                  onPress={() => {
                    setTossDecision('bat');
                    setBattingFirst(tossWinner);
                  }}
                  style={[styles.decisionBtn, tossDecision === 'bat' && styles.decisionBtnActive]}
                  activeOpacity={0.8}
                >
                  <Text style={styles.decisionIcon}>🏏</Text>
                  <Text style={[styles.decisionText, tossDecision === 'bat' && { color: Colors.primary }]}>Bat First</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => {
                    setTossDecision('field');
                    setBattingFirst(tossWinner === 't1' ? 't2' : 't1');
                  }}
                  style={[styles.decisionBtn, tossDecision === 'field' && styles.decisionBtnActive]}
                  activeOpacity={0.8}
                >
                  <Text style={styles.decisionIcon}>🥎</Text>
                  <Text style={[styles.decisionText, tossDecision === 'field' && { color: Colors.primary }]}>Field First</Text>
                </TouchableOpacity>
              </View>
            </>
          )}

          {battingFirst && (
            <View style={styles.tossResult}>
              <Text style={styles.tossResultText}>
                🏏 {(battingFirst === 't1' ? currentMatch.team1 : currentMatch.team2).name} will bat first
              </Text>
            </View>
          )}

          <View style={styles.tossFooter}>
            <CButton
              label="← Back"
              onPress={() => setStep('squad')}
              variant="ghost"
              style={{ flex: 1, marginRight: 8 }}
            />
            <CButton
              label="Select Openers →"
              onPress={() => setStep('openers')}
              variant="primary"
              disabled={!battingFirst}
              style={{ flex: 2 }}
            />
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ─── Openers Step ────────────────────────────────────────────────────────
  const battingTeam = battingFirst === 't1' ? currentMatch.team1 : currentMatch.team2;

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right', 'bottom']}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>

        <Text style={styles.openersTitle}>Select Opening Players</Text>

        {/* Opening Batsmen */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>🏏 {battingTeam.name} — Opening Batsmen</Text>
          {battingTeam.players.map(p => {
            const isStriker = striker === p.id;
            const isNonStriker = nonStriker === p.id;
            const selected = isStriker || isNonStriker;
            return (
              <TouchableOpacity
                key={p.id}
                onPress={() => {
                  if (isStriker) { setStriker(null); return; }
                  if (isNonStriker) { setNonStriker(null); return; }
                  if (!striker) setStriker(p.id);
                  else if (!nonStriker && p.id !== striker) setNonStriker(p.id);
                }}
                style={[styles.playerSelectRow, selected && styles.playerSelectRowActive]}
                activeOpacity={0.8}
              >
                <View style={[styles.playerSelectCheck, selected && styles.playerSelectCheckActive]}>
                  {selected && <Text style={{ color: Colors.bg0, fontSize: 12, fontWeight: '800' }}>✓</Text>}
                </View>
                <Text style={[styles.playerSelectName, selected && { color: Colors.primary }]}>{p.name}</Text>
                {isStriker && <Badge label="Striker" color={Colors.primary} bgColor={Colors.primaryMuted} />}
                {isNonStriker && <Badge label="Non-striker" color={Colors.accent} bgColor={Colors.accentMuted} />}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Opening Bowler */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>🎳 {bowlingTeam.name} — Opening Bowler</Text>
          {bowlingTeam.players.map(p => {
            const selected = openingBowler === p.id;
            return (
              <TouchableOpacity
                key={p.id}
                onPress={() => setOpeningBowler(selected ? null : p.id)}
                style={[styles.playerSelectRow, selected && styles.playerSelectRowActive]}
                activeOpacity={0.8}
              >
                <View style={[styles.playerSelectCheck, selected && styles.playerSelectCheckActive]}>
                  {selected && <Text style={{ color: Colors.bg0, fontSize: 12, fontWeight: '800' }}>✓</Text>}
                </View>
                <Text style={[styles.playerSelectName, selected && { color: Colors.primary }]}>{p.name}</Text>
                {selected && <Badge label="Bowler" color={Colors.info} bgColor={Colors.infoMuted} />}
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.tossFooter}>
          <CButton
            label="← Toss"
            onPress={() => setStep('toss')}
            variant="ghost"
            style={{ flex: 1, marginRight: 8 }}
          />
          <CButton
            label="Start Match 🏏"
            onPress={handleStartInnings}
            variant="primary"
            disabled={!canStartInnings}
            style={{ flex: 2 }}
          />
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.bg0 },
  scroll: { flex: 1 },
  content: { padding: Spacing.base, paddingBottom: 48 },

  tabRow: { flexDirection: 'row', gap: 10, marginBottom: Spacing.md },
  tab: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    paddingVertical: 12,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.bg1,
  },
  tabActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  tabText: { color: Colors.text2, fontWeight: '600', fontSize: Typography.sm },
  tabTextActive: { color: Colors.bg0, fontWeight: '800' },

  card: {
    backgroundColor: Colors.bg1,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.base,
    marginBottom: Spacing.md,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: Spacing.md },
  cardTitle: {
    color: Colors.text2,
    fontSize: Typography.xs,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: Spacing.md,
  },

  addRow: { flexDirection: 'row', alignItems: 'flex-start' },

  playerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  playerNum: {
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: Colors.bg3,
    alignItems: 'center', justifyContent: 'center',
    marginRight: 12,
  },
  playerNumText: { color: Colors.text3, fontSize: Typography.xs, fontWeight: '700' },
  playerName: { flex: 1, color: Colors.text1, fontSize: Typography.base },
  removeBtn: { padding: 4 },

  emptyState: { alignItems: 'center', paddingVertical: Spacing.xl },
  emptyText: { color: Colors.text2, fontSize: Typography.base },
  emptyHint: { color: Colors.text3, fontSize: Typography.sm, marginTop: 4 },

  summaryRow: { flexDirection: 'row', gap: 10, marginBottom: Spacing.md },
  teamSummary: {
    flex: 1, backgroundColor: Colors.bg1, borderRadius: Radius.md, padding: Spacing.md,
    borderWidth: 1, borderColor: Colors.border, alignItems: 'center',
  },
  teamSummaryWarn: { borderColor: Colors.wide },
  teamSummaryName: { color: Colors.text1, fontSize: Typography.sm, fontWeight: '700' },
  teamSummaryCount: { color: Colors.text3, fontSize: Typography.xs, marginTop: 2 },
  hint: { color: Colors.wide, fontSize: Typography.xs, textAlign: 'center', marginBottom: Spacing.md },

  // Toss
  tossHeader: { alignItems: 'center', paddingVertical: Spacing.xl },
  tossEmoji: { fontSize: 48 },
  tossTitle: { color: Colors.text1, fontSize: Typography.xxl, fontWeight: '900', marginTop: 8 },
  tossSub: { color: Colors.text3, fontSize: Typography.base, marginTop: 4 },
  tossTeams: { flexDirection: 'row', gap: 12, marginBottom: Spacing.xl },
  tossTeamBtn: {
    flex: 1, paddingVertical: 18, borderRadius: Radius.lg, borderWidth: 2,
    borderColor: Colors.border, backgroundColor: Colors.bg1, alignItems: 'center',
  },
  tossTeamBtnActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  tossTeamName: { color: Colors.text1, fontSize: Typography.md, fontWeight: '700' },
  decisionLabel: { color: Colors.text2, fontSize: Typography.base, textAlign: 'center', marginBottom: Spacing.md },
  decisionRow: { flexDirection: 'row', gap: 12, marginBottom: Spacing.xl },
  decisionBtn: {
    flex: 1, paddingVertical: 20, borderRadius: Radius.lg, borderWidth: 2,
    borderColor: Colors.border, backgroundColor: Colors.bg1, alignItems: 'center',
  },
  decisionBtnActive: { borderColor: Colors.primary, backgroundColor: Colors.primaryMuted },
  decisionIcon: { fontSize: 32 },
  decisionText: { color: Colors.text1, fontSize: Typography.base, fontWeight: '700', marginTop: 6 },
  tossResult: {
    backgroundColor: Colors.primaryMuted, borderRadius: Radius.md, borderWidth: 1,
    borderColor: Colors.borderBright, padding: Spacing.md, alignItems: 'center', marginBottom: Spacing.xl,
  },
  tossResultText: { color: Colors.primary, fontSize: Typography.base, fontWeight: '700' },
  tossFooter: { flexDirection: 'row', marginTop: 16 },

  // Openers
  openersTitle: {
    color: Colors.text1, fontSize: Typography.xl, fontWeight: '800', marginBottom: Spacing.lg, textAlign: 'center',
  },
  playerSelectRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  playerSelectRowActive: { backgroundColor: Colors.primaryMuted, marginHorizontal: -16, paddingHorizontal: 16 },
  playerSelectCheck: {
    width: 24, height: 24, borderRadius: 12,
    borderWidth: 2, borderColor: Colors.border,
    alignItems: 'center', justifyContent: 'center',
  },
  playerSelectCheckActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  playerSelectName: { flex: 1, color: Colors.text1, fontSize: Typography.base, fontWeight: '500' },
});