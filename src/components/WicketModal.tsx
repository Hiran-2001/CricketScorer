import React, { useState } from 'react';
import {
  Modal, View, Text, TouchableOpacity, ScrollView, StyleSheet,
} from 'react-native';
import { Colors, Spacing, Radius, Typography } from '../theme';
import { CButton, Badge } from './ui';
import { WicketType, Match, Innings } from '../types';
import { getPlayerName } from '../utils/cricket';

const WICKET_TYPES: { key: WicketType; label: string; icon: string; requiresFielder: boolean }[] = [
  { key: 'bowled', label: 'Bowled', icon: '🎳', requiresFielder: false },
  { key: 'caught', label: 'Caught', icon: '🤲', requiresFielder: true },
  { key: 'lbw', label: 'LBW', icon: '🦵', requiresFielder: false },
  { key: 'runout', label: 'Run Out', icon: '🏃', requiresFielder: true },
  { key: 'stumped', label: 'Stumped', icon: '🧤', requiresFielder: true },
  { key: 'hitwicket', label: 'Hit Wicket', icon: '💥', requiresFielder: false },
  { key: 'retired_hurt', label: 'Retired Hurt', icon: '🤕', requiresFielder: false },
  { key: 'handled_ball', label: 'Handled Ball', icon: '🖐', requiresFielder: false },
  { key: 'obstructing_field', label: 'Obstructing', icon: '🚫', requiresFielder: false },
];

interface WicketModalProps {
  visible: boolean;
  match: Match;
  innings: Innings;
  onConfirm: (wicket: { type: WicketType; batsmanId: string; fielderId?: string; runs?: number }) => void;
  onDismiss: () => void;
}

