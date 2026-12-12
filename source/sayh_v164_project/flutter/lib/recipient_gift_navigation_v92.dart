import 'package:flutter/material.dart';
import 'gift_api_v67.dart';
import 'gift_screens.dart';
import 'recipient_gift_inbox_v91.dart';

/// Opens the inbox and re-authorizes each gift on the server before showing details.
/// Do not pass inbox row data to the details screen as an authorization source.
class RecipientGiftNavigationV92 extends StatefulWidget {
  final GiftApiV67 api;
  const RecipientGiftNavigationV92({super.key, required this.api});
  @override
  State<RecipientGiftNavigationV92> createState() => _RecipientGiftNavigationV92State();
}

class _RecipientGiftNavigationV92State extends State<RecipientGiftNavigationV92> {
  final Set<String> _opening = {};
  Future<void> _open(String bookingId) async {
    if (!mounted || !_opening.add(bookingId)) return;
    try {
      // The callable must validate the current authenticated recipient and revision.
      final fresh = await widget.api.recipientView(bookingId);
      if (fresh['bookingId'] != bookingId) {
        throw const GiftApiException('الهدية غير متاحة');
      }
      final gift = RecipientGiftView.fromServer(fresh);
      if (!mounted) return;
      await Navigator.of(context).push<void>(MaterialPageRoute(
        builder: (_) => RecipientGiftScreen(
          gift: gift,
          onAction: (id, action) async {
            final name = switch (action) {
              GiftRecipientAction.accept => 'accept',
              GiftRecipientAction.decline => 'decline',
              GiftRecipientAction.requestReschedule => 'requestReschedule',
            };
            await widget.api.recipientAction(id, name);
          },
        ),
      ));
    } catch (_) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(
        content: Text('تعذر فتح الهدية. ربما تغيرت المستفيدة أو لم تعد الهدية متاحة.'),
      ));
    } finally {
      _opening.remove(bookingId);
    }
  }
  @override
  Widget build(BuildContext context) => RecipientGiftInboxV91(
    api: widget.api,
    onOpen: _open,
  );
}
