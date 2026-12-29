import '../../core/theme/app_theme.dart';
import '../../core/utils/date_utils.dart';
import '../../core/utils/validation.dart';
import '../models/models.dart';

class SampleData {
  static const List<({String name, double lat, double lon})> cities = [
    (name: 'Bengaluru, Karnataka', lat: 12.9716, lon: 77.5946),
    (name: 'Mysuru, Karnataka', lat: 12.2958, lon: 76.6394),
    (name: 'Pune, Maharashtra', lat: 18.5204, lon: 73.8567),
    (name: 'Nashik, Maharashtra', lat: 19.9975, lon: 73.7898),
    (name: 'Ludhiana, Punjab', lat: 30.9010, lon: 75.8573),
    (name: 'Coimbatore, Tamil Nadu', lat: 11.0168, lon: 76.9558),
    (name: 'Hyderabad, Telangana', lat: 17.3850, lon: 78.4867),
  ];

  static UserAccount demoUser() => UserAccount(
        id: 'default-farmer',
        name: 'Alex Morgan',
        email: 'alex@greenfield.farm',
        passwordHash: Validators.hashPassword('farm1234'),
        farmName: 'Greenfield Farm',
        location: 'Karnataka, India',
        joinedDate: FarmDateUtils.addDays(FarmDateUtils.todayIso(), -140),
      );

  static List<Crop> crops() {
    final today = FarmDateUtils.todayIso();
    final now = DateTime.now().toIso8601String();
    return [
      Crop(
        id: 'crop-tomatoes',
        name: 'Tomatoes',
        variety: 'Roma',
        category: CropCategory.vegetable,
        plantingDate: FarmDateUtils.addDays(today, -42),
        durationDays: 75,
        location: 'North field',
        description: 'Organic drip-irrigated Roma tomatoes trellised along east-facing raised beds.',
        stage: GrowthStage.flowering,
        createdAt: now,
        updatedAt: now,
      ),
      Crop(
        id: 'crop-spinach',
        name: 'Spinach',
        variety: 'Baby leaf',
        category: CropCategory.vegetable,
        plantingDate: FarmDateUtils.addDays(today, -18),
        durationDays: 45,
        location: 'Kitchen plot',
        description: 'Fast-growing leafy greens sown under partial morning shade with compost mulch.',
        stage: GrowthStage.vegetative,
        createdAt: now,
        updatedAt: now,
      ),
      Crop(
        id: 'crop-corn',
        name: 'Sweet corn',
        variety: 'Golden Bantam',
        category: CropCategory.grain,
        plantingDate: FarmDateUtils.addDays(today, -62),
        durationDays: 85,
        location: 'East field',
        description: 'Block-planted sweet corn for strong wind pollination and full cob development.',
        stage: GrowthStage.fruiting,
        createdAt: now,
        updatedAt: now,
      ),
      Crop(
        id: 'crop-marigold',
        name: 'Marigold',
        variety: 'African Orange',
        category: CropCategory.flower,
        plantingDate: FarmDateUtils.addDays(today, -12),
        durationDays: 65,
        location: 'Border strip',
        description: 'Companion border crop planted to attract pollinators and deter nematodes.',
        stage: GrowthStage.seedling,
        createdAt: now,
        updatedAt: now,
      ),
      Crop(
        id: 'crop-wheat',
        name: 'Wheat',
        variety: 'Emmer',
        category: CropCategory.grain,
        plantingDate: FarmDateUtils.addDays(today, -124),
        durationDays: 120,
        location: 'West field',
        description: 'Heritage Emmer wheat harvested dry and stored in breathable burlap sacks.',
        stage: GrowthStage.harvested,
        createdAt: now,
        updatedAt: now,
      ),
    ];
  }

