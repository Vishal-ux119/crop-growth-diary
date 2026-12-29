import '../../core/theme/app_theme.dart';
import '../../core/utils/date_utils.dart';

class Crop {
  Crop({
    required this.id,
    required this.name,
    required this.variety,
    required this.category,
    required this.plantingDate,
    required this.durationDays,
    required this.location,
    required this.description,
    required this.stage,
    this.photoBase64,
    required this.createdAt,
    required this.updatedAt,
  });

  final String id;
  final String name;
  final String variety;
  final CropCategory category;
  final String plantingDate;
  final int durationDays;
  final String location;
  final String description;
  final GrowthStage stage;
  final String? photoBase64;
  final String createdAt;
  final String updatedAt;

  String get estimatedHarvestDate => FarmDateUtils.addDays(plantingDate, durationDays);

  Crop copyWith({
    String? name,
    String? variety,
    CropCategory? category,
    String? plantingDate,
    int? durationDays,
    String? location,
    String? description,
    GrowthStage? stage,
    String? photoBase64,
    bool clearPhoto = false,
    String? updatedAt,
  }) {
    return Crop(
      id: id,
      name: name ?? this.name,
      variety: variety ?? this.variety,
      category: category ?? this.category,
      plantingDate: plantingDate ?? this.plantingDate,
      durationDays: durationDays ?? this.durationDays,
      location: location ?? this.location,
      description: description ?? this.description,
      stage: stage ?? this.stage,
      photoBase64: clearPhoto ? null : (photoBase64 ?? this.photoBase64),
      createdAt: createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'name': name,
        'variety': variety,
        'category': category.name,
        'plantingDate': plantingDate,
        'durationDays': durationDays,
        'location': location,
        'description': description,
        'stage': stage.name,
        'photoBase64': photoBase64,
        'createdAt': createdAt,
        'updatedAt': updatedAt,
      };

  factory Crop.fromJson(Map<String, dynamic> json) => Crop(
        id: json['id'] as String,
        name: json['name'] as String,
        variety: (json['variety'] as String?) ?? '',
        category: CropCategory.fromName(json['category'] as String?),
        plantingDate: json['plantingDate'] as String,
        durationDays: (json['durationDays'] as num?)?.toInt() ?? 75,
        location: (json['location'] as String?) ?? '',
        description: (json['description'] as String?) ?? '',
        stage: GrowthStage.fromName(json['stage'] as String?),
        photoBase64: json['photoBase64'] as String?,
        createdAt: (json['createdAt'] as String?) ?? DateTime.now().toIso8601String(),
        updatedAt: (json['updatedAt'] as String?) ?? DateTime.now().toIso8601String(),
      );
}

class Observation {
  Observation({
    required this.id,
    required this.cropId,
    required this.date,
    required this.title,
    required this.description,
    required this.stage,
    required this.healthStatus,
    this.heightCm,
    this.photoBase64,
    required this.createdAt,
  });

  final String id;
  final String cropId;
  final String date;
  final String title;
  final String description;
  final GrowthStage stage;
  final String healthStatus;
  final double? heightCm;
  final String? photoBase64;
  final String createdAt;

  Map<String, dynamic> toJson() => {
        'id': id,
        'cropId': cropId,
        'date': date,
        'title': title,
        'description': description,
        'stage': stage.name,
        'healthStatus': healthStatus,
        'heightCm': heightCm,
        'photoBase64': photoBase64,
        'createdAt': createdAt,
      };

  factory Observation.fromJson(Map<String, dynamic> json) => Observation(
        id: json['id'] as String,
        cropId: json['cropId'] as String,
        date: json['date'] as String,
        title: json['title'] as String,
        description: (json['description'] as String?) ?? '',
        stage: GrowthStage.fromName(json['stage'] as String?),
        healthStatus: (json['healthStatus'] as String?) ?? 'Good',
        heightCm: (json['heightCm'] as num?)?.toDouble(),
        photoBase64: json['photoBase64'] as String?,
        createdAt: (json['createdAt'] as String?) ?? DateTime.now().toIso8601String(),
      );
}

class CropNote {
  CropNote({
    required this.id,
    required this.cropId,
    required this.date,
    required this.content,
    required this.createdAt,
  });

