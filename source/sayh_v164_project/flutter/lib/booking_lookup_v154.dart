import 'package:cloud_functions/cloud_functions.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:flutter/material.dart';

/// Read-only customer lookup through the V139 allowlisted callable projection.
/// No direct Firestore access, fake queue numbers, or extra packages.
class CustomerBookingLookup extends StatefulWidget {
  const CustomerBookingLookup({super.key});
  @override
  State<CustomerBookingLookup> createState() => _CustomerBookingLookupState();
}

class _CustomerBookingLookupState extends State<CustomerBookingLookup> {
  final salon = TextEditingController();
  final booking = TextEditingController();
  bool busy = false;
  String? notice;
  Map<String, dynamic>? result;
  static final idPattern = RegExp(r'^[A-Za-z0-9_-]{1,100}$');

  @override
  void dispose() { salon.dispose(); booking.dispose(); super.dispose(); }

  Future<void> load() async {
    if (busy) return;
    final salonId = salon.text.trim();
    final bookingId = booking.text.trim();
    if (!idPattern.hasMatch(salonId) || !idPattern.hasMatch(bookingId)) {
      setState(() { notice = 'تحققي من معرف المشغل ورقم الحجز.'; result = null; });
      return;
    }
    setState(() { busy = true; notice = null; result = null; });
    try {
      if (Firebase.apps.isEmpty) {
        // Native Firebase configuration must be supplied by the project owner.
        await Firebase.initializeApp();
      }
      if (FirebaseAuth.instance.currentUser == null) {
        throw StateError('سجّلي الدخول بحسابك الموثّق لعرض الحجز.');
      }
      final response = await FirebaseFunctions.instanceFor(region: 'me-central2')
          .httpsCallable('salonBookingView')
          .call(<String, dynamic>{'mode': 'customer', 'salonId': salonId, 'bookingId': bookingId});
      final data = Map<String, dynamic>.from(response.data as Map);
      if (data['ok'] != true || data['bookings'] is! List || (data['bookings'] as List).isEmpty) {
        throw StateError('تعذر عرض الحجز أو لا تملكين صلاحية الاطلاع عليه.');
      }
      final item = Map<String, dynamic>.from((data['bookings'] as List).first as Map);
      if (mounted) setState(() { result = item; });
    } on FirebaseFunctionsException catch (e) {
      if (mounted) setState(() { notice = e.code == 'permission-denied' || e.code == 'not-found'
          ? 'الحجز غير موجود أو لا تملكين صلاحية عرضه.'
          : 'تعذر تحميل الحجز (${e.code}).'; });
    } catch (_) {
      if (mounted) setState(() { notice = 'تعذر الاتصال. تأكدي من إعداد Firebase وتسجيل الدخول ثم أعيدي المحاولة.'; });
    } finally {
      if (mounted) setState(() { busy = false; });
    }
  }

  @override
  Widget build(BuildContext context) => Card(
    child: Padding(padding: const EdgeInsets.all(16), child: Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text('متابعة حجزك الفعلي', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
        const Text('قراءة آمنة من Firebase بعد تسجيل الدخول. لا تظهر بيانات عميلة أخرى.'),
        TextField(controller: salon, maxLength: 100, decoration: const InputDecoration(labelText: 'معرف المشغل')),
        TextField(controller: booking, maxLength: 100, decoration: const InputDecoration(labelText: 'معرف الحجز')),
        FilledButton(onPressed: busy ? null : load, child: Text(busy ? 'جارٍ التحميل…' : 'عرض الحجز')),
        if (notice != null) Padding(padding: const EdgeInsets.only(top: 8), child: Text(notice!)),
        if (result != null) ...[
          const SizedBox(height: 12),
          Text('حالة الحجز: ${result!['state'] ?? 'غير محددة'}'),
          Text('الخدمة: ${result!['serviceId'] ?? '—'}'),
          Text('رقم الدور: ${result!['number'] ?? 'لم يُعتمد بعد'}'),
          if (result!['appointmentAt'] != null) Text('الموعد: ${result!['appointmentAt']}'),
          const Text('هذه قراءة للحجز فقط، وليست طلب حجز جديد.'),
        ],
      ],
    )),
  );
}
