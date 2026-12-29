import React, { useMemo, useState } from 'react';
import {
  Image,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  type TextInputProps,
} from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { CATEGORY_META, getCropIcon, STAGE_META } from '../theme';
import type { Crop, MaterialIconName } from '../types';
import { buildMonthGrid, daysSince, daysUntil, formatShortDate, parseISODate } from '../utils/date';

export function PageHeading({
  eyebrow,
  title,
  subtitle,
  rightAction,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  rightAction?: React.ReactNode;
}) {
  const { theme } = useApp();
  return (
    <View style={styles.pageHeadingRow}>
      <View style={{ flex: 1 }}>
        <Text style={[styles.eyebrow, { color: theme.primary }]}>{eyebrow}</Text>
        <Text style={[styles.pageTitle, { color: theme.text }]}>{title}</Text>
        {subtitle ? (
          <Text style={[styles.pageSubtitle, { color: theme.muted }]}>{subtitle}</Text>
        ) : null}
      </View>
      {rightAction}
    </View>
  );
}

export function StatCard({
  icon,
  label,
  value,
  tone,
}: {
  icon: MaterialIconName;
  label: string;
  value: string | number;
  tone: 'green' | 'yellow' | 'sand';
}) {
  const { theme } = useApp();
  const bg =
    tone === 'green'
      ? theme.primarySoft
      : tone === 'yellow'
        ? theme.accentYellowBg
        : theme.accentSandBg;
  const fg =
    tone === 'green'
      ? theme.primary
      : tone === 'yellow'
        ? theme.accentYellow
        : theme.accentSand;

  return (
    <View
      style={[
        styles.statCard,
        { backgroundColor: theme.surface, borderColor: theme.border },
      ]}
    >
      <View style={[styles.statIcon, { backgroundColor: bg }]}>
        <MaterialCommunityIcons name={icon} size={18} color={fg} />
      </View>
      <Text style={[styles.statValue, { color: theme.text }]}>
        {typeof value === 'number' ? String(value).padStart(2, '0') : value}
      </Text>
      <Text style={[styles.statLabel, { color: theme.muted }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

export function CropCard({
  crop,
  onPress,
}: {
  crop: Crop;
  onPress: () => void;
}) {
  const { theme } = useApp();
  const catMeta = CATEGORY_META[crop.category];
  const stageMeta = STAGE_META[crop.stage];
  const icon = getCropIcon(crop.name, crop.category);
  const plantedDays = daysSince(crop.plantingDate);
  const remaining = daysUntil(crop.estimatedHarvestDate);

  return (
    <TouchableOpacity
      activeOpacity={0.82}
      onPress={onPress}
      style={[
        styles.cropCard,
        { backgroundColor: theme.surface, borderColor: theme.border },
      ]}
      accessibilityRole="button"
      accessibilityLabel={`${crop.name}, ${crop.stage}`}
    >
      {crop.photoUri ? (
        <Image source={{ uri: crop.photoUri }} style={styles.cropPhoto} />
      ) : (
        <View
          style={[
            styles.cropIcon,
            { backgroundColor: theme.isDark ? theme.surfaceAlt : catMeta.bg },
          ]}
        >
          <MaterialCommunityIcons name={icon} size={25} color={theme.isDark ? theme.primary : catMeta.color} />
        </View>
      )}
      <View style={styles.cropCardMain}>
        <View style={styles.cropCardTitleRow}>
          <Text style={[styles.cropName, { color: theme.text }]} numberOfLines={1}>
            {crop.name}
          </Text>
          <View
            style={[
              styles.stageBadge,
              { backgroundColor: theme.isDark ? theme.surfaceAlt : stageMeta.bg },
            ]}
          >
            <Text
              style={[
                styles.stageText,
                { color: theme.isDark ? theme.primary : stageMeta.color },
              ]}
            >
              {crop.stage}
            </Text>
          </View>
        </View>
        <Text style={[styles.cropVariety, { color: theme.muted }]} numberOfLines={1}>
          {crop.variety ? `${crop.variety} · ` : ''}
          {crop.location} · {crop.category}
        </Text>
        <View style={[styles.progressTrack, { backgroundColor: theme.surfaceAlt }]}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${Math.round(stageMeta.progress * 100)}%`,
                backgroundColor: theme.isDark ? theme.primary : stageMeta.color,
              },
            ]}
          />
        </View>
        <View style={styles.cropMetaRow}>
          <Text style={[styles.plantedText, { color: theme.muted }]}>
            {crop.stage === 'Harvested'
              ? `Harvested · Planted ${formatShortDate(crop.plantingDate)}`
              : `Planted ${plantedDays}d ago`}
          </Text>
          {crop.stage !== 'Harvested' && (
            <Text style={[styles.plantedText, { color: theme.primary, fontWeight: '600' }]}>
              {remaining > 0 ? `~${remaining}d left` : 'Ready now'}
            </Text>
          )}
        </View>
      </View>
      <Feather name="chevron-right" size={18} color={theme.muted} />
    </TouchableOpacity>
  );
}

export function InputField({
  label,
  icon,
  error,
  multiline,
  style,
  ...rest
}: TextInputProps & {
  label: string;
  icon?: React.ComponentProps<typeof Feather>['name'];
  error?: string;
}) {
  const { theme } = useApp();
  return (
    <View style={styles.inputGroup}>
      <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>{label}</Text>
      <View
        style={[
          styles.inputWrap,
          multiline && styles.inputWrapMultiline,
          {
            backgroundColor: theme.inputBg,
            borderColor: error ? theme.danger : theme.border,
          },
        ]}
      >
        {icon && (
          <Feather
            name={icon}
            size={17}
            color={theme.muted}
            style={multiline ? { marginTop: 14 } : undefined}
          />
        )}
        <TextInput
          placeholderTextColor={theme.isDark ? '#6B7D6E' : '#9AA499'}
          multiline={multiline}
          textAlignVertical={multiline ? 'top' : 'center'}
          style={[
            styles.textInput,
            multiline && styles.textInputMultiline,
            { color: theme.text },
            style,
          ]}
          {...rest}
        />
      </View>
      {error ? <Text style={[styles.fieldError, { color: theme.danger }]}>{error}</Text> : null}
    </View>
  );
}

export function PrimaryButton({
  title,
  icon,
  onPress,
  disabled,
  loading,
}: {
  title: string;
  icon?: React.ComponentProps<typeof Feather>['name'];
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
}) {
  const { theme } = useApp();
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      disabled={disabled || loading}
      onPress={onPress}
      style={[
        styles.primaryButton,
        { backgroundColor: theme.primary, opacity: disabled || loading ? 0.55 : 1 },
      ]}
      accessibilityRole="button"
    >
      <Text style={styles.primaryButtonText}>{loading ? 'Please wait...' : title}</Text>
      {icon && !loading ? <Feather name={icon} size={17} color="#FFFFFF" /> : null}
    </TouchableOpacity>
  );
}

export function SecondaryButton({
  title,
  icon,
  onPress,
  danger,
}: {
  title: string;
  icon?: React.ComponentProps<typeof Feather>['name'];
  onPress: () => void;
  danger?: boolean;
}) {
  const { theme } = useApp();
  const fg = danger ? theme.danger : theme.primary;
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      style={[
        styles.secondaryButton,
        {
          backgroundColor: danger ? theme.dangerBg : theme.surface,
          borderColor: danger ? theme.danger + '44' : theme.border,
        },
      ]}
      accessibilityRole="button"
    >
      {icon ? <Feather name={icon} size={16} color={fg} /> : null}
      <Text style={[styles.secondaryButtonText, { color: fg }]}>{title}</Text>
    </TouchableOpacity>
  );
}

export function Chip({
  label,
  selected,
  onPress,
  icon,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  icon?: MaterialIconName;
}) {
  const { theme } = useApp();
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      style={[
        styles.chip,
        {
          backgroundColor: selected ? theme.primary : theme.surface,
          borderColor: selected ? theme.primary : theme.border,
        },
      ]}
      accessibilityRole="button"
      accessibilityState={{ selected }}
    >
      {icon ? (
        <MaterialCommunityIcons
          name={icon}
          size={14}
          color={selected ? '#FFFFFF' : theme.muted}
        />
      ) : null}
      <Text
        style={[
          styles.chipText,
          { color: selected ? '#FFFFFF' : theme.textSecondary },
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}: {
  icon: MaterialIconName;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  const { theme } = useApp();
  return (
    <View
      style={[
        styles.emptyCard,
        { backgroundColor: theme.surface, borderColor: theme.border },
      ]}
    >
      <View style={[styles.emptyIcon, { backgroundColor: theme.primarySoft }]}>
        <MaterialCommunityIcons name={icon} size={30} color={theme.primary} />
      </View>
      <Text style={[styles.emptyTitle, { color: theme.text }]}>{title}</Text>
      <Text style={[styles.emptyDesc, { color: theme.muted }]}>{description}</Text>
      {actionLabel && onAction ? (
        <TouchableOpacity
          onPress={onAction}
          style={[styles.emptyBtn, { backgroundColor: theme.primary }]}
          accessibilityRole="button"
        >
          <Text style={styles.emptyBtnText}>{actionLabel}</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

export function ConfirmModal({
  visible,
  title,
  message,
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  destructive = true,
  onConfirm,
  onCancel,
}: {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const { theme } = useApp();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={[styles.modalBackdrop, { backgroundColor: theme.overlay }]}>
        <View style={[styles.confirmCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <View
            style={[
              styles.confirmIcon,
              { backgroundColor: destructive ? theme.dangerBg : theme.primarySoft },
            ]}
          >
            <Feather
              name={destructive ? 'trash-2' : 'alert-circle'}
              size={22}
              color={destructive ? theme.danger : theme.primary}
            />
          </View>
          <Text style={[styles.confirmTitle, { color: theme.text }]}>{title}</Text>
          <Text style={[styles.confirmMessage, { color: theme.muted }]}>{message}</Text>
          <View style={styles.confirmActions}>
            <TouchableOpacity
              onPress={onCancel}
              style={[
                styles.confirmBtn,
                { backgroundColor: theme.surfaceAlt, borderColor: theme.border, borderWidth: 1 },
              ]}
              accessibilityRole="button"
            >
              <Text style={[styles.confirmBtnText, { color: theme.textSecondary }]}>{cancelLabel}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={onConfirm}
              style={[
                styles.confirmBtn,
                { backgroundColor: destructive ? theme.danger : theme.primary },
              ]}
              accessibilityRole="button"
            >
              <Text style={[styles.confirmBtnText, { color: '#FFFFFF' }]}>{confirmLabel}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

export function DatePickerModal({
  visible,
  value,
  title = 'Select date',
  onSelect,
  onClose,
}: {
  visible: boolean;
  value: string;
  title?: string;
  onSelect: (isoDate: string) => void;
  onClose: () => void;
}) {
  const { theme } = useApp();
  const initial = useMemo(() => parseISODate(value), [value]);
  const [year, setYear] = useState(initial.getFullYear());
  const [month, setMonth] = useState(initial.getMonth());

  React.useEffect(() => {
    if (visible) {
      const d = parseISODate(value);
      setYear(d.getFullYear());
      setMonth(d.getMonth());
    }
  }, [visible, value]);

  const cells = useMemo(() => buildMonthGrid(year, month), [year, month]);
  const monthTitle = new Date(year, month, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  function shiftMonth(delta: number) {
    const d = new Date(year, month + delta, 1);
    setYear(d.getFullYear());
    setMonth(d.getMonth());
  }

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={[styles.modalBackdrop, { backgroundColor: theme.overlay }]}>
        <View style={[styles.pickerCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <View style={styles.pickerHeader}>
            <Text style={[styles.pickerTitle, { color: theme.text }]}>{title}</Text>
            <TouchableOpacity onPress={onClose} accessibilityRole="button">
              <Feather name="x" size={20} color={theme.muted} />
            </TouchableOpacity>
          </View>
          <View style={styles.monthNav}>
            <TouchableOpacity
              onPress={() => shiftMonth(-1)}
              style={[styles.monthNavBtn, { backgroundColor: theme.surfaceAlt }]}
            >
              <Feather name="chevron-left" size={18} color={theme.text} />
            </TouchableOpacity>
            <Text style={[styles.monthLabel, { color: theme.text }]}>{monthTitle}</Text>
            <TouchableOpacity
              onPress={() => shiftMonth(1)}
              style={[styles.monthNavBtn, { backgroundColor: theme.surfaceAlt }]}
            >
              <Feather name="chevron-right" size={18} color={theme.text} />
            </TouchableOpacity>
          </View>
          <View style={styles.weekdayRow}>
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
              <Text key={`${d}-${i}`} style={[styles.weekdayText, { color: theme.muted }]}>
                {d}
              </Text>
            ))}
          </View>
          <View style={styles.dayGrid}>
            {cells.map((iso, idx) => {
              if (!iso) return <View key={`blank-${idx}`} style={styles.dayCell} />;
              const selected = iso === value;
              return (
                <TouchableOpacity
                  key={iso}
                  onPress={() => {
                    onSelect(iso);
                    onClose();
                  }}
                  style={[
                    styles.dayCell,
                    selected && { backgroundColor: theme.primary, borderRadius: 10 },
                  ]}
                >
                  <Text
                    style={[
                      styles.dayText,
                      { color: selected ? '#FFFFFF' : theme.text },
                      selected && { fontWeight: '700' },
                    ]}
                  >
                    {Number(iso.slice(-2))}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </View>
    </Modal>
  );
}

export function TimePickerModal({
  visible,
  value,
  onSelect,
  onClose,
}: {
  visible: boolean;
  value: string;
  onSelect: (time24: string) => void;
  onClose: () => void;
}) {
  const { theme } = useApp();
  const times = [
    '05:30',
    '06:00',
    '06:30',
    '07:00',
    '07:30',
    '08:00',
    '09:00',
    '10:00',
    '12:00',
    '15:00',
    '16:30',
    '17:00',
    '17:30',
    '18:00',
    '18:30',
    '19:00',
  ];

  function to12(t: string): string {
    const [h, m] = t.split(':').map(Number);
    const p = h >= 12 ? 'PM' : 'AM';
    const hh = h % 12 === 0 ? 12 : h % 12;
    return `${hh}:${String(m).padStart(2, '0')} ${p}`;
  }

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={[styles.modalBackdrop, { backgroundColor: theme.overlay }]}>
        <View style={[styles.pickerCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <View style={styles.pickerHeader}>
            <Text style={[styles.pickerTitle, { color: theme.text }]}>Select reminder time</Text>
            <TouchableOpacity onPress={onClose} accessibilityRole="button">
              <Feather name="x" size={20} color={theme.muted} />
            </TouchableOpacity>
          </View>
          <ScrollView style={{ maxHeight: 280 }}>
            <View style={styles.timeGrid}>
              {times.map((t) => {
                const selected = t === value;
                return (
                  <TouchableOpacity
                    key={t}
                    onPress={() => {
                      onSelect(t);
                      onClose();
                    }}
                    style={[
                      styles.timeChip,
                      {
                        backgroundColor: selected ? theme.primary : theme.surfaceAlt,
                        borderColor: selected ? theme.primary : theme.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.timeChipText,
                        { color: selected ? '#FFFFFF' : theme.text },
                      ]}
                    >
                      {to12(t)}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

export function ToastBanner() {
  const { toast, theme, clearToast } = useApp();
  if (!toast) return null;
  const bg =
    toast.tone === 'error'
      ? theme.danger
      : toast.tone === 'info'
        ? theme.deepGreen
        : theme.primary;
  const icon =
    toast.tone === 'error'
      ? 'alert-circle'
      : toast.tone === 'info'
        ? 'info'
        : 'check-circle';

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={clearToast}
      style={[
        styles.toast,
        { backgroundColor: bg },
        Platform.OS === 'web' && ({ boxShadow: '0 8px 24px rgba(0,0,0,0.2)' } as object),
      ]}
    >
      <Feather name={icon} size={16} color="#FFFFFF" />
      <Text style={styles.toastText}>{toast.message}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  pageHeadingRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginTop: 4, marginBottom: 18 },
  eyebrow: { fontSize: 10, letterSpacing: 1.6, fontWeight: '800' },
  pageTitle: { fontSize: 28, fontWeight: '700', letterSpacing: -0.7, marginTop: 5 },
  pageSubtitle: { fontSize: 13, marginTop: 4, lineHeight: 19 },
  statCard: { flex: 1, minHeight: 108, padding: 12, borderRadius: 17, borderWidth: 1 },
  statIcon: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  statValue: { fontSize: 23, lineHeight: 27, fontWeight: '700', marginTop: 9 },
  statLabel: { fontSize: 10.5, marginTop: 2, fontWeight: '500' },
  cropCard: { borderRadius: 17, borderWidth: 1, padding: 13, flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 },
  cropIcon: { width: 52, height: 52, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  cropPhoto: { width: 52, height: 52, borderRadius: 15 },
  cropCardMain: { flex: 1 },
  cropCardTitleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
  cropName: { fontSize: 15, fontWeight: '700', flexShrink: 1 },
  stageBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  stageText: { fontSize: 10, fontWeight: '700' },
  cropVariety: { fontSize: 11, marginTop: 3 },
  progressTrack: { height: 5, borderRadius: 4, marginTop: 8, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 4 },
  cropMetaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 5 },
  plantedText: { fontSize: 10 },
  inputGroup: { gap: 6, marginBottom: 14 },
  inputLabel: { fontSize: 10.5, fontWeight: '800', letterSpacing: 1.0, textTransform: 'uppercase' },
  inputWrap: { minHeight: 50, borderRadius: 14, borderWidth: 1, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, gap: 10 },
  inputWrapMultiline: { alignItems: 'flex-start', paddingVertical: 2 },
  textInput: { flex: 1, fontSize: 14, paddingVertical: 12 },
  textInputMultiline: { minHeight: 88, paddingTop: 12 },
  fieldError: { fontSize: 12, marginTop: 2 },
  primaryButton: { height: 52, borderRadius: 15, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9 },
  primaryButtonText: { color: '#FFFFFF', fontWeight: '700', fontSize: 15 },
  secondaryButton: { height: 48, borderRadius: 14, borderWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 14 },
  secondaryButtonText: { fontWeight: '700', fontSize: 13.5 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20, borderWidth: 1, marginRight: 8 },
  chipText: { fontSize: 12, fontWeight: '600' },
  emptyCard: { borderRadius: 18, borderWidth: 1, padding: 28, alignItems: 'center', marginVertical: 8 },
  emptyIcon: { width: 58, height: 58, borderRadius: 19, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  emptyTitle: { fontSize: 16, fontWeight: '700', textAlign: 'center' },
  emptyDesc: { fontSize: 13, textAlign: 'center', marginTop: 5, lineHeight: 19, maxWidth: 260 },
  emptyBtn: { marginTop: 16, paddingHorizontal: 18, paddingVertical: 10, borderRadius: 12 },
  emptyBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  modalBackdrop: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 22 },
  confirmCard: { width: '100%', maxWidth: 360, borderRadius: 22, borderWidth: 1, padding: 22, alignItems: 'center' },
  confirmIcon: { width: 52, height: 52, borderRadius: 18, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  confirmTitle: { fontSize: 18, fontWeight: '700', textAlign: 'center' },
  confirmMessage: { fontSize: 13.5, textAlign: 'center', lineHeight: 20, marginTop: 6 },
  confirmActions: { flexDirection: 'row', gap: 10, marginTop: 20, width: '100%' },
  confirmBtn: { flex: 1, height: 46, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  confirmBtnText: { fontSize: 14, fontWeight: '700' },
  pickerCard: { width: '100%', maxWidth: 360, borderRadius: 22, borderWidth: 1, padding: 18 },
  pickerHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  pickerTitle: { fontSize: 16, fontWeight: '700' },
  monthNav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  monthNavBtn: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  monthLabel: { fontSize: 15, fontWeight: '700' },
  weekdayRow: { flexDirection: 'row', marginBottom: 6 },
  weekdayText: { flex: 1, textAlign: 'center', fontSize: 11, fontWeight: '700' },
  dayGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  dayCell: { width: '14.2857%', height: 38, alignItems: 'center', justifyContent: 'center' },
  dayText: { fontSize: 13 },
  timeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  timeChip: { width: '30.8%', paddingVertical: 11, borderRadius: 12, borderWidth: 1, alignItems: 'center' },
  timeChipText: { fontSize: 12.5, fontWeight: '600' },
  toast: { position: 'absolute', bottom: 86, left: 20, right: 20, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', gap: 10, elevation: 6 },
  toastText: { color: '#FFFFFF', fontSize: 13, fontWeight: '600', flex: 1 },
});
