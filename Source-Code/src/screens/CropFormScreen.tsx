import React, { useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { Chip, DatePickerModal, InputField, PrimaryButton } from '../components/UI';
import { CROP_CATEGORIES, GROWTH_STAGES } from '../theme';
import { captureImageWithCamera, pickImageFromGallery } from '../services/media';
import type { CropCategory, GrowthStage } from '../types';
import { addDaysISO, formatShortDate, isValidISODate, todayISO } from '../utils/date';
import { validateCropForm } from '../utils/validation';

export function CropFormScreen({
  cropId,
  onClose,
}: {
  cropId?: string;
  onClose: () => void;
}) {
  const insets = useSafeAreaInsets();
  const { theme, crops, saveCrop, showToast } = useApp();
  const existing = cropId ? crops.find((c) => c.id === cropId) : undefined;

  const [name, setName] = useState(existing?.name ?? '');
  const [variety, setVariety] = useState(existing?.variety ?? '');
  const [category, setCategory] = useState<CropCategory>(existing?.category ?? 'Vegetable');
  const [plantingDate, setPlantingDate] = useState(existing?.plantingDate ?? todayISO());
  const [durationDays, setDurationDays] = useState(String(existing?.durationDays ?? 75));
  const [location, setLocation] = useState(existing?.location ?? '');
  const [description, setDescription] = useState(existing?.description ?? '');
  const [stage, setStage] = useState<GrowthStage>(existing?.stage ?? 'Seedling');
  const [photoUri, setPhotoUri] = useState<string | undefined>(existing?.photoUri);
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const estHarvest =
    isValidISODate(plantingDate) && Number(durationDays) >= 7
      ? addDaysISO(plantingDate, Number(durationDays))
      : null;

  async function handlePickPhoto(fromCamera: boolean) {
    const res = fromCamera
      ? await captureImageWithCamera('crop_photos')
      : await pickImageFromGallery('crop_photos');
    if (res.uri) setPhotoUri(res.uri);
    else if (res.error) showToast(res.error, 'error');
  }

  async function handleSave() {
    const err = validateCropForm({ name, plantingDate, durationDays, location });
    if (err) {
      setError(err);
      return;
    }
    setError('');
    setSaving(true);
    try {
      await saveCrop(
        {
          name: name.trim(),
          variety: variety.trim(),
          category,
          plantingDate: plantingDate.trim(),
          durationDays: Math.round(Number(durationDays)),
          location: location.trim(),
          description: description.trim(),
          stage,
          photoUri,
        },
        existing?.id
      );
      onClose();
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal visible animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={[styles.root, { backgroundColor: theme.background, paddingTop: insets.top }]}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={[styles.header, { borderBottomColor: theme.border }]}>
          <TouchableOpacity onPress={onClose} style={styles.iconBtn} accessibilityLabel="Close form">
            <Feather name="x" size={22} color={theme.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: theme.text }]}>
            {existing ? 'Edit crop' : 'Add new crop'}
          </Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView
          contentContainerStyle={[styles.content, { paddingBottom: Math.max(insets.bottom, 28) }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Photo Picker */}
          <View
            style={[
              styles.photoBox,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            {photoUri ? (
              <Image source={{ uri: photoUri }} style={styles.previewImg} />
            ) : (
              <View style={styles.photoPlaceholder}>
                <MaterialCommunityIcons name="image-plus" size={32} color={theme.primary} />
                <Text style={[styles.photoHint, { color: theme.muted }]}>
                  Add a photo of your crop bed (optional)
                </Text>
              </View>
            )}
            <View style={styles.photoActions}>
              <TouchableOpacity
                onPress={() => handlePickPhoto(true)}
                style={[styles.photoBtn, { backgroundColor: theme.primarySoft }]}
              >
                <Feather name="camera" size={15} color={theme.primary} />
                <Text style={[styles.photoBtnText, { color: theme.primary }]}>Camera</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => handlePickPhoto(false)}
                style={[styles.photoBtn, { backgroundColor: theme.primarySoft }]}
              >
                <Feather name="image" size={15} color={theme.primary} />
                <Text style={[styles.photoBtnText, { color: theme.primary }]}>Gallery</Text>
              </TouchableOpacity>
              {photoUri && (
                <TouchableOpacity
                  onPress={() => setPhotoUri(undefined)}
                  style={[styles.photoBtn, { backgroundColor: theme.dangerBg }]}
                >
                  <Feather name="trash-2" size={15} color={theme.danger} />
                </TouchableOpacity>
              )}
            </View>
          </View>

          <InputField
            label="Crop name *"
            icon="tag"
            placeholder="e.g. Tomatoes, Rice, Spinach"
            value={name}
            onChangeText={setName}
          />
          <InputField
            label="Variety / cultivar"
            icon="layers"
            placeholder="e.g. Roma, Golden Bantam"
            value={variety}
            onChangeText={setVariety}
          />

          <Text style={[styles.label, { color: theme.textSecondary }]}>CROP TYPE</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chips}>
            {CROP_CATEGORIES.map((cat) => (
              <Chip
                key={cat}
                label={cat}
                selected={category === cat}
                onPress={() => setCategory(cat)}
              />
            ))}
          </ScrollView>

          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <TouchableOpacity onPress={() => setDatePickerOpen(true)} activeOpacity={0.85}>
                <View pointerEvents="none">
                  <InputField
                    label="Planting date *"
                    icon="calendar"
                    value={plantingDate}
                    editable={false}
                  />
                </View>
              </TouchableOpacity>
            </View>
            <View style={{ width: 132 }}>
              <InputField
                label="Duration (days) *"
                icon="clock"
                keyboardType="numeric"
                value={durationDays}
                onChangeText={(v) => setDurationDays(v.replace(/[^0-9]/g, ''))}
                placeholder="75"
              />
            </View>
          </View>

          {estHarvest && (
            <View style={[styles.harvestBanner, { backgroundColor: theme.primarySoft }]}>
              <MaterialCommunityIcons name="calendar-check" size={19} color={theme.primary} />
              <Text style={[styles.harvestBannerText, { color: theme.text }]}>
                Estimated harvest:{' '}
                <Text style={{ fontWeight: '700', color: theme.primary }}>
                  {formatShortDate(estHarvest)}
                </Text>
              </Text>
            </View>
          )}

          <InputField
            label="Field / Plot location *"
            icon="map-pin"
            placeholder="e.g. North field, Raised bed 2"
            value={location}
            onChangeText={setLocation}
          />

          <Text style={[styles.label, { color: theme.textSecondary }]}>CURRENT GROWTH STAGE</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chips}>
            {GROWTH_STAGES.map((st) => (
              <Chip key={st} label={st} selected={stage === st} onPress={() => setStage(st)} />
            ))}
          </ScrollView>

          <InputField
            label="Description / Soil notes"
            icon="align-left"
            placeholder="Spacing, soil prep, irrigation setup, seed source..."
            value={description}
            onChangeText={setDescription}
            multiline
          />

          {error ? (
            <View style={[styles.errorBox, { backgroundColor: theme.dangerBg }]}>
              <Feather name="alert-circle" size={15} color={theme.danger} />
              <Text style={[styles.errorText, { color: theme.danger }]}>{error}</Text>
            </View>
          ) : null}

          <PrimaryButton
            title={existing ? 'Update crop' : 'Save crop'}
            icon="check"
            loading={saving}
            onPress={handleSave}
          />
        </ScrollView>

        <DatePickerModal
          visible={datePickerOpen}
          value={plantingDate}
          title="Planting date"
          onSelect={setPlantingDate}
          onClose={() => setDatePickerOpen(false)}
        />
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, paddingVertical: 12, borderBottomWidth: 1 },
  iconBtn: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 17, fontWeight: '700' },
  content: { padding: 18 },
  photoBox: { borderRadius: 18, borderWidth: 1, overflow: 'hidden', marginBottom: 16 },
  previewImg: { width: '100%', height: 180 },
  photoPlaceholder: { height: 120, alignItems: 'center', justifyContent: 'center', gap: 6 },
  photoHint: { fontSize: 12 },
  photoActions: { flexDirection: 'row', gap: 8, padding: 12 },
  photoBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 13, paddingVertical: 8, borderRadius: 10 },
  photoBtnText: { fontSize: 12.5, fontWeight: '700' },
  label: { fontSize: 10.5, fontWeight: '800', letterSpacing: 1, marginBottom: 8 },
  chips: { marginBottom: 14 },
  row: { flexDirection: 'row', gap: 10 },
  harvestBanner: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, borderRadius: 12, marginBottom: 14, marginTop: -4 },
  harvestBannerText: { fontSize: 13 },
  errorBox: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 11, borderRadius: 12, marginBottom: 14 },
  errorText: { fontSize: 12.5, flex: 1 },
});
