import 'dart:async';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:cloud_functions/cloud_functions.dart';
import 'package:flutter/material.dart';
import 'gift_api_v67.dart';

/// V105 manager diagnostic: never exposes or edits recipient or banking data.
/// The server checks live manager authorization on every request. Do not mount
/// this widget in receptionist navigation; place it behind manager-only entry.
class SalonGiftRecoveryScreenV105 extends StatefulWidget {
  final GiftApiV67 api;
  final FirebaseAuth? auth;
  final String? expectedUid;
  final String? salonId;
  final FirebaseFunctions? functions;
  const SalonGiftRecoveryScreenV105({super.key, required this.api,
    this.auth, this.expectedUid, this.salonId, this.functions});
  @override
  State<SalonGiftRecoveryScreenV105> createState() => _SalonGiftRecoveryScreenV105State();
}

class _SalonGiftRecoveryScreenV105State extends State<SalonGiftRecoveryScreenV105> with WidgetsBindingObserver {
  final _bookingId = TextEditingController();
  bool _loading = false;
  // V119: lock synchronously, including the preflight authorization await.
  bool _inspectPending = false;
  SalonGiftRecoveryStatusV105? _status;
  String? _error;
  // V120: a retry is always user-initiated; never schedule network retries.
  bool _retryAvailable = false;
  // V121: lock retry before the asynchronous authorization preflight.
  bool _retryPending = false;
  // V128: distinguish a role-check failure from an abandoned request.
  int _retryGeneration = 0;
  // V122: bounded UI waits; a timed-out request must never publish late data.
  static const _roleWaitLimit = Duration(seconds: 18);
  static const _giftWaitLimit = Duration(seconds: 25);
  int _generation = 0;
  // V123: changing the booking or screen context invalidates every pending read.
  int _inputGeneration = 0;
  StreamSubscription<User?>? _sessionSubscription;
  // V126: token refresh or claim changes invalidate old authorization.
  StreamSubscription<User?>? _tokenSubscription;
  // V129: callbacks from an obsolete FirebaseAuth instance must not mutate
  // the current manager session after the parent replaces auth configuration.
  int _authListenerGeneration = 0;
  // V124: authorization belongs to a specific Firebase identity.
  String? _authorizedUid;
  // V125: logout is a session boundary even when the same uid logs in again.
  bool _authSignedOut = false;
  bool _roleValid = false;
  Future<bool>? _roleInFlight;
  int _roleGeneration = 0;

  bool get _sessionValid => widget.auth == null ||
      (!_authSignedOut && widget.expectedUid != null &&
       widget.auth!.currentUser?.uid == widget.expectedUid);

  // V116: a role probe is UI defense-in-depth. The callable backend must
  // independently authorize every read; polling cannot guarantee instant revocation.
  bool get _roleBound => widget.functions != null && widget.salonId != null &&
      widget.salonId!.trim().isNotEmpty;
  bool get _canInspect => _sessionValid && (!_roleBound || _roleValid);

  // V117: one in-flight probe per screen. Never poll Firebase while idle.
  // Every inspection checks authorization before and after the protected read.
  Future<bool> _checkRole() {
    if (!_sessionValid || !_roleBound) return Future.value(_sessionValid);
    if (_authorizedUid != widget.auth?.currentUser?.uid) {
      _authorizedUid = widget.auth?.currentUser?.uid;
      ++_roleGeneration;
      _roleInFlight = null;
      _roleValid = false;
      _invalidateSession();
    }
    final pending = _roleInFlight;
    if (pending != null) return pending;
    final probe = _probeRole();
    _roleInFlight = probe;
    probe.whenComplete(() {
      if (identical(_roleInFlight, probe)) _roleInFlight = null;
    });
    return probe;
  }

  // V118: a post-response check must be NEW, not a coalesced preflight
  // probe which started before the gift request. Fail closed on network loss.
  Future<bool> _checkRoleFresh() async {
    final pending = _roleInFlight;
    if (pending != null) {
      try { await pending; } catch (_) { return false; }
    }
    if (!mounted || !_sessionValid) return false;
    _roleInFlight = null;
    return _checkRole();
  }

  // V127: failed or denied role checks must fail closed with a safe, manual
  // recovery path. Never reveal whether a booking or salon exists.
  void _showRoleCheckFailure() {
    if (!mounted || !_sessionValid) return;
    _invalidateSession();
    setState(() {
      _roleValid = false;
      _error = 'تعذر التحقق من الصلاحية. تحقق من الاتصال ثم أعد المحاولة.';
      _retryAvailable = true;
    });
  }

