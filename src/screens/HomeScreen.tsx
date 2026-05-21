import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useMatchStore } from '../store/matchStore';
import { Colors, Spacing, Radius, Typography } from '../theme';
import { CButton, Badge } from '../components/ui';
import { formatOvers, calcCRR } from '../utils/cricket';

export default function HomeScreen() {
  const navigation = useNavigation();
  const { currentMatch, resetMatch } = useMatchStore();

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'live': return Colors.danger;
      case 'completed': return Colors.primary;
      case 'innings_break': return Colors.accent;
      default: return Colors.text3;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'live': return 'LIVE';
      case 'completed': return 'COMPLETED';
      case 'innings_break': return 'INNINGS BREAK';
      default: return 'NOT STARTED';
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.bg0} />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

        {/* ─── Header ─── */}
        <View style={styles.header}>
          <View style={styles.logoMark}>
            <Text style={styles.logoIcon}>🏏</Text>
          </View>
          <Text style={styles.appTitle}>CricScore</Text>
          <Text style={styles.appSubtitle}>Professional Cricket Scorer</Text>
        </View>

        {/* ─── Primary Action ─── */}
        <TouchableOpacity
          style={styles.newMatchBtn}
          onPress={() => navigation.navigate('CreateMatch' as never)}
          activeOpacity={0.85}
        >
          <View style={styles.newMatchInner}>
            <Text style={styles.newMatchIcon}>＋</Text>
            <View>
              <Text style={styles.newMatchTitle}>New Match</Text>
              <Text style={styles.newMatchSub}>Set up teams, format & toss</Text>
            </View>
          </View>
          <Text style={{ color: Colors.bg0, fontSize: 20 }}>›</Text>
        </TouchableOpacity>

        {/* ─── Current Match Card ─── */}
        {currentMatch && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Current Match</Text>
            <View style={styles.matchCard}>

              {/* Status pill */}
              <View style={styles.matchCardHeader}>
                <Text style={styles.matchTitle}>{currentMatch.title}</Text>
                <View style={[styles.statusDot, { backgroundColor: getStatusColor(currentMatch.status) }]} />
                <Text style={[styles.statusText, { color: getStatusColor(currentMatch.status) }]}>
                  {getStatusLabel(currentMatch.status)}
                </Text>
              </View>

              {/* Innings break info */}
              {currentMatch.status === 'innings_break' && currentMatch.innings[0] && (
                <View style={styles.inningsBreakBanner}>
                  <Text style={styles.inningsBreakText}>
                    1st Innings: {currentMatch.innings[0].battingTeamId === 't1'
                      ? currentMatch.team1.name
                      : currentMatch.team2.name
                    } scored {currentMatch.innings[0].totalRuns}/{currentMatch.innings[0].totalWickets}
                  </Text>
                  <Text style={styles.inningsBreakTarget}>
                    Target: {currentMatch.innings[0].totalRuns + 1} runs
                  </Text>
                </View>
              )}

              <View style={styles.teamsRow}>
                <View style={styles.teamBlock}>
                  <Text style={styles.teamName}>{currentMatch.team1.name}</Text>
                  {currentMatch.innings.filter(i => i.battingTeamId === 't1').map(inn => (
                    <Text key={inn.id} style={styles.inningsScore}>
                      {inn.totalRuns}/{inn.totalWickets}
                      {'  '}
                      <Text style={styles.inningsOvers}>({formatOvers(inn.legalBallsBowled)})</Text>
                    </Text>
                  ))}
                </View>
                <Text style={styles.vs}>vs</Text>
                <View style={[styles.teamBlock, { alignItems: 'flex-end' }]}>
                  <Text style={styles.teamName}>{currentMatch.team2.name}</Text>
                  {currentMatch.innings.filter(i => i.battingTeamId === 't2').map(inn => (
                    <Text key={inn.id} style={[styles.inningsScore, { textAlign: 'right' }]}>
                      {inn.totalRuns}/{inn.totalWickets}
                      {'  '}
                      <Text style={styles.inningsOvers}>({formatOvers(inn.legalBallsBowled)})</Text>
                    </Text>
                  ))}
                </View>
              </View>

              <View style={styles.matchMeta}>
                <Badge
                  label={currentMatch.format}
                  color={Colors.primary}
                  bgColor={Colors.primaryMuted}
                />
                <Badge
                  label={`${currentMatch.oversPerInnings} overs`}
                  color={Colors.text2}
                  bgColor={Colors.bg3}
                />
              </View>

              {currentMatch.result && (
                <View style={styles.resultBanner}>
                  <Text style={styles.resultText}>🏆 {currentMatch.result}</Text>
                </View>
              )}

              <View style={styles.matchActions}>
                {(currentMatch.status === 'live' || currentMatch.status === 'innings_break') && (
                  <CButton
                    label={
                      currentMatch.status === 'innings_break'
                        ? '🏏 Setup 2nd Innings'   // goes to Scoring, modal handles setup
                        : 'Continue Scoring →'
                    }
                    onPress={() => {
                      // Both live and innings_break go to ScoringScreen.
                      // When status is innings_break, the InningsBreakModal in
                      // ScoringScreen pops up automatically so the user can pick
                      // the 2nd innings openers & bowler — no separate screen needed.
                      navigation.navigate('Scoring' as never);
                    }}
                    variant="primary"
                    style={{ flex: 1, marginRight: 8 }}
                  />
                )}
                {currentMatch.status === 'not_started' && (
                  <CButton
                    label="Setup Teams"
                    onPress={() => navigation.navigate('TeamSetup' as never)}
                    variant="primary"
                    style={{ flex: 1, marginRight: 8 }}
                  />
                )}
                <CButton
                  label="Reset"
                  onPress={resetMatch}
                  variant="danger"
                  size="md"
                />
              </View>
            </View>
          </View>
        )}

        {/* ─── Quick Stats ─── */}
        {currentMatch?.status === 'live' && currentMatch.innings[currentMatch.currentInningsIndex] && (() => {
          const inn = currentMatch.innings[currentMatch.currentInningsIndex];
          return (
            <View style={styles.statsRow}>
              <View style={styles.statBox}>
                <Text style={styles.statValue}>{calcCRR(inn.totalRuns, inn.legalBallsBowled)}</Text>
                <Text style={styles.statLabel}>CRR</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statValue}>{10 - inn.totalWickets}</Text>
                <Text style={styles.statLabel}>Wickets Left</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statValue}>{currentMatch.oversPerInnings * 6 - inn.legalBallsBowled}</Text>
                <Text style={styles.statLabel}>Balls Left</Text>
              </View>
            </View>
          );
        })()}

        {/* ─── Recent Balls ─── */}
        {currentMatch?.status === 'live' && currentMatch.innings[currentMatch.currentInningsIndex] && (() => {
          const inn = currentMatch.innings[currentMatch.currentInningsIndex];
          const recent = inn.balls.slice(-6).reverse();
          if (recent.length === 0) return null;
          return (
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>Recent Balls</Text>
              <View style={styles.recentBalls}>
                {recent.map((b, i) => {
                  let label = b.wicket ? 'W' : b.isWide ? 'Wd' : b.isNoBall ? 'Nb' : String(b.runs);
                  let color = b.wicket ? Colors.wicket : b.isWide ? Colors.wide : b.isNoBall ? Colors.noBall : b.runs === 4 ? Colors.four : b.runs === 6 ? Colors.six : Colors.text2;
                  let bg = b.wicket ? Colors.dangerMuted : b.runs === 4 ? Colors.infoMuted : b.runs === 6 ? Colors.accentMuted : Colors.bg3;
                  return (
                    <View key={i} style={[styles.ballDot, { backgroundColor: bg, borderColor: color }]}>
                      <Text style={{ color, fontWeight: '800', fontSize: Typography.sm }}>{label}</Text>
                    </View>
                  );
                })}
              </View>
            </View>
          );
        })()}

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.bg0 },
  scroll: { flex: 1 },
  content: { padding: Spacing.base, paddingBottom: 48 },
  header: { alignItems: 'center', paddingVertical: Spacing.xxl },
  logoMark: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: Colors.primaryMuted,
    borderWidth: 2, borderColor: Colors.primary,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  logoIcon: { fontSize: 36 },
  appTitle: { color: Colors.text1, fontSize: Typography.xxl, fontWeight: '900', letterSpacing: -1 },
  appSubtitle: { color: Colors.text3, fontSize: Typography.sm, marginTop: 4 },
  newMatchBtn: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.lg,
    padding: Spacing.base,
    paddingRight: Spacing.base,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.xl,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 10,
  },
  newMatchInner: { flexDirection: 'row', alignItems: 'center' },
  newMatchIcon: { fontSize: 32, color: Colors.bg0, marginRight: Spacing.md, fontWeight: '300' },
  newMatchTitle: { color: Colors.bg0, fontSize: Typography.md, fontWeight: '800' },
  newMatchSub: { color: 'rgba(0,0,0,0.55)', fontSize: Typography.sm },
  section: { marginBottom: Spacing.xl },
  sectionLabel: {
    color: Colors.text3, fontSize: Typography.xs, fontWeight: '700',
    letterSpacing: 1, textTransform: 'uppercase', marginBottom: Spacing.sm,
  },
  matchCard: {
    backgroundColor: Colors.bg1,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.base,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  matchCardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.md },
  matchTitle: { color: Colors.text1, fontSize: Typography.md, fontWeight: '700', flex: 1 },
  statusDot: { width: 8, height: 8, borderRadius: 4, marginRight: 6 },
  statusText: { fontSize: Typography.xs, fontWeight: '700', letterSpacing: 0.5 },
  inningsBreakBanner: {
    backgroundColor: Colors.accentMuted,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Colors.accent,
    padding: Spacing.sm,
    marginBottom: Spacing.md,
  },
  inningsBreakText: { color: Colors.text2, fontSize: Typography.sm, fontWeight: '600' },
  inningsBreakTarget: { color: Colors.accent, fontSize: Typography.md, fontWeight: '800', marginTop: 2 },
  teamsRow: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.md },
  teamBlock: { flex: 1 },
  teamName: { color: Colors.text1, fontSize: Typography.base, fontWeight: '600' },
  inningsScore: { color: Colors.primary, fontSize: Typography.lg, fontWeight: '800', marginTop: 2 },
  inningsOvers: { color: Colors.text3, fontSize: Typography.sm, fontWeight: '400' },
  vs: { color: Colors.text3, fontSize: Typography.sm, marginHorizontal: 12 },
  matchMeta: { flexDirection: 'row', gap: 8, marginBottom: Spacing.md },
  resultBanner: {
    backgroundColor: Colors.primaryMuted,
    borderRadius: Radius.sm,
    padding: Spacing.sm,
    marginBottom: Spacing.md,
  },
  resultText: { color: Colors.primary, fontSize: Typography.sm, fontWeight: '700', textAlign: 'center' },
  matchActions: { flexDirection: 'row', alignItems: 'center' },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: Spacing.xl },
  statBox: {
    flex: 1, backgroundColor: Colors.bg1, borderRadius: Radius.md,
    padding: Spacing.md, alignItems: 'center', borderWidth: 1, borderColor: Colors.border,
  },
  statValue: { color: Colors.text1, fontSize: Typography.xl, fontWeight: '800' },
  statLabel: { color: Colors.text3, fontSize: Typography.xs, marginTop: 2 },
  recentBalls: { flexDirection: 'row', gap: 10 },
  ballDot: {
    width: 40, height: 40, borderRadius: 20,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5,
  },
});