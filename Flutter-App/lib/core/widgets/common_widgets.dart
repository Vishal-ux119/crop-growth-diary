import 'dart:convert';
import 'package:flutter/material.dart';
import '../../data/models/models.dart';
import '../../data/repositories/app_state.dart';
import '../theme/app_theme.dart';
import '../utils/date_utils.dart';

Widget buildBase64OrIcon({
  required String? base64Data,
  required IconData fallbackIcon,
  required Color iconColor,
  required Color bgColor,
  double size = 52,
  double radius = 15,
}) {
  if (base64Data != null && base64Data.isNotEmpty) {
    try {
      final bytes = base64Decode(base64Data);
      return ClipRRect(
        borderRadius: BorderRadius.circular(radius),
        child: Image.memory(
          bytes,
          width: size,
          height: size,
          fit: BoxFit.cover,
        ),
      );
    } catch (_) {
      // Fall back to icon
    }
  }
  return Container(
    width: size,
    height: size,
    decoration: BoxDecoration(
      color: bgColor,
      borderRadius: BorderRadius.circular(radius),
    ),
    child: Icon(fallbackIcon, color: iconColor, size: size * 0.48),
  );
}

class StatCard extends StatelessWidget {
  const StatCard({
    super.key,
    required this.icon,
    required this.label,
    required this.value,
    required this.tint,
    required this.bg,
  });

