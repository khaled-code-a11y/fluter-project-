import 'package:cloud_functions/cloud_functions.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'gift_api_v67.dart';

/// Firebase callable transport. Server MUST verify auth, App Check and authorization.
/// No direct Firestore writes; no sensitive data in logs or exception messages.
class FirebaseGiftTransportV68 implements GiftTransport {
  final FirebaseFunctions functions;
  final FirebaseAuth auth;
  const FirebaseGiftTransportV68({required this.functions, required this.auth});

  static const _operations = <String>{
    'recipientGiftView', 'recipientGiftAction',
    'senderGiftBankDetails', 'senderMarkGiftTransferred', 'recipientGiftInbox',
    'salonGiftRecoveryStatus',
  };

  @override
  Future<Map<String, dynamic>> invoke(String operation, Map<String, dynamic> body) async {
    if (!_operations.contains(operation)) {
      throw const GiftApiException('عملية غير مدعومة');
    }
    if (auth.currentUser == null) {
      throw const GiftApiException('يرجى تسجيل الدخول أولًا');
    }
    if (operation == 'recipientGiftInbox') {
      if (body.keys.any((key) => key != 'limit' && key != 'cursor') ||
          body['limit'] is! int || body['limit'] < 1 || body['limit'] > 10 ||
          (body.containsKey('cursor') &&
              (body['cursor'] is! String ||
               !RegExp(r'^[A-Za-z0-9_-]{1,128}$').hasMatch(body['cursor'])))) {
        throw const GiftApiException('حقول طلب الهدايا غير صالحة');
      }
      return _call(operation, body);
    }
    final bookingId = body['bookingId'];
    if (bookingId is! String || bookingId.trim().isEmpty || bookingId.length > 128) {
      throw const GiftApiException('معرّف الحجز غير صالح');
    }
    final expectedKeys = operation == 'recipientGiftAction'
        ? <String>{'bookingId', 'action', 'requestId'} : <String>{'bookingId'};
    if (body.keys.toSet().difference(expectedKeys).isNotEmpty ||
        expectedKeys.difference(body.keys.toSet()).isNotEmpty) {
      throw const GiftApiException('حقول الطلب غير صالحة');
    }
    if (operation == 'recipientGiftAction' &&
        (body['requestId'] is! String ||
         !RegExp(r'^[A-Za-z0-9_-]{1,128}$').hasMatch(body['requestId']))) {
      throw const GiftApiException('معرّف العملية غير صالح');
    }
    if (operation == 'recipientGiftAction' &&
        !{'accept', 'decline', 'requestReschedule'}.contains(body['action'])) {
      throw const GiftApiException('إجراء غير مدعوم');
    }
    return _call(operation, body);
  }

  Future<Map<String, dynamic>> _call(String operation, Map<String, dynamic> body) async {
    try {
      final result = await functions.httpsCallable(operation,
        options: HttpsCallableOptions(timeout: const Duration(seconds: 15)),
      ).call<Map<String, dynamic>>(body);
      return result.data;
    } on FirebaseFunctionsException catch (error) {
      // Never forward raw backend error details: they might contain PII or IBAN.
      if (error.code == 'unauthenticated') {
        throw const GiftApiException('انتهت صلاحية الجلسة، يرجى تسجيل الدخول');
      }
      if (error.code == 'permission-denied') {
        throw const GiftApiException('غير مصرح لك بهذا الإجراء');
      }
      if (error.code == 'failed-precondition') {
        throw const GiftApiException('لم تكتمل شروط العملية');
      }
      throw const GiftApiException('تعذر الاتصال بالخدمة، حاولي مجددًا');
    } catch (_) {
      throw const GiftApiException('تعذر الاتصال بالخدمة، حاولي مجددًا');
    }
  }
}
