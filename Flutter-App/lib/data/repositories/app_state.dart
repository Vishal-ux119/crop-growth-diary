import 'package:flutter/material.dart';
import '../../core/i18n/app_strings.dart';
import '../../core/theme/app_theme.dart';
import '../../core/utils/date_utils.dart';
import '../../core/utils/validation.dart';
import '../../services/weather_service.dart';
import '../database/app_storage.dart';
import '../models/models.dart';
import '../seed/sample_data.dart';

class AppState extends ChangeNotifier {
  AppState({AppStorage? storage}) : _storage = storage ?? AppStorage();

  final AppStorage _storage;

  bool ready = false;
  bool showSplash = true;
  int currentTab = 0;

  List<UserAccount> _users = [];
  String? _activeUserId;
  List<Crop> crops = [];
  List<Observation> observations = [];
  List<CropNote> notes = [];
  List<Reminder> reminders = [];
  AppSettings settings = const AppSettings();

  WeatherData? weather;
  bool weatherLoading = false;

  UserAccount? get currentUser {
    if (_activeUserId == null) return null;
    for (final u in _users) {
      if (u.id == _activeUserId) return u;
    }
    return null;
  }

  String tr(String key) => AppStrings.tr(settings.language, key);

  Future<void> init() async {
    final snap = await _storage.load();
    _users = snap.users;
    _activeUserId = snap.activeUserId;
    crops = snap.crops;
    observations = snap.observations;
    notes = snap.notes;
    reminders = snap.reminders;
    settings = snap.settings;
    ready = true;
    notifyListeners();
    refreshWeather();
  }

  Future<void> _persist() async {
    await _storage.save(
      StorageSnapshot(
        users: _users,
        activeUserId: _activeUserId,
        crops: crops,
        observations: observations,
        notes: notes,
        reminders: reminders,
        settings: settings,
      ),
    );
  }

  void finishSplash() {
    showSplash = false;
    notifyListeners();
  }

  void setTab(int index) {
    currentTab = index;
    notifyListeners();
  }

  // --- Auth ---

  Future<String?> signIn(String email, String password) async {
    final normalized = email.trim().toLowerCase();
    final hash = Validators.hashPassword(password);
    for (final u in _users) {
      if (u.email.toLowerCase() == normalized && u.passwordHash == hash) {
        _activeUserId = u.id;
        currentTab = 0;
        await _persist();
        notifyListeners();
        return null;
      }
    }
    return 'Invalid email or password. Demo: alex@greenfield.farm / farm1234';
  }

  Future<String?> register({
    required String name,
    required String email,
    required String password,
    String farmName = 'Greenfield Farm',
    String location = 'Karnataka, India',
  }) async {
    final normalized = email.trim().toLowerCase();
    if (_users.any((u) => u.email.toLowerCase() == normalized)) {
      return 'An account with this email already exists.';
    }
    final user = UserAccount(
      id: 'user_${DateTime.now().millisecondsSinceEpoch}',
      name: name.trim(),
      email: normalized,
      passwordHash: Validators.hashPassword(password),
      farmName: farmName.trim().isEmpty ? 'My Farm' : farmName.trim(),
      location: location.trim().isEmpty ? 'India' : location.trim(),
      joinedDate: FarmDateUtils.todayIso(),
    );
    _users = [..._users, user];
    _activeUserId = user.id;
    currentTab = 0;
    await _persist();
    notifyListeners();
    return null;
  }

  Future<void> signOut() async {
    _activeUserId = null;
    await _persist();
    notifyListeners();
  }

  Future<void> updateProfile({
    String? name,
    String? email,
    String? farmName,
    String? location,
    String? avatarBase64,
  }) async {
    final user = currentUser;
    if (user == null) return;
    final updated = user.copyWith(
      name: name,
      email: email,
      farmName: farmName,
      location: location,
      avatarBase64: avatarBase64,
    );
    _users = _users.map((u) => u.id == user.id ? updated : u).toList();
    await _persist();
    notifyListeners();
  }

  // --- Crops ---

