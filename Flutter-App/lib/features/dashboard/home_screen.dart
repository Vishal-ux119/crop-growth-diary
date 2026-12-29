import 'package:flutter/material.dart';
import '../../core/theme/app_theme.dart';
import '../../core/utils/date_utils.dart';
import '../../core/widgets/common_widgets.dart';
import '../../data/repositories/app_state.dart';
import '../crops/crop_details_screen.dart';
import '../crops/crop_form_screen.dart';
import '../reports/reports_screen.dart';
import '../settings/settings_screen.dart';

class HomeScreen extends StatelessWidget {
  const HomeScreen({super.key, required this.state});

  final AppState state;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final user = state.currentUser;
    final firstName = (user?.name ?? 'Grower').split(' ').first;
    final hour = DateTime.now().hour;
    final greeting = hour < 12 ? 'GOOD MORNING' : (hour < 17 ? 'GOOD AFTERNOON' : 'GOOD EVENING');

    final growing = state.crops.where((c) => c.stage != GrowthStage.harvested).toList();
    final harvestedCount = state.crops.length - growing.length;
    final upcoming = state.reminders.where((r) => r.enabled && !r.completed).take(3).toList();
    final recentObs = state.observations.take(3).toList();

    return ListView(
      padding: const EdgeInsets.fromLTRB(18, 14, 18, 28),
      children: [
        Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    greeting,
                    style: TextStyle(color: theme.colorScheme.primary, fontSize: 10, fontWeight: FontWeight.w800, letterSpacing: 1.5),
                  ),
                  const SizedBox(height: 4),
                  Text("$firstName's farm", style: const TextStyle(fontSize: 27, fontWeight: FontWeight.w700, letterSpacing: -0.6)),
                  const SizedBox(height: 4),
                  Row(
                    children: [
                      Icon(Icons.location_on_outlined, size: 14, color: theme.colorScheme.primary),
                      const SizedBox(width: 4),
                      Expanded(
                        child: Text(
                          '${user?.farmName ?? 'Greenfield Farm'} · ${user?.location ?? 'Karnataka, India'}',
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: TextStyle(fontSize: 12, color: theme.hintColor),
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
            IconButton.outlined(
              onPressed: () => Navigator.push(context, MaterialPageRoute<void>(builder: (_) => SettingsScreen(state: state))),
              icon: const Icon(Icons.settings_outlined),
              tooltip: 'Settings',
            ),
          ],
        ),
        const SizedBox(height: 16),

        // Hero Banner
        Container(
          padding: const EdgeInsets.all(20),
          decoration: BoxDecoration(
            color: AppColors.deepGreen,
            borderRadius: BorderRadius.circular(22),
          ),
          child: Row(
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'GROWING SEASON · ${DateTime.now().year}',
                      style: const TextStyle(color: Color(0xFFBBD1B6), fontSize: 9.5, fontWeight: FontWeight.w700, letterSpacing: 1.3),
                    ),
                    const SizedBox(height: 8),
                    const Text(
                      'Small steps.\nHealthy harvests.',
                      style: TextStyle(color: Colors.white, fontSize: 23, height: 1.16, fontWeight: FontWeight.w700),
                    ),
                    const SizedBox(height: 6),
                    Text(
                      '${growing.length} active crops · ${state.observations.length} diary entries.',
                      style: const TextStyle(color: Color(0xFFD3E1D1), fontSize: 12),
                    ),
                    const SizedBox(height: 14),
                    FilledButton.icon(
                      style: FilledButton.styleFrom(
                        backgroundColor: const Color(0xFFEAF3DE),
                        foregroundColor: AppColors.deepGreen,
                      ),
                      onPressed: () => Navigator.push(
                        context,
                        MaterialPageRoute<void>(builder: (_) => CropFormScreen(state: state)),
                      ),
                      icon: const Icon(Icons.add, size: 17),
                      label: Text(state.tr('addCrop'), style: const TextStyle(fontWeight: FontWeight.w700)),
                    ),
                  ],
                ),
              ),
              const Icon(Icons.eco, size: 68, color: Color(0xFFD4E6BC)),
            ],
          ),
        ),
        const SizedBox(height: 20),

        // Stats
        const Text('Season overview', style: TextStyle(fontSize: 16.5, fontWeight: FontWeight.w700)),
        const SizedBox(height: 10),
        Row(
          children: [
            StatCard(icon: Icons.eco_outlined, label: state.tr('totalCrops'), value: state.crops.length, tint: AppColors.primary, bg: AppColors.paleGreen),
            const SizedBox(width: 10),
            StatCard(icon: Icons.grass, label: state.tr('growing'), value: growing.length, tint: const Color(0xFFA37722), bg: const Color(0xFFF9F0D8)),
            const SizedBox(width: 10),
            StatCard(icon: Icons.shopping_basket_outlined, label: state.tr('harvested'), value: harvestedCount, tint: const Color(0xFF9B703A), bg: const Color(0xFFF4EBDD)),
          ],
        ),
        const SizedBox(height: 14),

        // Quick Tools
        Row(
          children: [
            _quickTile(context, Icons.calculate_outlined, 'Harvest calc', () => showHarvestCalculatorSheet(context)),
            const SizedBox(width: 8),
            _quickTile(context, Icons.description_outlined, 'Reports', () {
              Navigator.push(context, MaterialPageRoute<void>(builder: (_) => ReportsScreen(state: state)));
            }),
            const SizedBox(width: 8),
            _quickTile(context, Icons.book_outlined, 'Log note', () => state.setTab(2)),
            const SizedBox(width: 8),
            _quickTile(context, Icons.notifications_outlined, 'Reminders', () => state.setTab(3)),
          ],
        ),

        // Live Weather
        WeatherCard(
          state: state,
          onOpenSettings: () => Navigator.push(context, MaterialPageRoute<void>(builder: (_) => SettingsScreen(state: state))),
        ),

        // Upcoming Care
        const SizedBox(height: 20),
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            const Text('Upcoming care', style: TextStyle(fontSize: 16.5, fontWeight: FontWeight.w700)),
            TextButton(onPressed: () => state.setTab(3), child: const Text('Calendar →')),
          ],
        ),
        if (upcoming.isEmpty)
          const Card(
            child: Padding(
              padding: EdgeInsets.all(14),
              child: Text('All caught up! Schedule reminders in Calendar.', textAlign: TextAlign.center),
            ),
          )
        else
          for (final r in upcoming)
            Card(
              margin: const EdgeInsets.only(bottom: 8),
              child: ListTile(
                onTap: () => state.setTab(3),
                leading: Container(
                  width: 38,
                  height: 38,
                  decoration: BoxDecoration(color: r.kind.bg, borderRadius: BorderRadius.circular(11)),
                  child: Icon(r.kind.icon, color: r.kind.color, size: 20),
                ),
                title: Text(r.title, maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(fontSize: 13.5, fontWeight: FontWeight.w700)),
                subtitle: Text('${FarmDateUtils.formatTime12h(r.time)} · ${r.recurrence}', style: const TextStyle(fontSize: 11.5)),
                trailing: Text(
                  FarmDateUtils.formatRelative(r.date),
                  style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: theme.colorScheme.primary),
                ),
              ),
            ),

        // Growing now
        const SizedBox(height: 14),
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text(state.tr('growingNow'), style: const TextStyle(fontSize: 16.5, fontWeight: FontWeight.w700)),
            TextButton(onPressed: () => state.setTab(1), child: const Text('All crops →')),
          ],
        ),
        for (final crop in growing.take(2))
          CropCard(
            crop: crop,
            onTap: () => Navigator.push(
              context,
              MaterialPageRoute<void>(builder: (_) => CropDetailsScreen(state: state, cropId: crop.id)),
            ),
          ),

        // Recent observations
        const SizedBox(height: 14),
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text(state.tr('recentNotes'), style: const TextStyle(fontSize: 16.5, fontWeight: FontWeight.w700)),
            TextButton(onPressed: () => state.setTab(2), child: const Text('Diary →')),
          ],
        ),
        for (final obs in recentObs)
          Card(
            margin: const EdgeInsets.only(bottom: 8),
            child: ListTile(
              onTap: () => Navigator.push(
                context,
                MaterialPageRoute<void>(builder: (_) => CropDetailsScreen(state: state, cropId: obs.cropId)),
              ),
              leading: Container(
                width: 38,
                height: 38,
                decoration: BoxDecoration(color: theme.colorScheme.primaryContainer, borderRadius: BorderRadius.circular(11)),
                child: Icon(obs.stage.icon, color: theme.colorScheme.primary, size: 19),
              ),
              title: Text(obs.title, maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(fontSize: 13.5, fontWeight: FontWeight.w700)),
              subtitle: Text(obs.stage.label, style: const TextStyle(fontSize: 11.5)),
              trailing: Text(FarmDateUtils.formatRelative(obs.date), style: TextStyle(fontSize: 11, color: theme.hintColor)),
            ),
          ),
      ],
    );
  }

  Widget _quickTile(BuildContext context, IconData icon, String label, VoidCallback onTap) {
    final theme = Theme.of(context);
    return Expanded(
      child: Card(
        margin: EdgeInsets.zero,
        child: InkWell(
          borderRadius: BorderRadius.circular(18),
          onTap: onTap,
          child: Padding(
            padding: const EdgeInsets.symmetric(vertical: 11, horizontal: 4),
            child: Column(
              children: [
                Container(
                  width: 34,
                  height: 34,
                  decoration: BoxDecoration(color: theme.colorScheme.primaryContainer, borderRadius: BorderRadius.circular(10)),
                  child: Icon(icon, size: 18, color: theme.colorScheme.primary),
                ),
                const SizedBox(height: 5),
                Text(label, maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(fontSize: 10.5, fontWeight: FontWeight.w600)),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
