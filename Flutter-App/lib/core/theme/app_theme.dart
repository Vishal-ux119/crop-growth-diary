import 'package:flutter/material.dart';

enum GrowthStage {
  seedling('Seedling', 0.16, Color(0xFF4F8A4B), Color(0xFFE8F3E6), Icons.eco_outlined, 'Young shoots emerging and establishing roots'),
  vegetative('Vegetative', 0.38, Color(0xFF2D6A42), Color(0xFFE3F1E8), Icons.grass, 'Stems and leaves growing vigorously'),
  flowering('Flowering', 0.62, Color(0xFFC25F41), Color(0xFFFBEBE6), Icons.local_florist, 'Buds and blossoms opening for pollination'),
  fruiting('Fruiting', 0.80, Color(0xFFB58024), Color(0xFFF9F0D8), Icons.spa, 'Fruits, pods, or grains filling and maturing'),
  harvesting('Harvesting', 0.94, Color(0xFF8E5B29), Color(0xFFF5EADE), Icons.agriculture, 'Ready to harvest at peak quality'),
  harvested('Harvested', 1.0, Color(0xFF5C7462), Color(0xFFE6ECE7), Icons.shopping_basket, 'Harvest complete for this season');

  const GrowthStage(this.label, this.progress, this.color, this.bg, this.icon, this.description);
  final String label;
  final double progress;
  final Color color;
  final Color bg;
  final IconData icon;
  final String description;

  static GrowthStage fromName(String? value) {
    return GrowthStage.values.firstWhere(
      (s) => s.name == value || s.label.toLowerCase() == value?.toLowerCase(),
      orElse: () => GrowthStage.seedling,
    );
  }
}

enum CropCategory {
  vegetable('Vegetable', Icons.eco, Color(0xFFC65E42), Color(0xFFF9E9E2)),
  fruit('Fruit', Icons.yard_outlined, Color(0xFFB44B5E), Color(0xFFF7E5E9)),
  grain('Grain', Icons.grain, Color(0xFFA9803D), Color(0xFFF4EBDD)),
  herb('Herb', Icons.spa_outlined, Color(0xFF3F7A4D), Color(0xFFE6F2E8)),
  pulse('Pulse', Icons.scatter_plot_outlined, Color(0xFF7D6A3B), Color(0xFFF1ECDD)),
  flower('Flower', Icons.local_florist_outlined, Color(0xFF9D5388), Color(0xFFF4E7F0));

  const CropCategory(this.label, this.icon, this.color, this.bg);
  final String label;
  final IconData icon;
  final Color color;
  final Color bg;

  static CropCategory fromName(String? value) {
    return CropCategory.values.firstWhere(
      (c) => c.name == value || c.label.toLowerCase() == value?.toLowerCase(),
      orElse: () => CropCategory.vegetable,
    );
  }
}

enum ReminderKind {
  watering('Watering', Icons.water_drop_outlined, Color(0xFF2B6E8C), Color(0xFFE3F2F8)),
  fertilizer('Fertilizer', Icons.science_outlined, Color(0xFF8A5B2C), Color(0xFFF6EADF)),
  harvest('Harvest', Icons.shopping_basket_outlined, Color(0xFF2D6A42), Color(0xFFE6F3E8));

  const ReminderKind(this.label, this.icon, this.color, this.bg);
  final String label;
  final IconData icon;
  final Color color;
  final Color bg;

  static ReminderKind fromName(String? value) {
    return ReminderKind.values.firstWhere(
      (r) => r.name == value || r.label.toLowerCase() == value?.toLowerCase(),
      orElse: () => ReminderKind.watering,
    );
  }
}

class AppColors {
  static const primary = Color(0xFF2D6A42);
  static const deepGreen = Color(0xFF214E32);
  static const lightBg = Color(0xFFF5F7F1);
  static const lightSurface = Color(0xFFFFFFFF);
  static const lightBorder = Color(0xFFE4EAE0);
  static const lightText = Color(0xFF1D2C21);
  static const lightMuted = Color(0xFF717E73);
  static const paleGreen = Color(0xFFEAF2E8);

