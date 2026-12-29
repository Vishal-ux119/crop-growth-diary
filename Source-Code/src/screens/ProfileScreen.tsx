import React, { useState } from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { InputField, PageHeading, PrimaryButton, SecondaryButton } from '../components/UI';
import { captureImageWithCamera, pickImageFromGallery } from '../services/media';
import { formatShortDate } from '../utils/date';
import { validateEmail } from '../utils/validation';

export function ProfileScreen() {
  const {
    theme,
    t,
    profile,
    crops,
    observations,
    saveProfile,
    signOut,
    openModal,
    showToast,
  } = useApp();

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(profile?.name ?? '');
  const [email, setEmail] = useState(profile?.email ?? '');
  const [farmName, setFarmName] = useState(profile?.farmName ?? '');
  const [location, setLocation] = useState(profile?.location ?? '');

  function startEdit() {
    setName(profile?.name ?? '');
    setEmail(profile?.email ?? '');
    setFarmName(profile?.farmName ?? '');
    setLocation(profile?.location ?? '');
    setEditing(true);
  }

  async function handleSave() {
    if (name.trim().length < 2) {
      showToast('Enter a valid name.', 'error');
      return;
    }
    const err = validateEmail(email);
    if (err) {
      showToast(err, 'error');
      return;
    }
    await saveProfile({
      name: name.trim(),
      email: email.trim(),
      farmName: farmName.trim() || 'My Farm',
      location: location.trim() || 'India',
    });
    setEditing(false);
  }

  async function handleAvatar(fromCamera: boolean) {
    const res = fromCamera
      ? await captureImageWithCamera('profile_photos')
      : await pickImageFromGallery('profile_photos');
    if (res.uri) {
      await saveProfile({ avatarUri: res.uri });
    } else if (res.error) {
      showToast(res.error, 'error');
    }
  }

  const initials = (profile?.name || 'G')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <PageHeading
        eyebrow="GROWER PROFILE"
        title={t('profile')}
        subtitle="Manage your farm details and preferences."
      />

      <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <View style={styles.avatarWrap}>
          {profile?.avatarUri ? (
            <Image source={{ uri: profile.avatarUri }} style={styles.avatarImg} />
          ) : (
            <View style={[styles.avatar, { backgroundColor: theme.primarySoft }]}>
              <Text style={[styles.avatarText, { color: theme.primary }]}>{initials}</Text>
            </View>
          )}
          <View style={styles.avatarActions}>
            <TouchableOpacity
              onPress={() => handleAvatar(true)}
              style={[styles.camBadge, { backgroundColor: theme.primary }]}
              accessibilityLabel="Take profile photo"
            >
              <Feather name="camera" size={14} color="#FFFFFF" />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => handleAvatar(false)}
              style={[styles.camBadge, { backgroundColor: theme.deepGreen }]}
              accessibilityLabel="Upload profile photo"
            >
              <Feather name="image" size={14} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>

        {editing ? (
          <View style={{ width: '100%', marginTop: 14 }}>
            <InputField label="Name" icon="user" value={name} onChangeText={setName} />
            <InputField
              label="Email"
              icon="mail"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />
            <InputField label="Farm name" icon="home" value={farmName} onChangeText={setFarmName} />
            <InputField
              label="Farming location"
              icon="map-pin"
              value={location}
              onChangeText={setLocation}
            />
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 4 }}>
              <View style={{ flex: 1 }}>
                <SecondaryButton title="Cancel" onPress={() => setEditing(false)} />
              </View>
              <View style={{ flex: 1 }}>
                <PrimaryButton title="Save" icon="check" onPress={handleSave} />
              </View>
            </View>
          </View>
        ) : (
          <>
            <Text style={[styles.name, { color: theme.text }]}>{profile?.name || 'Grower'}</Text>
            <Text style={[styles.email, { color: theme.muted }]}>{profile?.email}</Text>

            <View style={[styles.statsBar, { backgroundColor: theme.surfaceAlt }]}>
              <View style={styles.statItem}>
                <Text style={[styles.statNum, { color: theme.primary }]}>{crops.length}</Text>
                <Text style={[styles.statLbl, { color: theme.muted }]}>Crops</Text>
              </View>
              <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
              <View style={styles.statItem}>
                <Text style={[styles.statNum, { color: theme.primary }]}>{observations.length}</Text>
                <Text style={[styles.statLbl, { color: theme.muted }]}>Entries</Text>
              </View>
              <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
              <View style={styles.statItem}>
                <Text style={[styles.statNum, { color: theme.primary }]}>
                  {crops.filter((c) => c.stage === 'Harvested').length}
                </Text>
                <Text style={[styles.statLbl, { color: theme.muted }]}>Harvests</Text>
              </View>
            </View>

            <View style={[styles.detailRow, { borderTopColor: theme.border }]}>
              <Feather name="home" size={16} color={theme.primary} />
              <View>
                <Text style={[styles.detailLabel, { color: theme.muted }]}>FARM NAME</Text>
                <Text style={[styles.detailValue, { color: theme.text }]}>
                  {profile?.farmName || 'Greenfield Farm'}
                </Text>
              </View>
            </View>
            <View style={[styles.detailRow, { borderTopColor: theme.border }]}>
              <Feather name="map-pin" size={16} color={theme.primary} />
              <View>
                <Text style={[styles.detailLabel, { color: theme.muted }]}>LOCATION</Text>
                <Text style={[styles.detailValue, { color: theme.text }]}>
                  {profile?.location || 'Karnataka, India'}
                </Text>
              </View>
            </View>
            <View style={[styles.detailRow, { borderTopColor: theme.border }]}>
              <MaterialCommunityIcons name="calendar-check-outline" size={17} color={theme.primary} />
              <View>
                <Text style={[styles.detailLabel, { color: theme.muted }]}>GROWING SINCE</Text>
                <Text style={[styles.detailValue, { color: theme.text }]}>
                  {profile?.joinedDate ? formatShortDate(profile.joinedDate) : 'This season'}
                </Text>
              </View>
            </View>

            <View style={{ width: '100%', marginTop: 10 }}>
              <SecondaryButton title="Edit profile" icon="edit-2" onPress={startEdit} />
            </View>
          </>
        )}
      </View>

      {/* Menu links */}
      <MenuRow
        icon="file-text"
        title={t('reports')}
        subtitle="Generate PDF or share crop history"
        onPress={() => openModal({ type: 'reports' })}
      />
      <MenuRow
        icon="settings"
        title={t('settings')}
        subtitle="Dark mode, language, notifications & weather"
        onPress={() => openModal({ type: 'settings' })}
      />

      <View style={{ marginTop: 12 }}>
        <SecondaryButton title={t('signOut')} icon="log-out" danger onPress={signOut} />
      </View>

      <Text style={[styles.version, { color: theme.muted }]}>CROP GROWTH DIARY · v1.0.0</Text>
    </ScrollView>
  );
}

