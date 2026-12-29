import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import '../../core/utils/date_utils.dart';
import '../../core/utils/validation.dart';
import '../../data/repositories/app_state.dart';
import '../reports/reports_screen.dart';
import '../settings/settings_screen.dart';

class ProfileScreen extends StatefulWidget {
  const ProfileScreen({super.key, required this.state});

  final AppState state;

  @override
  State<ProfileScreen> createState() => _ProfileScreenState();
}

class _ProfileScreenState extends State<ProfileScreen> {
  bool _editing = false;
  final _nameCtrl = TextEditingController();
  final _emailCtrl = TextEditingController();
  final _farmCtrl = TextEditingController();
  final _locCtrl = TextEditingController();
  final _picker = ImagePicker();

  @override
  void dispose() {
    _nameCtrl.dispose();
    _emailCtrl.dispose();
    _farmCtrl.dispose();
    _locCtrl.dispose();
    super.dispose();
  }

  void _startEdit() {
    final u = widget.state.currentUser;
    _nameCtrl.text = u?.name ?? '';
    _emailCtrl.text = u?.email ?? '';
    _farmCtrl.text = u?.farmName ?? '';
    _locCtrl.text = u?.location ?? '';
    setState(() => _editing = true);
  }

  Future<void> _save() async {
    if (_nameCtrl.text.trim().length < 2) return;
    if (Validators.email(_emailCtrl.text) != null) return;
    await widget.state.updateProfile(
      name: _nameCtrl.text.trim(),
      email: _emailCtrl.text.trim(),
      farmName: _farmCtrl.text.trim(),
      location: _locCtrl.text.trim(),
    );
    setState(() => _editing = false);
  }

  Future<void> _pickAvatar() async {
    try {
      final f = await _picker.pickImage(source: ImageSource.gallery, imageQuality: 60, maxWidth: 400);
      if (f == null) return;
      final bytes = await f.readAsBytes();
      await widget.state.updateProfile(avatarBase64: base64Encode(bytes));
    } catch (_) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Could not open image picker.')),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final user = widget.state.currentUser;
    final initials = (user?.name ?? 'G')
        .split(' ')
        .where((e) => e.isNotEmpty)
        .map((e) => e[0])
        .take(2)
        .join()
        .toUpperCase();

    return ListView(
      padding: const EdgeInsets.fromLTRB(18, 14, 18, 28),
      children: [
        Text('GROWER PROFILE', style: TextStyle(color: theme.colorScheme.primary, fontSize: 10, fontWeight: FontWeight.w800, letterSpacing: 1.5)),
        const SizedBox(height: 4),
        Text(widget.state.tr('profile'), style: const TextStyle(fontSize: 28, fontWeight: FontWeight.w700)),
        const SizedBox(height: 16),

        Card(
          child: Padding(
            padding: const EdgeInsets.all(20),
            child: Column(
              children: [
                Stack(
                  alignment: Alignment.bottomRight,
                  children: [
                    CircleAvatar(
                      radius: 42,
                      backgroundColor: theme.colorScheme.primaryContainer,
                      backgroundImage: user?.avatarBase64 != null && user!.avatarBase64!.isNotEmpty
                          ? MemoryImage(base64Decode(user.avatarBase64!))
                          : null,
                      child: user?.avatarBase64 == null || user!.avatarBase64!.isEmpty
                          ? Text(initials, style: TextStyle(fontSize: 26, fontWeight: FontWeight.w700, color: theme.colorScheme.primary))
                          : null,
                    ),
                    IconButton.filled(
                      onPressed: _pickAvatar,
                      icon: const Icon(Icons.camera_alt_outlined, size: 16),
                      style: IconButton.styleFrom(minimumSize: const Size(30, 30), padding: EdgeInsets.zero),
                    ),
                  ],
                ),
                const SizedBox(height: 12),
                if (_editing) ...[
                  TextField(controller: _nameCtrl, decoration: const InputDecoration(labelText: 'Name')),
                  const SizedBox(height: 10),
                  TextField(controller: _emailCtrl, decoration: const InputDecoration(labelText: 'Email')),
                  const SizedBox(height: 10),
                  TextField(controller: _farmCtrl, decoration: const InputDecoration(labelText: 'Farm name')),
                  const SizedBox(height: 10),
                  TextField(controller: _locCtrl, decoration: const InputDecoration(labelText: 'Location')),
                  const SizedBox(height: 14),
                  Row(
                    children: [
                      Expanded(child: OutlinedButton(onPressed: () => setState(() => _editing = false), child: const Text('Cancel'))),
                      const SizedBox(width: 10),
                      Expanded(child: FilledButton(onPressed: _save, child: const Text('Save'))),
                    ],
                  ),
                ] else ...[
                  Text(user?.name ?? 'Grower', style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w700)),
                  Text(user?.email ?? '', style: TextStyle(color: theme.hintColor, fontSize: 13)),
                  const Divider(height: 24),
                  ListTile(dense: true, leading: const Icon(Icons.home_outlined), title: const Text('Farm name'), subtitle: Text(user?.farmName ?? 'Greenfield Farm')),
                  ListTile(dense: true, leading: const Icon(Icons.location_on_outlined), title: const Text('Location'), subtitle: Text(user?.location ?? 'Karnataka, India')),
                  ListTile(
                    dense: true,
                    leading: const Icon(Icons.event_available_outlined),
                    title: const Text('Growing since'),
                    subtitle: Text(user?.joinedDate != null ? FarmDateUtils.formatShort(user!.joinedDate) : 'This season'),
                  ),
                  const SizedBox(height: 8),
                  SizedBox(
                    width: double.infinity,
                    child: OutlinedButton.icon(onPressed: _startEdit, icon: const Icon(Icons.edit_outlined), label: const Text('Edit profile')),
                  ),
                ],
              ],
            ),
          ),
        ),
        const SizedBox(height: 12),

        Card(
          margin: const EdgeInsets.only(bottom: 10),
          child: ListTile(
            leading: Icon(Icons.description_outlined, color: theme.colorScheme.primary),
            title: Text(widget.state.tr('reports'), style: const TextStyle(fontWeight: FontWeight.w700)),
            subtitle: const Text('Preview and export crop growth history'),
            trailing: const Icon(Icons.chevron_right),
            onTap: () => Navigator.push(context, MaterialPageRoute<void>(builder: (_) => ReportsScreen(state: widget.state))),
          ),
        ),
        Card(
          margin: const EdgeInsets.only(bottom: 14),
          child: ListTile(
            leading: Icon(Icons.settings_outlined, color: theme.colorScheme.primary),
            title: Text(widget.state.tr('settings'), style: const TextStyle(fontWeight: FontWeight.w700)),
            subtitle: const Text('Dark mode, language, notifications & weather'),
            trailing: const Icon(Icons.chevron_right),
            onTap: () => Navigator.push(context, MaterialPageRoute<void>(builder: (_) => SettingsScreen(state: widget.state))),
          ),
        ),

        OutlinedButton.icon(
          style: OutlinedButton.styleFrom(
            foregroundColor: theme.colorScheme.error,
            minimumSize: const Size.fromHeight(48),
          ),
          onPressed: widget.state.signOut,
          icon: const Icon(Icons.logout),
          label: Text(widget.state.tr('signOut')),
        ),
      ],
    );
  }
}
