import React, { useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { Chip, ConfirmModal, SecondaryButton } from '../components/UI';
import { LANGUAGES } from '../i18n';
import { WEATHER_CITIES } from '../utils/sampleData';
import { sendTestNotification } from '../services/notifications';

export function SettingsScreen({ onClose }: { onClose: () => void }) {
  const insets = useSafeAreaInsets();
  const {
    theme,
    t,
    settings,
    updateSettings,
    refreshWeather,
    resetData,
    showToast,
  } = useApp();

  const [confirmReset, setConfirmReset] = useState(false);

  async function handleTestNotif() {
    const ok = await sendTestNotification();
    showToast(
      ok
        ? 'Test notification sent!'
        : 'Local notifications require a physical Android/iOS device with permission granted.',
      ok ? 'success' : 'info'
    );
  }

  return (
    <Modal visible animationType="slide" onRequestClose={onClose}>
      <View style={[styles.root, { backgroundColor: theme.background, paddingTop: insets.top }]}>
        <View style={[styles.header, { borderBottomColor: theme.border }]}>
          <TouchableOpacity onPress={onClose} style={styles.iconBtn}>
            <Feather name="x" size={22} color={theme.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: theme.text }]}>{t('settings')}</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView
          contentContainerStyle={[styles.content, { paddingBottom: Math.max(insets.bottom, 30) }]}
          showsVerticalScrollIndicator={false}
        >
          {/* Appearance */}
          <Text style={[styles.sectionLabel, { color: theme.muted }]}>APPEARANCE</Text>
          <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <SettingToggle
              icon="moon"
              title={t('darkMode')}
              subtitle="Use a calm dark forest theme"
              value={settings.darkMode}
              onValueChange={(darkMode) => updateSettings({ darkMode })}
            />
          </View>

          {/* Language */}
          <Text style={[styles.sectionLabel, { color: theme.muted }]}>{t('language').toUpperCase()}</Text>
          <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border, padding: 14 }]}>
            <View style={styles.chipWrap}>
              {LANGUAGES.map((lang) => (
                <Chip
                  key={lang.code}
                  label={`${lang.nativeLabel} (${lang.label})`}
                  selected={settings.language === lang.code}
                  onPress={() => updateSettings({ language: lang.code })}
                />
              ))}
            </View>
          </View>

          {/* Notifications */}
          <Text style={[styles.sectionLabel, { color: theme.muted }]}>{t('notifications').toUpperCase()}</Text>
          <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <SettingToggle
              icon="bell"
              title="Enable notifications"
              subtitle="Master toggle for local push alerts"
              value={settings.notificationsEnabled}
              onValueChange={(notificationsEnabled) => updateSettings({ notificationsEnabled })}
            />
            <View style={[styles.divider, { backgroundColor: theme.border }]} />
            <SettingToggle
              icon="droplet"
              title="Watering reminders"
              subtitle="Alerts for scheduled irrigation"
              value={settings.wateringNotifications}
              disabled={!settings.notificationsEnabled}
              onValueChange={(wateringNotifications) => updateSettings({ wateringNotifications })}
            />
            <View style={[styles.divider, { backgroundColor: theme.border }]} />
            <SettingToggle
              icon="zap"
              title="Fertilizer reminders"
              subtitle="Alerts for nutrient applications"
              value={settings.fertilizerNotifications}
              disabled={!settings.notificationsEnabled}
              onValueChange={(fertilizerNotifications) => updateSettings({ fertilizerNotifications })}
            />
            <View style={[styles.divider, { backgroundColor: theme.border }]} />
            <SettingToggle
              icon="sun"
              title="Harvest alerts"
              subtitle="Estimated harvest window reminders"
              value={settings.harvestNotifications}
              disabled={!settings.notificationsEnabled}
              onValueChange={(harvestNotifications) => updateSettings({ harvestNotifications })}
            />
            <View style={{ padding: 14, paddingTop: 6 }}>
              <SecondaryButton title="Send test notification" icon="bell" onPress={handleTestNotif} />
            </View>
          </View>

          {/* Weather Location */}
          <Text style={[styles.sectionLabel, { color: theme.muted }]}>WEATHER LOCATION</Text>
          <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border, padding: 14 }]}>
            <Text style={[styles.weatherCurrent, { color: theme.text }]}>
              Active: {settings.weatherCity}
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginVertical: 10 }}>
              {WEATHER_CITIES.map((city) => (
                <Chip
                  key={city.name}
                  label={city.name.split(',')[0]}
                  selected={settings.weatherCity === city.name}
                  onPress={() =>
                    updateSettings({
                      weatherCity: city.name,
                      weatherLat: city.lat,
                      weatherLon: city.lon,
                    })
                  }
                />
              ))}
            </ScrollView>
            <SecondaryButton
              title="Use current GPS location"
              icon="navigation"
              onPress={() => refreshWeather(true)}
            />
          </View>

          {/* Data & App Info */}
          <Text style={[styles.sectionLabel, { color: theme.muted }]}>DATA & INFORMATION</Text>
          <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border, padding: 16 }]}>
            <InfoRow label="Application" value="Crop Growth Diary" />
            <InfoRow label="Version" value="1.0.0 (Build 1)" />
            <InfoRow label="Database" value="SQLite (offline-first)" />
            <InfoRow label="Weather API" value="Open-Meteo Forecast API" />
            <InfoRow label="Platform" value="React Native · Expo SDK 58" />
            <View style={{ marginTop: 12 }}>
              <SecondaryButton
                title="Restore sample farm data"
                icon="rotate-ccw"
                danger
                onPress={() => setConfirmReset(true)}
              />
            </View>
          </View>
        </ScrollView>

        <ConfirmModal
          visible={confirmReset}
          title="Restore sample data?"
          message="This replaces your current crops, observations, notes, and reminders with the starter dataset."
          confirmLabel="Restore"
          onCancel={() => setConfirmReset(false)}
          onConfirm={async () => {
            setConfirmReset(false);
            await resetData();
          }}
        />
      </View>
    </Modal>
  );
}

