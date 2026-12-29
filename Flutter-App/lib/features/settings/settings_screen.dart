import 'package:flutter/material.dart';
import '../../core/i18n/app_strings.dart';
import '../../core/widgets/common_widgets.dart';
import '../../data/repositories/app_state.dart';
import '../../data/seed/sample_data.dart';

class SettingsScreen extends StatelessWidget {
  const SettingsScreen({super.key, required this.state});

  final AppState state;

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: state,
      builder: (context, _) {
        final s = state.settings;
        return Scaffold(
          appBar: AppBar(title: Text(state.tr('settings'))),
          body: ListView(
            padding: const EdgeInsets.all(18),
            children: [
              const Text('APPEARANCE', style: TextStyle(fontSize: 10.5, fontWeight: FontWeight.w800, color: Colors.grey, letterSpacing: 1.2)),
              const SizedBox(height: 6),
              Card(
                child: SwitchListTile(
                  secondary: const Icon(Icons.dark_mode_outlined),
                  title: Text(state.tr('darkMode')),
                  subtitle: const Text('Use calm dark forest colors'),
                  value: s.darkMode,
                  onChanged: (v) => state.updateSettings(s.copyWith(darkMode: v)),
                ),
              ),
              const SizedBox(height: 16),

              Text(state.tr('language').toUpperCase(), style: const TextStyle(fontSize: 10.5, fontWeight: FontWeight.w800, color: Colors.grey, letterSpacing: 1.2)),
              const SizedBox(height: 6),
              Card(
                child: Padding(
                  padding: const EdgeInsets.all(12),
                  child: Wrap(
                    spacing: 8,
                    runSpacing: 6,
                    children: [
                      for (final lang in AppStrings.languages)
                        ChoiceChip(
                          label: Text(lang.$2),
                          selected: s.language == lang.$1,
                          onSelected: (_) => state.updateSettings(s.copyWith(language: lang.$1)),
                        ),
                    ],
                  ),
                ),
              ),
              const SizedBox(height: 16),

              const Text('NOTIFICATIONS', style: TextStyle(fontSize: 10.5, fontWeight: FontWeight.w800, color: Colors.grey, letterSpacing: 1.2)),
              const SizedBox(height: 6),
              Card(
                child: Column(
                  children: [
                    SwitchListTile(
                      secondary: const Icon(Icons.notifications_outlined),
                      title: const Text('Enable notifications'),
                      value: s.notificationsEnabled,
                      onChanged: (v) => state.updateSettings(s.copyWith(notificationsEnabled: v)),
                    ),
                    const Divider(height: 1),
                    SwitchListTile(
                      title: const Text('Watering reminders'),
                      value: s.wateringNotifications,
                      onChanged: s.notificationsEnabled ? (v) => state.updateSettings(s.copyWith(wateringNotifications: v)) : null,
                    ),
                    const Divider(height: 1),
                    SwitchListTile(
                      title: const Text('Fertilizer reminders'),
                      value: s.fertilizerNotifications,
                      onChanged: s.notificationsEnabled ? (v) => state.updateSettings(s.copyWith(fertilizerNotifications: v)) : null,
                    ),
                    const Divider(height: 1),
                    SwitchListTile(
                      title: const Text('Harvest alerts'),
                      value: s.harvestNotifications,
                      onChanged: s.notificationsEnabled ? (v) => state.updateSettings(s.copyWith(harvestNotifications: v)) : null,
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 16),

              const Text('WEATHER CITY', style: TextStyle(fontSize: 10.5, fontWeight: FontWeight.w800, color: Colors.grey, letterSpacing: 1.2)),
              const SizedBox(height: 6),
              Card(
                child: Padding(
                  padding: const EdgeInsets.all(12),
                  child: Wrap(
                    spacing: 8,
                    runSpacing: 6,
                    children: [
                      for (final city in SampleData.cities)
                        ChoiceChip(
                          label: Text(city.name.split(',').first),
                          selected: s.weatherCity == city.name,
                          onSelected: (_) => state.updateSettings(
                            s.copyWith(weatherCity: city.name, weatherLat: city.lat, weatherLon: city.lon),
                          ),
                        ),
                    ],
                  ),
                ),
              ),
              const SizedBox(height: 16),

              const Text('APP INFORMATION', style: TextStyle(fontSize: 10.5, fontWeight: FontWeight.w800, color: Colors.grey, letterSpacing: 1.2)),
              const SizedBox(height: 6),
              Card(
                child: Column(
                  children: [
                    const ListTile(dense: true, title: Text('Application'), trailing: Text('Crop Growth Diary')),
                    const ListTile(dense: true, title: Text('Version'), trailing: Text('1.0.0')),
                    const ListTile(dense: true, title: Text('Framework'), trailing: Text('Flutter 3.50 · Dart 3.14')),
                    const ListTile(dense: true, title: Text('Weather API'), trailing: Text('Open-Meteo')),
                    Padding(
                      padding: const EdgeInsets.all(12),
                      child: OutlinedButton.icon(
                        style: OutlinedButton.styleFrom(
                          foregroundColor: Theme.of(context).colorScheme.error,
                          minimumSize: const Size.fromHeight(44),
                        ),
                        onPressed: () async {
                          final ok = await showConfirmDialog(
                            context,
                            title: 'Restore sample data?',
                            message: 'This replaces your current crops, observations, notes, and reminders with starter farm data.',
                            confirmLabel: 'Restore',
                          );
                          if (ok) await state.resetSampleData();
                        },
                        icon: const Icon(Icons.restore),
                        label: const Text('Restore sample farm data'),
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
        );
      },
    );
  }
}
