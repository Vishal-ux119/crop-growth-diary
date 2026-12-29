import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { InputField, PrimaryButton } from '../components/UI';
import { validateEmail, validatePassword } from '../utils/validation';

export function AuthScreen() {
  const { theme, signIn, register } = useApp();
  const [isRegistering, setIsRegistering] = useState(false);
  const [name, setName] = useState('');
  const [farmName, setFarmName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit() {
    if (isRegistering && name.trim().length < 2) {
      setError('Enter your full name to create an account.');
      return;
    }
    const emailErr = validateEmail(email);
    if (emailErr) {
      setError(emailErr);
      return;
    }
    const passErr = validatePassword(password);
    if (passErr) {
      setError(passErr);
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const err = isRegistering
        ? await register({
            name: name.trim(),
            email: email.trim(),
            password,
            farmName: farmName.trim() || 'Greenfield Farm',
          })
        : await signIn(email.trim(), password);
      if (err) setError(err);
    } finally {
      setSubmitting(false);
    }
  }

  function fillDemo() {
    setIsRegistering(false);
    setEmail('alex@greenfield.farm');
    setPassword('farm1234');
    setError('');
  }

  return (
    <KeyboardAvoidingView
      style={[styles.root, { backgroundColor: theme.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.brandRow}>
          <View style={[styles.smallLogo, { backgroundColor: theme.primarySoft }]}>
            <MaterialCommunityIcons name="sprout" size={22} color={theme.primary} />
          </View>
          <Text style={[styles.brandText, { color: theme.text }]}>CROP GROWTH DIARY</Text>
        </View>

        <View style={styles.intro}>
          <Text style={[styles.eyebrow, { color: theme.primary }]}>
            {isRegistering ? 'START YOUR DIARY' : 'YOUR FARM, IN SEASON'}
          </Text>
          <Text style={[styles.title, { color: theme.text }]}>
            {isRegistering ? 'Create your\nfarm account.' : 'Good things\ngrow here.'}
          </Text>
          <Text style={[styles.description, { color: theme.muted }]}>
            {isRegistering
              ? 'Keep your crops, daily observations, reminders, and reports organized offline.'
              : 'Sign in to continue tracking your crops, weather, and growth milestones.'}
          </Text>
        </View>

        <View
          style={[
            styles.card,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          {isRegistering && (
            <>
              <InputField
                label="Full name"
                icon="user"
                placeholder="e.g. Alex Morgan"
                value={name}
                onChangeText={setName}
                autoCapitalize="words"
              />
              <InputField
                label="Farm name (optional)"
                icon="map-pin"
                placeholder="e.g. Greenfield Farm"
                value={farmName}
                onChangeText={setFarmName}
              />
            </>
          )}

          <InputField
            label="Email address"
            icon="mail"
            placeholder="you@example.com"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
          />

          <View>
            <InputField
              label="Password"
              icon="lock"
              placeholder="At least 6 characters"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
            />
            <TouchableOpacity
              onPress={() => setShowPassword(!showPassword)}
              style={styles.eyeToggle}
              accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
            >
              <Feather name={showPassword ? 'eye-off' : 'eye'} size={17} color={theme.muted} />
            </TouchableOpacity>
          </View>

          {error ? (
            <View style={[styles.errorBox, { backgroundColor: theme.dangerBg }]}>
              <Feather name="alert-circle" size={15} color={theme.danger} />
              <Text style={[styles.errorText, { color: theme.danger }]}>{error}</Text>
            </View>
          ) : null}

          <PrimaryButton
            title={isRegistering ? 'Create account' : 'Sign in'}
            icon="arrow-right"
            loading={submitting}
            onPress={handleSubmit}
          />

          {!isRegistering && (
            <TouchableOpacity
              onPress={fillDemo}
              style={[styles.demoBtn, { backgroundColor: theme.surfaceAlt }]}
              accessibilityRole="button"
            >
              <MaterialCommunityIcons name="account-check-outline" size={16} color={theme.primary} />
              <Text style={[styles.demoText, { color: theme.primary }]}>
                Use demo grower account (alex@greenfield.farm)
              </Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.switchRow}>
          <Text style={[styles.switchText, { color: theme.muted }]}>
            {isRegistering ? 'Already have an account?' : 'New to Crop Growth Diary?'}
          </Text>
          <TouchableOpacity
            onPress={() => {
              setIsRegistering(!isRegistering);
              setError('');
            }}
            accessibilityRole="button"
          >
            <Text style={[styles.switchAction, { color: theme.primary }]}>
              {isRegistering ? 'Sign in' : 'Create account'}
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.footnote, { color: theme.muted }]}>
          STORED SECURELY ON YOUR DEVICE WITH SQLITE
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { flexGrow: 1, paddingHorizontal: 22, paddingTop: 20, paddingBottom: 30 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  smallLogo: { width: 38, height: 38, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  brandText: { fontSize: 11, fontWeight: '800', letterSpacing: 2 },
  intro: { marginTop: 32, marginBottom: 22 },
  eyebrow: { fontSize: 10, fontWeight: '800', letterSpacing: 1.6 },
  title: { fontSize: 34, lineHeight: 38, fontWeight: '700', letterSpacing: -0.9, marginTop: 8 },
  description: { fontSize: 13.5, lineHeight: 20, marginTop: 10, maxWidth: 320 },
  card: { borderRadius: 22, borderWidth: 1, padding: 18 },
  eyeToggle: { position: 'absolute', right: 14, top: 38 },
  errorBox: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 11, borderRadius: 12, marginBottom: 14 },
  errorText: { fontSize: 12.5, flex: 1, lineHeight: 17 },
  demoBtn: { marginTop: 12, borderRadius: 12, paddingVertical: 10, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7 },
  demoText: { fontSize: 12, fontWeight: '600' },
  switchRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6, marginTop: 20 },
  switchText: { fontSize: 13 },
  switchAction: { fontSize: 13, fontWeight: '700' },
  footnote: { textAlign: 'center', fontSize: 9.5, letterSpacing: 1.4, marginTop: 'auto', paddingTop: 28 },
});
