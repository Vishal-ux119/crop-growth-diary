import React, { useMemo, useState } from 'react';
import {
  Modal,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { Chip, PrimaryButton, SecondaryButton, StatCard } from '../components/UI';
import { buildReportSummaryText, exportReportPdf } from '../services/reports';
import { STAGE_META } from '../theme';
import { formatShortDate } from '../utils/date';

export function ReportsScreen({
  initialCropId,
  onClose,
}: {
  initialCropId?: string;
  onClose: () => void;
}) {
  const insets = useSafeAreaInsets();
  const { theme, profile, crops, observations, notes, reminders, showToast } = useApp();
  const [scope, setScope] = useState<string>(initialCropId ?? 'all');
  const [exporting, setExporting] = useState(false);

  const selectedCrops = useMemo(
    () => (scope === 'all' ? crops : crops.filter((c) => c.id === scope)),
    [crops, scope]
  );

  const scopedObs = useMemo(
    () => observations.filter((o) => selectedCrops.some((c) => c.id === o.cropId)),
    [observations, selectedCrops]
  );
  const scopedNotes = useMemo(
    () => notes.filter((n) => selectedCrops.some((c) => c.id === n.cropId)),
    [notes, selectedCrops]
  );

  const reportTitle =
    scope === 'all'
      ? 'Full Farm Growth Report'
      : `${selectedCrops[0]?.name ?? 'Crop'} Growth Report`;

  async function handleExportPdf() {
    if (selectedCrops.length === 0) {
      showToast('Add a crop first to generate a report.', 'info');
      return;
    }
    setExporting(true);
    try {
      const res = await exportReportPdf({
        profile,
        crops: selectedCrops,
        observations,
        notes,
        reminders,
        title: reportTitle,
      });
      showToast(res.message, res.ok ? 'success' : 'error');
    } finally {
      setExporting(false);
    }
  }

  async function handleShareText() {
    const text = buildReportSummaryText({
      crops: selectedCrops,
      observations,
      notes,
      title: reportTitle,
    });
    try {
      await Share.share({ title: reportTitle, message: text });
    } catch {
      showToast('Could not share text summary.', 'error');
    }
  }

  return (
    <Modal visible animationType="slide" onRequestClose={onClose}>
      <View style={[styles.root, { backgroundColor: theme.background, paddingTop: insets.top }]}>
        <View style={[styles.header, { borderBottomColor: theme.border }]}>
          <TouchableOpacity onPress={onClose} style={styles.iconBtn}>
            <Feather name="x" size={22} color={theme.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: theme.text }]}>Growth reports</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView
          contentContainerStyle={[styles.content, { paddingBottom: Math.max(insets.bottom, 30) }]}
          showsVerticalScrollIndicator={false}
        >
          <Text style={[styles.label, { color: theme.muted }]}>REPORT SCOPE</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
            <Chip label="All crops" selected={scope === 'all'} onPress={() => setScope('all')} />
            {crops.map((c) => (
              <Chip key={c.id} label={c.name} selected={scope === c.id} onPress={() => setScope(c.id)} />
            ))}
          </ScrollView>

          <View style={[styles.banner, { backgroundColor: theme.deepGreen }]}>
            <Text style={styles.bannerEyebrow}>PREVIEW</Text>
            <Text style={styles.bannerTitle}>{reportTitle}</Text>
            <Text style={styles.bannerSub}>
              {profile?.farmName || 'Greenfield Farm'} · {profile?.name || 'Grower'}
            </Text>
          </View>

          <View style={styles.statsRow}>
            <StatCard icon="sprout" label="Crops" value={selectedCrops.length} tone="green" />
            <StatCard icon="notebook-outline" label="Entries" value={scopedObs.length} tone="yellow" />
            <StatCard icon="note-text-outline" label="Notes" value={scopedNotes.length} tone="sand" />
          </View>

          <View style={styles.actions}>
            <PrimaryButton
              title="Export PDF / Print report"
              icon="download"
              loading={exporting}
              onPress={handleExportPdf}
            />
            <SecondaryButton
              title="Share text summary"
              icon="share-2"
              onPress={handleShareText}
            />
          </View>

          <Text style={[styles.sectionTitle, { color: theme.text }]}>Included crop records</Text>
          {selectedCrops.map((crop) => {
            const cObs = observations.filter((o) => o.cropId === crop.id);
            const pct = Math.round(STAGE_META[crop.stage].progress * 100);
            return (
              <View
                key={crop.id}
                style={[
                  styles.previewCard,
                  { backgroundColor: theme.surface, borderColor: theme.border },
                ]}
              >
                <View style={styles.previewTop}>
                  <Text style={[styles.previewTitle, { color: theme.text }]}>{crop.name}</Text>
                  <View style={[styles.badge, { backgroundColor: theme.primarySoft }]}>
                    <Text style={[styles.badgeText, { color: theme.primary }]}>
                      {crop.stage} · {pct}%
                    </Text>
                  </View>
                </View>
                <Text style={[styles.previewMeta, { color: theme.muted }]}>
                  {crop.category} · {crop.location} · Planted {formatShortDate(crop.plantingDate)}
                </Text>
                <Text style={[styles.previewMeta, { color: theme.textSecondary, marginTop: 4 }]}>
                  Est. harvest: {formatShortDate(crop.estimatedHarvestDate)} · {cObs.length} observations
                </Text>
                {cObs.slice(0, 3).map((o) => (
                  <Text key={o.id} style={[styles.obsLine, { color: theme.muted }]}>
                    • {formatShortDate(o.date)}: {o.title}
                  </Text>
                ))}
              </View>
            );
          })}
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, paddingVertical: 12, borderBottomWidth: 1 },
  iconBtn: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 17, fontWeight: '700' },
  content: { padding: 18 },
  label: { fontSize: 10, fontWeight: '800', letterSpacing: 1.2, marginBottom: 8 },
  banner: { borderRadius: 18, padding: 18, marginBottom: 14 },
  bannerEyebrow: { color: '#BBD1B6', fontSize: 10, fontWeight: '800', letterSpacing: 1.4 },
  bannerTitle: { color: '#FFFFFF', fontSize: 22, fontWeight: '700', marginTop: 5 },
  bannerSub: { color: '#D3E1D1', fontSize: 12.5, marginTop: 4 },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  actions: { gap: 10, marginBottom: 20 },
  sectionTitle: { fontSize: 16, fontWeight: '700', marginBottom: 10 },
  previewCard: { borderRadius: 16, borderWidth: 1, padding: 14, marginBottom: 10 },
  previewTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  previewTitle: { fontSize: 15, fontWeight: '700' },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  badgeText: { fontSize: 10.5, fontWeight: '700' },
  previewMeta: { fontSize: 12, marginTop: 3 },
  obsLine: { fontSize: 11.5, marginTop: 4 },
});
