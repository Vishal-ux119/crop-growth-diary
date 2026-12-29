import React, { useEffect } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';

export function SplashScreen({ onContinue }: { onContinue: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onContinue, 1900);
    return () => clearTimeout(timer);
  }, [onContinue]);

  return (
    <View style={styles.root}>
      {/* Stylized sunlit farming hills background */}
      <View style={styles.sunGlowOuter} />
      <View style={styles.sunCore} />
      <View style={styles.hillBack} />
      <View style={styles.hillMid} />
      <View style={styles.hillFront}>
        <View style={styles.furrowRow} />
        <View style={[styles.furrowRow, { marginTop: 14, opacity: 0.35 }]} />
        <View style={[styles.furrowRow, { marginTop: 14, opacity: 0.25 }]} />
      </View>

      <View style={styles.centerContent}>
        <View style={styles.logoCard}>
          <MaterialCommunityIcons name="sprout" size={44} color="#214E32" />
        </View>
        <Text style={styles.title}>Crop Growth{'\n'}Diary</Text>
        <Text style={styles.subtitle}>
          Track every seed, note every rain,{'\n'}and harvest with confidence.
        </Text>

        <TouchableOpacity
          style={styles.cta}
          onPress={onContinue}
          activeOpacity={0.88}
          accessibilityRole="button"
        >
          <Text style={styles.ctaText}>Get started</Text>
          <Feather name="arrow-right" size={18} color="#214E32" />
        </TouchableOpacity>
      </View>

      <Text style={styles.brandFooter}>SMART AGRICULTURE · OFFLINE-FIRST JOURNAL</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#1B432A',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sunGlowOuter: {
    position: 'absolute',
    top: '8%',
    right: '-10%',
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: '#2E6240',
    opacity: 0.65,
  },
  sunCore: {
    position: 'absolute',
    top: '13%',
    right: '6%',
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#E9C46A',
    opacity: 0.9,
  },
  hillBack: {
    position: 'absolute',
    bottom: -40,
    left: -90,
    width: 440,
    height: 260,
    borderRadius: 220,
    backgroundColor: '#245536',
  },
  hillMid: {
    position: 'absolute',
    bottom: -70,
    right: -110,
    width: 430,
    height: 250,
    borderRadius: 215,
    backgroundColor: '#2D6A42',
  },
  hillFront: {
    position: 'absolute',
    bottom: -95,
    left: -40,
    right: -40,
    height: 210,
    borderTopLeftRadius: 200,
    borderTopRightRadius: 200,
    backgroundColor: '#3A7D4F',
    paddingTop: 42,
    alignItems: 'center',
  },
  furrowRow: {
    width: '80%',
    height: 4,
    borderRadius: 4,
    backgroundColor: '#1F4D2E',
    opacity: 0.45,
  },
  centerContent: {
    alignItems: 'center',
    paddingHorizontal: 30,
    marginBottom: 70,
    zIndex: 2,
  },
  logoCard: {
    width: 92,
    height: 92,
    borderRadius: 30,
    backgroundColor: '#E9F2DF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 36,
    lineHeight: 41,
    fontWeight: '700',
    textAlign: 'center',
    letterSpacing: -0.9,
  },
  subtitle: {
    color: '#D5E5D1',
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    marginTop: 12,
  },
  cta: {
    marginTop: 34,
    height: 54,
    paddingHorizontal: 26,
    borderRadius: 17,
    backgroundColor: '#E9F2DF',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  ctaText: {
    color: '#214E32',
    fontSize: 15,
    fontWeight: '700',
  },
  brandFooter: {
    position: 'absolute',
    bottom: 30,
    color: '#D3E4CE',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.9,
    zIndex: 3,
  },
});
