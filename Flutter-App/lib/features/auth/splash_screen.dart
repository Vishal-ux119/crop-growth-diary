import 'dart:async';
import 'package:flutter/material.dart';

class SplashScreen extends StatefulWidget {
  const SplashScreen({super.key, required this.onContinue});

  final VoidCallback onContinue;

  @override
  State<SplashScreen> createState() => _SplashScreenState();
}

class _SplashScreenState extends State<SplashScreen> {
  Timer? _timer;

  @override
  void initState() {
    super.initState();
    _timer = Timer(const Duration(milliseconds: 1800), widget.onContinue);
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFF1B432A),
      body: Stack(
        children: [
          Positioned(
            top: 70,
            right: -30,
            child: Container(
              width: 210,
              height: 210,
              decoration: const BoxDecoration(
                shape: BoxShape.circle,
                color: Color(0x662E6240),
              ),
            ),
          ),
          Positioned(
            top: 105,
            right: 26,
            child: Container(
              width: 88,
              height: 88,
              decoration: const BoxDecoration(
                shape: BoxShape.circle,
                color: Color(0xFFE9C46A),
              ),
            ),
          ),
          Positioned(
            bottom: -70,
            left: -60,
            right: -60,
            child: Container(
              height: 230,
              decoration: const BoxDecoration(
                color: Color(0xFF2D6A42),
                borderRadius: BorderRadius.vertical(top: Radius.elliptical(420, 140)),
              ),
            ),
          ),
          Positioned(
            bottom: -100,
            left: -40,
            right: -40,
            child: Container(
              height: 190,
              decoration: const BoxDecoration(
                color: Color(0xFF3A7D4F),
                borderRadius: BorderRadius.vertical(top: Radius.elliptical(380, 120)),
              ),
            ),
          ),
          Center(
            child: Padding(
              padding: const EdgeInsets.symmetric(horizontal: 28),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Container(
                    width: 92,
                    height: 92,
                    decoration: BoxDecoration(
                      color: const Color(0xFFE9F2DF),
                      borderRadius: BorderRadius.circular(28),
                    ),
                    child: const Icon(Icons.eco, size: 46, color: Color(0xFF214E32)),
                  ),
                  const SizedBox(height: 24),
                  const Text(
                    'Crop Growth\nDiary',
                    textAlign: TextAlign.center,
                    style: TextStyle(
                      color: Colors.white,
                      fontSize: 36,
                      height: 1.12,
                      fontWeight: FontWeight.w700,
                      letterSpacing: -0.8,
                    ),
                  ),
                  const SizedBox(height: 12),
                  const Text(
                    'Track every seed, note every rain,\nand harvest with confidence.',
                    textAlign: TextAlign.center,
                    style: TextStyle(color: Color(0xFFD5E5D1), fontSize: 15, height: 1.45),
                  ),
                  const SizedBox(height: 32),
                  FilledButton.icon(
                    style: FilledButton.styleFrom(
                      backgroundColor: const Color(0xFFE9F2DF),
                      foregroundColor: const Color(0xFF214E32),
                      padding: const EdgeInsets.symmetric(horizontal: 26, vertical: 15),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                    ),
                    onPressed: widget.onContinue,
                    icon: const Icon(Icons.arrow_forward),
                    label: const Text('Get started', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 15)),
                  ),
                  const SizedBox(height: 56),
                ],
              ),
            ),
          ),
          const Positioned(
            bottom: 26,
            left: 0,
            right: 0,
            child: Text(
              'SMART AGRICULTURE · FLUTTER & DART',
              textAlign: TextAlign.center,
              style: TextStyle(color: Color(0xFFD3E4CE), fontSize: 10, fontWeight: FontWeight.w700, letterSpacing: 1.8),
            ),
          ),
        ],
      ),
    );
  }
}