  static List<Observation> observations() {
    final today = FarmDateUtils.todayIso();
    final now = DateTime.now().toIso8601String();
    return [
      Observation(
        id: 'obs-1',
        cropId: 'crop-tomatoes',
        date: today,
        title: 'First yellow flower clusters open',
        description: 'Healthy blossoms appearing across rows 1 and 2. Tapped stakes gently to assist pollination.',
        stage: GrowthStage.flowering,
        healthStatus: 'Thriving',
        heightCm: 58,
        createdAt: now,
      ),
      Observation(
        id: 'obs-2',
        cropId: 'crop-tomatoes',
        date: FarmDateUtils.addDays(today, -14),
        title: 'Tied lower stems to trellis',
        description: 'Pruned bottom suckers to improve airflow and secured main stems with soft jute twine.',
        stage: GrowthStage.vegetative,
        healthStatus: 'Good',
        heightCm: 41,
        createdAt: now,
      ),
      Observation(
        id: 'obs-3',
        cropId: 'crop-spinach',
        date: FarmDateUtils.addDays(today, -1),
        title: 'Dense tender leaves forming',
        description: 'Deep green rosettes filling out nicely after morning watering. No pests spotted.',
        stage: GrowthStage.vegetative,
        healthStatus: 'Thriving',
        heightCm: 14,
        createdAt: now,
      ),
      Observation(
        id: 'obs-4',
        cropId: 'crop-corn',
        date: FarmDateUtils.addDays(today, -2),
        title: 'Cobs swelling with fresh silk',
        description: 'Ears are firmly attached and silk tips are starting to bronze.',
        stage: GrowthStage.fruiting,
        healthStatus: 'Good',
        heightCm: 162,
        createdAt: now,
      ),
      Observation(
        id: 'obs-5',
        cropId: 'crop-wheat',
        date: FarmDateUtils.addDays(today, -4),
        title: 'Harvest complete — 68 kg grain',
        description: 'Heads snapped cleanly in cool morning air. Moisture ideal for storage.',
        stage: GrowthStage.harvested,
        healthStatus: 'Thriving',
        heightCm: 108,
        createdAt: now,
      ),
    ];
  }

  static List<CropNote> notes() {
    final today = FarmDateUtils.todayIso();
    final now = DateTime.now().toIso8601String();
    return [
      CropNote(
        id: 'note-1',
        cropId: 'crop-tomatoes',
        date: FarmDateUtils.addDays(today, -2),
        content: 'Add crushed eggshell or calcium-rich compost around base next week to prevent blossom-end rot.',
        createdAt: now,
      ),
      CropNote(
        id: 'note-2',
        cropId: 'crop-spinach',
        date: FarmDateUtils.addDays(today, -5),
        content: 'Harvest outer leaves first so the inner crown keeps producing for an extra 2 weeks.',
        createdAt: now,
      ),
    ];
  }

  static List<Reminder> reminders() {
    final today = FarmDateUtils.todayIso();
    final now = DateTime.now().toIso8601String();
    return [
      Reminder(
        id: 'rem-1',
        cropId: 'crop-tomatoes',
        kind: ReminderKind.watering,
        title: 'Deep root watering — Tomatoes',
        date: today,
        time: '06:30',
        recurrence: 'daily',
        notes: 'Keep leaves dry; aim drip line at soil base.',
        createdAt: now,
      ),
      Reminder(
        id: 'rem-2',
        cropId: 'crop-corn',
        kind: ReminderKind.fertilizer,
        title: 'Apply organic vermicompost top-dress',
        date: FarmDateUtils.addDays(today, 2),
        time: '08:00',
        recurrence: 'biweekly',
        notes: 'Side-dress along row edges and water gently.',
        createdAt: now,
      ),
      Reminder(
        id: 'rem-3',
        cropId: 'crop-corn',
        kind: ReminderKind.harvest,
        title: 'Estimated Sweet corn harvest window',
        date: FarmDateUtils.addDays(today, 23),
        time: '07:30',
        recurrence: 'once',
        notes: 'Check kernel milk stage before picking cobs.',
        createdAt: now,
      ),
    ];
  }
}
