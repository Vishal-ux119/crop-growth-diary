import React, { useMemo, useState } from 'react';
import {
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import {
  Chip,
  ConfirmModal,
  DatePickerModal,
  EmptyState,
  InputField,
  PrimaryButton,
  SecondaryButton,
} from '../components/UI';
import { GrowthStageTracker } from '../components/GrowthStageTracker';
import { GrowthTimeline } from '../components/GrowthTimeline';
import { CATEGORY_META, getCropIcon, GROWTH_STAGES, REMINDER_META } from '../theme';
import { captureImageWithCamera, pickImageFromGallery } from '../services/media';
import type { GrowthStage, Observation } from '../types';
import { daysSince, daysUntil, formatShortDate, formatTime12h, todayISO } from '../utils/date';

const HEALTH_OPTIONS: Observation['healthStatus'][] = ['Thriving', 'Good', 'Watch', 'Needs Care'];

export function CropDetailsScreen({
  cropId,
  onClose,
}: {
  cropId: string;
  onClose: () => void;
}) {
  const insets = useSafeAreaInsets();
  const {
    theme,
    crops,
    observations,
    notes,
    reminders,
    updateCropStage,
    deleteCrop,
    addObservation,
    deleteObservation,
    addNote,
    deleteNote,
    openModal,
    setTab,
    showToast,
  } = useApp();

  const crop = crops.find((c) => c.id === cropId);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [noteInput, setNoteInput] = useState('');
  const [obsModalOpen, setObsModalOpen] = useState(false);

  // Observation modal state
  const [obsTitle, setObsTitle] = useState('');
  const [obsDesc, setObsDesc] = useState('');
  const [obsDate, setObsDate] = useState(todayISO());
  const [obsStage, setObsStage] = useState<GrowthStage>(crop?.stage ?? 'Seedling');
  const [obsHealth, setObsHealth] = useState<Observation['healthStatus']>('Good');
  const [obsHeight, setObsHeight] = useState('');
  const [obsPhoto, setObsPhoto] = useState<string | undefined>();
  const [datePickerOpen, setDatePickerOpen] = useState(false);

  const cropObs = useMemo(
    () =>
      observations
        .filter((o) => o.cropId === cropId)
        .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)),
    [observations, cropId]
  );

  const cropNotes = useMemo(
    () =>
      notes
        .filter((n) => n.cropId === cropId)
        .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)),
    [notes, cropId]
  );

  const cropReminders = useMemo(
    () => reminders.filter((r) => r.cropId === cropId),
    [reminders, cropId]
  );

  if (!crop) return null;

  const catMeta = CATEGORY_META[crop.category];
  const icon = getCropIcon(crop.name, crop.category);
  const remaining = daysUntil(crop.estimatedHarvestDate);

  async function handleSaveNote() {
    if (!noteInput.trim()) return;
    await addNote(crop!.id, noteInput.trim());
    setNoteInput('');
  }

  async function handleObsPhoto(fromCamera: boolean) {
    const res = fromCamera
      ? await captureImageWithCamera('observation_photos')
      : await pickImageFromGallery('observation_photos');
    if (res.uri) setObsPhoto(res.uri);
    else if (res.error) showToast(res.error, 'error');
  }

  async function handleSaveObs() {
    if (obsTitle.trim().length < 2) {
      showToast('Enter an observation title.', 'error');
      return;
    }
    await addObservation({
      cropId: crop!.id,
      date: obsDate,
      title: obsTitle.trim(),
      description: obsDesc.trim(),
      stage: obsStage,
      healthStatus: obsHealth,
      heightCm: obsHeight ? Number(obsHeight) : undefined,
      photoUri: obsPhoto,
      updateCropStage: true,
    });
    setObsTitle('');
    setObsDesc('');
    setObsHeight('');
    setObsPhoto(undefined);
    setObsDate(todayISO());
    setObsModalOpen(false);
  }

  return (
    <Modal visible animationType="slide" onRequestClose={onClose}>
      <View style={[styles.root, { backgroundColor: theme.background, paddingTop: insets.top }]}>
        {/* Header */}
        <View style={[styles.header, { borderBottomColor: theme.border }]}>
          <TouchableOpacity onPress={onClose} style={styles.iconBtn} accessibilityLabel="Back">
            <Feather name="arrow-left" size={21} color={theme.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: theme.text }]} numberOfLines={1}>
            {crop.name}
          </Text>
          <View style={styles.headerActions}>
            <TouchableOpacity
              onPress={() => openModal({ type: 'reports', cropId: crop.id })}
              style={styles.iconBtn}
              accessibilityLabel="Generate report"
            >
              <Feather name="file-text" size={19} color={theme.primary} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => openModal({ type: 'cropForm', cropId: crop.id })}
              style={styles.iconBtn}
              accessibilityLabel="Edit crop"
            >
              <Feather name="edit-2" size={18} color={theme.primary} />
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView
          contentContainerStyle={[styles.content, { paddingBottom: Math.max(insets.bottom, 30) }]}
          showsVerticalScrollIndicator={false}
        >
          {/* Hero */}
          <View style={[styles.heroCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            {crop.photoUri ? (
              <Image source={{ uri: crop.photoUri }} style={styles.heroPhoto} />
            ) : (
              <View
                style={[
                  styles.heroPlaceholder,
                  { backgroundColor: theme.isDark ? theme.surfaceAlt : catMeta.bg },
                ]}
              >
                <MaterialCommunityIcons
                  name={icon}
                  size={52}
                  color={theme.isDark ? theme.primary : catMeta.color}
                />
              </View>
            )}
            <View style={styles.heroInfo}>
              <Text style={[styles.cropTitle, { color: theme.text }]}>
                {crop.name}
                {crop.variety ? (
                  <Text style={{ fontWeight: '400', color: theme.muted }}> · {crop.variety}</Text>
                ) : null}
              </Text>
              <Text style={[styles.cropSubtitle, { color: theme.muted }]}>
                {crop.category} · {crop.location}
              </Text>
              {crop.description ? (
                <Text style={[styles.cropDesc, { color: theme.textSecondary }]}>
                  {crop.description}
                </Text>
              ) : null}
              <View style={styles.metaGrid}>
                <MetaPill label="Planted" value={formatShortDate(crop.plantingDate)} />
                <MetaPill label="Age" value={`${daysSince(crop.plantingDate)} days`} />
                <MetaPill
                  label="Est. Harvest"
                  value={
                    crop.stage === 'Harvested'
                      ? 'Complete'
                      : remaining > 0
                        ? formatShortDate(crop.estimatedHarvestDate)
                        : 'Ready now'
                  }
                />
              </View>
            </View>
          </View>

          {/* Growth Stage Tracker */}
          <GrowthStageTracker
            currentStage={crop.stage}
            onSelectStage={(stage) => updateCropStage(crop.id, stage)}
          />

          {/* Quick Actions */}
          <View style={styles.actionRow}>
            <View style={{ flex: 1 }}>
              <PrimaryButton
                title="Log observation"
                icon="plus"
                onPress={() => {
                  setObsStage(crop.stage);
                  setObsModalOpen(true);
                }}
              />
            </View>
            <SecondaryButton
              title="Reminders"
              icon="bell"
              onPress={() => {
                onClose();
                setTab('Calendar');
              }}
            />
          </View>

          {/* Growth Notes Section */}
          <View style={[styles.sectionCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Growth notes</Text>
            <View style={styles.noteInputRow}>
              <TextInput
                value={noteInput}
                onChangeText={setNoteInput}
                placeholder="Save a quick note about soil, pests, or care..."
                placeholderTextColor={theme.muted}
                style={[
                  styles.noteInput,
                  {
                    color: theme.text,
                    backgroundColor: theme.inputBg,
                    borderColor: theme.border,
                  },
                ]}
              />
              <TouchableOpacity
                onPress={handleSaveNote}
                style={[styles.noteAddBtn, { backgroundColor: theme.primary }]}
                accessibilityLabel="Save note"
              >
                <Feather name="plus" size={18} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
            {cropNotes.length === 0 ? (
              <Text style={[styles.emptySmall, { color: theme.muted }]}>
                No notes yet. Jot down anything worth remembering!
              </Text>
            ) : (
              cropNotes.map((n) => (
                <View key={n.id} style={[styles.noteItem, { borderTopColor: theme.border }]}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.noteDate, { color: theme.primary }]}>
                      {formatShortDate(n.date)}
                    </Text>
                    <Text style={[styles.noteContent, { color: theme.textSecondary }]}>
                      {n.content}
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => deleteNote(n.id)}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <Feather name="x" size={15} color={theme.muted} />
                  </TouchableOpacity>
                </View>
              ))
            )}
          </View>

          {/* Active Reminders */}
          {cropReminders.length > 0 && (
            <View style={[styles.sectionCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>Scheduled reminders</Text>
              {cropReminders.map((r) => {
                const rm = REMINDER_META[r.kind];
                return (
                  <View key={r.id} style={[styles.remRow, { borderTopColor: theme.border }]}>
                    <MaterialCommunityIcons
                      name={rm.icon}
                      size={18}
                      color={theme.isDark ? theme.primary : rm.color}
                    />
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.remTitle, { color: theme.text }]}>{r.title}</Text>
                      <Text style={[styles.remSub, { color: theme.muted }]}>
                        {formatShortDate(r.date)} at {formatTime12h(r.time)} · {r.recurrence}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>
          )}

          {/* Growth History Timeline */}
          <View style={styles.timelineHeader}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              Growth timeline ({cropObs.length})
            </Text>
            <TouchableOpacity onPress={() => openModal({ type: 'reports', cropId: crop.id })}>
              <Text style={[styles.exportLink, { color: theme.primary }]}>Export PDF →</Text>
            </TouchableOpacity>
          </View>
          {cropObs.length === 0 ? (
            <EmptyState
              icon="timeline-text-outline"
              title="No observations logged"
              description="Record your first daily growth observation with notes and a photo."
              actionLabel="Log observation"
              onAction={() => {
                setObsStage(crop.stage);
                setObsModalOpen(true);
              }}
            />
          ) : (
            <GrowthTimeline
              observations={cropObs}
              crops={crops}
              onDelete={(obs) => deleteObservation(obs.id)}
            />
          )}

          {/* Delete Crop */}
          <View style={{ marginTop: 18 }}>
            <SecondaryButton
              title="Delete crop"
              icon="trash-2"
              danger
              onPress={() => setConfirmDelete(true)}
            />
          </View>
        </ScrollView>

        {/* Delete Confirmation Popup */}
        <ConfirmModal
          visible={confirmDelete}
          title={`Delete ${crop.name}?`}
          message="This will permanently remove this crop along with its observations, notes, and scheduled reminders."
          confirmLabel="Delete crop"
          onCancel={() => setConfirmDelete(false)}
          onConfirm={async () => {
            setConfirmDelete(false);
            await deleteCrop(crop.id);
          }}
        />

        {/* Add Observation Modal */}
        <Modal
          visible={obsModalOpen}
          transparent
          animationType="slide"
          onRequestClose={() => setObsModalOpen(false)}
        >
          <View style={[styles.modalBackdrop, { backgroundColor: theme.overlay }]}>
            <View style={[styles.sheet, { backgroundColor: theme.background }]}>
              <View style={styles.sheetHeader}>
                <Text style={[styles.sheetTitle, { color: theme.text }]}>New observation</Text>
                <TouchableOpacity onPress={() => setObsModalOpen(false)}>
                  <Feather name="x" size={22} color={theme.text} />
                </TouchableOpacity>
              </View>
              <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
                <TouchableOpacity onPress={() => setDatePickerOpen(true)}>
                  <View pointerEvents="none">
                    <InputField label="Date" icon="calendar" value={obsDate} editable={false} />
                  </View>
                </TouchableOpacity>
                <InputField
                  label="Title *"
                  icon="edit-3"
                  placeholder="e.g. New blossoms opened"
                  value={obsTitle}
                  onChangeText={setObsTitle}
                />
                <InputField
                  label="Description"
                  icon="align-left"
                  placeholder="Leaf color, pests, watering response..."
                  value={obsDesc}
                  onChangeText={setObsDesc}
                  multiline
                />
                <InputField
                  label="Plant height (cm, optional)"
                  icon="trending-up"
                  keyboardType="numeric"
                  placeholder="e.g. 42"
                  value={obsHeight}
                  onChangeText={(v) => setObsHeight(v.replace(/[^0-9.]/g, ''))}
                />
                <Text style={[styles.label, { color: theme.textSecondary }]}>GROWTH STAGE</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
                  {GROWTH_STAGES.map((st) => (
                    <Chip key={st} label={st} selected={obsStage === st} onPress={() => setObsStage(st)} />
                  ))}
                </ScrollView>
                <Text style={[styles.label, { color: theme.textSecondary }]}>HEALTH STATUS</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
                  {HEALTH_OPTIONS.map((h) => (
                    <Chip key={h} label={h} selected={obsHealth === h} onPress={() => setObsHealth(h)} />
                  ))}
                </ScrollView>

                <Text style={[styles.label, { color: theme.textSecondary }]}>ATTACH PHOTO</Text>
                {obsPhoto && <Image source={{ uri: obsPhoto }} style={styles.obsPreview} />}
                <View style={styles.photoRow}>
                  <SecondaryButton title="Camera" icon="camera" onPress={() => handleObsPhoto(true)} />
                  <SecondaryButton title="Gallery" icon="image" onPress={() => handleObsPhoto(false)} />
                </View>

                <View style={{ marginTop: 14 }}>
                  <PrimaryButton title="Save observation" icon="check" onPress={handleSaveObs} />
                </View>
              </ScrollView>
            </View>
          </View>
          <DatePickerModal
            visible={datePickerOpen}
            value={obsDate}
            title="Observation date"
            onSelect={setObsDate}
            onClose={() => setDatePickerOpen(false)}
          />
        </Modal>
      </View>
    </Modal>
  );
}

function MetaPill({ label, value }: { label: string; value: string }) {
  const { theme } = useApp();
  return (
    <View style={[styles.metaPill, { backgroundColor: theme.surfaceAlt }]}>
      <Text style={[styles.metaLabel, { color: theme.muted }]}>{label}</Text>
      <Text style={[styles.metaValue, { color: theme.text }]} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 10, paddingVertical: 10, borderBottomWidth: 1 },
  iconBtn: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { flex: 1, fontSize: 17, fontWeight: '700', textAlign: 'center', paddingHorizontal: 6 },
  headerActions: { flexDirection: 'row', alignItems: 'center' },
  content: { padding: 18 },
  heroCard: { borderRadius: 20, borderWidth: 1, overflow: 'hidden', marginBottom: 14 },
  heroPhoto: { width: '100%', height: 190 },
  heroPlaceholder: { height: 126, alignItems: 'center', justifyContent: 'center' },
  heroInfo: { padding: 16 },
  cropTitle: { fontSize: 21, fontWeight: '700' },
  cropSubtitle: { fontSize: 12.5, marginTop: 3 },
  cropDesc: { fontSize: 13, lineHeight: 19, marginTop: 10 },
  metaGrid: { flexDirection: 'row', gap: 8, marginTop: 14 },
  metaPill: { flex: 1, borderRadius: 12, padding: 10 },
  metaLabel: { fontSize: 9.5, fontWeight: '700', textTransform: 'uppercase' },
  metaValue: { fontSize: 12, fontWeight: '700', marginTop: 2 },
  actionRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  sectionCard: { borderRadius: 18, borderWidth: 1, padding: 15, marginBottom: 14 },
  sectionTitle: { fontSize: 15.5, fontWeight: '700', marginBottom: 10 },
  noteInputRow: { flexDirection: 'row', gap: 8, alignItems: 'center', marginBottom: 10 },
  noteInput: { flex: 1, height: 44, borderRadius: 12, borderWidth: 1, paddingHorizontal: 12, fontSize: 13 },
  noteAddBtn: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  emptySmall: { fontSize: 12.5, fontStyle: 'italic' },
  noteItem: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, paddingTop: 10, marginTop: 10, borderTopWidth: 1 },
  noteDate: { fontSize: 10.5, fontWeight: '700' },
  noteContent: { fontSize: 13, lineHeight: 18, marginTop: 2 },
  remRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingTop: 10, marginTop: 10, borderTopWidth: 1 },
  remTitle: { fontSize: 13, fontWeight: '600' },
  remSub: { fontSize: 11, marginTop: 2 },
  timelineHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4, marginBottom: 6 },
  exportLink: { fontSize: 12.5, fontWeight: '700', marginBottom: 10 },
  modalBackdrop: { flex: 1, justifyContent: 'flex-end' },
  sheet: { maxHeight: '90%', borderTopLeftRadius: 26, borderTopRightRadius: 26, padding: 20, paddingBottom: 32 },
  sheetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  sheetTitle: { fontSize: 19, fontWeight: '700' },
  label: { fontSize: 10.5, fontWeight: '800', letterSpacing: 1, marginBottom: 8 },
  obsPreview: { width: '100%', height: 150, borderRadius: 12, marginBottom: 10 },
  photoRow: { flexDirection: 'row', gap: 10 },
});
