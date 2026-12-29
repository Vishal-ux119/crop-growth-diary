import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { STAGE_META } from '../theme';
import type { Crop, Observation } from '../types';
import { formatShortDate } from '../utils/date';

export function GrowthTimeline({
  observations,
  crops,
  showCropName = false,
  onDelete,
}: {
  observations: Observation[];
  crops: Crop[];
  showCropName?: boolean;
  onDelete?: (obs: Observation) => void;
}) {
  const { theme } = useApp();

  if (observations.length === 0) return null;

  return (
    <View style={styles.container}>
      {observations.map((obs, idx) => {
        const crop = crops.find((c) => c.id === obs.cropId);
        const sMeta = STAGE_META[obs.stage];
        const isLast = idx === observations.length - 1;
        const healthColor =
          obs.healthStatus === 'Thriving'
            ? theme.success
            : obs.healthStatus === 'Good'
              ? theme.primary
              : obs.healthStatus === 'Watch'
                ? theme.warning
                : theme.danger;

        return (
          <View key={obs.id} style={styles.row}>
            <View style={styles.rail}>
              <View
                style={[
                  styles.node,
                  {
                    backgroundColor: theme.isDark ? theme.surfaceAlt : sMeta.bg,
                    borderColor: theme.isDark ? theme.primary : sMeta.color,
                  },
                ]}
              >
                <MaterialCommunityIcons
                  name={sMeta.icon}
                  size={15}
                  color={theme.isDark ? theme.primary : sMeta.color}
                />
              </View>
              {!isLast && <View style={[styles.line, { backgroundColor: theme.border }]} />}
            </View>

            <View
              style={[
                styles.card,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <View style={styles.topRow}>
                <Text style={[styles.date, { color: theme.muted }]}>
                  {formatShortDate(obs.date)}
                  {showCropName && crop ? ` · ${crop.name}` : ''}
                </Text>
                <View style={styles.topRight}>
                  <View
                    style={[
                      styles.stagePill,
                      { backgroundColor: theme.isDark ? theme.surfaceAlt : sMeta.bg },
                    ]}
                  >
                    <Text
                      style={[
                        styles.stageText,
                        { color: theme.isDark ? theme.primary : sMeta.color },
                      ]}
                    >
                      {obs.stage}
                    </Text>
                  </View>
                  {onDelete && (
                    <TouchableOpacity
                      onPress={() => onDelete(obs)}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      accessibilityLabel="Delete observation"
                    >
                      <Feather name="trash-2" size={14} color={theme.muted} />
                    </TouchableOpacity>
                  )}
                </View>
              </View>

              <Text style={[styles.title, { color: theme.text }]}>{obs.title}</Text>
              {obs.description ? (
                <Text style={[styles.desc, { color: theme.textSecondary }]}>
                  {obs.description}
                </Text>
              ) : null}

              {obs.photoUri ? (
                <Image source={{ uri: obs.photoUri }} style={styles.photo} resizeMode="cover" />
              ) : null}

              <View style={styles.metaRow}>
                <View style={[styles.healthDot, { backgroundColor: healthColor }]} />
                <Text style={[styles.metaText, { color: healthColor, fontWeight: '600' }]}>
                  {obs.healthStatus}
                </Text>
                {obs.heightCm !== undefined && obs.heightCm > 0 && (
                  <Text style={[styles.metaText, { color: theme.muted }]}>
                    · Height {obs.heightCm} cm
                  </Text>
                )}
              </View>
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginTop: 4 },
  row: { flexDirection: 'row', gap: 12 },
  rail: { alignItems: 'center', width: 32 },
  node: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  line: { flex: 1, width: 2, marginVertical: 4, borderRadius: 1 },
  card: { flex: 1, borderRadius: 16, borderWidth: 1, padding: 13, marginBottom: 12 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
  topRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  date: { fontSize: 10.5, fontWeight: '600', flexShrink: 1 },
  stagePill: { paddingHorizontal: 7, paddingVertical: 2.5, borderRadius: 7 },
  stageText: { fontSize: 9.5, fontWeight: '700' },
  title: { fontSize: 14.5, fontWeight: '700', marginTop: 6 },
  desc: { fontSize: 12.5, lineHeight: 18, marginTop: 4 },
  photo: { width: '100%', height: 170, borderRadius: 12, marginTop: 10 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 9 },
  healthDot: { width: 7, height: 7, borderRadius: 4 },
  metaText: { fontSize: 11 },
});
