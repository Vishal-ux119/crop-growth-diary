import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import '../../core/theme/app_theme.dart';
import '../../core/utils/date_utils.dart';
import '../../data/models/models.dart';
import '../../data/repositories/app_state.dart';

class CropFormScreen extends StatefulWidget {
  const CropFormScreen({super.key, required this.state, this.existing});

  final AppState state;
  final Crop? existing;

  @override
  State<CropFormScreen> createState() => _CropFormScreenState();
}

class _CropFormScreenState extends State<CropFormScreen> {
  final _picker = ImagePicker();
  late final TextEditingController _nameCtrl;
  late final TextEditingController _varietyCtrl;
  late final TextEditingController _durationCtrl;
  late final TextEditingController _locationCtrl;
  late final TextEditingController _descCtrl;

  late CropCategory _category;
  late GrowthStage _stage;
  late String _plantingDate;
  String? _photoBase64;
  String? _error;

  @override
  void initState() {
    super.initState();
    final e = widget.existing;
    _nameCtrl = TextEditingController(text: e?.name ?? '');
    _varietyCtrl = TextEditingController(text: e?.variety ?? '');
    _durationCtrl = TextEditingController(text: (e?.durationDays ?? 75).toString());
    _locationCtrl = TextEditingController(text: e?.location ?? '');
    _descCtrl = TextEditingController(text: e?.description ?? '');
    _category = e?.category ?? CropCategory.vegetable;
    _stage = e?.stage ?? GrowthStage.seedling;
    _plantingDate = e?.plantingDate ?? FarmDateUtils.todayIso();
    _photoBase64 = e?.photoBase64;
  }

  @override
  void dispose() {
    _nameCtrl.dispose();
    _varietyCtrl.dispose();
    _durationCtrl.dispose();
    _locationCtrl.dispose();
    _descCtrl.dispose();
    super.dispose();
  }

