import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { Button, Card } from 'react-native-paper';
import { useMatchStore } from '../store/matchStore';

export default function ScoringScreen() {
  const { currentMatch, addBall } = useMatchStore();

  if (!currentMatch || currentMatch.currentInningsIndex < 0) {
    return <Text style={styles.center}>No Live Match</Text>;
  }

  const innings = currentMatch.innings[currentMatch.currentInningsIndex];
  const battingTeam = innings.battingTeamId === 't1' ? currentMatch.team1 : currentMatch.team2;

  const runRate = innings.legalBallsBowled > 0 
    ? (innings.totalRuns / innings.legalBallsBowled * 6).toFixed(2) 
    : "0.00";

  const remainingOvers = currentMatch.oversPerInnings - parseFloat(innings.oversCompleted);
  const requiredRR = innings.target 
    ? ((innings.target - innings.totalRuns) / (remainingOvers || 1) * 6).toFixed(2) 
    : "-";

  return (
    <ScrollView style={styles.container}>
      <Card style={styles.scoreCard}>
        <Text style={styles.teamName}>{battingTeam.name}</Text>
        <Text style={styles.score}>{innings.totalRuns} / {innings.totalWickets}</Text>
        <Text style={styles.overs}>
          Overs: {innings.oversCompleted} / {currentMatch.oversPerInnings}
        </Text>
        <Text>Run Rate: {runRate}</Text>
        {innings.target && <Text>Target: {innings.target} | Req. RR: {requiredRR}</Text>}
      </Card>

      <View style={styles.buttonGrid}>
        {[0, 1, 2, 3, 4, 6].map((run) => (
          <Button key={run} mode="contained" onPress={() => addBall({ runs: run })} style={styles.runButton}>
            {run}
          </Button>
        ))}
      </View>

      <View style={{ marginTop: 20, gap: 10 }}>
        <Button mode="outlined" onPress={() => addBall({ runs: 1, isWide: true })} buttonColor="#ff9800">
          Wide (+1)
        </Button>
        <Button mode="outlined" onPress={() => addBall({ runs: 1, isNoBall: true })} buttonColor="#ff9800">
          No Ball (+1)
        </Button>
        <Button mode="contained" onPress={() => alert('Wicket Modal - Coming in next update')} buttonColor="#f44336">
          Wicket
        </Button>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 15, backgroundColor: '#f5f5f5' },
  scoreCard: { padding: 20, marginBottom: 20, alignItems: 'center' },
  teamName: { fontSize: 20, fontWeight: 'bold' },
  score: { fontSize: 48, fontWeight: 'bold', marginVertical: 8 },
  overs: { fontSize: 18 },
  buttonGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'center' },
  runButton: { width: 70 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
});