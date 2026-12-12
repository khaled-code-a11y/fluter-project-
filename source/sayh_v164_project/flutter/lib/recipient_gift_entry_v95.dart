import 'package:flutter/material.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:cloud_functions/cloud_functions.dart';
import 'gift_api_v67.dart';
import 'gift_firebase_transport_v68.dart';
import 'recipient_gift_navigation_v93.dart';

/// Integration entry point for the recipient gift inbox.
/// The host app must initialize Firebase and App Check before navigating here.
/// Does not create a second Firebase app or enable paid services.
class RecipientGiftEntryV95 extends StatelessWidget {
  final FirebaseAuth auth;
  final FirebaseFirestore firestore;
  final FirebaseFunctions functions;

  const RecipientGiftEntryV95({super.key, required this.auth,
    required this.firestore, required this.functions});

  @override
  Widget build(BuildContext context) {
    if (auth.currentUser == null) {
      return const Scaffold(body: Center(child: Text('يرجى تسجيل الدخول لعرض هداياكِ')));
    }
    final api = GiftApiV67(FirebaseGiftTransportV68(functions: functions, auth: auth));
    return RecipientGiftNavigationV93(api: api, firestore: firestore, auth: auth);
  }
}