  final String id;
  final String cropId;
  final String date;
  final String content;
  final String createdAt;

  Map<String, dynamic> toJson() => {
        'id': id,
        'cropId': cropId,
        'date': date,
        'content': content,
        'createdAt': createdAt,
      };

  factory CropNote.fromJson(Map<String, dynamic> json) => CropNote(
        id: json['id'] as String,
        cropId: json['cropId'] as String,
        date: json['date'] as String,
        content: json['content'] as String,
        createdAt: (json['createdAt'] as String?) ?? DateTime.now().toIso8601String(),
      );
}

class Reminder {
  Reminder({
    required this.id,
    required this.cropId,
    required this.kind,
    required this.title,
    required this.date,
    required this.time,
    required this.recurrence,
    this.enabled = true,
    this.completed = false,
    this.notes,
    required this.createdAt,
  });

  final String id;
  final String cropId;
  final ReminderKind kind;
  final String title;
  final String date;
  final String time; // HH:mm
  final String recurrence; // once, daily, weekly, biweekly
  final bool enabled;
  final bool completed;
  final String? notes;
  final String createdAt;

  Reminder copyWith({bool? enabled, bool? completed}) => Reminder(
        id: id,
        cropId: cropId,
        kind: kind,
        title: title,
        date: date,
        time: time,
        recurrence: recurrence,
        enabled: enabled ?? this.enabled,
        completed: completed ?? this.completed,
        notes: notes,
        createdAt: createdAt,
      );

  Map<String, dynamic> toJson() => {
        'id': id,
        'cropId': cropId,
        'kind': kind.name,
        'title': title,
        'date': date,
        'time': time,
        'recurrence': recurrence,
        'enabled': enabled,
        'completed': completed,
        'notes': notes,
        'createdAt': createdAt,
      };

  factory Reminder.fromJson(Map<String, dynamic> json) => Reminder(
        id: json['id'] as String,
        cropId: json['cropId'] as String,
        kind: ReminderKind.fromName(json['kind'] as String?),
        title: json['title'] as String,
        date: json['date'] as String,
        time: (json['time'] as String?) ?? '06:30',
        recurrence: (json['recurrence'] as String?) ?? 'once',
        enabled: (json['enabled'] as bool?) ?? true,
        completed: (json['completed'] as bool?) ?? false,
        notes: json['notes'] as String?,
        createdAt: (json['createdAt'] as String?) ?? DateTime.now().toIso8601String(),
      );
}

class UserAccount {
  UserAccount({
    required this.id,
    required this.name,
    required this.email,
    required this.passwordHash,
    required this.farmName,
    required this.location,
    required this.joinedDate,
    this.avatarBase64,
  });

  final String id;
  final String name;
  final String email;
  final String passwordHash;
  final String farmName;
  final String location;
  final String joinedDate;
  final String? avatarBase64;

  UserAccount copyWith({
    String? name,
    String? email,
    String? farmName,
    String? location,
    String? avatarBase64,
  }) =>
      UserAccount(
        id: id,
        name: name ?? this.name,
        email: email ?? this.email,
        passwordHash: passwordHash,
        farmName: farmName ?? this.farmName,
        location: location ?? this.location,
        joinedDate: joinedDate,
        avatarBase64: avatarBase64 ?? this.avatarBase64,
      );

  Map<String, dynamic> toJson() => {
        'id': id,
        'name': name,
        'email': email,
        'passwordHash': passwordHash,
        'farmName': farmName,
        'location': location,
        'joinedDate': joinedDate,
        'avatarBase64': avatarBase64,
      };

