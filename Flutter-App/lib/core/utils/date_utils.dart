class FarmDateUtils {
  static const _months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ];

  static const _monthsLong = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  static String toIso(DateTime date) {
    final y = date.year.toString().padLeft(4, '0');
    final m = date.month.toString().padLeft(2, '0');
    final d = date.day.toString().padLeft(2, '0');
    return '$y-$m-$d';
  }

  static String todayIso() => toIso(DateTime.now());

  static DateTime parseIso(String iso) {
    final parsed = DateTime.tryParse(iso);
    if (parsed != null) return DateTime(parsed.year, parsed.month, parsed.day);
    final now = DateTime.now();
    return DateTime(now.year, now.month, now.day);
  }

  static String addDays(String iso, int days) {
    final d = parseIso(iso).add(Duration(days: days));
    return toIso(d);
  }

  static int daysSince(String iso) {
    final now = DateTime.now();
    final today = DateTime(now.year, now.month, now.day);
    final diff = today.difference(parseIso(iso)).inDays;
    return diff < 0 ? 0 : diff;
  }

  static int daysUntil(String iso) {
    final now = DateTime.now();
    final today = DateTime(now.year, now.month, now.day);
    return parseIso(iso).difference(today).inDays;
  }

  static String formatShort(String iso) {
    final d = parseIso(iso);
    return '${_months[d.month - 1]} ${d.day}, ${d.year}';
  }

  static String formatMonthYear(int year, int month) {
    return '${_monthsLong[month - 1]} $year';
  }

  static String formatRelative(String iso) {
    final now = DateTime.now();
    final today = DateTime(now.year, now.month, now.day);
    final diff = today.difference(parseIso(iso)).inDays;
    if (diff == 0) return 'Today';
    if (diff == 1) return 'Yesterday';
    if (diff == -1) return 'Tomorrow';
    if (diff > 1 && diff < 14) return '$diff days ago';
    if (diff < -1 && diff > -14) return 'In ${diff.abs()} days';
    return formatShort(iso);
  }

  static String formatTime12h(String hhmm) {
    final parts = hhmm.split(':');
    final h = int.tryParse(parts.isNotEmpty ? parts[0] : '7') ?? 7;
    final m = int.tryParse(parts.length > 1 ? parts[1] : '0') ?? 0;
    final suffix = h >= 12 ? 'PM' : 'AM';
    final h12 = h % 12 == 0 ? 12 : h % 12;
    return '$h12:${m.toString().padLeft(2, '0')} $suffix';
  }

  static List<String?> buildMonthGrid(int year, int month) {
    final first = DateTime(year, month, 1);
    final daysInMonth = DateTime(year, month + 1, 0).day;
    final leadingBlanks = first.weekday % 7; // Sunday = 0
    final cells = <String?>[];
    for (var i = 0; i < leadingBlanks; i++) {
      cells.add(null);
    }
    for (var day = 1; day <= daysInMonth; day++) {
      cells.add(toIso(DateTime(year, month, day)));
    }
    while (cells.length % 7 != 0) {
      cells.add(null);
    }
    return cells;
  }

  static const List<({String name, String category, int durationDays})> presets = [
    (name: 'Tomatoes', category: 'Vegetable', durationDays: 75),
    (name: 'Spinach', category: 'Vegetable', durationDays: 45),
    (name: 'Sweet corn', category: 'Grain', durationDays: 85),
    (name: 'Wheat', category: 'Grain', durationDays: 120),
    (name: 'Rice (Paddy)', category: 'Grain', durationDays: 130),
    (name: 'Carrots', category: 'Vegetable', durationDays: 70),
    (name: 'Chili pepper', category: 'Vegetable', durationDays: 90),
    (name: 'Green beans', category: 'Pulse', durationDays: 60),
    (name: 'Basil', category: 'Herb', durationDays: 50),
    (name: 'Marigold', category: 'Flower', durationDays: 65),
  ];
}
