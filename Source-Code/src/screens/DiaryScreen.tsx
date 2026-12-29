import React, { useMemo, useState } from 'react';
import {
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import {
  Chip,
  DatePickerModal,
  EmptyState,
  InputField,
  PageHeading,
  PrimaryButton,
  SecondaryButton,
} from '../components/UI';
import { GrowthTimeline } from '../components/GrowthTimeline';
import { GROWTH_STAGES } from '../theme';
import { captureImageWithCamera, pickImageFromGallery } from '../services/media';
import type { GrowthStage, Observation } from '../types';
import { formatShortDate, todayISO } from '../utils/date';

const HEALTH_OPTIONS: Observation['healthStatus'][] = ['Thriving', 'Good', 'Watch', 'Needs Care'];

export function DiaryScreen() {
  const {
    theme,
    t,
    crops,
    observations,
    notes,
    addObservation,
    deleteObservation,
    addNote,
    deleteNote,
    showToast,
  } = useApp();

  const [cropFilter, setCropFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'timeline' | 'notes'>('timeline');
  const [modalOpen, setModalOpen] = useState(false);

  const [selectedCropId, setSelectedCropId] = useState(crops[0]?.id ?? '');
  const [date, setDate] = useState(todayISO());
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [heightCm, setHeightCm] = useState('');
  const [stage, setStage] = useState<GrowthStage>('Vegetative');
  const [healthStatus, setHealthStatus] = useState<Observation['healthStatus']>('Good');
  const [photoUri, setPhotoUri] = useState<string | undefined>();
  const [noteContent, setNoteContent] = useState('');
  const [datePickerOpen, setDatePickerOpen] = useState(false);

  const filteredObs = useMemo(() => {
    const list =
      cropFilter === 'all' ? observations : observations.filter((o) => o.cropId === cropFilter);
    return [...list].sort(
      (a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)
    );
  }, [observations, cropFilter]);

  const filteredNotes = useMemo(() => {
    const list = cropFilter === 'all' ? notes : notes.filter((n) => n.cropId === cropFilter);
    return [...list].sort(
      (a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)
    );
  }, [notes, cropFilter]);

  async function handlePhoto(fromCamera: boolean) {
    const res = fromCamera
      ? await captureImageWithCamera('observation_photos')
      : await pickImageFromGallery('observation_photos');
    if (res.uri) setPhotoUri(res.uri);
    else if (res.error) showToast(res.error, 'error');
  }

  async function handleSave() {
    const targetCropId = selectedCropId || crops[0]?.id;
    if (!targetCropId) {
      showToast('Add a crop first before logging diary entries.', 'error');
      return;
    }

    if (viewMode === 'notes') {
      if (noteContent.trim().length < 2) {
        showToast('Enter a growth note.', 'error');
        return;
      }
      await addNote(targetCropId, noteContent.trim(), date);
      setNoteContent('');
      setModalOpen(false);
      return;
    }

    if (title.trim().length < 2) {
      showToast('Enter an observation title.', 'error');
      return;
    }
    await addObservation({
      cropId: targetCropId,
      date,
      title: title.trim(),
      description: description.trim(),
      stage,
      healthStatus,
      heightCm: heightCm ? Number(heightCm) : undefined,
      photoUri,
      updateCropStage: true,
    });
    setTitle('');
    setDescription('');
    setHeightCm('');
    setPhotoUri(undefined);
    setDate(todayISO());
    setModalOpen(false);
  }

  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <PageHeading
        eyebrow="GROWTH DIARY & HISTORY"
        title={t('fieldDiary')}
        subtitle={`${observations.length} observations · ${notes.length} saved notes`}
        rightAction={
          <TouchableOpacity
            onPress={() => {
              const firstId = cropFilter !== 'all' ? cropFilter : crops[0]?.id ?? '';
              setSelectedCropId(firstId);
              const firstCrop = crops.find((c) => c.id === firstId);
              if (firstCrop) setStage(firstCrop.stage);
              setModalOpen(true);
            }}
            style={[styles.addBtn, { backgroundColor: theme.primary }]}
          >
            <Feather name="plus" size={18} color="#FFFFFF" />
            <Text style={styles.addBtnText}>{viewMode === 'notes' ? 'Note' : 'Log'}</Text>
          </TouchableOpacity>
        }
      />

      {/* Mode Switch */}
      <View
        style={[
          styles.segmented,
          { backgroundColor: theme.surfaceAlt, borderColor: theme.border },
        ]}
      >
        <TouchableOpacity
          onPress={() => setViewMode('timeline')}
          style={[
            styles.segmentBtn,
            viewMode === 'timeline' && { backgroundColor: theme.surface },
          ]}
        >
          <Text
            style={[
              styles.segmentText,
              { color: viewMode === 'timeline' ? theme.primary : theme.muted },
            ]}
          >
            Timeline ({filteredObs.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setViewMode('notes')}
          style={[
            styles.segmentBtn,
            viewMode === 'notes' && { backgroundColor: theme.surface },
          ]}
        >
          <Text
            style={[
              styles.segmentText,
              { color: viewMode === 'notes' ? theme.primary : theme.muted },
            ]}
          >
            Growth Notes ({filteredNotes.length})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Crop filter */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
        <Chip label="All crops" selected={cropFilter === 'all'} onPress={() => setCropFilter('all')} />
        {crops.map((c) => (
          <Chip
            key={c.id}
            label={c.name}
            selected={cropFilter === c.id}
            onPress={() => setCropFilter(c.id)}
          />
        ))}
      </ScrollView>

      {viewMode === 'timeline' ? (
        filteredObs.length === 0 ? (
          <EmptyState
            icon="notebook-outline"
            title="No diary entries yet"
            description="Record daily growth observations with photos, plant height, and stage updates."
            actionLabel="Log observation"
            onAction={() => setModalOpen(true)}
          />
        ) : (
          <GrowthTimeline
            observations={filteredObs}
            crops={crops}
            showCropName
            onDelete={(obs) => deleteObservation(obs.id)}
          />
        )
      ) : filteredNotes.length === 0 ? (
        <EmptyState
          icon="note-text-outline"
          title="No growth notes saved"
          description="Keep reminders, compost recipes, and field tips attached to your crops."
          actionLabel="Add growth note"
          onAction={() => setModalOpen(true)}
        />
      ) : (
        filteredNotes.map((n) => {
          const crop = crops.find((c) => c.id === n.cropId);
          return (
            <View
              key={n.id}
              style={[
                styles.noteCard,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <View style={styles.noteTop}>
                <Text style={[styles.noteCrop, { color: theme.primary }]}>
                  {crop?.name ?? 'Crop'} · {formatShortDate(n.date)}
                </Text>
                <TouchableOpacity onPress={() => deleteNote(n.id)}>
                  <Feather name="trash-2" size={14} color={theme.muted} />
                </TouchableOpacity>
              </View>
              <Text style={[styles.noteBody, { color: theme.text }]}>{n.content}</Text>
            </View>
          );
        })
      )}

      {/* Create Modal */}
      <Modal
        visible={modalOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setModalOpen(false)}
      >
        <View style={[styles.modalBackdrop, { backgroundColor: theme.overlay }]}>
          <View style={[styles.sheet, { backgroundColor: theme.background }]}>
            <View style={styles.sheetHeader}>
              <Text style={[styles.sheetTitle, { color: theme.text }]}>
                {viewMode === 'notes' ? 'Add growth note' : 'Daily growth observation'}
              </Text>
              <TouchableOpacity onPress={() => setModalOpen(false)}>
                <Feather name="x" size={22} color={theme.text} />
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <Text style={[styles.label, { color: theme.textSecondary }]}>SELECT CROP</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
                {crops.map((c) => (
                  <Chip
                    key={c.id}
                    label={c.name}
                    selected={selectedCropId === c.id}
                    onPress={() => {
                      setSelectedCropId(c.id);
                      setStage(c.stage);
                    }}
                  />
                ))}
              </ScrollView>

              <TouchableOpacity onPress={() => setDatePickerOpen(true)}>
                <View pointerEvents="none">
                  <InputField label="Date" icon="calendar" value={date} editable={false} />
                </View>
              </TouchableOpacity>

              {viewMode === 'notes' ? (
                <InputField
                  label="Growth note *"
                  icon="file-text"
                  placeholder="Write an important observation, pest check, or feeding tip..."
                  value={noteContent}
                  onChangeText={setNoteContent}
                  multiline
                />
              ) : (
                <>
                  <InputField
                    label="Title *"
                    icon="edit-3"
                    placeholder="e.g. Healthy green shoots emerged"
                    value={title}
                    onChangeText={setTitle}
                  />
                  <InputField
                    label="Observation details"
                    icon="align-left"
                    placeholder="Describe leaves, soil moisture, growth progress..."
                    value={description}
                    onChangeText={setDescription}
                    multiline
                  />
                  <InputField
                    label="Plant height (cm, optional)"
                    icon="trending-up"
                    keyboardType="numeric"
                    placeholder="e.g. 34"
                    value={heightCm}
                    onChangeText={(v) => setHeightCm(v.replace(/[^0-9.]/g, ''))}
                  />
                  <Text style={[styles.label, { color: theme.textSecondary }]}>STAGE</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
                    {GROWTH_STAGES.map((st) => (
                      <Chip key={st} label={st} selected={stage === st} onPress={() => setStage(st)} />
                    ))}
                  </ScrollView>
                  <Text style={[styles.label, { color: theme.textSecondary }]}>HEALTH</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
                    {HEALTH_OPTIONS.map((h) => (
                      <Chip
                        key={h}
                        label={h}
                        selected={healthStatus === h}
                        onPress={() => setHealthStatus(h)}
                      />
                    ))}
                  </ScrollView>

                  <Text style={[styles.label, { color: theme.textSecondary }]}>CROP PHOTO</Text>
                  {photoUri && <Image source={{ uri: photoUri }} style={styles.photoPreview} />}
                  <View style={styles.photoRow}>
                    <SecondaryButton title="Camera" icon="camera" onPress={() => handlePhoto(true)} />
                    <SecondaryButton title="Gallery" icon="image" onPress={() => handlePhoto(false)} />
                  </View>
                </>
              )}

              <View style={{ marginTop: 14 }}>
                <PrimaryButton
                  title={viewMode === 'notes' ? 'Save note' : 'Save observation'}
                  icon="check"
                  onPress={handleSave}
                />
              </View>
            </ScrollView>
          </View>
        </View>
        <DatePickerModal
          visible={datePickerOpen}
          value={date}
          title="Select date"
          onSelect={setDate}
          onClose={() => setDatePickerOpen(false)}
        />
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 18, paddingTop: 14, paddingBottom: 28 },
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 13, marginTop: 16 },
  addBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  segmented: { flexDirection: 'row', borderRadius: 14, borderWidth: 1, padding: 4, marginBottom: 14 },
  segmentBtn: { flex: 1, paddingVertical: 9, borderRadius: 10, alignItems: 'center' },
  segmentText: { fontSize: 12.5, fontWeight: '700' },
  noteCard: { borderRadius: 16, borderWidth: 1, padding: 14, marginBottom: 10 },
  noteTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  noteCrop: { fontSize: 11, fontWeight: '700' },
  noteBody: { fontSize: 13.5, lineHeight: 20 },
  modalBackdrop: { flex: 1, justifyContent: 'flex-end' },
  sheet: { maxHeight: '90%', borderTopLeftRadius: 26, borderTopRightRadius: 26, padding: 20, paddingBottom: 32 },
  sheetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  sheetTitle: { fontSize: 19, fontWeight: '700' },
  label: { fontSize: 10.5, fontWeight: '800', letterSpacing: 1, marginBottom: 8 },
  photoPreview: { width: '100%', height: 150, borderRadius: 12, marginBottom: 10 },
  photoRow: { flexDirection: 'row', gap: 10 },
});
