# Crop Growth Diary — Flutter implementation plan

## Goal and outcome

Build an agriculture-themed Android app for growers to track crops, daily observations,
and farm activities. The first usable release should open to a polished dashboard and
support an offline-first crop diary, reminders, and reports.

## Screens and navigation

- Welcome/splash: app identity and a short introduction.
- Sign in / registration: validated forms; backend and account persistence are open questions.
- Home: crop totals, growing/harvested counts, and recent activity.
- Crops: searchable/filterable crop list, add/edit form, details, and delete confirmation.
- Crop diary: dated observations, notes, photos, growth stages, and chronological history.
- Calendar: planting, observations, reminders, and estimated harvest dates.
- Reports: crop details and growth history.
- Profile and settings: grower/location details, theme, language, and notification preferences.
- Bottom navigation: Home, Crops, Diary, Calendar, Profile; reports and settings are reached from
  the relevant screen.

## Data and persistence

Use an offline-first SQLite database behind repositories. The initial model includes:

- `Crop`: identity, name/type, planting date, location, description, growth stage, and crop duration.
- `Observation`: crop, date, note, stage update, and local photo references.
- `Reminder`: crop, kind, due date/time, recurrence, and enabled state.
- `Profile` and `Settings`: grower details and device preferences.

Persist photos as app-local file paths. Keep weather API data transient. Use a SQLite adapter for
Android and determine the web-preview adapter before the persistence milestone.

## Theme and `lib/` layout

Use Material 3 with agriculture-inspired green/neutral colors, rounded cards, accessible contrast,
and light/dark themes.

```text
lib/
  main.dart
  app.dart
  core/
    theme/
    navigation/
    widgets/
  features/
    auth/
    dashboard/
    crops/
    diary/
    calendar/
    reports/
    profile/
    settings/
  data/
    database/
    models/
    repositories/
```

## Milestones

| Milestone | Deliverable | Screenshot | Verification |
|---|---|---|---|
| M1 | Flutter/Dart scaffold, app theme, welcome/auth UI, bottom navigation, sample dashboard | `01-dashboard.png` | `flutter analyze`, `flutter test` |
| M2 | Crop list, add/edit/details, delete confirmation, search and filters | `02-crops.png` | `flutter analyze`, `flutter test` |
| M3 | Growth diary, observations/notes, stages, photo attachments, history timeline | `03-diary.png` | `flutter analyze`, `flutter test` |
| M4 | Water/fertilizer reminders, local notifications, weather card, calendar, harvest estimate | `04-calendar.png` | `flutter analyze`, `flutter test` |
| M5 | SQLite persistence, profile/settings, report generation, offline/restart behavior | `05-reports.png` | `flutter analyze`, `flutter test` |
| M6 | Responsive polish, integration/regression tests, Android release build | `06-final.png` | `flutter analyze`, `flutter test`, Android CLI build/install checks |

## Risks and open questions

- Android CLI startup is currently blocked by Windows Application Control; Android/JDK builds
  must wait for administrator approval or an approved development environment.
- The machine has only 2 GB free on C:, so SDKs and caches need a user-writable drive with enough
  space. The D: drive currently has ample free space.
- No weather provider or API key has been selected; keep credentials out of source control.
- The requested sign-in screen has no authentication backend specified.
- Confirm how SQLite should support the Chrome preview before choosing the web adapter.
- Android emulator/device availability and required Android SDK packages remain to be checked.
