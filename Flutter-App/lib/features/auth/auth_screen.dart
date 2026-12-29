import 'package:flutter/material.dart';
import '../../core/utils/validation.dart';
import '../../data/repositories/app_state.dart';

class AuthScreen extends StatefulWidget {
  const AuthScreen({super.key, required this.state});

  final AppState state;

  @override
  State<AuthScreen> createState() => _AuthScreenState();
}

class _AuthScreenState extends State<AuthScreen> {
  final _nameCtrl = TextEditingController();
  final _farmCtrl = TextEditingController();
  final _emailCtrl = TextEditingController();
  final _passwordCtrl = TextEditingController();
  bool _isRegistering = false;
  bool _obscure = true;
  bool _submitting = false;
  String? _error;

  @override
  void dispose() {
    _nameCtrl.dispose();
    _farmCtrl.dispose();
    _emailCtrl.dispose();
    _passwordCtrl.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    if (_isRegistering && _nameCtrl.text.trim().length < 2) {
      setState(() => _error = 'Enter your full name to create an account.');
      return;
    }
    final emailErr = Validators.email(_emailCtrl.text);
    if (emailErr != null) {
      setState(() => _error = emailErr);
      return;
    }
    final passErr = Validators.password(_passwordCtrl.text);
    if (passErr != null) {
      setState(() => _error = passErr);
      return;
    }

    setState(() {
      _error = null;
      _submitting = true;
    });
    final err = _isRegistering
        ? await widget.state.register(
            name: _nameCtrl.text,
            email: _emailCtrl.text,
            password: _passwordCtrl.text,
            farmName: _farmCtrl.text,
          )
        : await widget.state.signIn(_emailCtrl.text, _passwordCtrl.text);
    if (!mounted) return;
    setState(() {
      _submitting = false;
      _error = err;
    });
  }

  void _fillDemo() {
    setState(() {
      _isRegistering = false;
      _emailCtrl.text = 'alex@greenfield.farm';
      _passwordCtrl.text = 'farm1234';
      _error = null;
    });
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Scaffold(
      body: SafeArea(
        child: Center(
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 460),
            child: SingleChildScrollView(
              padding: const EdgeInsets.all(22),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Container(
                        width: 38,
                        height: 38,
                        decoration: BoxDecoration(
                          color: theme.colorScheme.primaryContainer,
                          borderRadius: BorderRadius.circular(12),
                        ),
                        child: Icon(Icons.eco, color: theme.colorScheme.primary, size: 22),
                      ),
                      const SizedBox(width: 10),
                      const Text(
                        'CROP GROWTH DIARY',
                        style: TextStyle(fontSize: 11, fontWeight: FontWeight.w800, letterSpacing: 1.9),
                      ),
                    ],
                  ),
                  const SizedBox(height: 32),
                  Text(
                    _isRegistering ? 'START YOUR DIARY' : 'YOUR FARM, IN SEASON',
                    style: TextStyle(
                      color: theme.colorScheme.primary,
                      fontSize: 10.5,
                      fontWeight: FontWeight.w800,
                      letterSpacing: 1.5,
                    ),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    _isRegistering ? 'Create your\nfarm account.' : 'Good things\ngrow here.',
                    style: const TextStyle(fontSize: 34, height: 1.12, fontWeight: FontWeight.w700, letterSpacing: -0.8),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    _isRegistering
                        ? 'Keep your crops, observations, reminders, and reports organized offline.'
                        : 'Sign in to continue tracking your crops, weather, and growth milestones.',
                    style: TextStyle(color: theme.hintColor, fontSize: 13.5, height: 1.45),
                  ),
                  const SizedBox(height: 22),
                  Card(
                    child: Padding(
                      padding: const EdgeInsets.all(18),
                      child: Column(
                        children: [
                          if (_isRegistering) ...[
                            TextField(
                              controller: _nameCtrl,
                              textCapitalization: TextCapitalization.words,
                              decoration: const InputDecoration(
                                labelText: 'Full name',
                                prefixIcon: Icon(Icons.person_outline),
                              ),
                            ),
                            const SizedBox(height: 12),
                            TextField(
                              controller: _farmCtrl,
                              decoration: const InputDecoration(
                                labelText: 'Farm name (optional)',
                                prefixIcon: Icon(Icons.home_outlined),
                              ),
                            ),
                            const SizedBox(height: 12),
                          ],
                          TextField(
                            controller: _emailCtrl,
                            keyboardType: TextInputType.emailAddress,
                            decoration: const InputDecoration(
                              labelText: 'Email address',
                              prefixIcon: Icon(Icons.mail_outline),
                            ),
                          ),
                          const SizedBox(height: 12),
                          TextField(
                            controller: _passwordCtrl,
                            obscureText: _obscure,
                            decoration: InputDecoration(
                              labelText: 'Password',
                              prefixIcon: const Icon(Icons.lock_outline),
                              suffixIcon: IconButton(
                                onPressed: () => setState(() => _obscure = !_obscure),
                                icon: Icon(_obscure ? Icons.visibility_outlined : Icons.visibility_off_outlined),
                              ),
                            ),
                          ),
                          if (_error != null) ...[
                            const SizedBox(height: 12),
                            Container(
                              width: double.infinity,
                              padding: const EdgeInsets.all(11),
                              decoration: BoxDecoration(
                                color: theme.colorScheme.error.withValues(alpha: 0.12),
                                borderRadius: BorderRadius.circular(12),
                              ),
                              child: Text(
                                _error!,
                                style: TextStyle(color: theme.colorScheme.error, fontSize: 12.5),
                              ),
                            ),
                          ],
                          const SizedBox(height: 16),
                          SizedBox(
                            width: double.infinity,
                            height: 50,
                            child: FilledButton.icon(
                              onPressed: _submitting ? null : _submit,
                              icon: const Icon(Icons.arrow_forward),
                              label: Text(
                                _submitting
                                    ? 'Please wait...'
                                    : (_isRegistering ? 'Create account' : 'Sign in'),
                                style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w700),
                              ),
                            ),
                          ),
                          if (!_isRegistering) ...[
                            const SizedBox(height: 10),
                            SizedBox(
                              width: double.infinity,
                              child: TextButton.icon(
                                onPressed: _fillDemo,
                                icon: const Icon(Icons.badge_outlined, size: 17),
                                label: const Text('Use demo account (alex@greenfield.farm)'),
                              ),
                            ),
                          ],
                        ],
                      ),
                    ),
                  ),
                  const SizedBox(height: 14),
                  Wrap(
                    alignment: WrapAlignment.center,
                    crossAxisAlignment: WrapCrossAlignment.center,
                    children: [
                      Text(
                        _isRegistering ? 'Already have an account?' : 'New to Crop Growth Diary?',
                        style: TextStyle(color: theme.hintColor),
                      ),
                      TextButton(
                        onPressed: () => setState(() {
                          _isRegistering = !_isRegistering;
                          _error = null;
                        }),
                        child: Text(_isRegistering ? 'Sign in' : 'Create account'),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}
