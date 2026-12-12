import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:sayh_gift_ui/booking_cancellation_confirmation.dart';

void main() {
  Future<void> open(WidgetTester tester, ValueChanged<bool?> onResult,
      {int? count}) async {
    await tester.pumpWidget(MaterialApp(home: Scaffold(body: Builder(
      builder: (context) => TextButton(
        onPressed: () async => onResult(await confirmBookingCancellation(
          context, groupedService: true, remainingServices: count)),
        child: const Text('فتح'),
      ),
    ))));
    await tester.tap(find.text('فتح'));
    await tester.pumpAndSettle();
  }

  testWidgets('going back does not authorize cancellation', (tester) async {
    bool? result;
    await open(tester, (value) => result = value);
    expect(find.textContaining('وتستمر بقية الخدمات'), findsOneWidget);
    await tester.tap(find.text('رجوع'));
    await tester.pumpAndSettle();
    expect(result, isFalse);
  });

  testWidgets('only explicit confirmation authorizes cancellation', (tester) async {
    bool? result;
    await open(tester, (value) => result = value, count: 2);
    expect(find.textContaining('المتبقية (2)'), findsOneWidget);
    expect(result, isNull);
    await tester.tap(find.text('تأكيد الإلغاء'));
    await tester.pumpAndSettle();
    expect(result, isTrue);
  });

  testWidgets('system back leaves cancellation unauthorized', (tester) async {
    bool? result;
    await open(tester, (value) => result = value);
    await tester.binding.handlePopRoute();
    await tester.pumpAndSettle();
    expect(result, isNot(isTrue));
  });
}