  static const darkPrimary = Color(0xFF64B37A);
  static const darkBg = Color(0xFF111914);
  static const darkSurface = Color(0xFF1A241E);
  static const darkBorder = Color(0xFF2A382E);
  static const darkText = Color(0xFFECF3ED);
  static const darkMuted = Color(0xFF8DA090);
}

class AppTheme {
  static ThemeData light() {
    const scheme = ColorScheme.light(
      primary: AppColors.primary,
      onPrimary: Colors.white,
      primaryContainer: AppColors.paleGreen,
      onPrimaryContainer: AppColors.deepGreen,
      secondary: Color(0xFFB58024),
      surface: AppColors.lightSurface,
      onSurface: AppColors.lightText,
      outline: AppColors.lightBorder,
      error: Color(0xFFB64236),
    );
    return ThemeData(
      useMaterial3: true,
      colorScheme: scheme,
      scaffoldBackgroundColor: AppColors.lightBg,
      appBarTheme: const AppBarTheme(
        backgroundColor: AppColors.lightBg,
        foregroundColor: AppColors.lightText,
        elevation: 0,
        scrolledUnderElevation: 0,
        centerTitle: true,
      ),
      cardTheme: CardThemeData(
        color: AppColors.lightSurface,
        elevation: 0,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(18),
          side: const BorderSide(color: AppColors.lightBorder),
        ),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: Colors.white,
        contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 14),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: const BorderSide(color: AppColors.lightBorder),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: const BorderSide(color: AppColors.lightBorder),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: const BorderSide(color: AppColors.primary, width: 1.5),
        ),
      ),
      navigationBarTheme: NavigationBarThemeData(
        backgroundColor: Colors.white,
        indicatorColor: AppColors.paleGreen,
        labelTextStyle: WidgetStateProperty.resolveWith(
          (states) => TextStyle(
            fontSize: 11,
            fontWeight: states.contains(WidgetState.selected) ? FontWeight.w700 : FontWeight.w500,
            color: states.contains(WidgetState.selected) ? AppColors.primary : AppColors.lightMuted,
          ),
        ),
      ),
    );
  }

  static ThemeData dark() {
    const scheme = ColorScheme.dark(
      primary: AppColors.darkPrimary,
      onPrimary: Color(0xFF0E2616),
      primaryContainer: Color(0xFF223929),
      onPrimaryContainer: Color(0xFFD5EEDB),
      secondary: Color(0xFFE4BC62),
      surface: AppColors.darkSurface,
      onSurface: AppColors.darkText,
      outline: AppColors.darkBorder,
      error: Color(0xFFEF7C70),
    );
    return ThemeData(
      useMaterial3: true,
      colorScheme: scheme,
      scaffoldBackgroundColor: AppColors.darkBg,
      appBarTheme: const AppBarTheme(
        backgroundColor: AppColors.darkBg,
        foregroundColor: AppColors.darkText,
        elevation: 0,
        scrolledUnderElevation: 0,
        centerTitle: true,
      ),
      cardTheme: CardThemeData(
        color: AppColors.darkSurface,
        elevation: 0,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(18),
          side: const BorderSide(color: AppColors.darkBorder),
        ),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: const Color(0xFF162019),
        contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 14),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: const BorderSide(color: AppColors.darkBorder),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: const BorderSide(color: AppColors.darkBorder),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: const BorderSide(color: AppColors.darkPrimary, width: 1.5),
        ),
      ),
      navigationBarTheme: NavigationBarThemeData(
        backgroundColor: const Color(0xFF162019),
        indicatorColor: const Color(0xFF223929),
        labelTextStyle: WidgetStateProperty.resolveWith(
          (states) => TextStyle(
            fontSize: 11,
            fontWeight: states.contains(WidgetState.selected) ? FontWeight.w700 : FontWeight.w500,
            color: states.contains(WidgetState.selected) ? AppColors.darkPrimary : AppColors.darkMuted,
          ),
        ),
      ),
    );
  }
}