export default function WicketModal({ visible, match, innings, onConfirm, onDismiss }: WicketModalProps) {
  const [wicketType, setWicketType] = useState<WicketType>('bowled');
  const [batsmanId, setBatsmanId] = useState<string | null>(null);
  const [fielderId, setFielderId] = useState<string | null>(null);
  const [runOutRuns, setRunOutRuns] = useState(0);

  const striker = innings.batsmen.find(b => b.isStriker && !b.isOut);
  const nonStriker = innings.batsmen.find(b => !b.isStriker && !b.isOut);
  const bowlingTeam = innings.bowlingTeamId === 't1' ? match.team1 : match.team2;

  const selectedWicket = WICKET_TYPES.find(w => w.key === wicketType)!;
  const canConfirm = batsmanId != null;

  const handleConfirm = () => {
    if (!batsmanId) return;
    onConfirm({
      type: wicketType,
      batsmanId,
      fielderId: selectedWicket.requiresFielder && fielderId ? fielderId : undefined,
      runs: wicketType === 'runout' ? runOutRuns : 0,
    });
    reset();
  };

  const reset = () => {
    setWicketType('bowled');
    setBatsmanId(null);
    setFielderId(null);
    setRunOutRuns(0);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onDismiss}
    >
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>🚨 Wicket</Text>
          <TouchableOpacity onPress={onDismiss} style={styles.closeBtn}>
            <Text style={styles.closeText}>✕</Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>

          {/* Wicket Type */}
          <Text style={styles.sectionLabel}>Dismissal Type</Text>
          <View style={styles.wicketGrid}>
            {WICKET_TYPES.map(w => (
              <TouchableOpacity
                key={w.key}
                onPress={() => setWicketType(w.key)}
                style={[styles.wicketBtn, wicketType === w.key && styles.wicketBtnActive]}
                activeOpacity={0.8}
              >
                <Text style={styles.wicketIcon}>{w.icon}</Text>
                <Text style={[styles.wicketLabel, wicketType === w.key && { color: Colors.danger }]}>
                  {w.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Batsman Out */}
          <Text style={styles.sectionLabel}>Batsman Out</Text>
          {[striker, nonStriker].filter(Boolean).map(b => b && (
            <TouchableOpacity
              key={b.playerId}
              onPress={() => setBatsmanId(b.playerId)}
              style={[styles.playerRow, batsmanId === b.playerId && styles.playerRowActive]}
              activeOpacity={0.8}
            >
              <View style={[styles.check, batsmanId === b.playerId && styles.checkActive]}>
                {batsmanId === b.playerId && <Text style={{ color: Colors.bg0, fontSize: 11, fontWeight: '800' }}>✓</Text>}
              </View>
              <Text style={[styles.playerName, batsmanId === b.playerId && { color: Colors.danger }]}>
                {getPlayerName(match, b.playerId)}
              </Text>
              <Badge
                label={b.isStriker ? 'Striker' : 'Non-striker'}
                color={Colors.text2}
                bgColor={Colors.bg3}
              />
              <Text style={styles.playerStats}>{b.runs} ({b.balls})</Text>
            </TouchableOpacity>
          ))}

          {/* Fielder (if required) */}
          {selectedWicket.requiresFielder && (
            <>
              <Text style={styles.sectionLabel}>Fielder / Keeper</Text>
              {bowlingTeam.players.map(p => (
                <TouchableOpacity
                  key={p.id}
                  onPress={() => setFielderId(fielderId === p.id ? null : p.id)}
                  style={[styles.playerRow, fielderId === p.id && styles.playerRowActive]}
                  activeOpacity={0.8}
                >
                  <View style={[styles.check, fielderId === p.id && styles.checkActive]}>
                    {fielderId === p.id && <Text style={{ color: Colors.bg0, fontSize: 11, fontWeight: '800' }}>✓</Text>}
                  </View>
                  <Text style={[styles.playerName, fielderId === p.id && { color: Colors.primary }]}>
                    {p.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </>
          )}

          {/* Run Out Runs */}
          {wicketType === 'runout' && (
            <>
              <Text style={styles.sectionLabel}>Runs Completed Before Run Out</Text>
              <View style={styles.runsRow}>
                {[0, 1, 2, 3].map(r => (
                  <TouchableOpacity
                    key={r}
                    onPress={() => setRunOutRuns(r)}
                    style={[styles.runDot, runOutRuns === r && styles.runDotActive]}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.runDotText, runOutRuns === r && { color: Colors.bg0 }]}>{r}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </>
          )}

        </ScrollView>

        {/* Footer */}
        <View style={styles.footer}>
          <CButton label="Cancel" onPress={onDismiss} variant="ghost" style={{ flex: 1, marginRight: 10 }} />
          <CButton
            label="Confirm Wicket"
            onPress={handleConfirm}
            variant="danger"
            disabled={!canConfirm}
            style={{ flex: 2 }}
          />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg0 },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: Spacing.base,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
    backgroundColor: Colors.bg1,
  },
  title: { color: Colors.text1, fontSize: Typography.xl, fontWeight: '800' },
  closeBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.bg3, alignItems: 'center', justifyContent: 'center' },
  closeText: { color: Colors.text2, fontSize: 16, fontWeight: '700' },

  body: { padding: Spacing.base, paddingBottom: 24 },

  sectionLabel: {
    color: Colors.text3, fontSize: Typography.xs, fontWeight: '700',
    letterSpacing: 0.8, textTransform: 'uppercase',
    marginTop: Spacing.lg, marginBottom: Spacing.sm,
  },

  wicketGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  wicketBtn: {
    width: '30%', paddingVertical: 12, borderRadius: Radius.md,
    borderWidth: 1.5, borderColor: Colors.border, backgroundColor: Colors.bg1,
    alignItems: 'center',
  },
  wicketBtnActive: { borderColor: Colors.danger, backgroundColor: Colors.dangerMuted },
  wicketIcon: { fontSize: 24 },
  wicketLabel: { color: Colors.text2, fontSize: Typography.xs, fontWeight: '600', marginTop: 4, textAlign: 'center' },

  playerRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingVertical: 12, paddingHorizontal: 12,
    borderRadius: Radius.md, borderWidth: 1.5, borderColor: Colors.border,
    backgroundColor: Colors.bg1, marginBottom: 8,
  },
  playerRowActive: { borderColor: Colors.primary, backgroundColor: Colors.primaryMuted },
  check: {
    width: 22, height: 22, borderRadius: 11,
    borderWidth: 2, borderColor: Colors.border,
    alignItems: 'center', justifyContent: 'center',
  },
  checkActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  playerName: { flex: 1, color: Colors.text1, fontSize: Typography.base, fontWeight: '500' },
  playerStats: { color: Colors.text3, fontSize: Typography.sm },

  runsRow: { flexDirection: 'row', gap: 12 },
  runDot: {
    width: 52, height: 52, borderRadius: 26,
    borderWidth: 2, borderColor: Colors.border, backgroundColor: Colors.bg3,
    alignItems: 'center', justifyContent: 'center',
  },
  runDotActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  runDotText: { color: Colors.text1, fontSize: Typography.lg, fontWeight: '800' },

  footer: {
    flexDirection: 'row', padding: Spacing.base,
    borderTopWidth: 1, borderTopColor: Colors.border,
    backgroundColor: Colors.bg1,
  },
});