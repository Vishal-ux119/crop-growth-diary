import type { CropPreset } from '../types';

export function todayISO(): string {
  const d = new Date();
  return toISODate(d);
}

export function toISODate(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseISODate(value: string): Date {
  const parts = value.split('-').map(Number);
  if (parts.length === 3 && !parts.some(Number.isNaN)) {
    return new Date(parts[0], parts[1] - 1, parts[2]);
  }
  const fallback = new Date(value);
  return Number.isNaN(fallback.getTime()) ? new Date() : fallback;
}

export function addDaysISO(isoDate: string, days: number): string {
  const d = parseISODate(isoDate);
  d.setDate(d.getDate() + Math.round(days));
  return toISODate(d);
}

export function daysBetween(startISO: string, endISO: string): number {
  const start = parseISODate(startISO);
  const end = parseISODate(endISO);
  const startUtc = Date.UTC(start.getFullYear(), start.getMonth(), start.getDate());
  const endUtc = Date.UTC(end.getFullYear(), end.getMonth(), end.getDate());
  return Math.round((endUtc - startUtc) / (1000 * 60 * 60 * 24));
}

export function daysSince(isoDate: string): number {
  return Math.max(0, daysBetween(isoDate, todayISO()));
}

export function daysUntil(isoDate: string): number {
  return daysBetween(todayISO(), isoDate);
}

export function formatShortDate(isoDate: string): string {
  const d = parseISODate(isoDate);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatMonthDay(isoDate: string): string {
  const d = parseISODate(isoDate);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function formatRelativeDay(isoDate: string): string {
  const diff = daysBetween(isoDate, todayISO());
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Yesterday';
  if (diff === -1) return 'Tomorrow';
  if (diff > 1 && diff < 14) return `${diff} days ago`;
  if (diff < -1 && diff > -14) return `In ${Math.abs(diff)} days`;
  return formatMonthDay(isoDate);
}

export function formatTime12h(time24: string): string {
  const [hStr, mStr] = time24.split(':');
  const h = Number(hStr ?? 7);
  const m = Number(mStr ?? 0);
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${period}`;
}

export function isValidISODate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}

export function buildMonthGrid(year: number, monthIndex: number): (string | null)[] {
  const firstDay = new Date(year, monthIndex, 1).getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const cells: (string | null)[] = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push(`${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`);
  }
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

export const CROP_PRESETS: CropPreset[] = [
  { name: 'Tomatoes', category: 'Vegetable', durationDays: 75, icon: 'fruit-cherries' },
  { name: 'Spinach', category: 'Vegetable', durationDays: 45, icon: 'leaf' },
  { name: 'Sweet corn', category: 'Grain', durationDays: 85, icon: 'corn' },
  { name: 'Wheat', category: 'Grain', durationDays: 120, icon: 'barley' },
  { name: 'Rice (Paddy)', category: 'Grain', durationDays: 130, icon: 'barley' },
  { name: 'Carrots', category: 'Vegetable', durationDays: 70, icon: 'carrot' },
  { name: 'Chili pepper', category: 'Vegetable', durationDays: 90, icon: 'chili-mild' },
  { name: 'Green beans', category: 'Pulse', durationDays: 60, icon: 'seed' },
  { name: 'Basil', category: 'Herb', durationDays: 50, icon: 'leaf' },
  { name: 'Marigold', category: 'Flower', durationDays: 65, icon: 'flower' },
  { name: 'Strawberry', category: 'Fruit', durationDays: 95, icon: 'fruit-cherries' },
  { name: 'Cucumber', category: 'Vegetable', durationDays: 58, icon: 'sprout' },
];