  final IconData icon;
  final String label;
  final int value;
  final Color tint;
  final Color bg;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Expanded(
      child: Card(
        margin: EdgeInsets.zero,
        child: Padding(
          padding: const EdgeInsets.all(12),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Container(
                width: 32,
                height: 32,
                decoration: BoxDecoration(color: bg, borderRadius: BorderRadius.circular(10)),
                child: Icon(icon, size: 18, color: tint),
              ),
              const SizedBox(height: 10),
              Text(
                value.toString().padLeft(2, '0'),
                style: theme.textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.w700),
              ),
              const SizedBox(height: 2),
              Text(
                label,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: theme.textTheme.bodySmall?.copyWith(color: theme.hintColor),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class CropCard extends StatelessWidget {
  const CropCard({super.key, required this.crop, required this.onTap});

  final Crop crop;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final isDark = theme.brightness == Brightness.dark;
    final plantedDays = FarmDateUtils.daysSince(crop.plantingDate);
    final remaining = FarmDateUtils.daysUntil(crop.estimatedHarvestDate);

    return Card(
      margin: const EdgeInsets.only(bottom: 10),
      child: InkWell(
        borderRadius: BorderRadius.circular(18),
        onTap: onTap,
        child: Padding(
          padding: const EdgeInsets.all(13),
          child: Row(
            children: [
              buildBase64OrIcon(
                base64Data: crop.photoBase64,
                fallbackIcon: crop.category.icon,
                iconColor: isDark ? theme.colorScheme.primary : crop.category.color,
                bgColor: isDark ? theme.colorScheme.primaryContainer : crop.category.bg,
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Expanded(
                          child: Text(
                            crop.name,
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w700),
                          ),
                        ),
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                          decoration: BoxDecoration(
                            color: isDark ? theme.colorScheme.primaryContainer : crop.stage.bg,
                            borderRadius: BorderRadius.circular(8),
                          ),
                          child: Text(
                            crop.stage.label,
                            style: TextStyle(
                              fontSize: 10,
                              fontWeight: FontWeight.w700,
                              color: isDark ? theme.colorScheme.primary : crop.stage.color,
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 3),
                    Text(
                      '${crop.variety.isNotEmpty ? '${crop.variety} · ' : ''}${crop.location} · ${crop.category.label}',
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: TextStyle(fontSize: 11.5, color: theme.hintColor),
                    ),
                    const SizedBox(height: 8),
                    ClipRRect(
                      borderRadius: BorderRadius.circular(4),
                      child: LinearProgressIndicator(
                        value: crop.stage.progress,
                        minHeight: 5,
                        backgroundColor: theme.colorScheme.outline.withValues(alpha: 0.45),
                        color: isDark ? theme.colorScheme.primary : crop.stage.color,
                      ),
                    ),
                    const SizedBox(height: 5),
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text(
                          crop.stage == GrowthStage.harvested
                              ? 'Harvested · ${FarmDateUtils.formatShort(crop.plantingDate)}'
                              : 'Planted ${plantedDays}d ago',
                          style: TextStyle(fontSize: 10.5, color: theme.hintColor),
                        ),
                        if (crop.stage != GrowthStage.harvested)
                          Text(
                            remaining > 0 ? '~${remaining}d left' : 'Ready now',
                            style: TextStyle(
                              fontSize: 10.5,
                              fontWeight: FontWeight.w600,
                              color: theme.colorScheme.primary,
                            ),
                          ),
                      ],
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 6),
              Icon(Icons.chevron_right, color: theme.hintColor, size: 20),
            ],
          ),
        ),
      ),
    );
  }
}

class StageTracker extends StatelessWidget {
  const StageTracker({
    super.key,
    required this.current,
    required this.onSelected,
  });

  final GrowthStage current;
  final ValueChanged<GrowthStage> onSelected;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final idx = GrowthStage.values.indexOf(current);

    return Card(
      margin: const EdgeInsets.only(bottom: 14),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Text('Growth stage tracker', style: TextStyle(fontSize: 15, fontWeight: FontWeight.w700)),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 3),
                  decoration: BoxDecoration(
                    color: theme.colorScheme.primaryContainer,
                    borderRadius: BorderRadius.circular(10),
                  ),
                  child: Text(
                    '${(current.progress * 100).round()}%',
                    style: TextStyle(
                      fontSize: 11,
                      fontWeight: FontWeight.w800,
                      color: theme.colorScheme.primary,
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 4),
            Text(current.description, style: TextStyle(fontSize: 12, color: theme.hintColor)),
            const SizedBox(height: 16),
            Row(
              children: [
                for (var i = 0; i < GrowthStage.values.length; i++) ...[
                  Expanded(
                    child: InkWell(
                      borderRadius: BorderRadius.circular(12),
                      onTap: () => onSelected(GrowthStage.values[i]),
                      child: Column(
                        children: [
                          Container(
                            width: 32,
                            height: 32,
                            decoration: BoxDecoration(
                              shape: BoxShape.circle,
                              color: i <= idx
                                  ? theme.colorScheme.primary
                                  : theme.colorScheme.outline.withValues(alpha: 0.35),
                            ),
                            child: Icon(
                              GrowthStage.values[i].icon,
                              size: 16,
                              color: i <= idx ? Colors.white : theme.hintColor,
                            ),
                          ),
                          const SizedBox(height: 5),
                          Text(
                            GrowthStage.values[i] == GrowthStage.harvested
                                ? 'Done'
                                : GrowthStage.values[i].label.substring(0, 5),
                            style: TextStyle(
                              fontSize: 9.5,
                              fontWeight: i == idx ? FontWeight.w700 : FontWeight.w500,
                              color: i == idx ? theme.colorScheme.primary : theme.hintColor,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ],
              ],
            ),
            const SizedBox(height: 8),
            Center(
              child: Text(
                'Tap any stage to update progress',
                style: TextStyle(fontSize: 11, fontStyle: FontStyle.italic, color: theme.hintColor),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class WeatherCard extends StatelessWidget {
  const WeatherCard({super.key, required this.state, required this.onOpenSettings});

  final AppState state;
  final VoidCallback onOpenSettings;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final w = state.weather;
    return Card(
      margin: const EdgeInsets.only(top: 14),
      child: Padding(
        padding: const EdgeInsets.all(15),
        child: Column(
          children: [
            Row(
              children: [
                Icon(Icons.location_on_outlined, size: 15, color: theme.colorScheme.primary),
                const SizedBox(width: 4),
                Expanded(
                  child: Text(
                    w?.cityName ?? state.settings.weatherCity,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(fontSize: 12.5, fontWeight: FontWeight.w700),
                  ),
                ),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                  decoration: BoxDecoration(
                    color: (w?.isLive ?? false)
                        ? const Color(0xFFE6F3E8)
                        : const Color(0xFFFDF3DE),
                    borderRadius: BorderRadius.circular(6),
                  ),
                  child: Text(
                    (w?.isLive ?? false) ? 'LIVE' : 'OFFLINE',
                    style: TextStyle(
                      fontSize: 9,
                      fontWeight: FontWeight.w800,
                      color: (w?.isLive ?? false)
                          ? const Color(0xFF2D6A42)
                          : const Color(0xFFA66F1A),
                    ),
                  ),
                ),
                IconButton(
                  onPressed: state.refreshWeather,
                  icon: state.weatherLoading
                      ? const SizedBox(
                          width: 16,
                          height: 16,
                          child: CircularProgressIndicator(strokeWidth: 2),
                        )
                      : const Icon(Icons.refresh, size: 18),
                  tooltip: 'Refresh weather',
                ),
              ],
            ),
            Row(
              children: [
                Container(
                  width: 50,
                  height: 50,
                  decoration: BoxDecoration(
                    color: const Color(0xFFE3F2F8),
                    borderRadius: BorderRadius.circular(15),
                  ),
                  child: const Icon(Icons.wb_cloudy_outlined, color: Color(0xFF2B6E8C), size: 28),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        w != null ? '${w.temperatureC}°C' : '--°C',
                        style: const TextStyle(fontSize: 26, fontWeight: FontWeight.w700),
                      ),
                      Text(
                        w?.condition ?? 'Fetching forecast...',
                        style: TextStyle(fontSize: 12, color: theme.hintColor),
                      ),
                    ],
                  ),
                ),
                TextButton(onPressed: onOpenSettings, child: const Text('Change')),
              ],
            ),
            const Divider(height: 20),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceAround,
              children: [
                _metric(Icons.water_drop_outlined, 'Humidity', w != null ? '${w.humidityPercent}%' : '--'),
                _metric(Icons.grain, 'Rainfall', w != null ? '${w.rainfallMm} mm' : '--'),
                _metric(Icons.air, 'Wind', w != null ? '${w.windKmh} km/h' : '--'),
              ],
            ),
          ],
        ),
      ),
    );
  }

  Widget _metric(IconData icon, String label, String value) {
    return Column(
      children: [
        Icon(icon, size: 17, color: AppColors.primary),
        const SizedBox(height: 3),
        Text(value, style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w700)),
        Text(label, style: const TextStyle(fontSize: 10.5, color: Colors.grey)),
      ],
    );
  }
}

class EmptyState extends StatelessWidget {
  const EmptyState({
    super.key,
    required this.icon,
    required this.title,
    required this.message,
    this.actionLabel,
    this.onAction,
  });

  final IconData icon;
  final String title;
  final String message;
  final String? actionLabel;
  final VoidCallback? onAction;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(26),
        child: Column(
          children: [
            Container(
              width: 56,
              height: 56,
              decoration: BoxDecoration(
                color: theme.colorScheme.primaryContainer,
                borderRadius: BorderRadius.circular(18),
              ),
              child: Icon(icon, size: 28, color: theme.colorScheme.primary),
            ),
            const SizedBox(height: 12),
            Text(title, style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700)),
            const SizedBox(height: 5),
            Text(
              message,
              textAlign: TextAlign.center,
              style: TextStyle(fontSize: 13, color: theme.hintColor),
            ),
            if (actionLabel != null && onAction != null) ...[
              const SizedBox(height: 14),
              FilledButton(onPressed: onAction, child: Text(actionLabel!)),
            ],
          ],
        ),
      ),
    );
  }
}

Future<bool> showConfirmDialog(
  BuildContext context, {
  required String title,
  required String message,
  String confirmLabel = 'Delete',
}) async {
  final res = await showDialog<bool>(
    context: context,
    builder: (ctx) => AlertDialog(
      title: Text(title),
      content: Text(message),
      actions: [
        TextButton(onPressed: () => Navigator.pop(ctx, false), child: const Text('Cancel')),
        FilledButton(
          style: FilledButton.styleFrom(backgroundColor: Theme.of(ctx).colorScheme.error),
          onPressed: () => Navigator.pop(ctx, true),
          child: Text(confirmLabel),
        ),
      ],
    ),
  );
  return res ?? false;
}

void showHarvestCalculatorSheet(BuildContext context) {
  showModalBottomSheet<void>(
    context: context,
    isScrollControlled: true,
    showDragHandle: true,
    builder: (_) => const _HarvestCalcContent(),
  );
}

class _HarvestCalcContent extends StatefulWidget {
  const _HarvestCalcContent();