  Future<bool> _probeRole() async {
    final token = ++_roleGeneration;
    final uid = widget.auth?.currentUser?.uid;
    final salon = widget.salonId;
    final functions = widget.functions;
    try {
      final response = await functions!.httpsCallable('salonGiftManagerAccess',
        options: HttpsCallableOptions(timeout: const Duration(seconds: 15)),
      ).call<Map<String, dynamic>>({'salonId': salon}).timeout(_roleWaitLimit);
      if (!mounted || token != _roleGeneration || !_sessionValid ||
          widget.auth?.currentUser?.uid != uid || widget.salonId != salon ||
          widget.functions != functions || _authorizedUid != uid) return false;
      final allowed = response.data['allowed'] == true;
      if (!allowed) {
        _showRoleCheckFailure();
        return false;
      }
      if (mounted) setState(() => _roleValid = true);
      return true;
    } catch (_) {
      if (mounted && token == _roleGeneration) {
        _showRoleCheckFailure();
      }
      return false;
    }
  }

  void _startRoleChecks() {
    _authorizedUid = widget.auth?.currentUser?.uid;
    _authSignedOut = widget.auth != null && widget.auth!.currentUser == null;
    _roleValid = !_roleBound && !_authSignedOut;
    if (_roleBound) _checkRole();
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.resumed) {
      // Hide previously displayed data before the next authorization probe.
      _roleValid = false;
      _invalidateSession();
      ++_roleGeneration;
      _roleInFlight = null;
      _checkRole();
    }
  }

  void _invalidateSession() {
    ++_generation;
    ++_inputGeneration;
    ++_retryGeneration;
    _inspectPending = false;
    if (mounted) setState(() {
      _status = null;
      _error = null;
      _retryAvailable = false;
      _retryPending = false;
      _loading = false;
    });
  }

  // V124: invalidate before probing on account switches, including two
  // separately authorized accounts on the same device.
  void _onAuthChanged(User? user) {
    final nextUid = user?.uid;
    // Treat every sign-out as a hard boundary, including sign-out/sign-in
    // with the same uid. A late response from the previous session is invalid.
    if (nextUid == null) {
      _authSignedOut = true;
      _authorizedUid = null;
      ++_roleGeneration;
      _roleInFlight = null;
      _roleValid = false;
      _invalidateSession();
      return; // Never probe manager access while signed out.
    }
    if (_authSignedOut || nextUid != _authorizedUid) {
      _authSignedOut = false;
      _authorizedUid = nextUid;
      ++_roleGeneration;
      _roleInFlight = null;
      _roleValid = false;
      _invalidateSession();
    }
    if (_sessionValid && _roleBound) _checkRole();
  }

  // Token events may change custom claims without changing the uid. Never
  // continue an in-flight inspection under a previous token generation.
  void _onTokenChanged(User? user) {
    if (!mounted) return;
    if (user == null) {
      _onAuthChanged(null);
      return;
    }
    if (!_sessionValid || user.uid != widget.expectedUid) {
      _roleValid = false;
      ++_roleGeneration;
      _roleInFlight = null;
      _invalidateSession();
      return;
    }
    ++_roleGeneration;
    _roleInFlight = null;
    _roleValid = false;
    _invalidateSession();
    if (_sessionValid && _roleBound) _checkRole();
  }

  // Every listener is bound to the auth object and generation it observed.
  // Cancelling a stream does not guarantee an already-queued callback vanishes.
  void _subscribeToAuth() {
    final source = widget.auth;
    final listenerGeneration = ++_authListenerGeneration;
    _sessionSubscription = source?.authStateChanges().listen((user) {
      if (!mounted || listenerGeneration != _authListenerGeneration ||
          !identical(source, widget.auth)) return;
      _onAuthChanged(user);
    });
    _tokenSubscription = source?.idTokenChanges().listen((user) {
      if (!mounted || listenerGeneration != _authListenerGeneration ||
          !identical(source, widget.auth)) return;
      _onTokenChanged(user);
    });
  }

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    _subscribeToAuth();
    _startRoleChecks();
  }

  @override
  void didUpdateWidget(covariant SalonGiftRecoveryScreenV105 oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.auth != widget.auth || oldWidget.expectedUid != widget.expectedUid ||
        oldWidget.salonId != widget.salonId || oldWidget.functions != widget.functions) {
      ++_authListenerGeneration; // invalidate callbacks before cancellation
      _sessionSubscription?.cancel();
      _tokenSubscription?.cancel();
      _subscribeToAuth();
      ++_roleGeneration;
      _roleInFlight = null;
      _roleValid = false;
      _invalidateSession();
      _startRoleChecks();
    }
  }

  @override
  void dispose() {
    ++_authListenerGeneration;
    _generation++;
    ++_inputGeneration;
    _sessionSubscription?.cancel();
    _tokenSubscription?.cancel();
    WidgetsBinding.instance.removeObserver(this);
    ++_roleGeneration;
    _bookingId.dispose();
    super.dispose();
  }

  Future<void> _inspect() async {
    if (_inspectPending || _loading || !_canInspect) return;
    _inspectPending = true;
    final inputToken = _inputGeneration;
    final requestedBookingId = _bookingId.text.trim();
    try {
      if (!await _checkRole() || !mounted || !_canInspect ||
          inputToken != _inputGeneration ||
          requestedBookingId != _bookingId.text.trim()) return;
      final bookingId = requestedBookingId;
      if (bookingId.isEmpty) {
        setState(() { _error = 'أدخل رقم الحجز أولًا.'; _retryAvailable = false; });
        return;
      }
    final generation = ++_generation;
    setState(() { _loading = true; _status = null; _error = null; _retryAvailable = false; });
    try {
      final result = await widget.api.salonGiftRecoveryStatus(bookingId)
          .timeout(_giftWaitLimit);
      if (!mounted || generation != _generation || !_canInspect) return;
      // Re-check after the server response to prevent showing an outdated result.
      if (!await _checkRoleFresh()) return;
      if (!mounted || generation != _generation || !_canInspect) return;
      setState(() => _status = result);
    } catch (_) {
      if (!mounted || generation != _generation || !_sessionValid) return;
      // Offline, timeout or permission failure: clear cached authorization and
      // results; never display a stale status after reconnection.
      _roleValid = false;
      _invalidateSession();
      // Do not disclose existence or authorization specifics.
      setState(() {
        _error = 'تعذر إكمال الفحص. تحقق من الاتصال ثم اضغط إعادة المحاولة.';
        _retryAvailable = true;
      });
    } finally {
      if (mounted && generation == _generation && _sessionValid) setState(() => _loading = false);
    }
    } finally {
      if (inputToken == _inputGeneration) _inspectPending = false;
    }
  }

  @override
  Widget build(BuildContext context) => Directionality(
    textDirection: TextDirection.rtl,
    child: Scaffold(
      appBar: AppBar(title: const Text('فحص هدية معلّقة')),
      body: SafeArea(child: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
          const Text('للمدير المخوّل فقط. الفحص للقراءة ولا يغيّر الحجز.'),
          const SizedBox(height: 16),
          TextField(controller: _bookingId, maxLength: 128,
            decoration: const InputDecoration(labelText: 'رقم الحجز'),
            onChanged: (_) {
              ++_generation;
              ++_inputGeneration;
              ++_retryGeneration;
              _inspectPending = false;
              setState(() { _status = null; _error = null; _retryAvailable = false; _loading = false; });
            }),
          FilledButton(onPressed: (_inspectPending || _loading || !_canInspect) ? null : _inspect,
            child: const Text('فحص الحالة')),
          if (_loading) const Center(child: CircularProgressIndicator()),
          if (_error != null) Text(_error!),
          if (_retryPending) const Text('جارٍ التحقق من الصلاحية…'),
          if (_retryAvailable && !_retryPending && !_inspectPending && !_loading && _sessionValid)
            OutlinedButton(
              onPressed: () async {
                if (_retryPending || _inspectPending || _loading || !_sessionValid) return;
                final retryToken = ++_retryGeneration;
                final inputToken = _inputGeneration;
                final retryBookingId = _bookingId.text.trim();
                setState(() => _retryPending = true);
                try {
                  // Always reauthorize after a failure, never reuse an old grant.
                  if (!await _checkRoleFresh() || !mounted || !_sessionValid ||
                      retryToken != _retryGeneration || inputToken != _inputGeneration ||
                      retryBookingId != _bookingId.text.trim()) return;
                  await _inspect();
                } finally {
                  if (mounted && retryToken == _retryGeneration) setState(() => _retryPending = false);
                }
              },
              child: const Text('إعادة المحاولة'),
            ),
          if (_status != null && _canInspect) ...[
            Text('الحالة: ${_status!.workflowStatus}'),
            Text('رقم المراجعة: ${_status!.revision}'),
            const Text('تحتاج إلى مراجعة يدوية. لا يمكن تغيير النتيجة من هذه الصفحة.'),
          ],
        ]),
      )),
    ),
  );
}
