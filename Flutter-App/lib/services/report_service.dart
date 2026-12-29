import '../core/utils/date_utils.dart';
import '../data/models/models.dart';

class ReportService {
  static String buildSummary({
    required String title,
    required UserAccount? user,
    required List<Crop> crops,
    required List<Observation> observations,
    required List<CropNote> notes,
    required List<Reminder> reminders,
  }) {
    final buf = StringBuffer();
    buf.writeln('=== $title ===');
    buf.writeln('Farm: ${user?.farmName ?? 'Greenfield Farm'}');
    buf.writeln('Grower: ${user?.name ?? 'Farmer'}');
    buf.writeln('Generated: ${FarmDateUtils.formatShort(FarmDateUtils.todayIso())}');
    buf.writeln();

    final growing = crops.where((c) => c.stage.name != 'harvested').length;
    final harvested = crops.length - growing;
    buf.writeln('Summary: ${crops.length} crops | $growing growing | $harvested harvested');
    buf.writeln();

    for (final crop in crops) {
      final cObs = observations.where((o) => o.cropId == crop.id).toList()
        ..sort((a, b) => b.date.compareTo(a.date));
      final cNotes = notes.where((n) => n.cropId == crop.id).toList();
      final cRem = reminders.where((r) => r.cropId == crop.id && r.enabled).toList();

      buf.writeln('--- ${crop.name}${crop.variety.isNotEmpty ? ' (${crop.variety})' : ''} ---');
      buf.writeln('Category: ${crop.category.label} | Location: ${crop.location}');
      buf.writeln('Stage: ${crop.stage.label} (${(crop.stage.progress * 100).round()}%)');
      buf.writeln(
        'Planted: ${FarmDateUtils.formatShort(crop.plantingDate)} | '
        'Est. Harvest: ${FarmDateUtils.formatShort(crop.estimatedHarvestDate)} (${crop.durationDays} days)',
      );
      if (crop.description.isNotEmpty) buf.writeln('About: ${crop.description}');

      if (cObs.isNotEmpty) {
        buf.writeln('Observations (${cObs.length}):');
        for (final o in cObs) {
          final h = o.heightCm != null ? ', ${o.heightCm!.toStringAsFixed(0)} cm' : '';
          buf.writeln('  • ${FarmDateUtils.formatShort(o.date)} — ${o.title} [${o.stage.label}, ${o.healthStatus}$h]');
          if (o.description.isNotEmpty) buf.writeln('    ${o.description}');
        }
      }
      if (cNotes.isNotEmpty) {
        buf.writeln('Growth Notes (${cNotes.length}):');
        for (final n in cNotes) {
          buf.writeln('  • ${FarmDateUtils.formatShort(n.date)}: ${n.content}');
        }
      }
      if (cRem.isNotEmpty) {
        buf.writeln('Active Reminders (${cRem.length}):');
        for (final r in cRem) {
          buf.writeln('  • ${r.kind.label}: ${r.title} (${FarmDateUtils.formatTime12h(r.time)}, ${r.recurrence})');
        }
      }
      buf.writeln();
    }
    return buf.toString();
  }
}
