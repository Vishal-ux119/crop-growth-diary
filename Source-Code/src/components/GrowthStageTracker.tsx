import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { GROWTH_STAGES, STAGE_META } from '../theme';
import type { GrowthStage } from '../types';

export function GrowthStageTracker({
  currentStage,
  onSelectStage,
}: {
  currentStage: GrowthStage;
  onSelectStage: (stage: GrowthStage) => void;
}) {
  const { theme } = useApp();
  const currentIdx = GROWTH_STAGES.indexOf(currentStage);
  const meta = STAGE_META[currentStage];

  return (
    <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]}>Growth stage tracker</Text>
        <View style={[styles.pctPill, { backgroundColor: theme.primarySoft }]}>
          <Text style={[styles.pctText, { color: theme.primary }]}>
            {Math.round(meta.progress * 100)}%
          </Text>
        </View>
      </View>
      <Text style={[styles.description, { color: theme.muted }]}>{meta.description}</Text>

      <View style={styles.trackWrap}>
        {GROWTH_STAGES.map((stage, idx) => {
          const done = idx <= currentIdx;
          const active = idx === currentIdx;
          const sMeta = STAGE_META[stage];
          return (
            <React.Fragment key={stage}>
              <TouchableOpacity
                onPress={() => onSelectStage(stage)}
                style={styles.step}
                accessibilityRole="button"
                accessibilityLabel={`Set stage to ${stage}`}
              >
                <View
                  style={[
                    styles.dot,
                    {
                      backgroundColor: done ? theme.primary : theme.surfaceAlt,
                      borderColor: active ? theme.primary : 'transparent',
                      borderWidth: active ? 2.5 : 0,
                      transform: [{ scale: active ? 1.12 : 1 }],
                    },
                  ]}
                >
                  <MaterialCommunityIcons
                    name={sMeta.icon}
                    size={active ? 16 : 14}
                    color={done ? '#FFFFFF' : theme.muted}
                  />
                </View>
                <Text
                  style={[
                    styles.stepLabel,
                    {
                      color: active ? theme.primary : done ? theme.text : theme.muted,
                      fontWeight: active ? '700' : '500',
                    },
                  ]}
                  numberOfLines={1}
                >
                  {stage === 'Harvested' ? 'Done' : stage.slice(0, 6)}
                </Text>
              </TouchableOpacity>
              {idx < GROWTH_STAGES.length - 1 && (
                <View
                  style={[
                    styles.connector,
                    {
                      backgroundColor: idx < currentIdx ? theme.primary : theme.border,
                    },
                  ]}
                />
              )}
            </React.Fragment>
          );
        })}
      </View>
      <Text style={[styles.hint, { color: theme.muted }]}>
        Tap any stage to update progress immediately
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 18, borderWidth: 1, padding: 16, marginBottom: 14 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontSize: 15, fontWeight: '700' },
  pctPill: { paddingHorizontal: 9, paddingVertical: 3, borderRadius: 10 },
  pctText: { fontSize: 11, fontWeight: '800' },
  description: { fontSize: 12, marginTop: 4 },
  trackWrap: { flexDirection: 'row', alignItems: 'center', marginTop: 16, marginBottom: 10 },
  step: { alignItems: 'center', width: 42 },
  dot: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  stepLabel: { fontSize: 9.5, marginTop: 5 },
  connector: { flex: 1, height: 3, borderRadius: 2, marginBottom: 16, marginHorizontal: -2 },
  hint: { fontSize: 10.5, fontStyle: 'italic', textAlign: 'center', marginTop: 2 },
});