  Future<void> saveCrop(Crop crop) async {
    final idx = crops.indexWhere((c) => c.id == crop.id);
    if (idx >= 0) {
      crops = [...crops]..[idx] = crop;
    } else {
      crops = [crop, ...crops];
    }
    await _persist();
    notifyListeners();
  }

  Future<void> deleteCrop(String cropId) async {
    crops = crops.where((c) => c.id != cropId).toList();
    observations = observations.where((o) => o.cropId != cropId).toList();
    notes = notes.where((n) => n.cropId != cropId).toList();
    reminders = reminders.where((r) => r.cropId != cropId).toList();
    await _persist();
    notifyListeners();
  }

  Future<void> updateCropStage(String cropId, GrowthStage stage) async {
    crops = crops
        .map((c) => c.id == cropId ? c.copyWith(stage: stage, updatedAt: DateTime.now().toIso8601String()) : c)
        .toList();
    await _persist();
    notifyListeners();
  }

  // --- Observations ---

  Future<void> addObservation(Observation obs, {bool syncCropStage = true}) async {
    observations = [obs, ...observations]
      ..sort((a, b) => b.date.compareTo(a.date));
    if (syncCropStage) {
      crops = crops
          .map((c) => c.id == obs.cropId ? c.copyWith(stage: obs.stage, updatedAt: DateTime.now().toIso8601String()) : c)
          .toList();
    }
    await _persist();
    notifyListeners();
  }

  Future<void> deleteObservation(String id) async {
    observations = observations.where((o) => o.id != id).toList();
    await _persist();
    notifyListeners();
  }

  // --- Notes ---

  Future<void> addNote(String cropId, String content, {String? date}) async {
    final note = CropNote(
      id: 'note_${DateTime.now().millisecondsSinceEpoch}',
      cropId: cropId,
      date: date ?? FarmDateUtils.todayIso(),
      content: content.trim(),
      createdAt: DateTime.now().toIso8601String(),
    );
    notes = [note, ...notes];
    await _persist();
    notifyListeners();
  }

  Future<void> deleteNote(String id) async {
    notes = notes.where((n) => n.id != id).toList();
    await _persist();
    notifyListeners();
  }

  // --- Reminders ---

  Future<void> saveReminder(Reminder reminder) async {
    final idx = reminders.indexWhere((r) => r.id == reminder.id);
    if (idx >= 0) {
      reminders = [...reminders]..[idx] = reminder;
    } else {
      reminders = [...reminders, reminder];
    }
    reminders.sort((a, b) {
      final d = a.date.compareTo(b.date);
      return d != 0 ? d : a.time.compareTo(b.time);
    });
    await _persist();
    notifyListeners();
  }

  Future<void> toggleReminder(String id) async {
    reminders = reminders.map((r) => r.id == id ? r.copyWith(enabled: !r.enabled) : r).toList();
    await _persist();
    notifyListeners();
  }

  Future<void> completeReminder(String id) async {
    reminders = reminders.map((r) => r.id == id ? r.copyWith(completed: !r.completed) : r).toList();
    await _persist();
    notifyListeners();
  }

  Future<void> deleteReminder(String id) async {
    reminders = reminders.where((r) => r.id != id).toList();
    await _persist();
    notifyListeners();
  }

  // --- Settings & Weather ---

  Future<void> updateSettings(AppSettings next) async {
    final locChanged = next.weatherLat != settings.weatherLat || next.weatherLon != settings.weatherLon;
    settings = next;
    await _persist();
    notifyListeners();
    if (locChanged) {
      await refreshWeather();
    }
  }

  Future<void> refreshWeather() async {
    weatherLoading = true;
    notifyListeners();
    weather = await WeatherService.fetch(
      settings.weatherLat,
      settings.weatherLon,
      settings.weatherCity,
    );
    weatherLoading = false;
    notifyListeners();
  }

  Future<void> resetSampleData() async {
    crops = SampleData.crops();
    observations = SampleData.observations();
    notes = SampleData.notes();
    reminders = SampleData.reminders();
    await _persist();
    notifyListeners();
  }
}
