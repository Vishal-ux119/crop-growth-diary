import 'package:flutter/material.dart';
import '../../core/theme/app_theme.dart';
import '../../core/utils/date_utils.dart';
import '../../core/widgets/common_widgets.dart';
import '../../data/models/models.dart';
import '../../data/repositories/app_state.dart';

class CalendarScreen extends StatefulWidget {
  const CalendarScreen({super.key, required this.state});

  final AppState state;

  @override
  State<CalendarScreen> createState() => _CalendarScreenState();
}

class _CalendarScreenState extends State<CalendarScreen> {
  late int _year;
  late int _month;
  late String _selectedDate;

  @override
  void initState() {
    super.initState();
    final now = DateTime.now();
    _year = now.year;
    _month = now.month;
    _selectedDate = FarmDateUtils.todayIso();
  }

  void _shiftMonth(int delta) {
    final d = DateTime(_year, _month + delta, 1);
    setState(() {
      _year = d.year;
      _month = d.month;
    });
  }

  Future<void> _openReminderSheet({ReminderKind initialKind = ReminderKind.watering}) async {
    if (widget.state.crops.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Add a crop first to schedule reminders.')),
      );
      return;
    }
    var kind = initialKind;
    var cropId = widget.state.crops.first.id;
    var date = _selectedDate;
    var time = '06:30';
    var recurrence = 'daily';
    final titleCtrl = TextEditingController();
    final notesCtrl = TextEditingController();

