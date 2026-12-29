import { Platform } from 'react-native';
import type {
  AppSettings,
  Crop,
  CropNote,
  Observation,
  Reminder,
  UserAccount,
  UserProfile,
} from '../types';
import { createSeedData, DEFAULT_PROFILE, DEFAULT_SETTINGS } from '../utils/sampleData';
import { hashPassword } from '../utils/validation';

const WEB_STORAGE_KEY = 'crop_growth_diary_db_v1';

export interface DatabaseSnapshot {
  users: UserAccount[];
  activeUserId: string | null;
  crops: Crop[];
  observations: Observation[];
  notes: CropNote[];
  reminders: Reminder[];
  settings: AppSettings;
}

// Type-minimal interface for SQLiteDatabase so web bundling doesn't require native module execution
type NativeSQLite = {
  execAsync(sql: string): Promise<void>;
  runAsync(sql: string, ...params: (string | number | null)[]): Promise<unknown>;
  getAllAsync<T>(sql: string, ...params: (string | number | null)[]): Promise<T[]>;
  getFirstAsync<T>(sql: string, ...params: (string | number | null)[]): Promise<T | null>;
};

let nativeDb: NativeSQLite | null = null;
let initialized = false;

function getWebStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    // Ignore storage access errors in restricted environments
  }
  return null;
}

function createInitialSnapshot(): DatabaseSnapshot {
  const seed = createSeedData();
  const demoUser: UserAccount = {
    id: DEFAULT_PROFILE.id,
    name: DEFAULT_PROFILE.name,
    email: DEFAULT_PROFILE.email,
    passwordHash: hashPassword('farm1234'),
    farmName: DEFAULT_PROFILE.farmName,
    location: DEFAULT_PROFILE.location,
    joinedDate: DEFAULT_PROFILE.joinedDate,
  };
  return {
    users: [demoUser],
    activeUserId: null,
    crops: seed.crops,
    observations: seed.observations,
    notes: seed.notes,
    reminders: seed.reminders,
    settings: { ...DEFAULT_SETTINGS },
  };
}

let webMemoryFallback: DatabaseSnapshot | null = null;

function readWebDB(): DatabaseSnapshot {
  const storage = getWebStorage();
  if (storage) {
    const raw = storage.getItem(WEB_STORAGE_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as Partial<DatabaseSnapshot>;
        const fallback = createInitialSnapshot();
        return {
          users: parsed.users?.length ? parsed.users : fallback.users,
          activeUserId: parsed.activeUserId ?? null,
          crops: parsed.crops ?? fallback.crops,
          observations: parsed.observations ?? fallback.observations,
          notes: parsed.notes ?? fallback.notes,
          reminders: parsed.reminders ?? fallback.reminders,
          settings: { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) },
        };
      } catch {
        // Re-seed corrupted local storage
      }
    }
    const fresh = createInitialSnapshot();
    storage.setItem(WEB_STORAGE_KEY, JSON.stringify(fresh));
    return fresh;
  }
  if (!webMemoryFallback) webMemoryFallback = createInitialSnapshot();
  return webMemoryFallback;
}

