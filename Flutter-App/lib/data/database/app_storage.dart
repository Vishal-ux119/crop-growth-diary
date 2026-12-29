import 'dart:convert';
import 'package:shared_preferences/shared_preferences.dart';
import '../models/models.dart';
import '../seed/sample_data.dart';

class StorageSnapshot {
  StorageSnapshot({
    required this.users,
    required this.activeUserId,
    required this.crops,
    required this.observations,
    required this.notes,
    required this.reminders,
    required this.settings,
  });

  final List<UserAccount> users;
  final String? activeUserId;
  final List<Crop> crops;
  final List<Observation> observations;
  final List<CropNote> notes;
  final List<Reminder> reminders;
  final AppSettings settings;
}

class AppStorage {
  static const _key = 'crop_growth_diary_flutter_v1';

  Future<StorageSnapshot> load() async {
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getString(_key);
    if (raw != null && raw.isNotEmpty) {
      try {
        final map = jsonDecode(raw) as Map<String, dynamic>;
        final users = ((map['users'] as List?) ?? [])
            .map((e) => UserAccount.fromJson(e as Map<String, dynamic>))
            .toList();
        return StorageSnapshot(
          users: users.isEmpty ? [SampleData.demoUser()] : users,
          activeUserId: map['activeUserId'] as String?,
          crops: ((map['crops'] as List?) ?? [])
              .map((e) => Crop.fromJson(e as Map<String, dynamic>))
              .toList(),
          observations: ((map['observations'] as List?) ?? [])
              .map((e) => Observation.fromJson(e as Map<String, dynamic>))
              .toList(),
          notes: ((map['notes'] as List?) ?? [])
              .map((e) => CropNote.fromJson(e as Map<String, dynamic>))
              .toList(),
          reminders: ((map['reminders'] as List?) ?? [])
              .map((e) => Reminder.fromJson(e as Map<String, dynamic>))
              .toList(),
          settings: map['settings'] != null
              ? AppSettings.fromJson(map['settings'] as Map<String, dynamic>)
              : const AppSettings(),
        );
      } catch (_) {
        // Fall through to re-seed
      }
    }

    final initial = StorageSnapshot(
      users: [SampleData.demoUser()],
      activeUserId: null,
      crops: SampleData.crops(),
      observations: SampleData.observations(),
      notes: SampleData.notes(),
      reminders: SampleData.reminders(),
      settings: const AppSettings(),
    );
    await save(initial);
    return initial;
  }

  Future<void> save(StorageSnapshot snapshot) async {
    final prefs = await SharedPreferences.getInstance();
    final payload = {
      'users': snapshot.users.map((e) => e.toJson()).toList(),
      'activeUserId': snapshot.activeUserId,
      'crops': snapshot.crops.map((e) => e.toJson()).toList(),
      'observations': snapshot.observations.map((e) => e.toJson()).toList(),
      'notes': snapshot.notes.map((e) => e.toJson()).toList(),
      'reminders': snapshot.reminders.map((e) => e.toJson()).toList(),
      'settings': snapshot.settings.toJson(),
    };
    await prefs.setString(_key, jsonEncode(payload));
  }
}