    await showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      showDragHandle: true,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setSheetState) => Padding(
          padding: EdgeInsets.fromLTRB(20, 0, 20, MediaQuery.of(ctx).viewInsets.bottom + 24),
          child: SingleChildScrollView(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              mainAxisSize: MainAxisSize.min,
              children: [
                const Text('Schedule reminder', style: TextStyle(fontSize: 20, fontWeight: FontWeight.w700)),
                const SizedBox(height: 12),
                Wrap(
                  spacing: 8,
                  children: [
                    for (final k in ReminderKind.values)
                      ChoiceChip(
                        avatar: Icon(k.icon, size: 16),
                        label: Text(k.label),
                        selected: kind == k,
                        onSelected: (_) => setSheetState(() => kind = k),
                      ),
                  ],
                ),
                const SizedBox(height: 12),
                DropdownButtonFormField<String>(
                  initialValue: cropId,
                  decoration: const InputDecoration(labelText: 'Crop'),
                  items: [
                    for (final c in widget.state.crops)
                      DropdownMenuItem(value: c.id, child: Text(c.name)),
                  ],
                  onChanged: (v) {
                    if (v != null) setSheetState(() => cropId = v);
                  },
                ),
                const SizedBox(height: 10),
                TextField(
                  controller: titleCtrl,
                  decoration: const InputDecoration(labelText: 'Title (optional auto-fill)'),
                ),
                const SizedBox(height: 10),
                Row(
                  children: [
                    Expanded(
                      child: OutlinedButton.icon(
                        onPressed: () async {
                          final picked = await showDatePicker(
                            context: ctx,
                            initialDate: FarmDateUtils.parseIso(date),
                            firstDate: DateTime(2020),
                            lastDate: DateTime(2035),
                          );
                          if (picked != null) setSheetState(() => date = FarmDateUtils.toIso(picked));
                        },
                        icon: const Icon(Icons.calendar_today_outlined, size: 17),
                        label: Text(date),
                      ),
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      child: OutlinedButton.icon(
                        onPressed: () async {
                          final picked = await showTimePicker(
                            context: ctx,
                            initialTime: const TimeOfDay(hour: 6, minute: 30),
                          );
                          if (picked != null) {
                            setSheetState(() {
                              time = '${picked.hour.toString().padLeft(2, '0')}:${picked.minute.toString().padLeft(2, '0')}';
                            });
                          }
                        },
                        icon: const Icon(Icons.schedule, size: 17),
                        label: Text(FarmDateUtils.formatTime12h(time)),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 10),
                Wrap(
                  spacing: 6,
                  children: [
                    for (final rec in const ['once', 'daily', 'weekly', 'biweekly'])
                      ChoiceChip(
                        label: Text(rec),
                        selected: recurrence == rec,
                        onSelected: (_) => setSheetState(() => recurrence = rec),
                      ),
                  ],
                ),
                const SizedBox(height: 10),
                TextField(controller: notesCtrl, decoration: const InputDecoration(labelText: 'Notes (optional)')),
                const SizedBox(height: 14),
                SizedBox(
                  width: double.infinity,
                  height: 48,
                  child: FilledButton.icon(
                    onPressed: () async {
                      final cropName = widget.state.crops.firstWhere((c) => c.id == cropId).name;
                      final title = titleCtrl.text.trim().isEmpty
                          ? '${kind.label} — $cropName'
                          : titleCtrl.text.trim();
                      await widget.state.saveReminder(
                        Reminder(
                          id: 'rem_${DateTime.now().millisecondsSinceEpoch}',
                          cropId: cropId,
                          kind: kind,
                          title: title,
                          date: date,
                          time: time,
                          recurrence: recurrence,
                          notes: notesCtrl.text.trim().isEmpty ? null : notesCtrl.text.trim(),
                          createdAt: DateTime.now().toIso8601String(),
                        ),
                      );
                      if (ctx.mounted) Navigator.pop(ctx);
                    },
                    icon: const Icon(Icons.check),
                    label: const Text('Save reminder'),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
    titleCtrl.dispose();
    notesCtrl.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final cells = FarmDateUtils.buildMonthGrid(_year, _month);

    final dots = <String, List<Color>>{};
    void addDot(String iso, Color color) {
      final list = dots.putIfAbsent(iso, () => []);
      if (!list.contains(color) && list.length < 4) list.add(color);
    }

    for (final c in widget.state.crops) {
      addDot(c.plantingDate, const Color(0xFF4F8A4B));
      addDot(c.estimatedHarvestDate, const Color(0xFFD9A441));
    }
    for (final o in widget.state.observations) {
      addDot(o.date, AppColors.primary);
    }
    for (final r in widget.state.reminders) {
      addDot(r.date, r.kind.color);
    }

    final agenda = <({String title, String sub, Color color, IconData icon})>[];
    for (final c in widget.state.crops) {
      if (c.plantingDate == _selectedDate) {
        agenda.add((title: 'Planted ${c.name}', sub: c.location, color: const Color(0xFF4F8A4B), icon: Icons.eco_outlined));
      }
      if (c.estimatedHarvestDate == _selectedDate) {
        agenda.add((title: 'Est. harvest: ${c.name}', sub: '${c.durationDays}d cycle', color: const Color(0xFFB58024), icon: Icons.shopping_basket_outlined));
      }
    }
    for (final o in widget.state.observations.where((o) => o.date == _selectedDate)) {
      agenda.add((title: o.title, sub: 'Observation · ${o.stage.label}', color: AppColors.primary, icon: Icons.menu_book_outlined));
    }
    for (final r in widget.state.reminders.where((r) => r.date == _selectedDate)) {
      agenda.add((title: r.title, sub: '${r.kind.label} · ${FarmDateUtils.formatTime12h(r.time)}', color: r.kind.color, icon: r.kind.icon));
    }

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
                  Text('CALENDAR & REMINDERS', style: TextStyle(color: theme.colorScheme.primary, fontSize: 10, fontWeight: FontWeight.w800, letterSpacing: 1.5)),
                  const SizedBox(height: 4),
                  Text(widget.state.tr('farmCalendar'), style: const TextStyle(fontSize: 28, fontWeight: FontWeight.w700)),
                ],
              ),
            ),
            FilledButton.icon(
              onPressed: () => _openReminderSheet(),
              icon: const Icon(Icons.notifications_active_outlined, size: 17),
              label: const Text('New'),
            ),
          ],
        ),
        const SizedBox(height: 14),

        Card(
          child: Padding(
            padding: const EdgeInsets.all(14),
            child: Column(
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    IconButton(onPressed: () => _shiftMonth(-1), icon: const Icon(Icons.chevron_left)),
                    Text(FarmDateUtils.formatMonthYear(_year, _month), style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700)),
                    IconButton(onPressed: () => _shiftMonth(1), icon: const Icon(Icons.chevron_right)),
                  ],
                ),
                const Row(
                  children: [
                    _Weekday('Sun'), _Weekday('Mon'), _Weekday('Tue'),
                    _Weekday('Wed'), _Weekday('Thu'), _Weekday('Fri'), _Weekday('Sat'),
                  ],
                ),
                const SizedBox(height: 4),
                GridView.builder(
                  shrinkWrap: true,
                  physics: const NeverScrollableScrollPhysics(),
                  itemCount: cells.length,
                  gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(crossAxisCount: 7, childAspectRatio: 1.05),
                  itemBuilder: (_, idx) {
                    final iso = cells[idx];
                    if (iso == null) return const SizedBox.shrink();
                    final selected = iso == _selectedDate;
                    final isToday = iso == FarmDateUtils.todayIso();
                    final dayDots = dots[iso] ?? [];
                    return InkWell(
                      borderRadius: BorderRadius.circular(10),
                      onTap: () => setState(() => _selectedDate = iso),
                      child: Container(
                        margin: const EdgeInsets.all(2),
                        decoration: BoxDecoration(
                          color: selected ? theme.colorScheme.primary : null,
                          border: !selected && isToday ? Border.all(color: theme.colorScheme.primary, width: 1.5) : null,
                          borderRadius: BorderRadius.circular(10),
                        ),
                        child: Column(
                          mainAxisAlignment: MainAxisAlignment.center,
                          children: [
                            Text(
                              int.parse(iso.substring(8)).toString(),
                              style: TextStyle(
                                fontSize: 12.5,
                                fontWeight: (selected || isToday) ? FontWeight.w700 : FontWeight.w500,
                                color: selected ? Colors.white : theme.colorScheme.onSurface,
                              ),
                            ),
                            const SizedBox(height: 2),
                            Row(
                              mainAxisAlignment: MainAxisAlignment.center,
                              children: [
                                for (final c in dayDots)
                                  Container(
                                    width: 4.5,
                                    height: 4.5,
                                    margin: const EdgeInsets.symmetric(horizontal: 1),
                                    decoration: BoxDecoration(
                                      color: selected ? Colors.white : c,
                                      shape: BoxShape.circle,
                                    ),
                                  ),
                              ],
                            ),
                          ],
                        ),
                      ),
                    );
                  },
                ),
                const Divider(height: 18),
                const Row(
                  mainAxisAlignment: MainAxisAlignment.spaceAround,
                  children: [
                    _Legend(Color(0xFF4F8A4B), 'Planting'),
                    _Legend(Color(0xFF2B6E8C), 'Water'),
                    _Legend(Color(0xFF8A5B2C), 'Fertilizer'),
                    _Legend(Color(0xFFD9A441), 'Harvest'),
                  ],
                ),
              ],
            ),
          ),
        ),

        const SizedBox(height: 16),
        Text(FarmDateUtils.formatShort(_selectedDate), style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700)),
        const SizedBox(height: 8),
        if (agenda.isEmpty)
          const Card(
            child: Padding(
              padding: EdgeInsets.all(14),
              child: Text('No events scheduled on this day.', textAlign: TextAlign.center),
            ),
          )
        else
          for (final ev in agenda)
            Card(
              margin: const EdgeInsets.only(bottom: 8),
              child: ListTile(
                leading: CircleAvatar(backgroundColor: ev.color.withValues(alpha: 0.14), child: Icon(ev.icon, color: ev.color, size: 19)),
                title: Text(ev.title, style: const TextStyle(fontSize: 13.5, fontWeight: FontWeight.w700)),
                subtitle: Text(ev.sub, style: const TextStyle(fontSize: 11.5)),
              ),
            ),

        const SizedBox(height: 16),
        Row(
          children: [
            Expanded(child: Text('All reminders (${widget.state.reminders.length})', style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700))),
            TextButton(onPressed: () => _openReminderSheet(initialKind: ReminderKind.watering), child: const Text('+ Water')),
            TextButton(onPressed: () => _openReminderSheet(initialKind: ReminderKind.fertilizer), child: const Text('+ Fert')),
          ],
        ),
        if (widget.state.reminders.isEmpty)
          EmptyState(
            icon: Icons.notifications_none,
            title: 'No reminders yet',
            message: 'Schedule watering, fertilizer, or harvest reminders.',
            actionLabel: 'Add reminder',
            onAction: () => _openReminderSheet(),
          )
        else
          for (final r in widget.state.reminders)
            Card(
              margin: const EdgeInsets.only(bottom: 8),
              child: ListTile(
                leading: Checkbox(
                  value: r.completed,
                  onChanged: (_) => widget.state.completeReminder(r.id),
                ),
                title: Text(
                  r.title,
                  style: TextStyle(
                    fontWeight: FontWeight.w600,
                    fontSize: 13.5,
                    decoration: r.completed ? TextDecoration.lineThrough : null,
                  ),
                ),
                subtitle: Text('${r.kind.label} · ${FarmDateUtils.formatShort(r.date)} · ${FarmDateUtils.formatTime12h(r.time)} · ${r.recurrence}', style: const TextStyle(fontSize: 11)),
                trailing: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Switch(value: r.enabled, onChanged: (_) => widget.state.toggleReminder(r.id)),
                    IconButton(
                      icon: const Icon(Icons.delete_outline, size: 18),
                      onPressed: () => widget.state.deleteReminder(r.id),
                    ),
                  ],
                ),
              ),
            ),
      ],
    );
  }
}

class _Weekday extends StatelessWidget {
  const _Weekday(this.text);
  final String text;
  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: Center(
        child: Text(text, style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: Colors.grey)),
      ),
    );
  }
}

class _Legend extends StatelessWidget {
  const _Legend(this.color, this.label);
  final Color color;
  final String label;
  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        Container(width: 7, height: 7, decoration: BoxDecoration(color: color, shape: BoxShape.circle)),
        const SizedBox(width: 4),
        Text(label, style: const TextStyle(fontSize: 10.5)),
      ],
    );
  }
}