function SettingToggle({
  icon,
  title,
  subtitle,
  value,
  disabled,
  onValueChange,
}: {
  icon: React.ComponentProps<typeof Feather>['name'];
  title: string;
  subtitle: string;
  value: boolean;
  disabled?: boolean;
  onValueChange: (val: boolean) => void;
}) {
  const { theme } = useApp();
  return (
    <View style={[styles.toggleRow, { opacity: disabled ? 0.45 : 1 }]}>
      <View style={[styles.toggleIcon, { backgroundColor: theme.primarySoft }]}>
        <Feather name={icon} size={17} color={theme.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.toggleTitle, { color: theme.text }]}>{title}</Text>
        <Text style={[styles.toggleSub, { color: theme.muted }]}>{subtitle}</Text>
      </View>
      <Switch
        value={value}
        disabled={disabled}
        onValueChange={onValueChange}
        trackColor={{ false: theme.border, true: theme.primary }}
        thumbColor="#FFFFFF"
      />
    </View>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  const { theme } = useApp();
  return (
    <View style={[styles.infoRow, { borderBottomColor: theme.border }]}>
      <Text style={[styles.infoLabel, { color: theme.muted }]}>{label}</Text>
      <Text style={[styles.infoValue, { color: theme.text }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, paddingVertical: 12, borderBottomWidth: 1 },
  iconBtn: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 17, fontWeight: '700' },
  content: { padding: 18 },
  sectionLabel: { fontSize: 10, fontWeight: '800', letterSpacing: 1.3, marginBottom: 8, marginTop: 10 },
  card: { borderRadius: 18, borderWidth: 1, overflow: 'hidden', marginBottom: 8 },
  divider: { height: 1, marginLeft: 62 },
  toggleRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  toggleIcon: { width: 36, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  toggleTitle: { fontSize: 14, fontWeight: '600' },
  toggleSub: { fontSize: 11.5, marginTop: 1 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  weatherCurrent: { fontSize: 13.5, fontWeight: '700' },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 9, borderBottomWidth: 1 },
  infoLabel: { fontSize: 12.5 },
  infoValue: { fontSize: 12.5, fontWeight: '600' },
});
