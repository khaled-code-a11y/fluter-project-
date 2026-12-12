import 'package:flutter_test/flutter_test.dart';
import 'package:sayh_gift_ui/main.dart';

void main() {
  testWidgets('offline preview displays sections and disclaimer', (tester) async {
    await tester.pumpWidget(const SayhApp());
    expect(find.text('الخرج • نسخة معاينة محلية'), findsOneWidget);
    await tester.tap(find.text('فاجئ من تحب 🎁'));
    await tester.pump();
    expect(find.textContaining('لا تعمل حتى إكمال الربط الآمن'), findsOneWidget);
  });
}
