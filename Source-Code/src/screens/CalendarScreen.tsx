import React, { useMemo, useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import {
  Chip,
  DatePickerModal,
  EmptyState,
  InputField,
  PageHeading,
  PrimaryButton,
  TimePickerModal,
} from '../components/UI';
import { REMINDER_META } from '../theme';
import type { Recurrence, ReminderKind } from '../types';
import {
  buildMonthGrid,
  formatShortDate,
  formatTime12h,
  todayISO,
} from '../utils/date';

const RECURRENCES: { key: Recurrence; label: string }[] = [
  { key: 'once', label: 'Once' },
  { key: 'daily', label: 'Daily' },
  { key: 'weekly', label: 'Weekly' },
  { key: 'biweekly', label: 'Biweekly' },
];

type DayEvent = {
  id: string;
  label: string;
  sub: string;
  color: string;
  icon: React.ComponentProps<typeof MaterialCommunityIcons>['name'];
};

export function CalendarScreen() {
  const {
    theme,
    t,
    crops,
    observations,
    reminders,
    saveReminder,
    toggleReminder,
    completeReminder,
    deleteReminder,
    showToast,
  } = useApp();

  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [selectedDate, setSelectedDate] = useState(todayISO());
  const [modalOpen, setModalOpen] = useState(false);

  // Add Reminder form
  const [remKind, setRemKind] = useState<ReminderKind>('watering');
  const [remCropId, setRemCropId] = useState(crops[0]?.id ?? '');
  const [remTitle, setRemTitle] = useState('');
  const [remDate, setRemDate] = useState(todayISO());
  const [remTime, setRemTime] = useState('06:30');
  const [remRecurrence, setRemRecurrence] = useState<Recurrence>('daily');
  const [remNotes, setRemNotes] = useState('');
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const [timePickerOpen, setTimePickerOpen] = useState(false);

  const cells = useMemo(() => buildMonthGrid(year, month), [year, month]);
  const monthTitle = new Date(year, month, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  // Map date -> dot colors
  const eventDots = useMemo(() => {
    const map: Record<string, string[]> = {};
    const add = (iso: string, color: string) => {
      if (!map[iso]) map[iso] = [];
      if (!map[iso].includes(color) && map[iso].length < 4) map[iso].push(color);
    };
    crops.forEach((c) => {
      add(c.plantingDate, '#4F8A4B');
      add(c.estimatedHarvestDate, '#D9A441');
    });
    observations.forEach((o) => add(o.date, '#2D6A42'));
    reminders.forEach((r) => {
      if (r.kind === 'watering') add(r.date, '#2B6E8C');
      else if (r.kind === 'fertilizer') add(r.date, '#8A5B2C');
      else add(r.date, '#2D6A42');
    });
    return map;
  }, [crops, observations, reminders]);

  const selectedDayEvents = useMemo<DayEvent[]>(() => {
    const list: DayEvent[] = [];
    crops.forEach((c) => {
      if (c.plantingDate === selectedDate) {
        list.push({
          id: `plant-${c.id}`,
          label: `Planted ${c.name}`,
          sub: `${c.variety || c.category} · ${c.location}`,
          color: '#4F8A4B',
          icon: 'seed-outline',
        });
      }
      if (c.estimatedHarvestDate === selectedDate) {
        list.push({
          id: `harv-${c.id}`,
          label: `Estimated harvest: ${c.name}`,
          sub: `${c.durationDays}-day growing cycle`,
          color: '#B58024',
          icon: 'basket-outline',
        });
      }
    });
    observations.forEach((o) => {
      if (o.date === selectedDate) {
        const crop = crops.find((c) => c.id === o.cropId);
        list.push({
          id: `obs-${o.id}`,
          label: o.title,
          sub: `Observation · ${crop?.name ?? 'Crop'} (${o.stage})`,
          color: '#2D6A42',
          icon: 'notebook-outline',
        });
      }
    });
    reminders.forEach((r) => {
      if (r.date === selectedDate) {
        const meta = REMINDER_META[r.kind];
        const crop = crops.find((c) => c.id === r.cropId);
        list.push({
          id: `rem-${r.id}`,
          label: r.title,
          sub: `${meta.label} · ${crop?.name ?? 'Crop'} · ${formatTime12h(r.time)}`,
          color: meta.color,
          icon: meta.icon,
        });
      }
    });
    return list;
  }, [selectedDate, crops, observations, reminders]);

  function shiftMonth(delta: number) {
    const d = new Date(year, month + delta, 1);
    setYear(d.getFullYear());
    setMonth(d.getMonth());
  }

  async function handleSaveReminder() {
    const targetCrop = remCropId || crops[0]?.id;
    if (!targetCrop) {
      showToast('Add a crop first to schedule reminders.', 'error');
      return;
    }
    const cropName = crops.find((c) => c.id === targetCrop)?.name ?? 'Crop';
    const titleFinal =
      remTitle.trim() ||
      `${REMINDER_META[remKind].label} — ${cropName}`;
    await saveReminder({
      cropId: targetCrop,
      kind: remKind,
      title: titleFinal,
      date: remDate,
      time: remTime,
      recurrence: remRecurrence,
      enabled: true,
      notes: remNotes.trim() || undefined,
      completed: false,
    });
    setRemTitle('');
    setRemNotes('');
    setModalOpen(false);
  }

  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <PageHeading
        eyebrow="CALENDAR & REMINDERS"
        title={t('calendar')}
        subtitle="Track planting, care schedules, and harvest dates."
        rightAction={
          <TouchableOpacity
            onPress={() => {
              setRemCropId(crops[0]?.id ?? '');
              setRemDate(selectedDate);
              setModalOpen(true);
            }}
            style={[styles.addBtn, { backgroundColor: theme.primary }]}
          >
            <Feather name="bell" size={16} color="#FFFFFF" />
            <Text style={styles.addBtnText}>New</Text>
          </TouchableOpacity>
        }
      />

      {/* Month Calendar Card */}
      <View style={[styles.calCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <View style={styles.monthHeader}>
          <TouchableOpacity
            onPress={() => shiftMonth(-1)}
            style={[styles.navBtn, { backgroundColor: theme.surfaceAlt }]}
          >
            <Feather name="chevron-left" size={18} color={theme.text} />
          </TouchableOpacity>
          <Text style={[styles.monthTitle, { color: theme.text }]}>{monthTitle}</Text>
          <TouchableOpacity
            onPress={() => shiftMonth(1)}
            style={[styles.navBtn, { backgroundColor: theme.surfaceAlt }]}
          >
            <Feather name="chevron-right" size={18} color={theme.text} />
          </TouchableOpacity>
        </View>

        <View style={styles.weekRow}>
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
            <Text key={d} style={[styles.weekLabel, { color: theme.muted }]}>
              {d}
            </Text>
          ))}
        </View>

        <View style={styles.grid}>
          {cells.map((iso, i) => {
            if (!iso) return <View key={`e-${i}`} style={styles.cell} />;
            const isSelected = iso === selectedDate;
            const isToday = iso === todayISO();
            const dots = eventDots[iso] ?? [];
            return (
              <TouchableOpacity
                key={iso}
                onPress={() => setSelectedDate(iso)}
                style={[
                  styles.cell,
                  isSelected && { backgroundColor: theme.primary, borderRadius: 12 },
                  !isSelected &&
                    isToday && {
                      borderWidth: 1.5,
                      borderColor: theme.primary,
                      borderRadius: 12,
                    },
                ]}
              >
                <Text
                  style={[
                    styles.cellText,
                    { color: isSelected ? '#FFFFFF' : theme.text },
                    (isSelected || isToday) && { fontWeight: '700' },
                  ]}
                >
                  {Number(iso.slice(-2))}
                </Text>
                <View style={styles.dotRow}>
                  {dots.map((color, idx) => (
                    <View
                      key={`${iso}-${idx}`}
                      style={[
                        styles.dot,
                        { backgroundColor: isSelected ? '#FFFFFF' : color },
                      ]}
                    />
                  ))}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={[styles.legend, { borderTopColor: theme.border }]}>
          <LegendDot color="#4F8A4B" label="Planting" />
          <LegendDot color="#2B6E8C" label="Water" />
          <LegendDot color="#8A5B2C" label="Fertilizer" />
          <LegendDot color="#D9A441" label="Harvest" />
        </View>
      </View>

      {/* Selected Day Agenda */}
      <Text style={[styles.sectionTitle, { color: theme.text }]}>
        {formatShortDate(selectedDate)}
      </Text>
      {selectedDayEvents.length === 0 ? (
        <View style={[styles.emptyDay, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.emptyDayText, { color: theme.muted }]}>
            No activities scheduled for this date.
          </Text>
        </View>
      ) : (
        selectedDayEvents.map((ev) => (
          <View
            key={ev.id}
            style={[
              styles.eventCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <View style={[styles.evIcon, { backgroundColor: ev.color + '20' }]}>
              <MaterialCommunityIcons name={ev.icon} size={18} color={ev.color} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.evTitle, { color: theme.text }]}>{ev.label}</Text>
              <Text style={[styles.evSub, { color: theme.muted }]}>{ev.sub}</Text>
            </View>
          </View>
        ))
      )}

      {/* All Reminders */}
      <View style={styles.remHeaderRow}>
        <Text style={[styles.sectionTitle, { color: theme.text, marginTop: 0 }]}>
          All reminders ({reminders.length})
        </Text>
        <View style={styles.quickKindRow}>
          <TouchableOpacity
            onPress={() => {
              setRemKind('watering');
              setRemDate(selectedDate);
              setModalOpen(true);
            }}
            style={[styles.miniPill, { backgroundColor: theme.accentWaterBg }]}
          >
            <Text style={[styles.miniPillText, { color: theme.accentWater }]}>+ Water</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              setRemKind('fertilizer');
              setRemDate(selectedDate);
              setModalOpen(true);
            }}
            style={[styles.miniPill, { backgroundColor: theme.accentFertilizerBg }]}
          >
            <Text style={[styles.miniPillText, { color: theme.accentFertilizer }]}>+ Fertilizer</Text>
          </TouchableOpacity>
        </View>
      </View>

      {reminders.length === 0 ? (
        <EmptyState
          icon="bell-outline"
          title="No reminders yet"
          description="Schedule watering, fertilizer, or harvest reminders to receive notifications."
          actionLabel="Schedule reminder"
          onAction={() => setModalOpen(true)}
        />
      ) : (
        reminders.map((r) => {
          const meta = REMINDER_META[r.kind];
          const crop = crops.find((c) => c.id === r.cropId);
          return (
            <View
              key={r.id}
              style={[
                styles.remCard,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                  opacity: r.completed ? 0.6 : 1,
                },
              ]}
            >
              <TouchableOpacity
                onPress={() => completeReminder(r.id)}
                style={[
                  styles.checkCircle,
                  {
                    borderColor: r.completed ? theme.primary : theme.muted,
                    backgroundColor: r.completed ? theme.primary : 'transparent',
                  },
                ]}
              >
                {r.completed && <Feather name="check" size={12} color="#FFFFFF" />}
              </TouchableOpacity>
              <View style={{ flex: 1 }}>
                <Text
                  style={[
                    styles.remTitle,
                    { color: theme.text },
                    r.completed && { textDecorationLine: 'line-through' },
                  ]}
                  numberOfLines={1}
                >
                  {r.title}
                </Text>
                <Text style={[styles.remSub, { color: theme.muted }]}>
                  {meta.label} · {crop?.name ?? 'Crop'} · {formatShortDate(r.date)} ·{' '}
                  {formatTime12h(r.time)} · {r.recurrence}
                </Text>
              </View>
              <Switch
                value={r.enabled}
                onValueChange={() => toggleReminder(r.id)}
                trackColor={{ false: theme.border, true: theme.primary }}
                thumbColor="#FFFFFF"
              />
              <TouchableOpacity onPress={() => deleteReminder(r.id)} style={{ marginLeft: 4 }}>
                <Feather name="trash-2" size={16} color={theme.muted} />
              </TouchableOpacity>
            </View>
          );
        })
      )}

      {/* Add Reminder Modal */}
      <Modal
        visible={modalOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setModalOpen(false)}
      >
        <View style={[styles.modalBackdrop, { backgroundColor: theme.overlay }]}>
          <View style={[styles.sheet, { backgroundColor: theme.background }]}>
            <View style={styles.sheetHeader}>
              <Text style={[styles.sheetTitle, { color: theme.text }]}>Schedule reminder</Text>
              <TouchableOpacity onPress={() => setModalOpen(false)}>
                <Feather name="x" size={22} color={theme.text} />
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <Text style={[styles.label, { color: theme.textSecondary }]}>REMINDER TYPE</Text>
              <View style={styles.kindRow}>
                {(['watering', 'fertilizer', 'harvest'] as ReminderKind[]).map((k) => {
                  const m = REMINDER_META[k];
                  return (
                    <Chip
                      key={k}
                      label={m.label}
                      icon={m.icon}
                      selected={remKind === k}
                      onPress={() => setRemKind(k)}
                    />
                  );
                })}
              </View>

              <Text style={[styles.label, { color: theme.textSecondary }]}>CROP</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
                {crops.map((c) => (
                  <Chip
                    key={c.id}
                    label={c.name}
                    selected={remCropId === c.id}
                    onPress={() => setRemCropId(c.id)}
                  />
                ))}
              </ScrollView>

              <InputField
                label="Reminder title"
                icon="bell"
                placeholder="Leave blank for auto-title"
                value={remTitle}
                onChangeText={setRemTitle}
              />

              <View style={styles.row2}>
                <TouchableOpacity style={{ flex: 1 }} onPress={() => setDatePickerOpen(true)}>
                  <View pointerEvents="none">
                    <InputField label="Date" icon="calendar" value={remDate} editable={false} />
                  </View>
                </TouchableOpacity>
                <TouchableOpacity style={{ width: 132 }} onPress={() => setTimePickerOpen(true)}>
                  <View pointerEvents="none">
                    <InputField
                      label="Time"
                      icon="clock"
                      value={formatTime12h(remTime)}
                      editable={false}
                    />
                  </View>
                </TouchableOpacity>
              </View>

              <Text style={[styles.label, { color: theme.textSecondary }]}>REPEAT</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
                {RECURRENCES.map((rec) => (
                  <Chip
                    key={rec.key}
                    label={rec.label}
                    selected={remRecurrence === rec.key}
                    onPress={() => setRemRecurrence(rec.key)}
                  />
                ))}
              </ScrollView>

              <InputField
                label="Notes (optional)"
                icon="align-left"
                placeholder="Dosage, litres, or special instructions..."
                value={remNotes}
                onChangeText={setRemNotes}
              />

              <PrimaryButton title="Save & schedule" icon="check" onPress={handleSaveReminder} />
            </ScrollView>
          </View>
        </View>
        <DatePickerModal
          visible={datePickerOpen}
          value={remDate}
          title="Reminder date"
          onSelect={setRemDate}
          onClose={() => setDatePickerOpen(false)}
        />
        <TimePickerModal
          visible={timePickerOpen}
          value={remTime}
          onSelect={setRemTime}
          onClose={() => setTimePickerOpen(false)}
        />
      </Modal>
    </ScrollView>
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  const { theme } = useApp();
  return (
    <View style={styles.legendItem}>
      <View style={[styles.legendDot, { backgroundColor: color }]} />
      <Text style={[styles.legendLabel, { color: theme.muted }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 18, paddingTop: 14, paddingBottom: 28 },
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 13, paddingVertical: 10, borderRadius: 13, marginTop: 16 },
  addBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  calCard: { borderRadius: 20, borderWidth: 1, padding: 14, marginBottom: 14 },
  monthHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  navBtn: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  monthTitle: { fontSize: 16, fontWeight: '700' },
  weekRow: { flexDirection: 'row', marginBottom: 6 },
  weekLabel: { flex: 1, textAlign: 'center', fontSize: 11, fontWeight: '700' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: '14.2857%', height: 44, alignItems: 'center', justifyContent: 'center' },
  cellText: { fontSize: 13 },
  dotRow: { flexDirection: 'row', gap: 2, marginTop: 2, height: 6 },
  dot: { width: 4.5, height: 4.5, borderRadius: 3 },
  legend: { flexDirection: 'row', justifyContent: 'space-around', borderTopWidth: 1, paddingTop: 10, marginTop: 8 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendDot: { width: 7, height: 7, borderRadius: 4 },
  legendLabel: { fontSize: 10.5 },
  sectionTitle: { fontSize: 16, fontWeight: '700', marginTop: 8, marginBottom: 10 },
  emptyDay: { borderRadius: 14, borderWidth: 1, padding: 16, marginBottom: 14 },
  emptyDayText: { fontSize: 12.5, textAlign: 'center' },
  eventCard: { borderRadius: 15, borderWidth: 1, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 11, marginBottom: 9 },
  evIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  evTitle: { fontSize: 13.5, fontWeight: '700' },
  evSub: { fontSize: 11, marginTop: 2 },
  remHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 14, marginBottom: 10 },
  quickKindRow: { flexDirection: 'row', gap: 6 },
  miniPill: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10 },
  miniPillText: { fontSize: 11, fontWeight: '700' },
  remCard: { borderRadius: 15, borderWidth: 1, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 9, marginBottom: 9 },
  checkCircle: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.8, alignItems: 'center', justifyContent: 'center' },
  remTitle: { fontSize: 13, fontWeight: '700' },
  remSub: { fontSize: 10.5, marginTop: 2 },
  modalBackdrop: { flex: 1, justifyContent: 'flex-end' },
  sheet: { maxHeight: '90%', borderTopLeftRadius: 26, borderTopRightRadius: 26, padding: 20, paddingBottom: 32 },
  sheetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  sheetTitle: { fontSize: 19, fontWeight: '700' },
  label: { fontSize: 10.5, fontWeight: '800', letterSpacing: 1, marginBottom: 8 },
  kindRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 12 },
  row2: { flexDirection: 'row', gap: 10 },
});
