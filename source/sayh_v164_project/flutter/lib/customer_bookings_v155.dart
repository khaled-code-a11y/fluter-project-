import 'package:cloud_functions/cloud_functions.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:flutter/material.dart';
import 'booking_cancellation_confirmation.dart';

/// V156: load once on opening, refresh only on explicit request to limit reads.
/// Uses the existing authenticated, App Check-protected V155 callable.
class CustomerBookings extends StatefulWidget {
  const CustomerBookings({super.key});
  @override
  State<CustomerBookings> createState() => _CustomerBookingsState();
}

class _CustomerBookingsState extends State<CustomerBookings> {
  bool loading = false;
  bool loaded = false;
  final Set<String> deciding = <String>{};
  String? message;
  List<Map<String, dynamic>> items = const [];

  @override
  void initState() {
    super.initState();
    // Schedule after the first frame so the widget is mounted and visible.
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) refresh();
    });
  }

  static String statusLabel(Object? status) {
    switch (status) {
      case 'pending': return 'بانتظار موافقة المشغل';
      case 'confirmed': return 'مؤكد';
      case 'skipped': return 'متأخرة — تخطي مؤقت';
      case 'completed': return 'تمت الخدمة';
      case 'rejected': return 'رفض المشغل الحجز';
      case 'cancelled': return 'ملغى';
      default: return 'الحالة غير متاحة';
    }
  }

  static String kindLabel(Object? kind) {
    switch (kind) {
      case 'direct': return 'حجز دور مباشر';
      case 'advance': return 'حجز مسبق';
      default: return 'نوع الحجز غير محدد';
    }
  }

  static String appointmentLabel(Object? value) {
    if (value == null) return 'لم يُحدد موعد';
    // Server stores epoch milliseconds in some versions and seconds in others.
    // Never show an unverified or malformed date as a confirmed appointment.
    if (value is! num || !value.isFinite) return 'الموعد غير متاح';
    final milliseconds = value.abs() < 100000000000 ? value * 1000 : value;
    if (milliseconds < 946684800000 || milliseconds > 4102444800000) {
      return 'الموعد غير متاح';
    }
    try {
      final saudi = DateTime.fromMillisecondsSinceEpoch(milliseconds.toInt(), isUtc: true)
          .add(const Duration(hours: 3));
      String two(int n) => n.toString().padLeft(2, '0');
      return '${saudi.year}-${two(saudi.month)}-${two(saudi.day)} '
          '${two(saudi.hour)}:${two(saudi.minute)} (بتوقيت السعودية)';
    } catch (_) {
      return 'الموعد غير متاح';
    }
  }

  Future<void> refresh() async {
    if (loading) return;
    setState(() { loading = true; message = null; });
    try {
      if (Firebase.apps.isEmpty) await Firebase.initializeApp();
      if (FirebaseAuth.instance.currentUser == null) {
        throw StateError('Unauthenticated');
      }
      final response = await FirebaseFunctions.instanceFor(region: 'me-central2')
          .httpsCallable('customerBookingList').call(<String, dynamic>{});
      final data = Map<String, dynamic>.from(response.data as Map);
      final raw = data['bookings'];
      if (raw is! List) throw const FormatException('Invalid response');
      final result = raw.map((value) => Map<String, dynamic>.from(value as Map)).toList();
      if (mounted) setState(() { items = result; loaded = true; });
    } catch (_) {
      if (mounted) setState(() {
        // Keep the last successful snapshot rather than clearing it on failure.
        message = 'تعذر تحديث الحجوزات. تحققي من تسجيل الدخول والاتصال ثم أعيدي المحاولة.';
      });
    } finally {
      if (mounted) setState(() { loading = false; });
    }
  }

  Future<void> decideAmendment(Map<String, dynamic> item, String action) async {
    final id = item['id'];
    final salonId = item['salonId'];
    final revision = item['revision'];
    final amendment = item['amendment'];
    if (id is! String || salonId is! String || revision is! int ||
        amendment is! Map || amendment['groupId'] is! String ||
        deciding.contains(id)) return;
    setState(() { deciding.add(id); message = null; });
    try {
      if (FirebaseAuth.instance.currentUser == null) throw StateError('Unauthenticated');
      final response = await FirebaseFunctions.instanceFor(region: 'me-central2')
          .httpsCallable('multiBookingServiceAmend').call(<String, dynamic>{
        'salonId': salonId,
        'groupId': amendment['groupId'],
        'bookingId': id,
        'action': action,
        'expectedRevision': revision,
      });
      final result = Map<String, dynamic>.from(response.data as Map);
      if (result['ok'] != true) throw StateError('Rejected');
      await refresh();
    } catch (_) {
      if (mounted) setState(() {
        message = 'تعذر تنفيذ القرار. حدّثي الحجوزات وتحققي من حالة الطلب.';
      });
    } finally {
      if (mounted) setState(() { deciding.remove(id); });
    }
  }

  Future<void> cancelBooking(Map<String, dynamic> item, {bool wholeGroup = false}) async {
    final id = item['id'];
    final salonId = item['salonId'];
    final revision = item['revision'];
    if (id is! String || salonId is! String || revision is! int || deciding.isNotEmpty) return;
    final uid = FirebaseAuth.instance.currentUser?.uid;
    if (uid == null) return;
    setState(() { deciding.add(id); message = null; });
    try {
      Map<String, dynamic>? revisions;
      var expectedRevision = revision;
      var count = 1;
      if (wholeGroup) {
        // Read the complete group even if the bounded bookings list omits a sibling.
        final preview = await FirebaseFunctions.instanceFor(region: 'me-central2')
            .httpsCallable('customerBookingCancellationPreview').call({
          'salonId': salonId, 'bookingId': id,
        });
        final data = Map<String, dynamic>.from(preview.data as Map);
        if (data['ok'] != true || data['group'] != true || data['bookings'] is! List) {
          throw const FormatException('Invalid preview');
        }
        final members = (data['bookings'] as List)
            .map((x) => Map<String, dynamic>.from(x as Map)).toList();
        revisions = <String, dynamic>{};
        for (final member in members) {
          if (member['id'] is! String || member['revision'] is! int) {
            throw const FormatException('Invalid revision');
          }
          revisions[member['id'] as String] = member['revision'];
        }
        if (revisions[id] is! int) throw const FormatException('Missing booking');
        expectedRevision = revisions[id] as int;
        count = members.where((x) => ['pending', 'confirmed', 'skipped'].contains(x['state'])).length;
        if (count == 0) throw StateError('No active services');
      }
      if (!mounted || FirebaseAuth.instance.currentUser?.uid != uid) return;
      final confirmed = await confirmBookingCancellation(
        context,
        groupedService: item['groupId'] is String,
        remainingServices: wholeGroup ? count : null,
      );
      if (confirmed != true || !mounted || FirebaseAuth.instance.currentUser?.uid != uid) return;
      final response = await FirebaseFunctions.instanceFor(region: 'me-central2')
          .httpsCallable('customerBookingCancel').call(<String, dynamic>{
        'salonId': salonId, 'bookingId': id,
        'scope': wholeGroup ? 'group' : 'booking',
        'expectedRevision': expectedRevision,
        if (wholeGroup) 'expectedRevisions': revisions,
      });
      final result = Map<String, dynamic>.from(response.data as Map);
      if (result['ok'] != true || result['bookings'] is! List) throw StateError('Rejected');
      if (!mounted || FirebaseAuth.instance.currentUser?.uid != uid) return;
      final cancelled = <String, Map<String, dynamic>>{};
      for (final raw in result['bookings'] as List) {
        final booking = Map<String, dynamic>.from(raw as Map);
        cancelled[booking['id'] as String] = booking;
      }
      setState(() {
        // Retain committed cancellations even if the subsequent list refresh fails.
        items = items.map((booking) {
          final change = booking['salonId'] == salonId ? cancelled[booking['id']] : null;
          return change == null ? booking : <String, dynamic>{
            ...booking, ...change, 'amendment': null,
          };
        }).toList();
      });
      await refresh();
      if (mounted) setState(() { message = 'تم الإلغاء.'; });
    } catch (_) {
      if (mounted && FirebaseAuth.instance.currentUser?.uid == uid) {
        setState(() { message = 'تعذر إتمام الإلغاء. حدّثي الحجوزات للتحقق من الحالة ثم حاولي مجددًا.'; });
      }
    } finally {
      if (mounted) setState(() { deciding.remove(id); });
    }
  }

  @override
  Widget build(BuildContext context) => Card(
    child: Padding(padding: const EdgeInsets.all(16), child: Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text('حجوزاتي', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
        const Text('حجوزاتك المرتبطة بحسابك.'),
        FilledButton(onPressed: loading ? null : refresh,
          child: Text(loading ? 'جارٍ التحميل…' : 'تحديث حجوزاتي')),
        if (loading && !loaded) const LinearProgressIndicator(),
        if (message != null) Text(message!),
        if (!loading && loaded && items.isEmpty) const Text('لا توجد حجوزات مفهرسة لعرضها.'),
        for (final item in items) ExpansionTile(
          title: Text('الخدمة: ${item['serviceId'] ?? '—'}'),
          subtitle: Text(statusLabel(item['state'])),
          childrenPadding: const EdgeInsetsDirectional.fromSTEB(16, 0, 16, 12),
          expandedCrossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('نوع الحجز: ${kindLabel(item['kind'])}'),
            Text('رقم الدور: ${item['number'] ?? 'لم يُعتمد'}'),
            Text('الموعد: ${appointmentLabel(item['appointmentAt'])}'),
            if (item['revision'] is int)
              Text('رقم تحديث الحجز: ${item['revision']}'),
            if (item['state'] == 'pending')
              const Text('طلبك بانتظار موافقة المشغل، ولا يُعد مؤكدًا بعد.'),
            if (['pending', 'confirmed', 'skipped'].contains(item['state'])) ...[
              OutlinedButton(
                onPressed: deciding.isNotEmpty ? null : () => cancelBooking(item),
                child: Text(item['groupId'] is String ? 'إلغاء هذه الخدمة فقط' : 'إلغاء الحجز')),
              if (item['groupId'] is String)
                OutlinedButton(
                  onPressed: deciding.isNotEmpty ? null : () => cancelBooking(item, wholeGroup: true),
                  child: const Text('إلغاء الخدمات المتبقية من الحجز')),
            ],
            if (['pending', 'confirmed'].contains(item['state']) &&
                item['amendment'] is Map &&
                (item['amendment'] as Map)['status'] == 'pending') ...[
              const Text('تعديل مقترح من المشغل — لم يُطبّق بعد',
                  style: TextStyle(fontWeight: FontWeight.bold)),
              if (((item['amendment'] as Map)['proposal'] as Map?)?['scheduledAt'] != null)
                Text('الموعد المقترح: ${appointmentLabel(((item['amendment'] as Map)['proposal'] as Map)['scheduledAt'])}'),
              if (((item['amendment'] as Map)['proposal'] as Map?)?['priceHalalas'] is int)
                Text('السعر المقترح: ${(((item['amendment'] as Map)['proposal'] as Map)['priceHalalas'] as int) / 100} ريال'),
              Wrap(spacing: 8, children: [
                FilledButton(
                  onPressed: deciding.contains(item['id']) ? null : () => decideAmendment(item, 'accept'),
                  child: const Text('أوافق على التعديل')),
                OutlinedButton(
                  onPressed: deciding.contains(item['id']) ? null : () => decideAmendment(item, 'reject'),
                  child: const Text('أرفض التعديل')),
              ]),
            ] else const Text('لا يوجد تعديل بانتظار موافقتك.'),
          ],
        ),
      ],
    )),
  );
}
