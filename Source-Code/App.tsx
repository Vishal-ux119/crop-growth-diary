import React from 'react';
import { ActivityIndicator, StyleSheet, useWindowDimensions, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { AppProvider, useApp } from './src/context/AppContext';
import { TabBar } from './src/components/TabBar';
import { ToastBanner } from './src/components/UI';
import { HarvestCalcModal } from './src/components/HarvestCalcModal';
import { SplashScreen } from './src/screens/SplashScreen';
import { AuthScreen } from './src/screens/AuthScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { CropsScreen } from './src/screens/CropsScreen';
import { DiaryScreen } from './src/screens/DiaryScreen';
import { CalendarScreen } from './src/screens/CalendarScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';
import { CropFormScreen } from './src/screens/CropFormScreen';
import { CropDetailsScreen } from './src/screens/CropDetailsScreen';
import { ReportsScreen } from './src/screens/ReportsScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';

function AppShell() {
  const { width } = useWindowDimensions();
  const {
    ready,
    screen,
    setScreen,
    tab,
    modal,
    closeModal,
    theme,
    profile,
  } = useApp();

  const isWide = width >= 720;

  const handleSplashContinue = () => {
    setScreen(profile ? 'app' : 'auth');
  };

  if (!ready) {
    return (
      <View style={[styles.loading, { backgroundColor: '#1B432A' }]}>
        <ActivityIndicator size="large" color="#E9F2DF" />
      </View>
    );
  }

  if (screen === 'splash') {
    return (
      <View style={[styles.full, { backgroundColor: '#1B432A' }]}>
        <StatusBar style="light" />
        <SplashScreen onContinue={handleSplashContinue} />
      </View>
    );
  }

  return (
    <SafeAreaView
      style={[styles.full, { backgroundColor: theme.background }]}
      edges={['top', 'left', 'right']}
    >
      <StatusBar style={theme.isDark ? 'light' : 'dark'} />

      {screen === 'auth' ? (
        <View style={[styles.full, isWide && styles.wideCenter]}>
          <View style={[styles.full, isWide && styles.wideColumn]}>
            <AuthScreen />
          </View>
        </View>
      ) : (
        <View style={[styles.full, isWide && styles.wideCenter]}>
          <View style={[styles.appColumn, isWide && styles.wideAppColumn]}>
            <View style={styles.full}>
              {tab === 'Home' && <HomeScreen />}
              {tab === 'Crops' && <CropsScreen />}
              {tab === 'Diary' && <DiaryScreen />}
              {tab === 'Calendar' && <CalendarScreen />}
              {tab === 'Profile' && <ProfileScreen />}
            </View>
            <TabBar />
          </View>
        </View>
      )}

      {/* Modal Stack Routes */}
      {modal.type === 'cropForm' && (
        <CropFormScreen cropId={modal.cropId} onClose={closeModal} />
      )}
      {modal.type === 'cropDetails' && (
        <CropDetailsScreen cropId={modal.cropId} onClose={closeModal} />
      )}
      {modal.type === 'reports' && (
        <ReportsScreen initialCropId={modal.cropId} onClose={closeModal} />
      )}
      {modal.type === 'settings' && <SettingsScreen onClose={closeModal} />}
      <HarvestCalcModal
        visible={modal.type === 'harvestCalc'}
        initialDate={modal.type === 'harvestCalc' ? modal.initialDate : undefined}
        initialDuration={modal.type === 'harvestCalc' ? modal.initialDuration : undefined}
        onClose={closeModal}
      />

      <ToastBanner />
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <AppShell />
      </AppProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  full: { flex: 1 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  wideCenter: { alignItems: 'center' },
  wideColumn: { width: '100%', maxWidth: 480 },
  appColumn: { flex: 1, width: '100%' },
  wideAppColumn: { maxWidth: 680 },
});
