import 'dart:math';
/// SAYH V67: transport-neutral, authenticated server contract.
/// Implement [GiftTransport] using Firebase callable functions or a secure HTTPS API.
/// No client writes directly to gift/booking Firestore documents.
abstract class GiftTransport {
  Future<Map<String, dynamic>> invoke(String operation, Map<String, dynamic> body);
}

class GiftApiException implements Exception {
  final String message;
  const GiftApiException(this.message);
  @override String toString() => message;
}

class GiftApiV67 {
  final GiftTransport transport;
  const GiftApiV67(this.transport);

  /// Bounded server-authorized inbox. Empty pages may still have a next cursor.
  Future<RecipientGiftPage> recipientInbox({int limit = 10, String? cursor}) async {
    if (limit < 1 || limit > 10 ||
        (cursor != null && !RegExp(r'^[A-Za-z0-9_-]{1,128}$').hasMatch(cursor))) {
      throw const GiftApiException('طلب قائمة الهدايا غير صالح');
    }
    final body = <String, dynamic>{'limit': limit};
    if (cursor != null) body['cursor'] = cursor;
    final response = await transport.invoke('recipientGiftInbox', body);
    if (response.keys.toSet().difference({'items', 'nextCursor'}).isNotEmpty ||
        response['items'] is! List ||
        (response['nextCursor'] != null && response['nextCursor'] is! String)) {
      throw const GiftApiException('استجابة غير آمنة من الخادم');
    }
    final rawItems = response['items'] as List;
    if (rawItems.length > limit) throw const GiftApiException('استجابة غير آمنة من الخادم');
    final items = rawItems.map((item) {
      if (item is! Map) throw const GiftApiException('استجابة غير آمنة من الخادم');
      final data = Map<String, dynamic>.from(item);
      const allowed = {'bookingId','salonId','senderName','salonName','serviceNames','status','appointmentAt','revision'};
      if (data.keys.any((key) => !allowed.contains(key)) ||
          data['bookingId'] is! String || data['revision'] is! int ||
          (data['serviceNames'] != null &&
           (data['serviceNames'] is! List ||
            (data['serviceNames'] as List).any((value) => value is! String)))) {
        throw const GiftApiException('استجابة غير آمنة من الخادم');
      }
      return Map<String, dynamic>.unmodifiable(data);
    }).toList(growable: false);
    return RecipientGiftPage(items: items, nextCursor: response['nextCursor'] as String?);
  }

  Future<Map<String, dynamic>> recipientView(String bookingId) async {
    final result = await transport.invoke('recipientGiftView', {'bookingId': bookingId});
    // Fail closed if the server accidentally returns sensitive fields.
    const allowed = {'bookingId','salonId','senderName','salonName','serviceNames','status','appointmentAt','revision'};
    if (result.keys.any((key) => !allowed.contains(key))) {
      throw const GiftApiException('استجابة غير آمنة من الخادم');
    }
    return result;
  }

  /// A token belongs to one booking, action and authenticated user session.
  /// Keep it for an explicit retry; never create a fresh token for that retry.
  String newRecipientActionRequestId() {
    final random = Random.secure();
    return List.generate(16, (_) =>
      random.nextInt(256).toRadixString(16).padLeft(2, '0')).join();
  }

  Future<void> recipientActionWithId(String bookingId, String action,
      String requestId) async {
    if (!{'accept','decline','requestReschedule'}.contains(action)) {
      throw const GiftApiException('إجراء غير مدعوم');
    }
    if (!RegExp(r'^[A-Za-z0-9_-]{1,128}$').hasMatch(requestId)) {
      throw const GiftApiException('معرّف العملية غير صالح');
    }
    await transport.invoke('recipientGiftAction',
      {'bookingId': bookingId, 'action': action, 'requestId': requestId});
  }

  /// Read-only check; a missing receipt is NOT proof the request is safe to repeat.
  Future<bool> recipientActionReceipt(String bookingId, String action, String requestId) async {
    if (!{'accept','decline','requestReschedule'}.contains(action) ||
        !RegExp(r'^[a-f0-9]{32}$').hasMatch(requestId)) {
      throw const GiftApiException('معرّف العملية غير صالح');
    }
    final result = await transport.invoke('recipientGiftActionReceipt',
      {'bookingId': bookingId, 'action': action, 'requestId': requestId});
    if (result.keys.toSet().difference({'found','status'}).isNotEmpty ||
        result['found'] is! bool ||
        (result['found'] == true && result['status'] is! String) ||
        (result['found'] == false && result.containsKey('status'))) {
      throw const GiftApiException('استجابة غير آمنة من الخادم');
    }
    return result['found'] as bool;
  }

  Future<void> recipientAction(String bookingId, String action) =>
      recipientActionWithId(bookingId, action, newRecipientActionRequestId());

  /// V105: manager-only diagnostic; authorization is always enforced by server.
  Future<SalonGiftRecoveryStatusV105> salonGiftRecoveryStatus(String bookingId) async {
    if (bookingId.trim().isEmpty || bookingId.length > 128) {
      throw const GiftApiException('معرّف الحجز غير صالح');
    }
    final result = await transport.invoke('salonGiftRecoveryStatus', {'bookingId': bookingId});
    const allowed = {'bookingId', 'workflowStatus', 'revision', 'requiresManualReview'};
    if (result.keys.toSet().difference(allowed).isNotEmpty ||
        !result.keys.toSet().containsAll(allowed) ||
        result['bookingId'] != bookingId ||
        result['workflowStatus'] is! String ||
        !{'requested','awaiting_recipient','recipient_accepted','declined',
          'reschedule_requested','awaiting_transfer','transfer_reported','paid'}
          .contains(result['workflowStatus']) ||
        result['revision'] is! int || (result['revision'] as int) < 0 ||
        result['requiresManualReview'] != true) {
      throw const GiftApiException('استجابة غير آمنة من الخادم');
    }
    return SalonGiftRecoveryStatusV105(
      bookingId: bookingId,
      workflowStatus: result['workflowStatus'] as String,
      revision: result['revision'] as int,
    );
  }

  Future<Map<String, dynamic>> senderBank(String bookingId) async {
    final result = await transport.invoke('senderGiftBankDetails', {'bookingId': bookingId});
    const allowed = {'bankName','accountHolder','iban'};
    if (result.keys.any((key) => !allowed.contains(key))) {
      throw const GiftApiException('استجابة غير آمنة من الخادم');
    }
    for (final key in allowed) {
      if (result[key] is! String || (result[key] as String).isEmpty) {
        throw const GiftApiException('بيانات التحويل غير مكتملة');
      }
    }
    return result;
  }

  Future<void> markTransferred(String bookingId) async {
    await transport.invoke('senderMarkGiftTransferred', {'bookingId': bookingId});
  }
}

class RecipientGiftPage {
  final List<Map<String, dynamic>> items;
  final String? nextCursor;
  const RecipientGiftPage({required this.items, required this.nextCursor});
}

/// Deliberately excludes sender, recipient, phone, payment and bank information.
class SalonGiftRecoveryStatusV105 {
  final String bookingId;
  final String workflowStatus;
  final int revision;
  const SalonGiftRecoveryStatusV105({required this.bookingId,
    required this.workflowStatus, required this.revision});
}
