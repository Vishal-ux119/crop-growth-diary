import type { CropCategory, GrowthStage, MaterialIconName, ReminderKind } from '../types';

export interface ThemePalette {
  isDark: boolean;
  background: string;
  surface: string;
  surfaceAlt: string;
  primary: string;
  primarySoft: string;
  deepGreen: string;
  text: string;
  textSecondary: string;
  muted: string;
  border: string;
  inputBg: string;
  accentYellow: string;
  accentYellowBg: string;
  accentSand: string;
  accentSandBg: string;
  accentWater: string;
  accentWaterBg: string;
  accentFertilizer: string;
  accentFertilizerBg: string;
  danger: string;
  dangerBg: string;
  success: string;
  successBg: string;
  warning: string;
  warningBg: string;
  cardShadow: string;
  overlay: string;
  heroText: string;
  heroSubtext: string;
  tabBarBg: string;
}

export const lightTheme: ThemePalette = {
  isDark: false,
  background: '#F5F7F1',
  surface: '#FFFFFF',
  surfaceAlt: '#EEF3EA',
  primary: '#2D6A42',
  primarySoft: '#EAF2E8',
  deepGreen: '#214E32',
  text: '#1D2C21',
  textSecondary: '#47564B',
  muted: '#717E73',
  border: '#E4EAE0',
  inputBg: '#FFFFFF',
  accentYellow: '#A37722',
  accentYellowBg: '#F9F0D8',
  accentSand: '#9B703A',
  accentSandBg: '#F4EBDD',
  accentWater: '#2B6E8C',
  accentWaterBg: '#E3F2F8',
  accentFertilizer: '#8A5B2C',
  accentFertilizerBg: '#F6EADF',
  danger: '#B64236',
  dangerBg: '#FCEBE9',
  success: '#2D6A42',
  successBg: '#E6F3E8',
  warning: '#A66F1A',
  warningBg: '#FDF3DE',
  cardShadow: '#1D2C21',
  overlay: 'rgba(19, 34, 23, 0.48)',
  heroText: '#FFFFFF',
  heroSubtext: '#D3E1D1',
  tabBarBg: '#FFFFFF',
};

export const darkTheme: ThemePalette = {
  isDark: true,
  background: '#111914',
  surface: '#1A241E',
  surfaceAlt: '#223027',
  primary: '#64B37A',
  primarySoft: '#223929',
  deepGreen: '#1B432A',
  text: '#ECF3ED',
  textSecondary: '#C5D4C8',
  muted: '#8DA090',
  border: '#2A382E',
  inputBg: '#162019',
  accentYellow: '#E4BC62',
  accentYellowBg: '#322B1B',
  accentSand: '#D7AD72',
  accentSandBg: '#2F261B',
  accentWater: '#6BB8D8',
  accentWaterBg: '#1B2D35',
  accentFertilizer: '#DF9D67',
  accentFertilizerBg: '#32251C',
  danger: '#EF7C70',
  dangerBg: '#3A211F',
  success: '#64B37A',
  successBg: '#1D3324',
  warning: '#E5B254',
  warningBg: '#332919',
  cardShadow: '#000000',
  overlay: 'rgba(0, 0, 0, 0.68)',
  heroText: '#FFFFFF',
  heroSubtext: '#CFE0CE',
  tabBarBg: '#162019',
};

export const GROWTH_STAGES: GrowthStage[] = [
  'Seedling',
  'Vegetative',
  'Flowering',
  'Fruiting',
  'Harvesting',
  'Harvested',
];

export const STAGE_META: Record<
  GrowthStage,
  { progress: number; color: string; bg: string; icon: MaterialIconName; description: string }
> = {
  Seedling: {
    progress: 0.16,
    color: '#4F8A4B',
    bg: '#E8F3E6',
    icon: 'sprout-outline',
    description: 'Young shoots emerging and establishing roots',
  },
  Vegetative: {
    progress: 0.38,
    color: '#2D6A42',
    bg: '#E3F1E8',
    icon: 'leaf',
    description: 'Stems and leaves growing vigorously',
  },
  Flowering: {
    progress: 0.62,
    color: '#C25F41',
    bg: '#FBEBE6',
    icon: 'flower',
    description: 'Buds and blossoms opening for pollination',
  },
  Fruiting: {
    progress: 0.80,
    color: '#B58024',
    bg: '#F9F0D8',
    icon: 'fruit-cherries',
    description: 'Fruits, pods, or grains filling and maturing',
  },
  Harvesting: {
    progress: 0.94,
    color: '#8E5B29',
    bg: '#F5EADE',
    icon: 'sickle',
    description: 'Ready to harvest at peak quality',
  },
  Harvested: {
    progress: 1,
    color: '#5C7462',
    bg: '#E6ECE7',
    icon: 'basket',
    description: 'Harvest complete for this season',
  },
};

export const CROP_CATEGORIES: CropCategory[] = [
  'Vegetable',
  'Fruit',
  'Grain',
  'Herb',
  'Pulse',
  'Flower',
];

export const CATEGORY_META: Record<
  CropCategory,
  { icon: MaterialIconName; color: string; bg: string }
> = {
  Vegetable: { icon: 'carrot', color: '#C65E42', bg: '#F9E9E2' },
  Fruit: { icon: 'fruit-cherries', color: '#B44B5E', bg: '#F7E5E9' },
  Grain: { icon: 'barley', color: '#A9803D', bg: '#F4EBDD' },
  Herb: { icon: 'leaf', color: '#3F7A4D', bg: '#E6F2E8' },
  Pulse: { icon: 'seed', color: '#7D6A3B', bg: '#F1ECDD' },
  Flower: { icon: 'flower-tulip', color: '#9D5388', bg: '#F4E7F0' },
};

export const REMINDER_META: Record<
  ReminderKind,
  { label: string; icon: MaterialIconName; color: string; bg: string }
> = {
  watering: {
    label: 'Watering',
    icon: 'watering-can-outline',
    color: '#2B6E8C',
    bg: '#E3F2F8',
  },
  fertilizer: {
    label: 'Fertilizer',
    icon: 'flask-outline',
    color: '#8A5B2C',
    bg: '#F6EADF',
  },
  harvest: {
    label: 'Harvest',
    icon: 'basket-outline',
    color: '#2D6A42',
    bg: '#E6F3E8',
  },
};

export function getCropIcon(name: string, category: CropCategory): MaterialIconName {
  const n = name.toLowerCase();
  if (n.includes('tomato')) return 'fruit-cherries';
  if (n.includes('corn') || n.includes('maize')) return 'corn';
  if (n.includes('wheat') || n.includes('rice') || n.includes('paddy') || n.includes('oat')) return 'barley';
  if (n.includes('carrot')) return 'carrot';
  if (n.includes('spinach') || n.includes('lettuce') || n.includes('kale') || n.includes('basil')) return 'leaf';
  if (n.includes('chili') || n.includes('pepper')) return 'chili-mild';
  if (n.includes('mushroom')) return 'mushroom';
  if (n.includes('bean') || n.includes('pea') || n.includes('lentil') || n.includes('chickpea')) return 'seed';
  if (n.includes('sunflower') || n.includes('marigold') || n.includes('rose')) return 'flower';
  return CATEGORY_META[category]?.icon ?? 'sprout';
}