function writeWebDB(data: DatabaseSnapshot): void {
  const storage = getWebStorage();
  if (storage) {
    try {
      storage.setItem(WEB_STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore quota errors
    }
  } else {
    webMemoryFallback = data;
  }
}

async function getNativeDB(): Promise<NativeSQLite> {
  if (nativeDb) return nativeDb;
  const SQLite = await import('expo-sqlite');
  const db = await SQLite.openDatabaseAsync('crop_growth_diary.db');
  nativeDb = db as unknown as NativeSQLite;
  return nativeDb;
}

export async function initDatabase(): Promise<void> {
  if (initialized) return;

  if (Platform.OS === 'web') {
    readWebDB();
    initialized = true;
    return;
  }

  const db = await getNativeDB();
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      passwordHash TEXT NOT NULL,
      farmName TEXT NOT NULL,
      location TEXT NOT NULL,
      avatarUri TEXT,
      joinedDate TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS crops (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      variety TEXT NOT NULL,
      category TEXT NOT NULL,
      plantingDate TEXT NOT NULL,
      durationDays INTEGER NOT NULL,
      estimatedHarvestDate TEXT NOT NULL,
      location TEXT NOT NULL,
      description TEXT NOT NULL,
      stage TEXT NOT NULL,
      photoUri TEXT,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS observations (
      id TEXT PRIMARY KEY NOT NULL,
      cropId TEXT NOT NULL,
      date TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      stage TEXT NOT NULL,
      photoUri TEXT,
      heightCm REAL,
      healthStatus TEXT NOT NULL,
      createdAt TEXT NOT NULL,
      FOREIGN KEY (cropId) REFERENCES crops(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS notes (
      id TEXT PRIMARY KEY NOT NULL,
      cropId TEXT NOT NULL,
      date TEXT NOT NULL,
      content TEXT NOT NULL,
      createdAt TEXT NOT NULL,
      FOREIGN KEY (cropId) REFERENCES crops(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS reminders (
      id TEXT PRIMARY KEY NOT NULL,
      cropId TEXT NOT NULL,
      kind TEXT NOT NULL,
      title TEXT NOT NULL,
      date TEXT NOT NULL,
      time TEXT NOT NULL,
      recurrence TEXT NOT NULL,
      enabled INTEGER NOT NULL,
      notes TEXT,
      notificationId TEXT,
      completed INTEGER NOT NULL DEFAULT 0,
      createdAt TEXT NOT NULL,
      FOREIGN KEY (cropId) REFERENCES crops(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS kv_store (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL
    );
  `);

  const existingUsers = await db.getFirstAsync<{ count: number }>('SELECT COUNT(*) as count FROM users');
  if (!existingUsers || existingUsers.count === 0) {
    const seed = createInitialSnapshot();
    for (const u of seed.users) {
      await db.runAsync(
        `INSERT OR IGNORE INTO users (id, name, email, passwordHash, farmName, location, avatarUri, joinedDate)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        u.id,
        u.name,
        u.email.toLowerCase(),
        u.passwordHash,
        u.farmName,
        u.location,
        u.avatarUri ?? null,
        u.joinedDate
      );
    }
    const existingCrops = await db.getFirstAsync<{ count: number }>('SELECT COUNT(*) as count FROM crops');
    if (!existingCrops || existingCrops.count === 0) {
      await seedNativeTables(db, seed);
    }
    await db.runAsync(
      `INSERT OR REPLACE INTO kv_store (key, value) VALUES (?, ?)`,
      'settings',
      JSON.stringify(DEFAULT_SETTINGS)
    );
  }

  initialized = true;
}

async function seedNativeTables(db: NativeSQLite, seed: DatabaseSnapshot): Promise<void> {
  for (const c of seed.crops) {
    await db.runAsync(
      `INSERT INTO crops (id, name, variety, category, plantingDate, durationDays, estimatedHarvestDate, location, description, stage, photoUri, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      c.id,
      c.name,
      c.variety,
      c.category,
      c.plantingDate,
      c.durationDays,
      c.estimatedHarvestDate,
      c.location,
      c.description,
      c.stage,
      c.photoUri ?? null,
      c.createdAt,
      c.updatedAt
    );
  }
  for (const o of seed.observations) {
    await db.runAsync(
      `INSERT INTO observations (id, cropId, date, title, description, stage, photoUri, heightCm, healthStatus, createdAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      o.id,
      o.cropId,
      o.date,
      o.title,
      o.description,
      o.stage,
      o.photoUri ?? null,
      o.heightCm ?? null,
      o.healthStatus,
      o.createdAt
    );
  }
  for (const n of seed.notes) {
    await db.runAsync(
      `INSERT INTO notes (id, cropId, date, content, createdAt) VALUES (?, ?, ?, ?, ?)`,
      n.id,
      n.cropId,
      n.date,
      n.content,
      n.createdAt
    );
  }
  for (const r of seed.reminders) {
    await db.runAsync(
      `INSERT INTO reminders (id, cropId, kind, title, date, time, recurrence, enabled, notes, notificationId, completed, createdAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      r.id,
      r.cropId,
      r.kind,
      r.title,
      r.date,
      r.time,
      r.recurrence,
      r.enabled ? 1 : 0,
      r.notes ?? null,
      r.notificationId ?? null,
      r.completed ? 1 : 0,
      r.createdAt
    );
  }
}

export async function loadAllData(): Promise<{
  crops: Crop[];
  observations: Observation[];
  notes: CropNote[];
  reminders: Reminder[];
  settings: AppSettings;
  profile: UserProfile | null;
}> {
  await initDatabase();

  if (Platform.OS === 'web') {
    const snap = readWebDB();
    const user = snap.activeUserId ? snap.users.find((u) => u.id === snap.activeUserId) ?? null : null;
    return {
      crops: [...snap.crops].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
      observations: [...snap.observations].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)),
      notes: [...snap.notes].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)),
      reminders: [...snap.reminders].sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time)),
      settings: snap.settings,
      profile: user ? stripPassword(user) : null,
    };
  }

  const db = await getNativeDB();
  const crops = await db.getAllAsync<Crop>('SELECT * FROM crops ORDER BY updatedAt DESC');
  const observations = await db.getAllAsync<Observation>(
    'SELECT * FROM observations ORDER BY date DESC, createdAt DESC'
  );
  const notes = await db.getAllAsync<CropNote>('SELECT * FROM notes ORDER BY date DESC, createdAt DESC');
  const rawReminders = await db.getAllAsync<
    Omit<Reminder, 'enabled' | 'completed'> & { enabled: number; completed: number }
  >('SELECT * FROM reminders ORDER BY date ASC, time ASC');
  const reminders: Reminder[] = rawReminders.map((r) => ({
    ...r,
    enabled: Boolean(r.enabled),
    completed: Boolean(r.completed),
    notes: r.notes ?? undefined,
    notificationId: r.notificationId ?? undefined,
  }));

  const settingsRow = await db.getFirstAsync<{ value: string }>(
    'SELECT value FROM kv_store WHERE key = ?',
    'settings'
  );
  const settings: AppSettings = settingsRow
    ? { ...DEFAULT_SETTINGS, ...(JSON.parse(settingsRow.value) as Partial<AppSettings>) }
    : { ...DEFAULT_SETTINGS };

  const activeRow = await db.getFirstAsync<{ value: string }>(
    'SELECT value FROM kv_store WHERE key = ?',
    'activeUserId'
  );
  let profile: UserProfile | null = null;
  if (activeRow?.value) {
    const user = await db.getFirstAsync<UserAccount>('SELECT * FROM users WHERE id = ?', activeRow.value);
    if (user) profile = stripPassword(user);
  }

  return {
    crops: crops.map((c) => ({ ...c, photoUri: c.photoUri ?? undefined })),
    observations: observations.map((o) => ({
      ...o,
      photoUri: o.photoUri ?? undefined,
      heightCm: o.heightCm ?? undefined,
    })),
    notes,
    reminders,
    settings,
    profile,
  };
}

function stripPassword(u: UserAccount): UserProfile {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    farmName: u.farmName,
    location: u.location,
    avatarUri: u.avatarUri ?? undefined,
    joinedDate: u.joinedDate,
  };
}

// --- Auth & Profile ---

export async function registerUser(input: {
  name: string;
  email: string;
  password: string;
  farmName?: string;
  location?: string;
}): Promise<{ profile?: UserProfile; error?: string }> {
  await initDatabase();
  const normalizedEmail = input.email.trim().toLowerCase();
  const id = `user_${Date.now()}`;
  const account: UserAccount = {
    id,
    name: input.name.trim(),
    email: normalizedEmail,
    passwordHash: hashPassword(input.password),
    farmName: input.farmName?.trim() || 'My Farm',
    location: input.location?.trim() || 'Karnataka, India',
    joinedDate: new Date().toISOString().slice(0, 10),
  };

  if (Platform.OS === 'web') {
    const snap = readWebDB();
    if (snap.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      return { error: 'An account with this email already exists.' };
    }
    snap.users.push(account);
    snap.activeUserId = account.id;
    writeWebDB(snap);
    return { profile: stripPassword(account) };
  }

  const db = await getNativeDB();
  const existing = await db.getFirstAsync<{ id: string }>(
    'SELECT id FROM users WHERE LOWER(email) = ?',
    normalizedEmail
  );
  if (existing) {
    return { error: 'An account with this email already exists.' };
  }
  await db.runAsync(
    `INSERT INTO users (id, name, email, passwordHash, farmName, location, avatarUri, joinedDate)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    account.id,
    account.name,
    account.email,
    account.passwordHash,
    account.farmName,
    account.location,
    null,
    account.joinedDate
  );
  await db.runAsync(
    'INSERT OR REPLACE INTO kv_store (key, value) VALUES (?, ?)',
    'activeUserId',
    account.id
  );
  return { profile: stripPassword(account) };
}

export async function loginUser(
  email: string,
  password: string
): Promise<{ profile?: UserProfile; error?: string }> {
  await initDatabase();
  const normalizedEmail = email.trim().toLowerCase();
  const hash = hashPassword(password);

  if (Platform.OS === 'web') {
    const snap = readWebDB();
    const user = snap.users.find((u) => u.email.toLowerCase() === normalizedEmail);
    if (!user || user.passwordHash !== hash) {
      return { error: 'Invalid email or password. Try demo: alex@greenfield.farm / farm1234' };
    }
    snap.activeUserId = user.id;
    writeWebDB(snap);
    return { profile: stripPassword(user) };
  }

  const db = await getNativeDB();
  const user = await db.getFirstAsync<UserAccount>(
    'SELECT * FROM users WHERE LOWER(email) = ?',
    normalizedEmail
  );
  if (!user || user.passwordHash !== hash) {
    return { error: 'Invalid email or password. Try demo: alex@greenfield.farm / farm1234' };
  }
  await db.runAsync(
    'INSERT OR REPLACE INTO kv_store (key, value) VALUES (?, ?)',
    'activeUserId',
    user.id
  );
  return { profile: stripPassword(user) };
}

export async function logoutUser(): Promise<void> {
  await initDatabase();
  if (Platform.OS === 'web') {
    const snap = readWebDB();
    snap.activeUserId = null;
    writeWebDB(snap);
    return;
  }
  const db = await getNativeDB();
  await db.runAsync('DELETE FROM kv_store WHERE key = ?', 'activeUserId');
}

export async function updateProfile(profile: UserProfile): Promise<void> {
  await initDatabase();
  if (Platform.OS === 'web') {
    const snap = readWebDB();
    snap.users = snap.users.map((u) =>
      u.id === profile.id
        ? {
            ...u,
            name: profile.name,
            email: profile.email,
            farmName: profile.farmName,
            location: profile.location,
            avatarUri: profile.avatarUri,
          }
        : u
    );
    writeWebDB(snap);
    return;
  }
  const db = await getNativeDB();
  await db.runAsync(
    `UPDATE users SET name = ?, email = ?, farmName = ?, location = ?, avatarUri = ? WHERE id = ?`,
    profile.name,
    profile.email.toLowerCase(),
    profile.farmName,
    profile.location,
    profile.avatarUri ?? null,
    profile.id
  );
}

// --- Crops ---

export async function upsertCrop(crop: Crop): Promise<void> {
  await initDatabase();
  if (Platform.OS === 'web') {
    const snap = readWebDB();
    const idx = snap.crops.findIndex((c) => c.id === crop.id);
    if (idx >= 0) snap.crops[idx] = crop;
    else snap.crops.unshift(crop);
    writeWebDB(snap);
    return;
  }
  const db = await getNativeDB();
  await db.runAsync(
    `INSERT OR REPLACE INTO crops (id, name, variety, category, plantingDate, durationDays, estimatedHarvestDate, location, description, stage, photoUri, createdAt, updatedAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    crop.id,
    crop.name,
    crop.variety,
    crop.category,
    crop.plantingDate,
    crop.durationDays,
    crop.estimatedHarvestDate,
    crop.location,
    crop.description,
    crop.stage,
    crop.photoUri ?? null,
    crop.createdAt,
    crop.updatedAt
  );
}

export async function deleteCrop(cropId: string): Promise<void> {
  await initDatabase();
  if (Platform.OS === 'web') {
    const snap = readWebDB();
    snap.crops = snap.crops.filter((c) => c.id !== cropId);
    snap.observations = snap.observations.filter((o) => o.cropId !== cropId);
    snap.notes = snap.notes.filter((n) => n.cropId !== cropId);
    snap.reminders = snap.reminders.filter((r) => r.cropId !== cropId);
    writeWebDB(snap);
    return;
  }
  const db = await getNativeDB();
  await db.runAsync('DELETE FROM observations WHERE cropId = ?', cropId);
  await db.runAsync('DELETE FROM notes WHERE cropId = ?', cropId);
  await db.runAsync('DELETE FROM reminders WHERE cropId = ?', cropId);
  await db.runAsync('DELETE FROM crops WHERE id = ?', cropId);
}

// --- Observations ---

export async function insertObservation(obs: Observation): Promise<void> {
  await initDatabase();
  if (Platform.OS === 'web') {
    const snap = readWebDB();
    snap.observations.unshift(obs);
    writeWebDB(snap);
    return;
  }
  const db = await getNativeDB();
  await db.runAsync(
    `INSERT OR REPLACE INTO observations (id, cropId, date, title, description, stage, photoUri, heightCm, healthStatus, createdAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    obs.id,
    obs.cropId,
    obs.date,
    obs.title,
    obs.description,
    obs.stage,
    obs.photoUri ?? null,
    obs.heightCm ?? null,
    obs.healthStatus,
    obs.createdAt
  );
}

export async function removeObservation(id: string): Promise<void> {
  await initDatabase();
  if (Platform.OS === 'web') {
    const snap = readWebDB();
    snap.observations = snap.observations.filter((o) => o.id !== id);
    writeWebDB(snap);
    return;
  }
  const db = await getNativeDB();
  await db.runAsync('DELETE FROM observations WHERE id = ?', id);
}

// --- Notes ---

export async function insertNote(note: CropNote): Promise<void> {
  await initDatabase();
  if (Platform.OS === 'web') {
    const snap = readWebDB();
    snap.notes.unshift(note);
    writeWebDB(snap);
    return;
  }
  const db = await getNativeDB();
  await db.runAsync(
    `INSERT OR REPLACE INTO notes (id, cropId, date, content, createdAt) VALUES (?, ?, ?, ?, ?)`,
    note.id,
    note.cropId,
    note.date,
    note.content,
    note.createdAt
  );
}

export async function removeNote(id: string): Promise<void> {
  await initDatabase();
  if (Platform.OS === 'web') {
    const snap = readWebDB();
    snap.notes = snap.notes.filter((n) => n.id !== id);
    writeWebDB(snap);
    return;
  }
  const db = await getNativeDB();
  await db.runAsync('DELETE FROM notes WHERE id = ?', id);
}

// --- Reminders ---

export async function upsertReminder(r: Reminder): Promise<void> {
  await initDatabase();
  if (Platform.OS === 'web') {
    const snap = readWebDB();
    const idx = snap.reminders.findIndex((x) => x.id === r.id);
    if (idx >= 0) snap.reminders[idx] = r;
    else snap.reminders.push(r);
    writeWebDB(snap);
    return;
  }
  const db = await getNativeDB();
  await db.runAsync(
    `INSERT OR REPLACE INTO reminders (id, cropId, kind, title, date, time, recurrence, enabled, notes, notificationId, completed, createdAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    r.id,
    r.cropId,
    r.kind,
    r.title,
    r.date,
    r.time,
    r.recurrence,
    r.enabled ? 1 : 0,
    r.notes ?? null,
    r.notificationId ?? null,
    r.completed ? 1 : 0,
    r.createdAt
  );
}

export async function removeReminder(id: string): Promise<void> {
  await initDatabase();
  if (Platform.OS === 'web') {
    const snap = readWebDB();
    snap.reminders = snap.reminders.filter((r) => r.id !== id);
    writeWebDB(snap);
    return;
  }
  const db = await getNativeDB();
  await db.runAsync('DELETE FROM reminders WHERE id = ?', id);
}

// --- Settings ---

export async function saveSettings(settings: AppSettings): Promise<void> {
  await initDatabase();
  if (Platform.OS === 'web') {
    const snap = readWebDB();
    snap.settings = settings;
    writeWebDB(snap);
    return;
  }
  const db = await getNativeDB();
  await db.runAsync(
    'INSERT OR REPLACE INTO kv_store (key, value) VALUES (?, ?)',
    'settings',
    JSON.stringify(settings)
  );
}

export async function resetSampleData(): Promise<void> {
  await initDatabase();
  const seed = createInitialSnapshot();
  if (Platform.OS === 'web') {
    const current = readWebDB();
    writeWebDB({
      ...seed,
      users: current.users,
      activeUserId: current.activeUserId,
      settings: current.settings,
    });
    return;
  }
  const db = await getNativeDB();
  await db.execAsync('DELETE FROM observations; DELETE FROM notes; DELETE FROM reminders; DELETE FROM crops;');
  await seedNativeTables(db, seed);
}
