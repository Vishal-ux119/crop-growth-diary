import type { ComponentProps } from 'react';
import type { MaterialCommunityIcons } from '@expo/vector-icons';

export type MaterialIconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

export type AppTab = 'Home' | 'Crops' | 'Diary' | 'Calendar' | 'Profile';

export type GrowthStage =
  | 'Seedling'
  | 'Vegetative'
  | 'Flowering'
  | 'Fruiting'
  | 'Harvesting'
  | 'Harvested';

export type CropCategory =
  | 'Vegetable'
  | 'Fruit'
  | 'Grain'
  | 'Herb'
  | 'Pulse'
  | 'Flower';

export type ReminderKind = 'watering' | 'fertilizer' | 'harvest';

export type Recurrence = 'once' | 'daily' | 'weekly' | 'biweekly';

export type LanguageCode = 'en' | 'hi' | 'kn';

export interface Crop {
  id: string;
  name: string;
  variety: string;
  category: CropCategory;
  plantingDate: string; // YYYY-MM-DD
  durationDays: number;
  estimatedHarvestDate: string; // YYYY-MM-DD
  location: string;
  description: string;
  stage: GrowthStage;
  photoUri?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Observation {
  id: string;
  cropId: string;
  date: string; // YYYY-MM-DD
  title: string;
  description: string;
  stage: GrowthStage;
  photoUri?: string;
  heightCm?: number;
  healthStatus: 'Thriving' | 'Good' | 'Watch' | 'Needs Care';
  createdAt: string;
}

export interface CropNote {
  id: string;
  cropId: string;
  date: string; // YYYY-MM-DD
  content: string;
  createdAt: string;
}

export interface Reminder {
  id: string;
  cropId: string;
  kind: ReminderKind;
  title: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm (24h)
  recurrence: Recurrence;
  enabled: boolean;
  notes?: string;
  notificationId?: string;
  completed?: boolean;
  createdAt: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  farmName: string;
  location: string;
  avatarUri?: string;
  joinedDate: string;
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  farmName: string;
  location: string;
  avatarUri?: string;
  joinedDate: string;
}

export interface AppSettings {
  darkMode: boolean;
  language: LanguageCode;
  notificationsEnabled: boolean;
  wateringNotifications: boolean;
  fertilizerNotifications: boolean;
  harvestNotifications: boolean;
  weatherCity: string;
  weatherLat: number;
  weatherLon: number;
}

export interface WeatherData {
  temperatureC: number;
  humidityPercent: number;
  rainfallMm: number;
  windKmh: number;
  weatherCode: number;
  condition: string;
  icon: MaterialIconName;
  cityName: string;
  updatedAt: string;
  isLive: boolean;
}

export type RootScreen = 'splash' | 'auth' | 'app';

export type ModalRoute =
  | { type: 'none' }
  | { type: 'cropForm'; cropId?: string }
  | { type: 'cropDetails'; cropId: string }
  | { type: 'reports'; cropId?: string }
  | { type: 'settings' }
  | { type: 'harvestCalc'; initialDate?: string; initialDuration?: number };

export interface CropPreset {
  name: string;
  category: CropCategory;
  durationDays: number;
  icon: MaterialIconName;
}
