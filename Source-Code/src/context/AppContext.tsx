import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type {
  AppSettings,
  AppTab,
  Crop,
  CropNote,
  GrowthStage,
  ModalRoute,
  Observation,
  Reminder,
  RootScreen,
  UserProfile,
  WeatherData,
} from '../types';
import {
  deleteCrop as dbDeleteCrop,
  insertNote as dbInsertNote,
  insertObservation as dbInsertObservation,
  loadAllData,
  loginUser as dbLoginUser,
  logoutUser as dbLogoutUser,
  registerUser as dbRegisterUser,
  removeNote as dbRemoveNote,
  removeObservation as dbRemoveObservation,
  removeReminder as dbRemoveReminder,
  resetSampleData as dbResetSampleData,
  saveSettings as dbSaveSettings,
  updateProfile as dbUpdateProfile,
  upsertCrop as dbUpsertCrop,
  upsertReminder as dbUpsertReminder,
} from '../db/database';
import {
  cancelReminderNotification,
  configureNotifications,
  scheduleReminderNotification,
} from '../services/notifications';
import { fetchWeather, getDeviceCoordinates } from '../services/weather';
import { darkTheme, lightTheme, type ThemePalette } from '../theme';
import { DEFAULT_SETTINGS } from '../utils/sampleData';
import { addDaysISO, todayISO } from '../utils/date';
import { t as translate } from '../i18n';

interface AppContextValue {
  ready: boolean;
  screen: RootScreen;
  setScreen: (s: RootScreen) => void;
  tab: AppTab;
  setTab: (t: AppTab) => void;
  modal: ModalRoute;
  openModal: (m: ModalRoute) => void;
  closeModal: () => void;

  theme: ThemePalette;
  settings: AppSettings;
  updateSettings: (patch: Partial<AppSettings>) => Promise<void>;
  t: (key: Parameters<typeof translate>[1]) => string;

  profile: UserProfile | null;
  signIn: (email: string, password: string) => Promise<string | null>;
  register: (input: { name: string; email: string; password: string; farmName?: string; location?: string }) => Promise<string | null>;
  signOut: () => Promise<void>;
  saveProfile: (patch: Partial<Omit<UserProfile, 'id' | 'joinedDate'>>) => Promise<void>;

  crops: Crop[];
  observations: Observation[];
  notes: CropNote[];
  reminders: Reminder[];

  saveCrop: (input: Omit<Crop, 'id' | 'createdAt' | 'updatedAt' | 'estimatedHarvestDate'>, existingId?: string) => Promise<Crop>;
  deleteCrop: (cropId: string) => Promise<void>;
  updateCropStage: (cropId: string, stage: GrowthStage) => Promise<void>;

  addObservation: (input: Omit<Observation, 'id' | 'createdAt'> & { updateCropStage?: boolean }) => Promise<Observation>;
  deleteObservation: (id: string) => Promise<void>;

  addNote: (cropId: string, content: string, date?: string) => Promise<CropNote>;
  deleteNote: (id: string) => Promise<void>;

  saveReminder: (input: Omit<Reminder, 'id' | 'createdAt' | 'notificationId'>, existingId?: string) => Promise<Reminder>;
  toggleReminder: (id: string) => Promise<void>;
  completeReminder: (id: string) => Promise<void>;
  deleteReminder: (id: string) => Promise<void>;

  weather: WeatherData | null;
  weatherLoading: boolean;
  refreshWeather: (useGps?: boolean) => Promise<void>;

  resetData: () => Promise<void>;

  toast: { message: string; tone: 'success' | 'error' | 'info' } | null;
  showToast: (message: string, tone?: 'success' | 'error' | 'info') => void;
  clearToast: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [screen, setScreen] = useState<RootScreen>('splash');
  const [tab, setTab] = useState<AppTab>('Home');
  const [modalStack, setModalStack] = useState<ModalRoute[]>([]);
  const modal: ModalRoute = modalStack[modalStack.length - 1] ?? { type: 'none' };

  const openModal = useCallback((m: ModalRoute) => {
    if (m.type === 'none') {
      setModalStack([]);
      return;
    }
    setModalStack((prev) => [...prev, m]);
  }, []);

