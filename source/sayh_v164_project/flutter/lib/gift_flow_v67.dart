import 'package:flutter/material.dart';
import 'gift_api_v67.dart';
import 'gift_screens.dart';

/// Recipient route loads only a server-projected safe DTO.
/// The transport must attach Firebase Auth/App Check and server must authorize each call.
class RecipientGiftFlowV67 extends StatefulWidget {
  final String bookingId;
  final GiftApiV67 api;
  const RecipientGiftFlowV67({super.key, required this.bookingId, required this.api});
  @override State<RecipientGiftFlowV67> createState() => _RecipientGiftFlowV67State();
}
class _RecipientGiftFlowV67State extends State<RecipientGiftFlowV67> {
  late Future<RecipientGiftView> current;
  @override void initState() { super.initState(); refresh(); }
  void refresh() { current = widget.api.recipientView(widget.bookingId)
      .then(RecipientGiftView.fromServer); }
  Future<void> submit(String id, GiftRecipientAction action) async {
    final operation = switch (action) {
      GiftRecipientAction.accept => 'accept',
      GiftRecipientAction.decline => 'decline',
      GiftRecipientAction.requestReschedule => 'requestReschedule',
    };
    await widget.api.recipientAction(id, operation);
    if (mounted) setState(refresh);
  }
  @override Widget build(BuildContext context) => FutureBuilder<RecipientGiftView>(
    future: current, builder: (context, snapshot) {
      if (snapshot.connectionState != ConnectionState.done) {
        return const Scaffold(body: Center(child: CircularProgressIndicator()));
      }
      if (snapshot.hasError) {
        return Scaffold(body: Center(child: Column(mainAxisSize: MainAxisSize.min,
          children: [const Text('تعذر تحميل الهدية'),
            TextButton(onPressed: () => setState(refresh), child: const Text('إعادة المحاولة'))])));
      }
      return RecipientGiftScreen(gift: snapshot.data!, onAction: submit);
    });
}

/// Sender bank route fetches bank details only via the authorized sender endpoint.
class SenderTransferFlowV67 extends StatefulWidget {
  final String bookingId;
  final GiftApiV67 api;
  const SenderTransferFlowV67({super.key, required this.bookingId, required this.api});
  @override State<SenderTransferFlowV67> createState() => _SenderTransferFlowV67State();
}
class _SenderTransferFlowV67State extends State<SenderTransferFlowV67> {
  late Future<SenderBankDetails> current;
  @override void initState() { super.initState(); refresh(); }
  void refresh() { current = widget.api.senderBank(widget.bookingId).then((data) =>
      SenderBankDetails(data['bankName'] as String,
          data['accountHolder'] as String, data['iban'] as String)); }
  @override Widget build(BuildContext context) => FutureBuilder<SenderBankDetails>(
    future: current, builder: (context, snapshot) {
      if (snapshot.connectionState != ConnectionState.done) {
        return const Scaffold(body: Center(child: CircularProgressIndicator()));
      }
      if (snapshot.hasError) {
        return Scaffold(body: Center(child: Column(mainAxisSize: MainAxisSize.min,
          children: [const Text('بيانات التحويل غير متاحة حاليًا'),
            TextButton(onPressed: () => setState(refresh), child: const Text('إعادة المحاولة'))])));
      }
      return SenderTransferScreen(bank: snapshot.data!, onMarkTransferred: () async {
        await widget.api.markTransferred(widget.bookingId);
      });
    });
}
