/// Pure local queue preview. No bookings, personal data, or network requests.
/// The real queue must be authoritative in Firestore and salon-approved.
class QueuePreview {
  final int current;
  final List<int> waiting;
  final int? myNumber;
  const QueuePreview({required this.current, required this.waiting, this.myNumber});

  int get ahead => myNumber == null
      ? waiting.where((number) => number > current).length
      : waiting.where((number) => number > current && number < myNumber!).length;

  int get nextNumber => [current, ...waiting].fold<int>(0, (max, value) => value > max ? value : max) + 1;

  QueuePreview requestLocalPreview() => QueuePreview(
        current: current,
        waiting: [...waiting, nextNumber],
        myNumber: nextNumber,
      );

  QueuePreview completeCurrentPreview() {
    final future = waiting.where((number) => number > current).toList()..sort();
    if (future.isEmpty) return this;
    return QueuePreview(current: future.first, waiting: waiting, myNumber: myNumber);
  }
}
