import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { CropCard, StatCard } from '../components/UI';
import { WeatherCard } from '../components/WeatherCard';
import { REMINDER_META } from '../theme';
import { formatRelativeDay, formatTime12h } from '../utils/date';

export function HomeScreen() {
  const {
    theme,
    t,
    profile,
    crops,
    observations,
    reminders,
    setTab,
    openModal,
  } = useApp();

  const firstName = (profile?.name || 'Grower').split(' ')[0];
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? t('goodMorning') : hour < 17 ? t('goodAfternoon') : t('goodEvening');

  const totalCrops = crops.length;
  const growingCrops = crops.filter((c) => c.stage !== 'Harvested');
  const harvestedCount = crops.filter((c) => c.stage === 'Harvested').length;

  const upcomingReminders = reminders
    .filter((r) => r.enabled && !r.completed)
    .slice(0, 3);
  const recentObs = observations.slice(0, 3);

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.eyebrow, { color: theme.primary }]}>
            {greeting.toUpperCase()}
          </Text>
          <Text style={[styles.title, { color: theme.text }]}>
            {firstName}'s farm
          </Text>
          <View style={styles.locRow}>
            <Feather name="map-pin" size={13} color={theme.primary} />
            <Text style={[styles.locText, { color: theme.muted }]} numberOfLines={1}>
              {profile?.farmName || 'Greenfield Farm'} · {profile?.location || 'Karnataka, India'}
            </Text>
          </View>
        </View>
        <TouchableOpacity
          onPress={() => openModal({ type: 'settings' })}
          style={[styles.settingsBtn, { backgroundColor: theme.surface, borderColor: theme.border }]}
          accessibilityLabel="Open settings"
        >
          <Feather name="settings" size={19} color={theme.text} />
        </TouchableOpacity>
      </View>

      {/* Hero banner */}
      <View style={[styles.heroCard, { backgroundColor: theme.deepGreen }]}>
        <View style={styles.heroCopy}>
          <Text style={styles.heroEyebrow}>GROWING SEASON · {new Date().getFullYear()}</Text>
          <Text style={styles.heroTitle}>Small steps.{'\n'}Healthy harvests.</Text>
          <Text style={styles.heroDesc}>
            {growingCrops.length} active crops · {observations.length} diary entries logged.
          </Text>
          <TouchableOpacity
            onPress={() => openModal({ type: 'cropForm' })}
            style={styles.heroBtn}
            accessibilityRole="button"
          >
            <Feather name="plus" size={15} color="#214E32" />
            <Text style={styles.heroBtnText}>{t('addCrop')}</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.heroArt}>
          <View style={styles.heroSun} />
          <MaterialCommunityIcons name="sprout" size={76} color="#D4E6BC" />
        </View>
      </View>

      {/* Stats */}
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Season overview</Text>
        <Text style={[styles.sectionCaption, { color: theme.muted }]}>LIVE TOTALS</Text>
      </View>
      <View style={styles.statsRow}>
        <StatCard icon="sprout" label={t('totalCrops')} value={totalCrops} tone="green" />
        <StatCard icon="leaf" label={t('growing')} value={growingCrops.length} tone="yellow" />
        <StatCard icon="basket" label={t('harvested')} value={harvestedCount} tone="sand" />
      </View>

      {/* Quick actions */}
      <View style={styles.quickRow}>
        <QuickAction
          icon="calculator-variant"
          label={t('harvestCalc')}
          onPress={() => openModal({ type: 'harvestCalc' })}
        />
        <QuickAction
          icon="file-chart-outline"
          label={t('reports')}
          onPress={() => openModal({ type: 'reports' })}
        />
        <QuickAction
          icon="notebook-plus-outline"
          label="Log note"
          onPress={() => setTab('Diary')}
        />
        <QuickAction
          icon="bell-plus-outline"
          label="Reminders"
          onPress={() => setTab('Calendar')}
        />
      </View>

      {/* Weather */}
      <WeatherCard />

      {/* Upcoming Reminders */}
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Upcoming care</Text>
        <TouchableOpacity onPress={() => setTab('Calendar')}>
          <Text style={[styles.link, { color: theme.primary }]}>Calendar →</Text>
        </TouchableOpacity>
      </View>
      {upcomingReminders.length === 0 ? (
        <View style={[styles.subtleCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.subtleText, { color: theme.muted }]}>
            All caught up! Add watering or fertilizer reminders in the Calendar tab.
          </Text>
        </View>
      ) : (
        upcomingReminders.map((r) => {
          const meta = REMINDER_META[r.kind];
          const crop = crops.find((c) => c.id === r.cropId);
          return (
            <TouchableOpacity
              key={r.id}
              onPress={() => setTab('Calendar')}
              style={[
                styles.remCard,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <View
                style={[
                  styles.remIcon,
                  { backgroundColor: theme.isDark ? theme.surfaceAlt : meta.bg },
                ]}
              >
                <MaterialCommunityIcons
                  name={meta.icon}
                  size={19}
                  color={theme.isDark ? theme.primary : meta.color}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.remTitle, { color: theme.text }]} numberOfLines={1}>
                  {r.title}
                </Text>
                <Text style={[styles.remMeta, { color: theme.muted }]}>
                  {crop?.name ?? 'Crop'} · {formatTime12h(r.time)} · {r.recurrence}
                </Text>
              </View>
              <Text style={[styles.remWhen, { color: theme.primary }]}>
                {formatRelativeDay(r.date)}
              </Text>
            </TouchableOpacity>
          );
        })
      )}

      {/* Growing now */}
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>{t('growingNow')}</Text>
        <TouchableOpacity onPress={() => setTab('Crops')}>
          <Text style={[styles.link, { color: theme.primary }]}>{t('allCrops')} →</Text>
        </TouchableOpacity>
      </View>
      {growingCrops.slice(0, 2).map((crop) => (
        <CropCard
          key={crop.id}
          crop={crop}
          onPress={() => openModal({ type: 'cropDetails', cropId: crop.id })}
        />
      ))}

      {/* Recent Activity */}
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>{t('recentActivity')}</Text>
        <TouchableOpacity onPress={() => setTab('Diary')}>
          <Text style={[styles.link, { color: theme.primary }]}>Diary →</Text>
        </TouchableOpacity>
      </View>
      {recentObs.map((obs) => {
        const crop = crops.find((c) => c.id === obs.cropId);
        return (
          <TouchableOpacity
            key={obs.id}
            onPress={() => openModal({ type: 'cropDetails', cropId: obs.cropId })}
            style={[
              styles.activityCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <View style={[styles.activityIcon, { backgroundColor: theme.primarySoft }]}>
              <MaterialCommunityIcons name="notebook-outline" size={18} color={theme.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.activityTitle, { color: theme.text }]} numberOfLines={1}>
                {obs.title}
              </Text>
              <Text style={[styles.activityMeta, { color: theme.muted }]} numberOfLines={1}>
                {crop?.name ?? 'Crop'} · {obs.stage}
              </Text>
            </View>
            <Text style={[styles.activityWhen, { color: theme.muted }]}>
              {formatRelativeDay(obs.date)}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

function QuickAction({
  icon,
  label,
  onPress,
}: {
  icon: React.ComponentProps<typeof MaterialCommunityIcons>['name'];
  label: string;
  onPress: () => void;
}) {
  const { theme } = useApp();
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.quickTile,
        { backgroundColor: theme.surface, borderColor: theme.border },
      ]}
      accessibilityRole="button"
    >
      <View style={[styles.quickIcon, { backgroundColor: theme.primarySoft }]}>
        <MaterialCommunityIcons name={icon} size={19} color={theme.primary} />
      </View>
      <Text style={[styles.quickLabel, { color: theme.text }]} numberOfLines={1}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 18, paddingTop: 14, paddingBottom: 28 },
  header: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 },
  eyebrow: { fontSize: 10, fontWeight: '800', letterSpacing: 1.6 },
  title: { fontSize: 27, fontWeight: '700', letterSpacing: -0.7, marginTop: 4 },
  locRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 6 },
  locText: { fontSize: 12, flexShrink: 1 },
  settingsBtn: { width: 42, height: 42, borderRadius: 14, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  heroCard: { borderRadius: 22, padding: 20, marginTop: 18, overflow: 'hidden', flexDirection: 'row', minHeight: 170 },
  heroCopy: { flex: 1, zIndex: 2 },
  heroEyebrow: { color: '#BBD1B6', fontSize: 9.5, fontWeight: '700', letterSpacing: 1.4 },
  heroTitle: { color: '#FFFFFF', fontSize: 24, lineHeight: 28, fontWeight: '700', marginTop: 8, letterSpacing: -0.4 },
  heroDesc: { color: '#D3E1D1', fontSize: 12, marginTop: 7, maxWidth: 200 },
  heroBtn: { alignSelf: 'flex-start', marginTop: 14, backgroundColor: '#EAF3DE', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 11, flexDirection: 'row', alignItems: 'center', gap: 6 },
  heroBtnText: { color: '#214E32', fontSize: 12.5, fontWeight: '700' },
  heroArt: { position: 'absolute', right: 4, bottom: -6, width: 118, height: 138, alignItems: 'center', justifyContent: 'flex-end' },
  heroSun: { position: 'absolute', right: 16, top: 8, width: 46, height: 46, borderRadius: 23, backgroundColor: '#E5BE66', opacity: 0.9 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 22, marginBottom: 11 },
  sectionTitle: { fontSize: 16.5, fontWeight: '700', letterSpacing: -0.2 },
  sectionCaption: { fontSize: 9.5, fontWeight: '700', letterSpacing: 1.2 },
  link: { fontSize: 12.5, fontWeight: '700' },
  statsRow: { flexDirection: 'row', gap: 10 },
  quickRow: { flexDirection: 'row', gap: 9, marginTop: 14 },
  quickTile: { flex: 1, borderRadius: 15, borderWidth: 1, paddingVertical: 11, paddingHorizontal: 4, alignItems: 'center', gap: 6 },
  quickIcon: { width: 34, height: 34, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  quickLabel: { fontSize: 10.5, fontWeight: '600' },
  subtleCard: { borderRadius: 15, borderWidth: 1, padding: 14 },
  subtleText: { fontSize: 12.5, textAlign: 'center' },
  remCard: { borderRadius: 15, borderWidth: 1, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 11, marginBottom: 9 },
  remIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  remTitle: { fontSize: 13, fontWeight: '700' },
  remMeta: { fontSize: 11, marginTop: 2 },
  remWhen: { fontSize: 10.5, fontWeight: '700' },
  activityCard: { borderRadius: 15, borderWidth: 1, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 11, marginBottom: 9 },
  activityIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  activityTitle: { fontSize: 13, fontWeight: '700' },
  activityMeta: { fontSize: 11, marginTop: 2 },
  activityWhen: { fontSize: 10.5 },
});
