import 'package:flutter/material.dart';
import '../../core/theme/app_theme.dart';
import '../../core/widgets/common_widgets.dart';
import '../../data/repositories/app_state.dart';
import 'crop_details_screen.dart';
import 'crop_form_screen.dart';

class CropsScreen extends StatefulWidget {
  const CropsScreen({super.key, required this.state});

  final AppState state;

  @override
  State<CropsScreen> createState() => _CropsScreenState();
}

class _CropsScreenState extends State<CropsScreen> {
  final _searchCtrl = TextEditingController();
  GrowthStage? _stageFilter;
  CropCategory? _categoryFilter;

  @override
  void dispose() {
    _searchCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final q = _searchCtrl.text.trim().toLowerCase();

    final filtered = widget.state.crops.where((c) {
      if (_stageFilter != null && c.stage != _stageFilter) return false;
      if (_categoryFilter != null && c.category != _categoryFilter) return false;
      if (q.isEmpty) return true;
      return c.name.toLowerCase().contains(q) ||
          c.variety.toLowerCase().contains(q) ||
          c.category.label.toLowerCase().contains(q) ||
          c.location.toLowerCase().contains(q) ||
          c.plantingDate.contains(q) ||
          c.stage.label.toLowerCase().contains(q);
    }).toList();

    final growingCount = widget.state.crops.where((c) => c.stage != GrowthStage.harvested).length;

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
                  Text('CROP MANAGEMENT', style: TextStyle(color: theme.colorScheme.primary, fontSize: 10, fontWeight: FontWeight.w800, letterSpacing: 1.5)),
                  const SizedBox(height: 4),
                  Text(widget.state.tr('myCrops'), style: const TextStyle(fontSize: 28, fontWeight: FontWeight.w700)),
                  Text('${widget.state.crops.length} crops tracked · $growingCount growing', style: TextStyle(color: theme.hintColor, fontSize: 13)),
                ],
              ),
            ),
            FilledButton.icon(
              onPressed: () => Navigator.push(context, MaterialPageRoute<void>(builder: (_) => CropFormScreen(state: widget.state))),
              icon: const Icon(Icons.add, size: 18),
              label: const Text('Add'),
            ),
          ],
        ),
        const SizedBox(height: 16),

        TextField(
          controller: _searchCtrl,
          onChanged: (_) => setState(() {}),
          decoration: InputDecoration(
            hintText: 'Search by name, type, location, or date...',
            prefixIcon: const Icon(Icons.search),
            suffixIcon: _searchCtrl.text.isNotEmpty
                ? IconButton(
                    icon: const Icon(Icons.clear),
                    onPressed: () => setState(_searchCtrl.clear),
                  )
                : null,
          ),
        ),
        const SizedBox(height: 14),

        Text('GROWTH STAGE', style: TextStyle(color: theme.hintColor, fontSize: 10, fontWeight: FontWeight.w800, letterSpacing: 1.2)),
        const SizedBox(height: 6),
        SizedBox(
          height: 38,
          child: ListView(
            scrollDirection: Axis.horizontal,
            children: [
              Padding(
                padding: const EdgeInsets.only(right: 8),
                child: ChoiceChip(
                  label: const Text('All stages'),
                  selected: _stageFilter == null,
                  onSelected: (_) => setState(() => _stageFilter = null),
                ),
              ),
              for (final stage in GrowthStage.values)
                Padding(
                  padding: const EdgeInsets.only(right: 8),
                  child: ChoiceChip(
                    label: Text(stage.label),
                    selected: _stageFilter == stage,
                    onSelected: (_) => setState(() => _stageFilter = stage),
                  ),
                ),
            ],
          ),
        ),
        const SizedBox(height: 12),

        Text('CROP CATEGORY', style: TextStyle(color: theme.hintColor, fontSize: 10, fontWeight: FontWeight.w800, letterSpacing: 1.2)),
        const SizedBox(height: 6),
        SizedBox(
          height: 38,
          child: ListView(
            scrollDirection: Axis.horizontal,
            children: [
              Padding(
                padding: const EdgeInsets.only(right: 8),
                child: ChoiceChip(
                  label: const Text('All types'),
                  selected: _categoryFilter == null,
                  onSelected: (_) => setState(() => _categoryFilter = null),
                ),
              ),
              for (final cat in CropCategory.values)
                Padding(
                  padding: const EdgeInsets.only(right: 8),
                  child: ChoiceChip(
                    label: Text(cat.label),
                    selected: _categoryFilter == cat,
                    onSelected: (_) => setState(() => _categoryFilter = cat),
                  ),
                ),
            ],
          ),
        ),
        const SizedBox(height: 12),

        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text('Showing ${filtered.length} of ${widget.state.crops.length} crops', style: TextStyle(fontSize: 12, color: theme.hintColor)),
            if (q.isNotEmpty || _stageFilter != null || _categoryFilter != null)
              TextButton(
                onPressed: () => setState(() {
                  _searchCtrl.clear();
                  _stageFilter = null;
                  _categoryFilter = null;
                }),
                child: const Text('Reset filters'),
              ),
          ],
        ),

        if (filtered.isEmpty)
          EmptyState(
            icon: Icons.eco_outlined,
            title: 'No matching crops',
            message: 'Try clearing your search or filters, or add a new crop.',
            actionLabel: 'Add new crop',
            onAction: () => Navigator.push(context, MaterialPageRoute<void>(builder: (_) => CropFormScreen(state: widget.state))),
          )
        else
          for (final crop in filtered)
            CropCard(
              crop: crop,
              onTap: () => Navigator.push(
                context,
                MaterialPageRoute<void>(builder: (_) => CropDetailsScreen(state: widget.state, cropId: crop.id)),
              ),
            ),
      ],
    );
  }
}
