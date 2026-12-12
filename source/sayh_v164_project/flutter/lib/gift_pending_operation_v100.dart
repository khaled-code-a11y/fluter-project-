import 'dart:convert';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';

/// Stores only an idempotency token and its binding, never gift or bank details.
/// A pending record must be written before dispatching its callable.
class GiftPendingOperationV100 {
  static const _storage = FlutterSecureStorage();
  static const _prefix = 'sayh.gift.pending.v100.';
  // Local retention only. Server receipts must NOT be pruned on this schedule.
  static const maxAge = Duration(days: 7);
  final DateTime Function() now;
  final FlutterSecureStorage storage;
  const GiftPendingOperationV100({this.storage = _storage, this.now = DateTime.now});

  String _key(String bookingId) => '$_prefix${base64Url.encode(utf8.encode(bookingId))}';

  Future<void> save({required String bookingId, required String uid,
      required String action, required String requestId}) async {
    if (bookingId.isEmpty || uid.isEmpty ||
        !{'accept', 'decline', 'requestReschedule'}.contains(action) ||
        !RegExp(r'^[a-f0-9]{32}$').hasMatch(requestId)) {
      throw const FormatException('Invalid pending gift operation');
    }
    await storage.write(key: _key(bookingId), value: jsonEncode({
      'v': 1, 'bookingId': bookingId, 'uid': uid,
      'action': action, 'requestId': requestId,
      'createdAtMs': now().toUtc().millisecondsSinceEpoch,
    }));
  }

  Future<({String action, String requestId})?> load(String bookingId, String uid) async {
    final value = await storage.read(key: _key(bookingId));
    if (value == null) return null;
    try {
      final data = jsonDecode(value);
      if (data is! Map || data['v'] != 1 ||
          data['bookingId'] != bookingId || data['uid'] != uid ||
          !{'accept', 'decline', 'requestReschedule'}.contains(data['action']) ||
          data['requestId'] is! String ||
          !RegExp(r'^[a-f0-9]{32}$').hasMatch(data['requestId']) ||
          data['createdAtMs'] is! int) {
        // Never expose or reuse an operation from another account.
        throw const FormatException('Pending operation cannot be safely restored');
      }
      final createdAt = DateTime.fromMillisecondsSinceEpoch(
          data['createdAtMs'] as int, isUtc: true);
      final age = now().toUtc().difference(createdAt);
      if (age.isNegative || age > maxAge) {
        // Do not delete or reissue a potentially committed request.
        // Fail closed until server-side reconciliation is available.
        throw StateError('Pending operation requires reconciliation');
      }
      return (action: data['action'] as String, requestId: data['requestId'] as String);
    } on FormatException {
      rethrow;
    } on StateError {
      rethrow;
    } catch (_) {
      throw StateError('Unable to validate pending operation');
    }
  }

  /// Read identity-bound metadata even when expired, for READ-ONLY reconciliation.
  /// Never returns a token that the caller can dispatch without fresh validation.
  Future<({String action, String requestId})> inspectForReconciliation(
      String bookingId, String uid) async {
    final raw = await storage.read(key: _key(bookingId));
    if (raw == null) throw StateError('No pending record');
    try {
      final data = jsonDecode(raw);
      if (data is! Map || data['v'] != 1 || data['bookingId'] != bookingId ||
          data['uid'] != uid ||
          !{'accept','decline','requestReschedule'}.contains(data['action']) ||
          data['requestId'] is! String ||
          !RegExp(r'^[a-f0-9]{32}$').hasMatch(data['requestId'])) {
        throw const FormatException('Unverifiable pending record');
      }
      return (action: data['action'] as String, requestId: data['requestId'] as String);
    } on FormatException { rethrow; } catch (_) {
      throw StateError('Unable to inspect pending record');
    }
  }

  Future<void> clear(String bookingId) => storage.delete(key: _key(bookingId));
}
