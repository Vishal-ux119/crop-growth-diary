import React, { useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import {
  addDaysISO,
  CROP_PRESETS,
  daysUntil,
  formatShortDate,
  isValidISODate,
  todayISO,
} from '../utils/date';
import { DatePickerModal, InputField } from './UI';

export function HarvestCalcModal({
  visible,
  initialDate,
  initialDuration,
  onClose,
}: {
  visible: boolean;
  initialDate?: string;
  initialDuration?: number;
  onClose: () => void;
}) {
  const { theme } = useApp();
  const [plantingDate, setPlantingDate] = useState(initialDate ?? todayISO());
  const [duration, setDuration] = useState(String(initialDuration ?? 75));
  const [selectedPreset, setSelectedPreset] = useState<string>('Tomatoes');
  const [datePickerOpen, setDatePickerOpen] = useState(false);

  const numericDuration = Math.max(1, Number(duration) || 0);
  const validDate = isValidISODate(plantingDate);
  const estimated = validDate && numericDuration > 0 ? addDaysISO(plantingDate, numericDuration) : null;
  const remaining = estimated ? daysUntil(estimated) : null;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={[styles.backdrop, { backgroundColor: theme.overlay }]}>
        <View style={[styles.sheet, { backgroundColor: theme.background, borderColor: theme.border }]}>
          <View style={styles.header}>
            <View>
              <Text style={[styles.eyebrow, { color: theme.primary }]}>SMART TOOL</Text>
              <Text style={[styles.title, { color: theme.text }]}>Harvest date calculator</Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={[styles.closeBtn, { backgroundColor: theme.surface }]}
              accessibilityLabel="Close calculator"
            >
              <Feather name="x" size={20} color={theme.text} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>
              QUICK CROP PRESETS
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ marginBottom: 16 }}
            >
              {CROP_PRESETS.map((preset) => {
                const active = selectedPreset === preset.name;
                return (
                  <TouchableOpacity
                    key={preset.name}
                    onPress={() => {
                      setSelectedPreset(preset.name);
                      setDuration(String(preset.durationDays));
                    }}
                    style={[
                      styles.presetChip,
                      {
                        backgroundColor: active ? theme.primary : theme.surface,
                        borderColor: active ? theme.primary : theme.border,
                      },
                    ]}
                  >
                    <MaterialCommunityIcons
                      name={preset.icon}
                      size={15}
                      color={active ? '#FFFFFF' : theme.primary}
                    />
                    <Text
                      style={[
                        styles.presetText,
                        { color: active ? '#FFFFFF' : theme.text },
                      ]}
                    >
                      {preset.name} · {preset.durationDays}d
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <TouchableOpacity onPress={() => setDatePickerOpen(true)} activeOpacity={0.8}>
              <View pointerEvents="none">
                <InputField
                  label="Planting date"
                  icon="calendar"
                  value={plantingDate}
                  editable={false}
                />
              </View>
            </TouchableOpacity>

            <InputField
              label="Crop duration (days)"
              icon="clock"
              keyboardType="numeric"
              value={duration}
              onChangeText={(v) => {
                setSelectedPreset('');
                setDuration(v.replace(/[^0-9]/g, ''));
              }}
              placeholder="e.g. 75"
            />

            {estimated && (
              <View style={[styles.resultCard, { backgroundColor: theme.deepGreen }]}>
                <Text style={styles.resultEyebrow}>ESTIMATED HARVEST DATE</Text>
                <Text style={styles.resultDate}>{formatShortDate(estimated)}</Text>
                <View style={styles.resultDivider} />
                <View style={styles.resultMetaRow}>
                  <View>
                    <Text style={styles.resultMetaLabel}>Duration</Text>
                    <Text style={styles.resultMetaValue}>{numericDuration} days</Text>
                  </View>
                  <View>
                    <Text style={styles.resultMetaLabel}>Countdown</Text>
                    <Text style={styles.resultMetaValue}>
                      {remaining !== null
                        ? remaining > 0
                          ? `${remaining} days away`
                          : remaining === 0
                            ? 'Harvest today!'
                            : `${Math.abs(remaining)} days past`
                        : '--'}
                    </Text>
                  </View>
                </View>
              </View>
            )}
          </ScrollView>
        </View>
      </View>

      <DatePickerModal
        visible={datePickerOpen}
        value={plantingDate}
        title="Planting date"
        onSelect={setPlantingDate}
        onClose={() => setDatePickerOpen(false)}
      />
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'flex-end' },
  sheet: { maxHeight: '88%', borderTopLeftRadius: 26, borderTopRightRadius: 26, borderWidth: 1, padding: 20, paddingBottom: 32 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  eyebrow: { fontSize: 10, fontWeight: '800', letterSpacing: 1.5 },
  title: { fontSize: 21, fontWeight: '700', marginTop: 2 },
  closeBtn: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  sectionLabel: { fontSize: 10.5, fontWeight: '800', letterSpacing: 1, marginBottom: 8 },
  presetChip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, borderWidth: 1, marginRight: 8 },
  presetText: { fontSize: 12, fontWeight: '600' },
  resultCard: { borderRadius: 20, padding: 20, marginTop: 8 },
  resultEyebrow: { color: '#BBD1B6', fontSize: 10, fontWeight: '800', letterSpacing: 1.4 },
  resultDate: { color: '#FFFFFF', fontSize: 29, fontWeight: '700', marginTop: 6 },
  resultDivider: { height: 1, backgroundColor: 'rgba(255,255,255,0.16)', marginVertical: 14 },
  resultMetaRow: { flexDirection: 'row', justifyContent: 'space-between' },
  resultMetaLabel: { color: '#BBD1B6', fontSize: 11 },
  resultMetaValue: { color: '#FFFFFF', fontSize: 15, fontWeight: '700', marginTop: 2 },
});
