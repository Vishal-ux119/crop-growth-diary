import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../../core/theme/app_theme.dart';
import '../../core/utils/date_utils.dart';
import '../../core/widgets/common_widgets.dart';
import '../../data/repositories/app_state.dart';
import '../../services/report_service.dart';

class ReportsScreen extends StatefulWidget {
  const ReportsScreen({super.key, required this.state, this.initialCropId});

  final AppState state;
  final String? initialCropId;

  @override
  State<ReportsScreen> createState() => _ReportsScreenState();
}

class _ReportsScreenState extends State<ReportsScreen> {
  late String _scope;

  @override
  void initState() {
    super.initState();
    _scope = widget.initialCropId ?? 'all';
  }

  @override
  Widget build(BuildContext context) {
    final crops = _scope == 'all'
        ? widget.state.crops
        : widget.state.crops.where((c) => c.id == _scope).toList();
    final obsCount = widget.state.observations.where((o) => crops.any((c) => c.id == o.cropId)).length;
    final notesCount = widget.state.notes.where((n) => crops.any((c) => c.id == n.cropId)).length;
    final title = _scope == 'all'
        ? 'Full Farm Growth Report'
        : '${crops.firstOrNull?.name ?? 'Crop'} Growth Report';

    final reportText = ReportService.buildSummary(
      title: title,
      user: widget.state.currentUser,
      crops: crops,
      observations: widget.state.observations,
      notes: widget.state.notes,
      reminders: widget.state.reminders,
    );

    return Scaffold(
      appBar: AppBar(title: const Text('Growth reports')),
      body: ListView(
        padding: const EdgeInsets.all(18),
        children: [
          SizedBox(
            height: 38,
            child: ListView(
              scrollDirection: Axis.horizontal,
              children: [
                Padding(
                  padding: const EdgeInsets.only(right: 8),
                  child: ChoiceChip(
                    label: const Text('All crops'),
                    selected: _scope == 'all',
                    onSelected: (_) => setState(() => _scope = 'all'),
                  ),
                ),
                for (final c in widget.state.crops)
                  Padding(
                    padding: const EdgeInsets.only(right: 8),
                    child: ChoiceChip(
                      label: Text(c.name),
                      selected: _scope == c.id,
                      onSelected: (_) => setState(() => _scope = c.id),
                    ),
                  ),
              ],
            ),
          ),
          const SizedBox(height: 14),
          Container(
            padding: const EdgeInsets.all(18),
            decoration: BoxDecoration(color: AppColors.deepGreen, borderRadius: BorderRadius.circular(18)),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text('REPORT PREVIEW', style: TextStyle(color: Color(0xFFBBD1B6), fontSize: 10, fontWeight: FontWeight.w800, letterSpacing: 1.4)),
                const SizedBox(height: 5),
                Text(title, style: const TextStyle(color: Colors.white, fontSize: 21, fontWeight: FontWeight.w700)),
                const SizedBox(height: 3),
                Text(
                  '${widget.state.currentUser?.farmName ?? 'Greenfield Farm'} · Generated ${FarmDateUtils.formatShort(FarmDateUtils.todayIso())}',
                  style: const TextStyle(color: Color(0xFFD3E1D1), fontSize: 12),
                ),
              ],
            ),
          ),
          const SizedBox(height: 14),
          Row(
            children: [
              StatCard(icon: Icons.eco_outlined, label: 'Crops', value: crops.length, tint: AppColors.primary, bg: AppColors.paleGreen),
              const SizedBox(width: 10),
              StatCard(icon: Icons.menu_book_outlined, label: 'Entries', value: obsCount, tint: const Color(0xFFA37722), bg: const Color(0xFFF9F0D8)),
              const SizedBox(width: 10),
              StatCard(icon: Icons.sticky_note_2_outlined, label: 'Notes', value: notesCount, tint: const Color(0xFF9B703A), bg: const Color(0xFFF4EBDD)),
            ],
          ),
          const SizedBox(height: 14),
          SizedBox(
            height: 48,
            child: FilledButton.icon(
              onPressed: () async {
                await Clipboard.setData(ClipboardData(text: reportText));
                if (!context.mounted) return;
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(content: Text('Report copied to clipboard!')),
                );
              },
              icon: const Icon(Icons.copy_outlined),
              label: const Text('Copy full report'),
            ),
          ),
          const SizedBox(height: 16),
          Card(
            child: Padding(
              padding: const EdgeInsets.all(14),
              child: SelectableText(
                reportText,
                style: const TextStyle(fontFamily: 'monospace', fontSize: 12, height: 1.5),
              ),
            ),
          ),
        ],
      ),
    );
  }
}
