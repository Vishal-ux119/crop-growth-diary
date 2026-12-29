import 'package:crop_growth_diary/app.dart';
import 'package:crop_growth_diary/core/utils/date_utils.dart';
import 'package:crop_growth_diary/core/utils/validation.dart';
import 'package:crop_growth_diary/data/repositories/app_state.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';

void main() {
  test('Harvest date calculator adds duration accurately', () {
    expect(FarmDateUtils.addDays('2026-01-01', 75), '2026-03-17');
    expect(FarmDateUtils.addDays('2026-06-10', 45), '2026-07-25');
  });

  test('Email and password validation catch invalid inputs', () {
    expect(Validators.email('bad-email'), isNotNull);
    expect(Validators.email('farmer@example.com'), isNull);
    expect(Validators.password('123'), isNotNull);
    expect(Validators.password('farm1234'), isNull);
  });

  testWidgets('App launches splash screen cleanly', (tester) async {
    SharedPreferences.setMockInitialValues({});
    final state = AppState();
    await state.init();
    await tester.pumpWidget(CropGrowthDiaryApp(state: state));
    expect(find.textContaining('Crop Growth'), findsOneWidget);
    expect(find.text('Get started'), findsOneWidget);
    await tester.pump(const Duration(seconds: 2));
  });
}