  factory UserAccount.fromJson(Map<String, dynamic> json) => UserAccount(
        id: json['id'] as String,
        name: json['name'] as String,
        email: json['email'] as String,
        passwordHash: json['passwordHash'] as String,
        farmName: (json['farmName'] as String?) ?? 'Greenfield Farm',
        location: (json['location'] as String?) ?? 'Karnataka, India',
        joinedDate: (json['joinedDate'] as String?) ?? FarmDateUtils.todayIso(),
        avatarBase64: json['avatarBase64'] as String?,
      );
}

class AppSettings {
  const AppSettings({
    this.darkMode = false,
    this.language = 'en',
    this.notificationsEnabled = true,
    this.wateringNotifications = true,
    this.fertilizerNotifications = true,
    this.harvestNotifications = true,
    this.weatherCity = 'Bengaluru, Karnataka',
    this.weatherLat = 12.9716,
    this.weatherLon = 77.5946,
  });

  final bool darkMode;
  final String language;
  final bool notificationsEnabled;
  final bool wateringNotifications;
  final bool fertilizerNotifications;
  final bool harvestNotifications;
  final String weatherCity;
  final double weatherLat;
  final double weatherLon;

  AppSettings copyWith({
    bool? darkMode,
    String? language,
    bool? notificationsEnabled,
    bool? wateringNotifications,
    bool? fertilizerNotifications,
    bool? harvestNotifications,
    String? weatherCity,
    double? weatherLat,
    double? weatherLon,
  }) =>
      AppSettings(
        darkMode: darkMode ?? this.darkMode,
        language: language ?? this.language,
        notificationsEnabled: notificationsEnabled ?? this.notificationsEnabled,
        wateringNotifications: wateringNotifications ?? this.wateringNotifications,
        fertilizerNotifications: fertilizerNotifications ?? this.fertilizerNotifications,
        harvestNotifications: harvestNotifications ?? this.harvestNotifications,
        weatherCity: weatherCity ?? this.weatherCity,
        weatherLat: weatherLat ?? this.weatherLat,
        weatherLon: weatherLon ?? this.weatherLon,
      );

  Map<String, dynamic> toJson() => {
        'darkMode': darkMode,
        'language': language,
        'notificationsEnabled': notificationsEnabled,
        'wateringNotifications': wateringNotifications,
        'fertilizerNotifications': fertilizerNotifications,
        'harvestNotifications': harvestNotifications,
        'weatherCity': weatherCity,
        'weatherLat': weatherLat,
        'weatherLon': weatherLon,
      };

  factory AppSettings.fromJson(Map<String, dynamic> json) => AppSettings(
        darkMode: (json['darkMode'] as bool?) ?? false,
        language: (json['language'] as String?) ?? 'en',
        notificationsEnabled: (json['notificationsEnabled'] as bool?) ?? true,
        wateringNotifications: (json['wateringNotifications'] as bool?) ?? true,
        fertilizerNotifications: (json['fertilizerNotifications'] as bool?) ?? true,
        harvestNotifications: (json['harvestNotifications'] as bool?) ?? true,
        weatherCity: (json['weatherCity'] as String?) ?? 'Bengaluru, Karnataka',
        weatherLat: (json['weatherLat'] as num?)?.toDouble() ?? 12.9716,
        weatherLon: (json['weatherLon'] as num?)?.toDouble() ?? 77.5946,
      );
}

class WeatherData {
  const WeatherData({
    required this.temperatureC,
    required this.humidityPercent,
    required this.rainfallMm,
    required this.windKmh,
    required this.condition,
    required this.cityName,
    required this.isLive,
    required this.updatedAt,
  });

  final int temperatureC;
  final int humidityPercent;
  final double rainfallMm;
  final int windKmh;
  final String condition;
  final String cityName;
  final bool isLive;
  final String updatedAt;
}