  const closeModal = useCallback(() => {
    setModalStack((prev) => prev.slice(0, -1));
  }, []);

  const [settings, setSettings] = useState<AppSettings>({ ...DEFAULT_SETTINGS });
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [crops, setCrops] = useState<Crop[]>([]);
  const [observations, setObservations] = useState<Observation[]>([]);
  const [notes, setNotes] = useState<CropNote[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);

  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [toast, setToast] = useState<{ message: string; tone: 'success' | 'error' | 'info' } | null>(null);

  const showToast = useCallback((message: string, tone: 'success' | 'error' | 'info' = 'success') => {
    setToast({ message, tone });
  }, []);

  const clearToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(timer);
  }, [toast]);

  const theme = useMemo(() => (settings.darkMode ? darkTheme : lightTheme), [settings.darkMode]);

  const tFn = useCallback(
    (key: Parameters<typeof translate>[1]) => translate(settings.language, key),
    [settings.language]
  );

  const loadState = useCallback(async () => {
    const data = await loadAllData();
    setCrops(data.crops);
    setObservations(data.observations);
    setNotes(data.notes);
    setReminders(data.reminders);
    setSettings(data.settings);
    setProfile(data.profile);
    return data;
  }, []);

  const refreshWeather = useCallback(
    async (useGps = false) => {
      setWeatherLoading(true);
      try {
        let lat = settings.weatherLat;
        let lon = settings.weatherLon;
        let city = settings.weatherCity;

        if (useGps) {
          const coords = await getDeviceCoordinates();
          if (coords) {
            lat = coords.lat;
            lon = coords.lon;
            city = coords.label;
            const next = { ...settings, weatherLat: lat, weatherLon: lon, weatherCity: city };
            setSettings(next);
            await dbSaveSettings(next);
            showToast(`Weather location updated to ${city}`);
          } else {
            showToast('Location permission unavailable. Select a city in Settings.', 'info');
          }
        }

        const result = await fetchWeather(lat, lon, city);
        setWeather(result);
      } finally {
        setWeatherLoading(false);
      }
    },
    [settings, showToast]
  );

  useEffect(() => {
    let active = true;
    (async () => {
      await configureNotifications();
      const loaded = await loadState();
      if (!active) return;
      setReady(true);
      // Fetch initial weather asynchronously without blocking UI
      fetchWeather(loaded.settings.weatherLat, loaded.settings.weatherLon, loaded.settings.weatherCity).then(
        (res) => {
          if (active) setWeather(res);
        }
      );
    })();
    return () => {
      active = false;
    };
  }, [loadState]);

  const updateSettings = useCallback(
    async (patch: Partial<AppSettings>) => {
      const next = { ...settings, ...patch };
      setSettings(next);
      await dbSaveSettings(next);

      if (
        patch.weatherLat !== undefined ||
        patch.weatherLon !== undefined ||
        patch.weatherCity !== undefined
      ) {
        const res = await fetchWeather(next.weatherLat, next.weatherLon, next.weatherCity);
        setWeather(res);
      }
    },
    [settings]
  );

  const signIn = useCallback(
    async (email: string, password: string): Promise<string | null> => {
      const res = await dbLoginUser(email, password);
      if (res.error || !res.profile) return res.error ?? 'Sign in failed.';
      setProfile(res.profile);
      setTab('Home');
      setModalStack([]);
      setScreen('app');
      showToast(`Welcome back, ${res.profile.name.split(' ')[0]}!`);
      return null;
    },
    [showToast]
  );

  const register = useCallback(
    async (input: {
      name: string;
      email: string;
      password: string;
      farmName?: string;
      location?: string;
    }): Promise<string | null> => {
      const res = await dbRegisterUser(input);
      if (res.error || !res.profile) return res.error ?? 'Registration failed.';
      setProfile(res.profile);
      setTab('Home');
      setModalStack([]);
      setScreen('app');
      showToast(`Account created for ${res.profile.name}!`);
      return null;
    },
    [showToast]
  );

  const signOut = useCallback(async () => {
    await dbLogoutUser();
    setProfile(null);
    setModalStack([]);
    setScreen('auth');
  }, []);

  const saveProfile = useCallback(
    async (patch: Partial<Omit<UserProfile, 'id' | 'joinedDate'>>) => {
      if (!profile) return;
      const next: UserProfile = { ...profile, ...patch };
      setProfile(next);
      await dbUpdateProfile(next);
      showToast('Profile updated');
    },
    [profile, showToast]
  );

  const saveCrop = useCallback(
    async (
      input: Omit<Crop, 'id' | 'createdAt' | 'updatedAt' | 'estimatedHarvestDate'>,
      existingId?: string
    ): Promise<Crop> => {
      const now = new Date().toISOString();
      const existing = existingId ? crops.find((c) => c.id === existingId) : undefined;
      const crop: Crop = {
        ...input,
        id: existing?.id ?? `crop_${Date.now()}`,
        estimatedHarvestDate: addDaysISO(input.plantingDate, input.durationDays),
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
      };
      await dbUpsertCrop(crop);
      setCrops((prev) => {
        const filtered = prev.filter((c) => c.id !== crop.id);
        return [crop, ...filtered];
      });
      showToast(existing ? `${crop.name} updated` : `${crop.name} added to your garden`);
      return crop;
    },
    [crops, showToast]
  );

  const deleteCrop = useCallback(
    async (cropId: string) => {
      const target = crops.find((c) => c.id === cropId);
      const cropReminders = reminders.filter((r) => r.cropId === cropId);
      for (const r of cropReminders) {
        await cancelReminderNotification(r.notificationId);
      }
      await dbDeleteCrop(cropId);
      setCrops((prev) => prev.filter((c) => c.id !== cropId));
      setObservations((prev) => prev.filter((o) => o.cropId !== cropId));
      setNotes((prev) => prev.filter((n) => n.cropId !== cropId));
      setReminders((prev) => prev.filter((r) => r.cropId !== cropId));
      if (modal.type === 'cropDetails' && modal.cropId === cropId) {
        setModalStack((prev) => prev.filter((m) => !(m.type === 'cropDetails' && m.cropId === cropId)));
      }
      showToast(target ? `${target.name} removed` : 'Crop removed', 'info');
    },
    [crops, reminders, modal, showToast]
  );

  const updateCropStage = useCallback(
    async (cropId: string, stage: GrowthStage) => {
      const crop = crops.find((c) => c.id === cropId);
      if (!crop || crop.stage === stage) return;
      const updated: Crop = { ...crop, stage, updatedAt: new Date().toISOString() };
      await dbUpsertCrop(updated);
      setCrops((prev) => prev.map((c) => (c.id === cropId ? updated : c)));
      showToast(`${crop.name} moved to ${stage}`);
    },
    [crops, showToast]
  );

  const addObservation = useCallback(
    async (
      input: Omit<Observation, 'id' | 'createdAt'> & { updateCropStage?: boolean }
    ): Promise<Observation> => {
      const obs: Observation = {
        id: `obs_${Date.now()}`,
        cropId: input.cropId,
        date: input.date,
        title: input.title.trim(),
        description: input.description.trim(),
        stage: input.stage,
        photoUri: input.photoUri,
        heightCm: input.heightCm,
        healthStatus: input.healthStatus,
        createdAt: new Date().toISOString(),
      };
      await dbInsertObservation(obs);
      setObservations((prev) =>
        [obs, ...prev].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
      );

      if (input.updateCropStage) {
        const crop = crops.find((c) => c.id === input.cropId);
        if (crop && crop.stage !== input.stage) {
          const updated: Crop = { ...crop, stage: input.stage, updatedAt: new Date().toISOString() };
          await dbUpsertCrop(updated);
          setCrops((prev) => prev.map((c) => (c.id === crop.id ? updated : c)));
        }
      }

      showToast('Observation saved');
      return obs;
    },
    [crops, showToast]
  );

  const deleteObservation = useCallback(
    async (id: string) => {
      await dbRemoveObservation(id);
      setObservations((prev) => prev.filter((o) => o.id !== id));
      showToast('Observation deleted', 'info');
    },
    [showToast]
  );

  const addNote = useCallback(
    async (cropId: string, content: string, date?: string): Promise<CropNote> => {
      const note: CropNote = {
        id: `note_${Date.now()}`,
        cropId,
        date: date ?? todayISO(),
        content: content.trim(),
        createdAt: new Date().toISOString(),
      };
      await dbInsertNote(note);
      setNotes((prev) => [note, ...prev]);
      showToast('Growth note added');
      return note;
    },
    [showToast]
  );

  const deleteNote = useCallback(
    async (id: string) => {
      await dbRemoveNote(id);
      setNotes((prev) => prev.filter((n) => n.id !== id));
      showToast('Note removed', 'info');
    },
    [showToast]
  );

  const saveReminder = useCallback(
    async (
      input: Omit<Reminder, 'id' | 'createdAt' | 'notificationId'>,
      existingId?: string
    ): Promise<Reminder> => {
      const existing = existingId ? reminders.find((r) => r.id === existingId) : undefined;
      if (existing?.notificationId) {
        await cancelReminderNotification(existing.notificationId);
      }

      const cropName = crops.find((c) => c.id === input.cropId)?.name ?? 'Crop';
      const base: Reminder = {
        ...input,
        id: existing?.id ?? `rem_${Date.now()}`,
        createdAt: existing?.createdAt ?? new Date().toISOString(),
      };

      const notificationId = await scheduleReminderNotification(base, cropName, settings);
      const saved: Reminder = { ...base, notificationId };

      await dbUpsertReminder(saved);
      setReminders((prev) =>
        [saved, ...prev.filter((r) => r.id !== saved.id)].sort(
          (a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time)
        )
      );
      showToast(existing ? 'Reminder updated' : 'Reminder scheduled');
      return saved;
    },
    [crops, reminders, settings, showToast]
  );

  const toggleReminder = useCallback(
    async (id: string) => {
      const target = reminders.find((r) => r.id === id);
      if (!target) return;
      const nextEnabled = !target.enabled;
      await cancelReminderNotification(target.notificationId);
      const cropName = crops.find((c) => c.id === target.cropId)?.name ?? 'Crop';
      const notificationId = nextEnabled
        ? await scheduleReminderNotification({ ...target, enabled: true }, cropName, settings)
        : undefined;
      const updated: Reminder = { ...target, enabled: nextEnabled, notificationId };
      await dbUpsertReminder(updated);
      setReminders((prev) => prev.map((r) => (r.id === id ? updated : r)));
    },
    [crops, reminders, settings]
  );

  const completeReminder = useCallback(
    async (id: string) => {
      const target = reminders.find((r) => r.id === id);
      if (!target) return;
      const updated: Reminder = { ...target, completed: !target.completed };
      await dbUpsertReminder(updated);
      setReminders((prev) => prev.map((r) => (r.id === id ? updated : r)));
      showToast(updated.completed ? 'Marked complete' : 'Reopened reminder', 'info');
    },
    [reminders, showToast]
  );

  const deleteReminder = useCallback(
    async (id: string) => {
      const target = reminders.find((r) => r.id === id);
      if (target?.notificationId) await cancelReminderNotification(target.notificationId);
      await dbRemoveReminder(id);
      setReminders((prev) => prev.filter((r) => r.id !== id));
      showToast('Reminder deleted', 'info');
    },
    [reminders, showToast]
  );

  const resetData = useCallback(async () => {
    await dbResetSampleData();
    await loadState();
    showToast('Sample farm data restored', 'info');
  }, [loadState, showToast]);

  const value: AppContextValue = {
    ready,
    screen,
    setScreen,
    tab,
    setTab,
    modal,
    openModal,
    closeModal,
    theme,
    settings,
    updateSettings,
    t: tFn,
    profile,
    signIn,
    register,
    signOut,
    saveProfile,
    crops,
    observations,
    notes,
    reminders,
    saveCrop,
    deleteCrop,
    updateCropStage,
    addObservation,
    deleteObservation,
    addNote,
    deleteNote,
    saveReminder,
    toggleReminder,
    completeReminder,
    deleteReminder,
    weather,
    weatherLoading,
    refreshWeather,
    resetData,
    toast,
    showToast,
    clearToast,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
