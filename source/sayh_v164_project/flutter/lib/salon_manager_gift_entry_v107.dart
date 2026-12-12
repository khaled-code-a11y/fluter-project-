import 'dart:async';
import 'package:flutter/material.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:cloud_functions/cloud_functions.dart';
import 'gift_api_v67.dart';
import 'gift_firebase_transport_v68.dart';
import 'salon_gift_recovery_screen_v105.dart';

/// Host integration: mount this in the manager dashboard only.
/// A server callable controls UI visibility, NOT authorization.
/// Backend salonGiftRecoveryStatus independently checks live permissions.
class SalonManagerGiftEntryV106 extends StatefulWidget {
  final String salonId;
  final FirebaseAuth auth;
  final FirebaseFunctions functions;
  const SalonManagerGiftEntryV106({super.key, required this.salonId,
    required this.auth, required this.functions});

  @override
  State<SalonManagerGiftEntryV106> createState() => _SalonManagerGiftEntryV106State();
}

class _SalonManagerGiftEntryV106State extends State<SalonManagerGiftEntryV106> {
  bool _loading = true;
  bool _allowed = false;
  int _generation = 0;
  late final Stream<User?> _authChanges;
  // Stream subscription is explicitly disposed to avoid stale role visibility.
  late final StreamSubscription<User?> _subscription;

  @override
  void initState() {
    super.initState();
    _authChanges = widget.auth.authStateChanges();
    _subscription = _authChanges.listen((_) => _check());
    _check();
  }

  Future<void> _check() async {
    final generation = ++_generation;
    final uid = widget.auth.currentUser?.uid;
    if (mounted) setState(() { _loading = true; _allowed = false; });
    if (uid == null || widget.salonId.trim().isEmpty) {
      if (mounted && generation == _generation) setState(() => _loading = false);
      return;
    }
    try {
      // V107: server callable returns only a boolean, never the salon document.
      final result = await widget.functions.httpsCallable('salonGiftManagerAccess',
        options: HttpsCallableOptions(timeout: const Duration(seconds: 15)),
      ).call<Map<String, dynamic>>({'salonId': widget.salonId});
      if (!mounted || generation != _generation || widget.auth.currentUser?.uid != uid) return;
      setState(() {
        _allowed = result.data['allowed'] == true;
        _loading = false;
      });
    } catch (_) {
      if (mounted && generation == _generation) setState(() { _allowed = false; _loading = false; });
    }
  }

  bool _opening = false;
  Future<void> _open() async {
    if (_opening || _loading || !_allowed) return;
    _opening = true;
    final startingUid = widget.auth.currentUser?.uid;
    final startingSalonId = widget.salonId;
    try {
      // Refresh authorization immediately before navigation. Never trust
      // a previous role probe after an account or salon switch.
      await _check();
      if (!mounted || !_allowed || _loading || startingUid == null ||
          widget.auth.currentUser?.uid != startingUid ||
          widget.salonId != startingSalonId) return;
      final uid = startingUid;
      final api = GiftApiV67(FirebaseGiftTransportV68(
        functions: widget.functions, auth: widget.auth));
      await Navigator.of(context).push<void>(MaterialPageRoute(
        builder: (_) => _SessionBoundGiftScreenV106(auth: widget.auth,
          expectedUid: uid, salonId: startingSalonId,
          functions: widget.functions, api: api),
      ));
      if (mounted) _check();
    } finally {
      _opening = false;
    }
  }

  @override
  void didUpdateWidget(covariant SalonManagerGiftEntryV106 oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.salonId != widget.salonId ||
        oldWidget.auth != widget.auth || oldWidget.functions != widget.functions) {
      if (oldWidget.auth != widget.auth) {
        _subscription.cancel();
        _subscription = widget.auth.authStateChanges().listen((_) => _check());
      }
      _check();
    }
  }

  @override
  void dispose() {
    ++_generation;
    _subscription.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    if (_loading) return const Center(child: CircularProgressIndicator());
    if (!_allowed) return const SizedBox.shrink();
    return TextButton.icon(
      onPressed: _open,
      icon: const Icon(Icons.fact_check_outlined),
      label: const Text('فحص هدية معلّقة'),
    );
  }
}

/// Removes the manager diagnostic immediately on sign-out/account change.
class _SessionBoundGiftScreenV106 extends StatelessWidget {
  final FirebaseAuth auth;
  final String expectedUid;
  final GiftApiV67 api;
  final String salonId;
  final FirebaseFunctions functions;
  const _SessionBoundGiftScreenV106({required this.auth,
    required this.expectedUid, required this.salonId,
    required this.functions, required this.api});

  @override
  Widget build(BuildContext context) => StreamBuilder<User?>(
    stream: auth.authStateChanges(),
    builder: (context, snapshot) {
      if (auth.currentUser?.uid != expectedUid ||
          (snapshot.hasData && snapshot.data?.uid != expectedUid)) {
        return const Scaffold(body: Center(child: Text('انتهت صلاحية الجلسة')));
      }
      return SalonGiftRecoveryScreenV105(api: api, auth: auth, expectedUid: expectedUid,
        salonId: salonId, functions: functions);
    },
  );
}
