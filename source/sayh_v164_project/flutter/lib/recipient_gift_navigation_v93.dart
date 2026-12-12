import 'package:flutter/material.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'gift_api_v67.dart';
import 'recipient_gift_secure_detail_v93.dart';
import 'recipient_gift_inbox_v91.dart';

/// Opens the inbox and re-authorizes each gift on the server before showing details.
/// Do not pass inbox row data to the details screen as an authorization source.
class RecipientGiftNavigationV93 extends StatefulWidget {
  final GiftApiV67 api;
  final FirebaseFirestore? firestore;
  final FirebaseAuth? auth;
  const RecipientGiftNavigationV93({super.key, required this.api, this.firestore, this.auth});
  @override
  State<RecipientGiftNavigationV93> createState() => _RecipientGiftNavigationV93State();
}

class _RecipientGiftNavigationV93State extends State<RecipientGiftNavigationV93> {
  final Set<String> _opening = {};
  Future<void> _open(String bookingId) async {
    if (!mounted || !_opening.add(bookingId)) return;
    final openingUid = widget.auth?.currentUser?.uid;
    if (widget.auth != null && (openingUid == null || openingUid.isEmpty)) {
      _opening.remove(bookingId);
      return;
    }
    try {
      // The callable must validate the current authenticated recipient and revision.
      final fresh = await widget.api.recipientView(bookingId);
      if (fresh['bookingId'] != bookingId) {
        throw const GiftApiException('الهدية غير متاحة');
      }
      if (!mounted || (widget.auth != null && widget.auth!.currentUser?.uid != openingUid)) return;
      await Navigator.of(context).push<void>(MaterialPageRoute(
        builder: (_) => RecipientGiftSecureDetailV93(
          api: widget.api,
          bookingId: bookingId,
          firestore: widget.firestore,
          auth: widget.auth,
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