function MenuRow({
  icon,
  title,
  subtitle,
  onPress,
}: {
  icon: React.ComponentProps<typeof Feather>['name'];
  title: string;
  subtitle: string;
  onPress: () => void;
}) {
  const { theme } = useApp();
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.menuRow,
        { backgroundColor: theme.surface, borderColor: theme.border },
      ]}
      accessibilityRole="button"
    >
      <View style={[styles.menuIcon, { backgroundColor: theme.primarySoft }]}>
        <Feather name={icon} size={18} color={theme.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.menuTitle, { color: theme.text }]}>{title}</Text>
        <Text style={[styles.menuSub, { color: theme.muted }]}>{subtitle}</Text>
      </View>
      <Feather name="chevron-right" size={18} color={theme.muted} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 18, paddingTop: 14, paddingBottom: 28 },
  card: { borderRadius: 22, borderWidth: 1, padding: 20, alignItems: 'center', marginBottom: 14 },
  avatarWrap: { alignItems: 'center' },
  avatar: { width: 84, height: 84, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  avatarImg: { width: 84, height: 84, borderRadius: 28 },
  avatarText: { fontSize: 28, fontWeight: '700' },
  avatarActions: { flexDirection: 'row', gap: 8, marginTop: -16 },
  camBadge: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#FFFFFF' },
  name: { fontSize: 20, fontWeight: '700', marginTop: 12 },
  email: { fontSize: 13, marginTop: 2 },
  statsBar: { flexDirection: 'row', width: '100%', borderRadius: 14, paddingVertical: 12, marginTop: 16, marginBottom: 8 },
  statItem: { flex: 1, alignItems: 'center' },
  statNum: { fontSize: 19, fontWeight: '700' },
  statLbl: { fontSize: 10.5, marginTop: 2 },
  statDivider: { width: 1, marginVertical: 4 },
  detailRow: { width: '100%', flexDirection: 'row', alignItems: 'center', gap: 12, paddingTop: 12, marginTop: 12, borderTopWidth: 1 },
  detailLabel: { fontSize: 9.5, fontWeight: '700', letterSpacing: 1 },
  detailValue: { fontSize: 13.5, fontWeight: '500', marginTop: 1 },
  menuRow: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 16, borderWidth: 1, padding: 14, marginBottom: 10 },
  menuIcon: { width: 40, height: 40, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  menuTitle: { fontSize: 14.5, fontWeight: '700' },
  menuSub: { fontSize: 11.5, marginTop: 2 },
  version: { fontSize: 10, letterSpacing: 1.5, textAlign: 'center', marginTop: 18 },
});
