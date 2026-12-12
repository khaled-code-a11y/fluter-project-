import 'package:flutter_test/flutter_test.dart';
import 'package:sayh_gift_ui/queue_preview.dart';

void main() {
  test('preview number is local and ahead is correctly calculated', () {
    const initial = QueuePreview(current: 12, waiting: [13, 14, 15]);
    expect(initial.ahead, 3);
    final requested = initial.requestLocalPreview();
    expect(requested.myNumber, 16);
    expect(requested.ahead, 3);
    final advanced = requested.completeCurrentPreview();
    expect(advanced.current, 13);
    expect(advanced.ahead, 2);
  });
  test('empty waiting list does not advance', () {
    const initial = QueuePreview(current: 12, waiting: []);
    expect(initial.completeCurrentPreview().current, 12);
  });
}
