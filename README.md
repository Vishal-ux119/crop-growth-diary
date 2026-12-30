# Crop Growth Diary

The primary app is built with **Flutter and Dart** in [`Flutter-App`](./Flutter-App/).
The repository also contains a separate Expo project in [`Source-Code`](./Source-Code/);
GitHub Actions builds the Flutter app for Android.

## Run the Flutter app

```powershell
cd Flutter-App
flutter pub get
flutter run
```

Run checks locally with:

```powershell
flutter analyze
flutter test
```

## Download an Android APK

The **Build Flutter Android APK** workflow runs on every push to `main` and can
also be started manually from the repository's **Actions** tab. After a successful
run, download the APK from the run's **Artifacts** section.

The workflow artifact is a debug-signed release APK for testing and sideloading;
it is not configured for Play Store publishing.
