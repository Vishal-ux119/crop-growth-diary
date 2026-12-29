import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import '../../core/theme/app_theme.dart';
import '../../core/utils/date_utils.dart';
import '../../core/widgets/common_widgets.dart';
import '../../data/models/models.dart';
import '../../data/repositories/app_state.dart';
import '../reports/reports_screen.dart';
import 'crop_form_screen.dart';

class CropDetailsScreen extends StatefulWidget {
  const CropDetailsScreen({super.key, required this.state, required this.cropId});

  final AppState state;
  final String cropId;

  @override
  State<CropDetailsScreen> createState() => _CropDetailsScreenState();
}

class _CropDetailsScreenState extends State<CropDetailsScreen> {
  final _noteCtrl = TextEditingController();

  @override
  void dispose() {
    _noteCtrl.dispose();
    super.dispose();
  }

  Future<void> _showAddObservation(Crop crop) async {
    final titleCtrl = TextEditingController();
    final descCtrl = TextEditingController();
    final heightCtrl = TextEditingController();
    var obsDate = FarmDateUtils.todayIso();
    var stage = crop.stage;
    var health = 'Good';
    String? photoBase64;
    final picker = ImagePicker();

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
                const Text('New observation', style: TextStyle(fontSize: 20, fontWeight: FontWeight.w700)),
                const SizedBox(height: 12),
                TextField(
                  controller: titleCtrl,
                  decoration: const InputDecoration(labelText: 'Title *', prefixIcon: Icon(Icons.edit_outlined)),
                ),
                const SizedBox(height: 10),
                TextField(
                  controller: descCtrl,
                  maxLines: 3,
                  decoration: const InputDecoration(labelText: 'Description', alignLabelWithHint: true),
                ),
                const SizedBox(height: 10),
                Row(
                  children: [
                    Expanded(
                      child: OutlinedButton.icon(
                        onPressed: () async {
                          final picked = await showDatePicker(
                            context: ctx,
                            initialDate: FarmDateUtils.parseIso(obsDate),
                            firstDate: DateTime(2020),
                            lastDate: DateTime(2035),
                          );
                          if (picked != null) setSheetState(() => obsDate = FarmDateUtils.toIso(picked));
                        },
                        icon: const Icon(Icons.calendar_today_outlined, size: 17),
                        label: Text(obsDate),
                      ),
                    ),
                    const SizedBox(width: 10),
                    SizedBox(
                      width: 130,
                      child: TextField(
                        controller: heightCtrl,
                        keyboardType: TextInputType.number,
                        decoration: const InputDecoration(labelText: 'Height (cm)'),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 12),
                const Text('Stage', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 12)),
                const SizedBox(height: 6),
                Wrap(
                  spacing: 6,
                  children: [
                    for (final s in GrowthStage.values)
                      ChoiceChip(
                        label: Text(s.label),
                        selected: stage == s,
                        onSelected: (_) => setSheetState(() => stage = s),
                      ),
                  ],
                ),
                const SizedBox(height: 10),
                const Text('Health status', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 12)),
                const SizedBox(height: 6),
                Wrap(
                  spacing: 6,
                  children: [
                    for (final h in const ['Thriving', 'Good', 'Watch', 'Needs Care'])
                      ChoiceChip(
                        label: Text(h),
                        selected: health == h,
                        onSelected: (_) => setSheetState(() => health = h),
                      ),
                  ],
                ),
                const SizedBox(height: 10),
                Row(
                  children: [
                    TextButton.icon(
                      onPressed: () async {
                        final f = await picker.pickImage(source: ImageSource.camera, imageQuality: 60, maxWidth: 800);
                        if (f != null) {
                          final b = await f.readAsBytes();
                          setSheetState(() => photoBase64 = base64Encode(b));
                        }
                      },
                      icon: const Icon(Icons.camera_alt_outlined, size: 17),
                      label: const Text('Camera'),
                    ),
                    TextButton.icon(
                      onPressed: () async {
                        final f = await picker.pickImage(source: ImageSource.gallery, imageQuality: 60, maxWidth: 800);
                        if (f != null) {
                          final b = await f.readAsBytes();
                          setSheetState(() => photoBase64 = base64Encode(b));
                        }
                      },
                      icon: const Icon(Icons.photo_library_outlined, size: 17),
                      label: const Text('Gallery'),
                    ),
                    if (photoBase64 != null) const Text('Photo attached', style: TextStyle(fontSize: 12, color: AppColors.primary)),
                  ],
                ),
                const SizedBox(height: 14),
                SizedBox(
                  width: double.infinity,
                  height: 48,
                  child: FilledButton.icon(
                    onPressed: () async {
                      if (titleCtrl.text.trim().length < 2) return;
                      await widget.state.addObservation(
                        Observation(
                          id: 'obs_${DateTime.now().millisecondsSinceEpoch}',
                          cropId: crop.id,
                          date: obsDate,
                          title: titleCtrl.text.trim(),
                          description: descCtrl.text.trim(),
                          stage: stage,
                          healthStatus: health,
                          heightCm: double.tryParse(heightCtrl.text),
                          photoBase64: photoBase64,
                          createdAt: DateTime.now().toIso8601String(),
                        ),
                      );
                      if (ctx.mounted) Navigator.pop(ctx);
                    },
                    icon: const Icon(Icons.check),
                    label: const Text('Save observation'),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
    titleCtrl.dispose();
    descCtrl.dispose();
    heightCtrl.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: widget.state,
      builder: (context, _) {
        final crop = widget.state.crops.where((c) => c.id == widget.cropId).firstOrNull;
        if (crop == null) {
          return Scaffold(appBar: AppBar(), body: const Center(child: Text('Crop removed.')));
        }
        final theme = Theme.of(context);
        final isDark = theme.brightness == Brightness.dark;
        final cropObs = widget.state.observations.where((o) => o.cropId == crop.id).toList()
          ..sort((a, b) => b.date.compareTo(a.date));
        final cropNotes = widget.state.notes.where((n) => n.cropId == crop.id).toList();
        final cropRem = widget.state.reminders.where((r) => r.cropId == crop.id).toList();

        return Scaffold(
          appBar: AppBar(
            title: Text(crop.name),
            actions: [
              IconButton(
                tooltip: 'Generate report',
                icon: const Icon(Icons.description_outlined),
                onPressed: () => Navigator.push(
                  context,
                  MaterialPageRoute<void>(builder: (_) => ReportsScreen(state: widget.state, initialCropId: crop.id)),
                ),
              ),
              IconButton(
                tooltip: 'Edit crop',
                icon: const Icon(Icons.edit_outlined),
                onPressed: () => Navigator.push(
                  context,
                  MaterialPageRoute<void>(builder: (_) => CropFormScreen(state: widget.state, existing: crop)),
                ),
              ),
            ],
          ),
          body: ListView(
            padding: const EdgeInsets.all(18),
            children: [
              Card(
                clipBehavior: Clip.antiAlias,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    if (crop.photoBase64 != null && crop.photoBase64!.isNotEmpty)
                      Image.memory(base64Decode(crop.photoBase64!), height: 180, width: double.infinity, fit: BoxFit.cover)
                    else
                      Container(
                        height: 118,
                        width: double.infinity,
                        color: isDark ? theme.colorScheme.primaryContainer : crop.category.bg,
                        child: Icon(crop.category.icon, size: 52, color: isDark ? theme.colorScheme.primary : crop.category.color),
                      ),
                    Padding(
                      padding: const EdgeInsets.all(16),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            '${crop.name}${crop.variety.isNotEmpty ? ' · ${crop.variety}' : ''}',
                            style: const TextStyle(fontSize: 21, fontWeight: FontWeight.w700),
                          ),
                          const SizedBox(height: 3),
                          Text('${crop.category.label} · ${crop.location}', style: TextStyle(color: theme.hintColor, fontSize: 13)),
                          if (crop.description.isNotEmpty) ...[
                            const SizedBox(height: 10),
                            Text(crop.description, style: const TextStyle(fontSize: 13.5, height: 1.45)),
                          ],
                          const SizedBox(height: 14),
                          Row(
                            children: [
                              _metaBox('Planted', FarmDateUtils.formatShort(crop.plantingDate)),
                              const SizedBox(width: 8),
                              _metaBox('Age', '${FarmDateUtils.daysSince(crop.plantingDate)}d'),
                              const SizedBox(width: 8),
                              _metaBox('Est. Harvest', crop.stage == GrowthStage.harvested ? 'Done' : FarmDateUtils.formatShort(crop.estimatedHarvestDate)),
                            ],
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 14),

              StageTracker(
                current: crop.stage,
                onSelected: (stage) => widget.state.updateCropStage(crop.id, stage),
              ),

              FilledButton.icon(
                onPressed: () => _showAddObservation(crop),
                icon: const Icon(Icons.add),
                label: const Text('Log growth observation'),
              ),
              const SizedBox(height: 14),

              // Growth notes
              Card(
                child: Padding(
                  padding: const EdgeInsets.all(15),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text('Growth notes', style: TextStyle(fontSize: 15.5, fontWeight: FontWeight.w700)),
                      const SizedBox(height: 10),
                      Row(
                        children: [
                          Expanded(
                            child: TextField(
                              controller: _noteCtrl,
                              decoration: const InputDecoration(hintText: 'Save a quick note...', isDense: true),
                            ),
                          ),
                          const SizedBox(width: 8),
                          IconButton.filled(
                            onPressed: () async {
                              if (_noteCtrl.text.trim().isEmpty) return;
                              await widget.state.addNote(crop.id, _noteCtrl.text);
                              _noteCtrl.clear();
                            },
                            icon: const Icon(Icons.add),
                          ),
                        ],
                      ),
                      if (cropNotes.isNotEmpty) const Divider(height: 20),
                      for (final n in cropNotes)
                        ListTile(
                          contentPadding: EdgeInsets.zero,
                          dense: true,
                          title: Text(n.content),
                          subtitle: Text(FarmDateUtils.formatShort(n.date)),
                          trailing: IconButton(
                            icon: const Icon(Icons.close, size: 17),
                            onPressed: () => widget.state.deleteNote(n.id),
                          ),
                        ),
                    ],
                  ),
                ),
              ),

              if (cropRem.isNotEmpty) ...[
                const SizedBox(height: 12),
                Card(
                  child: Padding(
                    padding: const EdgeInsets.all(15),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text('Scheduled reminders', style: TextStyle(fontSize: 15.5, fontWeight: FontWeight.w700)),
                        const SizedBox(height: 6),
                        for (final r in cropRem)
                          ListTile(
                            contentPadding: EdgeInsets.zero,
                            dense: true,
                            leading: Icon(r.kind.icon, color: r.kind.color),
                            title: Text(r.title, style: const TextStyle(fontWeight: FontWeight.w600)),
                            subtitle: Text('${FarmDateUtils.formatShort(r.date)} · ${FarmDateUtils.formatTime12h(r.time)} · ${r.recurrence}'),
                          ),
                      ],
                    ),
                  ),
                ),
              ],

              const SizedBox(height: 16),
              Text('Growth timeline (${cropObs.length})', style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700)),
              const SizedBox(height: 8),
              if (cropObs.isEmpty)
                const Card(
                  child: Padding(
                    padding: EdgeInsets.all(20),
                    child: Text('No observations yet. Tap "Log growth observation" above.', textAlign: TextAlign.center),
                  ),
                )
              else
                for (final obs in cropObs)
                  Card(
                    margin: const EdgeInsets.only(bottom: 10),
                    child: Padding(
                      padding: const EdgeInsets.all(14),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            children: [
                              Text(FarmDateUtils.formatShort(obs.date), style: TextStyle(fontSize: 11.5, color: theme.hintColor)),
                              const Spacer(),
                              Container(
                                padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 2),
                                decoration: BoxDecoration(color: obs.stage.bg, borderRadius: BorderRadius.circular(7)),
                                child: Text(obs.stage.label, style: TextStyle(fontSize: 10, fontWeight: FontWeight.w700, color: obs.stage.color)),
                              ),
                              IconButton(
                                icon: const Icon(Icons.delete_outline, size: 17),
                                onPressed: () => widget.state.deleteObservation(obs.id),
                              ),
                            ],
                          ),
                          Text(obs.title, style: const TextStyle(fontSize: 14.5, fontWeight: FontWeight.w700)),
                          if (obs.description.isNotEmpty) ...[
                            const SizedBox(height: 4),
                            Text(obs.description, style: const TextStyle(fontSize: 13)),
                          ],
                          if (obs.photoBase64 != null && obs.photoBase64!.isNotEmpty) ...[
                            const SizedBox(height: 10),
                            ClipRRect(
                              borderRadius: BorderRadius.circular(12),
                              child: Image.memory(base64Decode(obs.photoBase64!), height: 150, width: double.infinity, fit: BoxFit.cover),
                            ),
                          ],
                          const SizedBox(height: 6),
                          Text(
                            '${obs.healthStatus}${obs.heightCm != null ? ' · Height ${obs.heightCm!.toStringAsFixed(0)} cm' : ''}',
                            style: TextStyle(fontSize: 11.5, color: theme.colorScheme.primary, fontWeight: FontWeight.w600),
                          ),
                        ],
                      ),
                    ),
                  ),