  Future<void> _pickPhoto(ImageSource source) async {
    try {
      final file = await _picker.pickImage(source: source, imageQuality: 65, maxWidth: 900);
      if (file == null) return;
      final bytes = await file.readAsBytes();
      setState(() => _photoBase64 = base64Encode(bytes));
    } catch (_) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Could not access photo picker on this platform.')),
      );
    }
  }

  Future<void> _save() async {
    final name = _nameCtrl.text.trim();
    final location = _locationCtrl.text.trim();
    final duration = int.tryParse(_durationCtrl.text.trim()) ?? 0;

    if (name.length < 2) {
      setState(() => _error = 'Enter a crop name (at least 2 characters).');
      return;
    }
    if (duration < 7 || duration > 730) {
      setState(() => _error = 'Duration should be between 7 and 730 days.');
      return;
    }
    if (location.length < 2) {
      setState(() => _error = 'Enter a field or plot location.');
      return;
    }

    final now = DateTime.now().toIso8601String();
    final existing = widget.existing;
    final crop = Crop(
      id: existing?.id ?? 'crop_${DateTime.now().millisecondsSinceEpoch}',
      name: name,
      variety: _varietyCtrl.text.trim(),
      category: _category,
      plantingDate: _plantingDate,
      durationDays: duration,
      location: location,
      description: _descCtrl.text.trim(),
      stage: _stage,
      photoBase64: _photoBase64,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    );
    await widget.state.saveCrop(crop);
    if (!mounted) return;
    Navigator.pop(context);
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final duration = int.tryParse(_durationCtrl.text) ?? 75;
    final estHarvest = FarmDateUtils.addDays(_plantingDate, duration < 1 ? 1 : duration);

    return Scaffold(
      appBar: AppBar(title: Text(widget.existing != null ? 'Edit crop' : 'Add new crop')),
      body: ListView(
        padding: const EdgeInsets.all(18),
        children: [
          // Photo picker card
          Card(
            clipBehavior: Clip.antiAlias,
            child: Column(
              children: [
                if (_photoBase64 != null && _photoBase64!.isNotEmpty)
                  Image.memory(base64Decode(_photoBase64!), height: 170, width: double.infinity, fit: BoxFit.cover)
                else
                  Container(
                    height: 110,
                    width: double.infinity,
                    color: theme.colorScheme.primaryContainer.withValues(alpha: 0.45),
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Icon(Icons.add_photo_alternate_outlined, size: 34, color: theme.colorScheme.primary),
                        const SizedBox(height: 6),
                        Text('Attach a crop photo (optional)', style: TextStyle(fontSize: 12, color: theme.hintColor)),
                      ],
                    ),
                  ),
                Padding(
                  padding: const EdgeInsets.all(10),
                  child: Row(
                    children: [
                      TextButton.icon(
                        onPressed: () => _pickPhoto(ImageSource.camera),
                        icon: const Icon(Icons.camera_alt_outlined, size: 17),
                        label: const Text('Camera'),
                      ),
                      TextButton.icon(
                        onPressed: () => _pickPhoto(ImageSource.gallery),
                        icon: const Icon(Icons.photo_library_outlined, size: 17),
                        label: const Text('Gallery'),
                      ),
                      if (_photoBase64 != null)
                        IconButton(
                          onPressed: () => setState(() => _photoBase64 = null),
                          icon: Icon(Icons.delete_outline, color: theme.colorScheme.error),
                        ),
                    ],
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 14),

          TextField(
            controller: _nameCtrl,
            decoration: const InputDecoration(labelText: 'Crop name *', prefixIcon: Icon(Icons.eco_outlined)),
          ),
          const SizedBox(height: 12),
          TextField(
            controller: _varietyCtrl,
            decoration: const InputDecoration(labelText: 'Variety / cultivar', prefixIcon: Icon(Icons.layers_outlined)),
          ),
          const SizedBox(height: 14),

          Text('CROP TYPE', style: TextStyle(color: theme.hintColor, fontSize: 10.5, fontWeight: FontWeight.w800, letterSpacing: 1)),
          const SizedBox(height: 6),
          Wrap(
            spacing: 8,
            runSpacing: 6,
            children: [
              for (final cat in CropCategory.values)
                ChoiceChip(
                  label: Text(cat.label),
                  selected: _category == cat,
                  onSelected: (_) => setState(() => _category = cat),
                ),
            ],
          ),
          const SizedBox(height: 14),

          Row(
            children: [
              Expanded(
                child: InkWell(
                  borderRadius: BorderRadius.circular(14),
                  onTap: () async {
                    final picked = await showDatePicker(
                      context: context,
                      initialDate: FarmDateUtils.parseIso(_plantingDate),
                      firstDate: DateTime(2020),
                      lastDate: DateTime(2035),
                    );
                    if (picked != null) setState(() => _plantingDate = FarmDateUtils.toIso(picked));
                  },
                  child: InputDecorator(
                    decoration: const InputDecoration(labelText: 'Planting date *', prefixIcon: Icon(Icons.calendar_today_outlined)),
                    child: Text(_plantingDate, style: const TextStyle(fontSize: 14)),
                  ),
                ),
              ),
              const SizedBox(width: 10),
              SizedBox(
                width: 132,
                child: TextField(
                  controller: _durationCtrl,
                  keyboardType: TextInputType.number,
                  decoration: const InputDecoration(labelText: 'Days *', prefixIcon: Icon(Icons.schedule)),
                  onChanged: (_) => setState(() {}),
                ),
              ),
            ],
          ),
          const SizedBox(height: 10),

          Container(
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(
              color: theme.colorScheme.primaryContainer,
              borderRadius: BorderRadius.circular(12),
            ),
            child: Row(
              children: [
                Icon(Icons.event_available_outlined, color: theme.colorScheme.primary, size: 19),
                const SizedBox(width: 8),
                Text('Estimated harvest: ${FarmDateUtils.formatShort(estHarvest)}', style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 13)),
              ],
            ),
          ),
          const SizedBox(height: 14),

          TextField(
            controller: _locationCtrl,
            decoration: const InputDecoration(labelText: 'Field / plot location *', prefixIcon: Icon(Icons.location_on_outlined)),
          ),
          const SizedBox(height: 14),

          Text('GROWTH STAGE', style: TextStyle(color: theme.hintColor, fontSize: 10.5, fontWeight: FontWeight.w800, letterSpacing: 1)),
          const SizedBox(height: 6),
          Wrap(
            spacing: 8,
            runSpacing: 6,
            children: [
              for (final st in GrowthStage.values)
                ChoiceChip(
                  label: Text(st.label),
                  selected: _stage == st,
                  onSelected: (_) => setState(() => _stage = st),
                ),
            ],
          ),
          const SizedBox(height: 14),

          TextField(
            controller: _descCtrl,
            maxLines: 3,
            decoration: const InputDecoration(labelText: 'Description / notes', alignLabelWithHint: true),
          ),

          if (_error != null) ...[
            const SizedBox(height: 12),
            Text(_error!, style: TextStyle(color: theme.colorScheme.error, fontSize: 13)),
          ],
          const SizedBox(height: 18),

          SizedBox(
            height: 52,
            child: FilledButton.icon(
              onPressed: _save,
              icon: const Icon(Icons.check),
              label: Text(widget.existing != null ? 'Update crop' : 'Save crop', style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w700)),
            ),
          ),
        ],
      ),
    );
  }
}
