import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import '../../core/theme/app_theme.dart';
import '../../core/utils/date_utils.dart';
import '../../core/widgets/common_widgets.dart';
import '../../data/models/models.dart';
import '../../data/repositories/app_state.dart';

class DiaryScreen extends StatefulWidget {
  const DiaryScreen({super.key, required this.state});

  final AppState state;

  @override
  State<DiaryScreen> createState() => _DiaryScreenState();
}

class _DiaryScreenState extends State<DiaryScreen> {
  String _cropFilter = 'all';
  bool _showNotes = false;

  Future<void> _openCreateSheet() async {
    if (widget.state.crops.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Add a crop first before logging diary entries.')),
      );
      return;
    }
    var selectedCropId = _cropFilter != 'all' ? _cropFilter : widget.state.crops.first.id;
    var date = FarmDateUtils.todayIso();
    final titleCtrl = TextEditingController();
    final descCtrl = TextEditingController();
    final noteCtrl = TextEditingController();
    final heightCtrl = TextEditingController();
    var stage = widget.state.crops.firstWhere((c) => c.id == selectedCropId).stage;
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
                Text(_showNotes ? 'Add growth note' : 'Daily observation', style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w700)),
                const SizedBox(height: 12),
                DropdownButtonFormField<String>(
                  initialValue: selectedCropId,
                  decoration: const InputDecoration(labelText: 'Crop'),
                  items: [
                    for (final c in widget.state.crops)
                      DropdownMenuItem(value: c.id, child: Text(c.name)),
                  ],
                  onChanged: (val) {
                    if (val == null) return;
                    setSheetState(() {
                      selectedCropId = val;
                      stage = widget.state.crops.firstWhere((c) => c.id == val).stage;
                    });
                  },
                ),
                const SizedBox(height: 10),
                if (_showNotes)
                  TextField(
                    controller: noteCtrl,
                    maxLines: 3,
                    decoration: const InputDecoration(labelText: 'Growth note *', alignLabelWithHint: true),
                  )
                else ...[
                  TextField(controller: titleCtrl, decoration: const InputDecoration(labelText: 'Title *')),
                  const SizedBox(height: 10),
                  TextField(controller: descCtrl, maxLines: 2, decoration: const InputDecoration(labelText: 'Details')),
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
                      const SizedBox(width: 10),
                      SizedBox(
                        width: 120,
                        child: TextField(
                          controller: heightCtrl,
                          keyboardType: TextInputType.number,
                          decoration: const InputDecoration(labelText: 'Height cm'),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 10),
                  Wrap(
                    spacing: 6,
                    children: [
                      for (final s in GrowthStage.values)
                        ChoiceChip(label: Text(s.label), selected: stage == s, onSelected: (_) => setSheetState(() => stage = s)),
                    ],
                  ),
                  const SizedBox(height: 8),
                  Wrap(
                    spacing: 6,
                    children: [
                      for (final h in const ['Thriving', 'Good', 'Watch', 'Needs Care'])
                        ChoiceChip(label: Text(h), selected: health == h, onSelected: (_) => setSheetState(() => health = h)),
                    ],
                  ),
                  Row(
                    children: [
                      TextButton.icon(
                        onPressed: () async {
                          final f = await picker.pickImage(source: ImageSource.gallery, imageQuality: 60, maxWidth: 800);
                          if (f != null) {
                            final b = await f.readAsBytes();
                            setSheetState(() => photoBase64 = base64Encode(b));
                          }
                        },
                        icon: const Icon(Icons.photo_library_outlined, size: 17),
                        label: const Text('Attach photo'),
                      ),
                      if (photoBase64 != null) const Text('Attached ✓', style: TextStyle(color: AppColors.primary, fontSize: 12)),
                    ],
                  ),
                ],
                const SizedBox(height: 14),
                SizedBox(
                  width: double.infinity,
                  height: 48,
                  child: FilledButton.icon(
                    onPressed: () async {
                      if (_showNotes) {
                        if (noteCtrl.text.trim().isEmpty) return;
                        await widget.state.addNote(selectedCropId, noteCtrl.text, date: date);
                      } else {
                        if (titleCtrl.text.trim().length < 2) return;
                        await widget.state.addObservation(
                          Observation(
                            id: 'obs_${DateTime.now().millisecondsSinceEpoch}',
                            cropId: selectedCropId,
                            date: date,
                            title: titleCtrl.text.trim(),
                            description: descCtrl.text.trim(),
                            stage: stage,
                            healthStatus: health,
                            heightCm: double.tryParse(heightCtrl.text),
                            photoBase64: photoBase64,
                            createdAt: DateTime.now().toIso8601String(),
                          ),
                        );
                      }
                      if (ctx.mounted) Navigator.pop(ctx);
                    },
                    icon: const Icon(Icons.check),
                    label: Text(_showNotes ? 'Save note' : 'Save observation'),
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
    noteCtrl.dispose();
    heightCtrl.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final obsList = widget.state.observations
        .where((o) => _cropFilter == 'all' || o.cropId == _cropFilter)
        .toList();
    final noteList = widget.state.notes
        .where((n) => _cropFilter == 'all' || n.cropId == _cropFilter)
        .toList();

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
                  Text('GROWTH DIARY & HISTORY', style: TextStyle(color: theme.colorScheme.primary, fontSize: 10, fontWeight: FontWeight.w800, letterSpacing: 1.5)),
                  const SizedBox(height: 4),
                  Text(widget.state.tr('fieldDiary'), style: const TextStyle(fontSize: 28, fontWeight: FontWeight.w700)),
                  Text('${widget.state.observations.length} observations · ${widget.state.notes.length} notes', style: TextStyle(color: theme.hintColor, fontSize: 13)),
                ],
              ),
            ),
            FilledButton.icon(
              onPressed: _openCreateSheet,
              icon: const Icon(Icons.add, size: 18),
              label: Text(_showNotes ? 'Note' : 'Log'),
            ),
          ],
        ),
        const SizedBox(height: 14),

        SegmentedButton<bool>(
          segments: [
            ButtonSegment(value: false, label: Text('Timeline (${obsList.length})'), icon: const Icon(Icons.timeline, size: 17)),
            ButtonSegment(value: true, label: Text('Notes (${noteList.length})'), icon: const Icon(Icons.sticky_note_2_outlined, size: 17)),
          ],
          selected: {_showNotes},
          onSelectionChanged: (sel) => setState(() => _showNotes = sel.first),
        ),
        const SizedBox(height: 12),

        SizedBox(
          height: 38,
          child: ListView(
            scrollDirection: Axis.horizontal,
            children: [
              Padding(
                padding: const EdgeInsets.only(right: 8),
                child: ChoiceChip(
                  label: const Text('All crops'),
                  selected: _cropFilter == 'all',
                  onSelected: (_) => setState(() => _cropFilter = 'all'),
                ),
              ),
              for (final c in widget.state.crops)
                Padding(
                  padding: const EdgeInsets.only(right: 8),
                  child: ChoiceChip(
                    label: Text(c.name),
                    selected: _cropFilter == c.id,
                    onSelected: (_) => setState(() => _cropFilter = c.id),
                  ),
                ),
            ],
          ),
        ),
        const SizedBox(height: 14),

        if (!_showNotes) ...[
          if (obsList.isEmpty)
            EmptyState(
              icon: Icons.menu_book_outlined,
              title: 'No observations yet',
              message: 'Record daily crop growth with photos and stage updates.',
              actionLabel: 'Log observation',
              onAction: _openCreateSheet,
            )
          else
            for (final obs in obsList)
              _buildObsCard(context, obs),
        ] else ...[
          if (noteList.isEmpty)
            EmptyState(
              icon: Icons.note_outlined,
              title: 'No notes saved',
              message: 'Keep soil recipes, pest checks, and care tips handy.',
              actionLabel: 'Add growth note',
              onAction: _openCreateSheet,
            )
          else
            for (final n in noteList)
              Card(
                margin: const EdgeInsets.only(bottom: 10),
                child: ListTile(
                  title: Text(n.content),
                  subtitle: Text('${_cropName(n.cropId)} · ${FarmDateUtils.formatShort(n.date)}'),
                  trailing: IconButton(
                    icon: const Icon(Icons.delete_outline, size: 18),
                    onPressed: () => widget.state.deleteNote(n.id),
                  ),
                ),
              ),
        ],
      ],
    );
  }

  String _cropName(String id) {
    return widget.state.crops.where((c) => c.id == id).firstOrNull?.name ?? 'Crop';
  }

  Widget _buildObsCard(BuildContext context, Observation obs) {
    final theme = Theme.of(context);
    return Card(
      margin: const EdgeInsets.only(bottom: 10),
      child: Padding(
        padding: const EdgeInsets.all(14),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Text(
                  '${FarmDateUtils.formatShort(obs.date)} · ${_cropName(obs.cropId)}',
                  style: TextStyle(fontSize: 11.5, fontWeight: FontWeight.w600, color: theme.hintColor),
                ),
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
                child: Image.memory(base64Decode(obs.photoBase64!), height: 155, width: double.infinity, fit: BoxFit.cover),
              ),
            ],
            const SizedBox(height: 6),
            Text(
              '${obs.healthStatus}${obs.heightCm != null ? ' · Height ${obs.heightCm!.toStringAsFixed(0)} cm' : ''}',
              style: TextStyle(fontSize: 11.5, fontWeight: FontWeight.w600, color: theme.colorScheme.primary),
            ),
          ],
        ),
      ),
    );
  }
}