              const SizedBox(height: 16),
              OutlinedButton.icon(
                style: OutlinedButton.styleFrom(
                  foregroundColor: theme.colorScheme.error,
                  side: BorderSide(color: theme.colorScheme.error.withValues(alpha: 0.4)),
                  minimumSize: const Size.fromHeight(48),
                ),
                onPressed: () async {
                  final ok = await showConfirmDialog(
                    context,
                    title: 'Delete ${crop.name}?',
                    message: 'This permanently deletes this crop along with its observations, notes, and reminders.',
                    confirmLabel: 'Delete crop',
                  );
                  if (ok && context.mounted) {
                    await widget.state.deleteCrop(crop.id);
                    if (context.mounted) Navigator.pop(context);
                  }
                },
                icon: const Icon(Icons.delete_outline),
                label: const Text('Delete crop'),
              ),
            ],
          ),
        );
      },
    );
  }

  Widget _metaBox(String label, String value) {
    return Expanded(
      child: Container(
        padding: const EdgeInsets.all(10),
        decoration: BoxDecoration(
          color: Theme.of(context).colorScheme.primaryContainer.withValues(alpha: 0.45),
          borderRadius: BorderRadius.circular(12),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(label.toUpperCase(), style: const TextStyle(fontSize: 9, fontWeight: FontWeight.w700, color: Colors.grey)),
            const SizedBox(height: 2),
            Text(value, maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(fontSize: 11.5, fontWeight: FontWeight.w700)),
          ],
        ),
      ),
    );
  }
}
