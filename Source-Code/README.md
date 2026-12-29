# Crop Growth Diary

Complete Agriculture mobile application built with **React Native + Expo (SDK 58) + TypeScript**.

## Included Features (All 30 Prompts)

1. **Project Setup & Modern UI** — Expo SDK 58, TypeScript strict mode, green/white agriculture palette, rounded cards, light & dark themes.
2. **Splash & Authentication** — Illustrated farming splash screen, SQLite-backed login & registration with validation. Demo account: `alex@greenfield.farm` / `farm1234`.
3. **Home Dashboard** — Total, growing, and harvested crop stats, quick actions, live weather card, upcoming care reminders, growing crops, recent activity.
4. **Crop Management** — Add, edit, view details, and delete (with confirmation popup) crops, with photos, search (name/type/location/date), and filters (growth stage & category).
5. **Growth Diary & Timeline** — Daily growth observations, plant height & health status, photo capture/upload (camera & gallery saved locally via `expo-file-system`), growth notes, interactive 6-step Growth Stage Tracker, chronological timeline & history.
6. **Smart Agriculture** — Watering & fertilizer reminders with recurrence, local push notifications (`expo-notifications`), live weather API (Open-Meteo + optional GPS via `expo-location`), Harvest Date Calculator with crop presets, interactive Farming Activity Calendar.
7. **Offline SQLite Database & Reports** — `expo-sqlite` persistence on Android/iOS (with `localStorage` fallback on web), PDF/print report generation & sharing (`expo-print` & `expo-sharing`).
8. **Profile & Settings** — Editable profile with photo upload, dark mode toggle, language selection (English, Hindi, Kannada), notification preferences + test notification, weather city picker, and APK build config (`eas.json`).

## Run Locally

```powershell
cd Source-Code
npm install
npm start
```

- Scan the QR code with **Expo Go** on Android.
- Press `a` for Android emulator or `w` for web preview (`npm run web`).
- Run TypeScript check: `npm run typecheck`.

## Build Android APK (EAS Build)

`eas.json` is preconfigured with a `preview` profile that outputs an installable `.apk`:

```powershell
npm install -g eas-cli
eas login
eas build --platform android --profile preview
```
