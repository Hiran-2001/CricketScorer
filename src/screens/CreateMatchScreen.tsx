import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useMatchStore } from '../store/matchStore';
import { MatchFormat } from '../types';
import { Colors, Spacing, Radius, Typography } from '../theme';
import { CButton, CInput, Chip } from '../components/ui';

const FORMATS: { key: MatchFormat; label: string; overs: number; desc: string }[] = [
  { key: 'T10', label: 'T10', overs: 10, desc: '10 overs / team' },
  { key: 'T20', label: 'T20', overs: 20, desc: '20 overs / team' },
  { key: 'ODI', label: 'ODI', overs: 50, desc: '50 overs / team' },
  { key: 'TEST', label: 'Test', overs: 90, desc: 'Unlimited overs' },
  { key: 'CUSTOM', label: 'Custom', overs: 0, desc: 'Set your own overs' },
];

export default function CreateMatchScreen() {
  const [title, setTitle] = useState('');
  const [team1, setTeam1] = useState('');
  const [team2, setTeam2] = useState('');
  const [venue, setVenue] = useState('');
  const [format, setFormat] = useState<MatchFormat>('T20');
  const [customOvers, setCustomOvers] = useState('20');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const navigation = useNavigation();
  const { createMatch } = useMatchStore();

  const selectedFormat = FORMATS.find(f => f.key === format)!;
  const oversValue = format === 'CUSTOM' ? parseInt(customOvers) || 20 : selectedFormat.overs;

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!title.trim()) errs.title = 'Match title is required';
    if (!team1.trim()) errs.team1 = 'Team 1 name is required';
    if (!team2.trim()) errs.team2 = 'Team 2 name is required';
    if (team1.trim() && team2.trim() && team1.trim().toLowerCase() === team2.trim().toLowerCase()) {
      errs.team2 = 'Teams must have different names';
    }
    if (format === 'CUSTOM' && (isNaN(parseInt(customOvers)) || parseInt(customOvers) < 1)) {
      errs.overs = 'Enter a valid number of overs';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleCreate = () => {
    if (!validate()) return;
    createMatch({
      title: title.trim(),
      team1Name: team1.trim(),
      team2Name: team2.trim(),
      format,
      overs: oversValue,
      venue: venue.trim() || undefined,
    });
    navigation.navigate('TeamSetup' as never);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right', 'bottom']}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">

        {/* ─── Match Info ─── */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Match Details</Text>

          <CInput
            label="Match Title"
            placeholder="e.g. Club Finals 2025"
            value={title}
            onChangeText={t => { setTitle(t); setErrors(e => ({ ...e, title: '' })); }}
            error={errors.title}
          />
          <CInput
            label="Venue (optional)"
            placeholder="e.g. Eden Gardens"
            value={venue}
            onChangeText={setVenue}
          />
        </View>

        {/* ─── Teams ─── */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Teams</Text>
          <View style={styles.teamsRow}>
            <View style={{ flex: 1, marginRight: 8 }}>
              <CInput
                label="Team 1"
                placeholder="Team A"
                value={team1}
                onChangeText={t => { setTeam1(t); setErrors(e => ({ ...e, team1: '' })); }}
                error={errors.team1}
              />
            </View>
            <View style={styles.vsCircle}>
              <Text style={styles.vsText}>vs</Text>
            </View>
            <View style={{ flex: 1, marginLeft: 8 }}>
              <CInput
                label="Team 2"
                placeholder="Team B"
                value={team2}
                onChangeText={t => { setTeam2(t); setErrors(e => ({ ...e, team2: '' })); }}
                error={errors.team2}
              />
            </View>
          </View>
        </View>

        {/* ─── Format ─── */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Match Format</Text>
          <View style={styles.chipsRow}>
            {FORMATS.map(f => (
              <Chip
                key={f.key}
                label={f.label}
                selected={format === f.key}
                onPress={() => setFormat(f.key)}
              />
            ))}
          </View>
          <View style={styles.formatInfo}>
            <Text style={styles.formatDesc}>{selectedFormat.desc}</Text>
          </View>

          {format === 'CUSTOM' && (
            <CInput
              label="Number of Overs"
              placeholder="e.g. 15"
              value={customOvers}
              onChangeText={t => { setCustomOvers(t); setErrors(e => ({ ...e, overs: '' })); }}
              keyboardType="number-pad"
              error={errors.overs}
            />
          )}
        </View>

        {/* ─── Summary ─── */}
        {title && team1 && team2 && (
          <View style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>⚡ Match Preview</Text>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Match</Text>
              <Text style={styles.summaryValue}>{title}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Format</Text>
              <Text style={styles.summaryValue}>{format} • {oversValue} overs</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Teams</Text>
              <Text style={styles.summaryValue}>{team1} vs {team2}</Text>
            </View>
          </View>
        )}

        <CButton
          label="Continue to Team Setup →"
          onPress={handleCreate}
          variant="primary"
          size="lg"
          fullWidth
          style={{ marginTop: 8 }}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.bg0 },
  scroll: { flex: 1 },
  content: { padding: Spacing.base, paddingBottom: 48 },

  card: {
    backgroundColor: Colors.bg1,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.base,
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    color: Colors.text2,
    fontSize: Typography.xs,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: Spacing.md,
  },

  teamsRow: { flexDirection: 'row', alignItems: 'flex-start' },
  vsCircle: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: Colors.bg3, borderWidth: 1, borderColor: Colors.border,
    alignItems: 'center', justifyContent: 'center',
    marginTop: 28,
  },
  vsText: { color: Colors.text3, fontSize: Typography.xs, fontWeight: '700' },

  chipsRow: { flexDirection: 'row', flexWrap: 'wrap' },
  formatInfo: {
    backgroundColor: Colors.bg3,
    borderRadius: Radius.sm,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: Spacing.md,
  },
  formatDesc: { color: Colors.primary, fontSize: Typography.sm, fontWeight: '600' },

  summaryCard: {
    backgroundColor: Colors.primaryMuted,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.borderBright,
    padding: Spacing.base,
    marginBottom: Spacing.lg,
  },
  summaryTitle: { color: Colors.primary, fontSize: Typography.sm, fontWeight: '800', marginBottom: Spacing.md },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  summaryLabel: { color: Colors.text3, fontSize: Typography.sm },
  summaryValue: { color: Colors.text1, fontSize: Typography.sm, fontWeight: '600' },
});