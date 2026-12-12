import 'package:flutter/material.dart';

/// Presentation-only DTO. Server must provide allowlisted recipient view.
class RecipientGiftView {
  final String bookingId, senderName, salonName, status;
  final List<String> serviceNames;
  final String? appointmentAt;
  const RecipientGiftView({required this.bookingId, required this.senderName,
    required this.salonName, required this.status, required this.serviceNames,
    this.appointmentAt});
  factory RecipientGiftView.fromServer(Map<String, dynamic> data) {
    const allowed = {'bookingId','salonId','senderName','salonName','serviceNames','status','appointmentAt','revision'};
    if (data.keys.any((key) => !allowed.contains(key))) {
      throw const FormatException('Unexpected recipient data');
    }
    final services = data['serviceNames'];
    if (services is! List || services.any((e) => e is! String)) {
      throw const FormatException('Invalid services');
    }
    return RecipientGiftView(
      bookingId: data['bookingId'] as String,
      senderName: data['senderName'] as String,
      salonName: data['salonName'] as String,
      status: data['status'] as String,
      serviceNames: List<String>.unmodifiable(services.cast<String>()),
      appointmentAt: data['appointmentAt'] as String?,
    );
  }
}

enum GiftRecipientAction { accept, decline, requestReschedule }

/// Actions must be sent to authenticated server endpoints, never directly update Firestore.
typedef SubmitRecipientAction = Future<void> Function(String bookingId, GiftRecipientAction action);

class RecipientGiftScreen extends StatefulWidget {
  final RecipientGiftView gift;
  final SubmitRecipientAction onAction;
  const RecipientGiftScreen({super.key, required this.gift, required this.onAction});
  @override State<RecipientGiftScreen> createState() => _RecipientGiftScreenState();
}
class _RecipientGiftScreenState extends State<RecipientGiftScreen> {
  bool busy = false;
  String? feedback;
  Future<void> send(GiftRecipientAction action) async {
    if (busy) return;
    setState(() { busy = true; feedback = null; });
    try {
      await widget.onAction(widget.gift.bookingId, action);
      if (mounted) setState(() => feedback = 'تم إرسال طلبك للمراجعة');
    } catch (_) {
      if (mounted) setState(() => feedback = 'تعذر تنفيذ الطلب، حاولي مجددًا');
    } finally {
      if (mounted) setState(() => busy = false);
    }
  }
  @override Widget build(BuildContext context) {
    final gift = widget.gift;
    final canRespond = gift.status == 'pending';
    return Directionality(textDirection: TextDirection.rtl, child: Scaffold(
      appBar: AppBar(title: const Text('هدية لكِ 🎁')),
      body: SafeArea(child: ListView(padding: const EdgeInsets.all(20), children: [
        Text('هدية من ${gift.senderName}', style: Theme.of(context).textTheme.headlineSmall),
        const SizedBox(height: 14), Text('المشغل: ${gift.salonName}'),
        const SizedBox(height: 12), Text('الخدمات: ${gift.serviceNames.join('، ')}'),
        if (gift.appointmentAt != null) Text('الموعد: ${gift.appointmentAt}'),
        const SizedBox(height: 20),
        if (canRespond) ...[
          FilledButton(onPressed: busy ? null : () => send(GiftRecipientAction.accept), child: const Text('أقبل الهدية')),
          OutlinedButton(onPressed: busy ? null : () => send(GiftRecipientAction.requestReschedule), child: const Text('أطلب تغيير الموعد')),
          TextButton(onPressed: busy ? null : () => send(GiftRecipientAction.decline), child: const Text('أرفض الهدية')),
        ] else const Text('تابعي حالة الهدية من صفحة الحجوزات'),
        if (busy) const Center(child: CircularProgressIndicator()),
        if (feedback != null) Semantics(liveRegion: true, child: Text(feedback!)),
      ])),
    ));
  }
}

/// Sender bank details are a separate, server-authorized response.
class SenderBankDetails {
  final String bankName, accountHolder, iban;
  const SenderBankDetails(this.bankName, this.accountHolder, this.iban);
}

class SenderTransferScreen extends StatefulWidget {
  final SenderBankDetails bank;
  final Future<void> Function() onMarkTransferred;
  const SenderTransferScreen({super.key, required this.bank, required this.onMarkTransferred});
  @override State<SenderTransferScreen> createState() => _SenderTransferScreenState();
}
class _SenderTransferScreenState extends State<SenderTransferScreen> {
  bool busy = false;
  String? feedback;
  Future<void> mark() async {
    if (busy) return;
    setState(() { busy = true; feedback = null; });
    try {
      await widget.onMarkTransferred();
      if (mounted) setState(() => feedback = 'تم إبلاغ المشغل، بانتظار تأكيد وصول التحويل');
    } catch (_) {
      if (mounted) setState(() => feedback = 'تعذر إرسال الإبلاغ، حاول مجددًا');
    } finally {
      if (mounted) setState(() => busy = false);
    }
  }
  @override Widget build(BuildContext context) => Directionality(
    textDirection: TextDirection.rtl, child: Scaffold(
      appBar: AppBar(title: const Text('تحويل قيمة الهدية')),
      body: SafeArea(child: Padding(padding: const EdgeInsets.all(20), child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch, children: [
          Text('البنك: ${widget.bank.bankName}'),
          Text('اسم صاحب الحساب: ${widget.bank.accountHolder}'),
          SelectableText('الآيبان: ${widget.bank.iban}'),
          const SizedBox(height: 24),
          FilledButton(onPressed: busy ? null : mark, child: const Text('حوّلت المبلغ')),
          const Text('الضغط على الزر لا يؤكد استلام المشغل للمبلغ.'),
          if (busy) const Center(child: CircularProgressIndicator()),
          if (feedback != null) Text(feedback!),
        ],
      ))),
    ));
}
