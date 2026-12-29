import { isValidISODate } from './date';

export function validateEmail(email: string): string | null {
  const trimmed = email.trim();
  if (!trimmed) return 'Email address is required.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return 'Enter a valid email address.';
  return null;
}

export function validatePassword(password: string): string | null {
  if (!password) return 'Password is required.';
  if (password.length < 6) return 'Password must be at least 6 characters.';
  return null;
}

export function validateCropForm(input: {
  name: string;
  plantingDate: string;
  durationDays: string;
  location: string;
}): string | null {
  if (input.name.trim().length < 2) return 'Enter a crop name (at least 2 characters).';
  if (!isValidISODate(input.plantingDate.trim())) return 'Use YYYY-MM-DD for the planting date.';
  const dur = Number(input.durationDays);
  if (!Number.isFinite(dur) || dur < 7 || dur > 730) {
    return 'Crop duration should be between 7 and 730 days.';
  }
  if (input.location.trim().length < 2) return 'Enter a field or plot location.';
  return null;
}

export function hashPassword(plain: string): string {
  // Lightweight deterministic hash for local-only SQLite demo auth (never stores plain text)
  let h = 2166136261;
  for (let i = 0; i < plain.length; i++) {
    h ^= plain.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `h_${(h >>> 0).toString(16)}`;
}