  @override
  State<_HarvestCalcContent> createState() => _HarvestCalcContentState();
}

class _HarvestCalcContentState extends State<_HarvestCalcContent> {
  String plantingDate = FarmDateUtils.todayIso();
  final _durationCtrl = TextEditingController(text: '75');
  String selectedPreset = 'Tomatoes';

  @override
  void dispose() {
    _durationCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final days = int.tryParse(_durationCtrl.text) ?? 75;
    final estimated = FarmDateUtils.addDays(plantingDate, days < 1 ? 1 : days);
    final left = FarmDateUtils.daysUntil(estimated);

    return Padding(
      padding: EdgeInsets.fromLTRB(20, 0, 20, MediaQuery.of(context).viewInsets.bottom + 24),
      child: SingleChildScrollView(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          mainAxisSize: MainAxisSize.min,
          children: [
            const Text('Harvest date calculator', style: TextStyle(fontSize: 20, fontWeight: FontWeight.w700)),
            const SizedBox(height: 12),
            SizedBox(
              height: 40,
              child: ListView.separated(
                scrollDirection: Axis.horizontal,
                itemCount: FarmDateUtils.presets.length,
                separatorBuilder: (_, _) => const SizedBox(width: 8),
                itemBuilder: (_, i) {
                  final p = FarmDateUtils.presets[i];
                  return ChoiceChip(
                    label: Text('${p.name} · ${p.durationDays}d'),
                    selected: selectedPreset == p.name,
                    onSelected: (_) => setState(() {
                      selectedPreset = p.name;
                      _durationCtrl.text = p.durationDays.toString();
                    }),
                  );
                },
              ),
            ),
            const SizedBox(height: 16),
            ListTile(
              contentPadding: const EdgeInsets.symmetric(horizontal: 12),
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(14),
                side: BorderSide(color: Theme.of(context).colorScheme.outline),
              ),
              leading: const Icon(Icons.calendar_today_outlined),
              title: const Text('Planting date', style: TextStyle(fontSize: 12)),
              subtitle: Text(FarmDateUtils.formatShort(plantingDate), style: const TextStyle(fontWeight: FontWeight.w700)),
              trailing: const Icon(Icons.edit_calendar_outlined),
              onTap: () async {
                final picked = await showDatePicker(
                  context: context,
                  initialDate: FarmDateUtils.parseIso(plantingDate),
                  firstDate: DateTime(2020),
                  lastDate: DateTime(2035),
                );
                if (picked != null) {
                  setState(() => plantingDate = FarmDateUtils.toIso(picked));
                }
              },
            ),
            const SizedBox(height: 12),
            TextField(
              controller: _durationCtrl,
              keyboardType: TextInputType.number,
              decoration: const InputDecoration(
                labelText: 'Crop duration (days)',
                prefixIcon: Icon(Icons.schedule),
              ),
              onChanged: (_) => setState(() => selectedPreset = ''),
            ),
            const SizedBox(height: 16),
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(20),
              decoration: BoxDecoration(
                color: AppColors.deepGreen,
                borderRadius: BorderRadius.circular(18),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text(
                    'ESTIMATED HARVEST DATE',
                    style: TextStyle(color: Color(0xFFBBD1B6), fontSize: 10, fontWeight: FontWeight.w800, letterSpacing: 1.4),
                  ),
                  const SizedBox(height: 6),
                  Text(
                    FarmDateUtils.formatShort(estimated),
                    style: const TextStyle(color: Colors.white, fontSize: 28, fontWeight: FontWeight.w700),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    left > 0 ? '$left days remaining' : (left == 0 ? 'Harvest today!' : '${left.abs()} days past'),
                    style: const TextStyle(color: Color(0xFFD3E1D1), fontSize: 13),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
