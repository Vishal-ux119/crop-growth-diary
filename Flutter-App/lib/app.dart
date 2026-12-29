import 'package:flutter/material.dart';
import 'core/theme/app_theme.dart';
import 'data/repositories/app_state.dart';
import 'features/auth/auth_screen.dart';
import 'features/auth/splash_screen.dart';
import 'features/calendar/calendar_screen.dart';
import 'features/crops/crops_screen.dart';
import 'features/dashboard/home_screen.dart';
import 'features/diary/diary_screen.dart';
import 'features/profile/profile_screen.dart';

class CropGrowthDiaryApp extends StatelessWidget {
  const CropGrowthDiaryApp({super.key, required this.state});

  final AppState state;

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: state,
      builder: (context, _) {
        return MaterialApp(
          title: 'Crop Growth Diary',
          debugShowCheckedModeBanner: false,
          theme: AppTheme.light(),
          darkTheme: AppTheme.dark(),
          themeMode: state.settings.darkMode ? ThemeMode.dark : ThemeMode.light,
          home: _buildRoot(),
        );
      },
    );
  }

  Widget _buildRoot() {
    if (!state.ready) {
      return const Scaffold(
        backgroundColor: Color(0xFF1B432A),
        body: Center(child: CircularProgressIndicator(color: Color(0xFFE9F2DF))),
      );
    }
    if (state.showSplash) {
      return SplashScreen(onContinue: state.finishSplash);
    }
    if (state.currentUser == null) {
      return AuthScreen(state: state);
    }
    return _MainShell(state: state);
  }
}

class _MainShell extends StatelessWidget {
  const _MainShell({required this.state});

  final AppState state;

  @override
  Widget build(BuildContext context) {
    final pages = [
      HomeScreen(state: state),
      CropsScreen(state: state),
      DiaryScreen(state: state),
      CalendarScreen(state: state),
      ProfileScreen(state: state),
    ];

    return Scaffold(
      body: SafeArea(
        child: Center(
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 680),
            child: pages[state.currentTab],
          ),
        ),
      ),
      bottomNavigationBar: NavigationBar(
        selectedIndex: state.currentTab,
        onDestinationSelected: state.setTab,
        destinations: [
          NavigationDestination(
            icon: const Icon(Icons.home_outlined),
            selectedIcon: const Icon(Icons.home),
            label: state.tr('home'),
          ),
          NavigationDestination(
            icon: const Icon(Icons.grid_view_outlined),
            selectedIcon: const Icon(Icons.grid_view),
            label: state.tr('crops'),
          ),
          NavigationDestination(
            icon: const Icon(Icons.menu_book_outlined),
            selectedIcon: const Icon(Icons.menu_book),
            label: state.tr('diary'),
          ),
          NavigationDestination(
            icon: const Icon(Icons.calendar_today_outlined),
            selectedIcon: const Icon(Icons.calendar_today),
            label: state.tr('calendar'),
          ),
          NavigationDestination(
            icon: const Icon(Icons.person_outline),
            selectedIcon: const Icon(Icons.person),
            label: state.tr('profile'),
          ),
        ],
      ),
    );
  }
}
