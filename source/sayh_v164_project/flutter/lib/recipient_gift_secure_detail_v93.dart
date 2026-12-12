import 'dart:async';
import 'package:flutter/material.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'gift_api_v67.dart';
import 'gift_screens.dart';
import 'gift_pending_operation_v100.dart';

/// Never retain visible recipient details while the app is backgrounded.
/// Each resume and recipient action rechecks current server ownership.
class RecipientGiftSecureDetailV93 extends StatefulWidget {
  final GiftApiV67 api;
  final String bookingId;
  final FirebaseFirestore? firestore;
  final FirebaseAuth? auth;
  final GiftPendingOperationV100 pendingStore;
  const RecipientGiftSecureDetailV93({super.key, required this.api, required this.bookingId,
    this.firestore, this.auth,
    this.pendingStore = const GiftPendingOperationV100()});
  @override
  State<RecipientGiftSecureDetailV93> createState() => _RecipientGiftSecureDetailV93State();
}

class _RecipientGiftSecureDetailV93State extends State<RecipientGiftSecureDetailV93>
    with WidgetsBindingObserver {
  RecipientGiftView? _gift;
  bool _busy = true;
  bool _actionBusy = false;
  bool _revoked = false;
  int _generation = 0;
  AppLifecycleState _lifecycle = AppLifecycleState.resumed;
  String? _feedback;
  StreamSubscription<DocumentSnapshot<Map<String, dynamic>>>? _liveSubscription;
  StreamSubscription<User?>? _authSubscription;
  String? _watchedUid;
  bool _seenFirstSnapshot = false;
  // Memory-only pending request: never persisted across users or app restarts.
  String? _pendingRequestId;
  String? _pendingAction;
  String? _pendingUid;
  bool _outcomeUncertain = false;
  bool _restoringPending = true;

  void _clearPendingAction() {
    _pendingRequestId = null;
    _pendingAction = null;
    _pendingUid = null;
    _outcomeUncertain = false;
  }


  // Listener events are invalidation signals only, never trusted gift details.
  // No polling: Firestore only delivers initial state and document changes.
  void _startLiveGuard() {
    final firestore = widget.firestore;
    final auth = widget.auth;
    if (firestore == null || auth == null || _lifecycle != AppLifecycleState.resumed) return;
    final uid = auth.currentUser?.uid;
    if (uid == null || uid.isEmpty) {
      _invalidateAccess();
      return;
    }
    if (_watchedUid == uid && _liveSubscription != null) return;
    _stopLiveGuard();
    _watchedUid = uid;
    _seenFirstSnapshot = false;
    _liveSubscription = firestore.collection('giftRecipientViews').doc(uid)
      .collection('items').doc(widget.bookingId).snapshots(includeMetadataChanges: false)
      .listen((snapshot) {
        if (!mounted || _lifecycle != AppLifecycleState.resumed || _watchedUid != uid) return;
        if (!snapshot.exists) {
          _invalidateAccess();
          return;
        }
        // A cached projection cannot prove that ownership remains valid.
        // Invalidation is intentionally fail-closed until a fresh callable succeeds.
        if (snapshot.metadata.isFromCache) {
          _invalidateAccess();
          return;
        }
        if (!_seenFirstSnapshot) {
          _seenFirstSnapshot = true;
          // The initial server snapshot can race with the callable response.
          // Re-authorize to ensure neither an older projection nor an older
          // authenticated session can leave details visible.
        }
        _refresh();
      }, onError: (Object _) {
        // A permission-denied listener can indicate recipient reassignment.
        _invalidateAccess();
      });
  }

  void _stopLiveGuard() {
    _liveSubscription?.cancel();
    _liveSubscription = null;
    _watchedUid = null;
    _seenFirstSnapshot = false;
  }

  void _invalidateAccess() {
    ++_generation;
    _clearPendingAction();
    if (!mounted) return;
    setState(() { _gift = null; _busy = false; _revoked = true; _actionBusy = false; });
  }

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    _authSubscription = widget.auth?.authStateChanges().listen((_) {
      _restoringPending = true;
      _stopLiveGuard();
      _clearPendingAction();
      _invalidateAccess();
      if (_lifecycle == AppLifecycleState.resumed && widget.auth?.currentUser != null) {
        _restorePending();
        _startLiveGuard();
        _refresh();
      }
    });
    _restorePending();
    _startLiveGuard();
    _refresh();
  }

  Future<void> _restorePending() async {
    final uid = widget.auth?.currentUser?.uid;
    try {
      final record = uid == null ? null :
          await widget.pendingStore.load(widget.bookingId, uid);
      if (!mounted || widget.auth?.currentUser?.uid != uid) return;
      if (record != null) {
        _pendingRequestId = record.requestId;
        _pendingAction = record.action;
        _pendingUid = uid;
        _outcomeUncertain = true;
      }
    } catch (_) {
      // Secure storage failure must not allow a new action to overwrite
      // a potentially committed operation. Fail closed.
      if (mounted && widget.auth?.currentUser?.uid == uid) _outcomeUncertain = true;
    } finally {
      if (mounted && widget.auth?.currentUser?.uid == uid) {
        setState(() => _restoringPending = false);
      }
    }
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    _lifecycle = state;
    if (state != AppLifecycleState.resumed) {
      // Conceal immediately; invalidate any outstanding async response.
      ++_generation;
      _stopLiveGuard();
      if (mounted) setState(() { _gift = null; _busy = true; _actionBusy = false; _feedback = null; });
    } else {
      _refresh();
      _startLiveGuard();
    }
  }

  Future<void> _refresh() async {
    final request = ++_generation;
    final uid = widget.auth?.currentUser?.uid;
    if (!mounted || _lifecycle != AppLifecycleState.resumed) return;
    if (widget.auth != null && (uid == null || uid.isEmpty)) {
      _invalidateAccess();
      return;
    }
    setState(() { _gift = null; _busy = true; _feedback = null; });
    try {
      final response = await widget.api.recipientView(widget.bookingId);
      if (response['bookingId'] != widget.bookingId) throw const FormatException('Invalid gift');
      final fresh = RecipientGiftView.fromServer(response);
      if (!mounted || request != _generation || _lifecycle != AppLifecycleState.resumed ||
          (widget.auth != null && widget.auth!.currentUser?.uid != uid)) return;
      setState(() { _gift = fresh; _busy = false; _revoked = false; });
    } catch (_) {
      if (!mounted || request != _generation || _lifecycle != AppLifecycleState.resumed ||
          (widget.auth != null && widget.auth!.currentUser?.uid != uid)) return;
      setState(() { _gift = null; _busy = false; _revoked = true; });
    }
  }

  Future<void> _act(GiftRecipientAction action) async {
    if (_actionBusy || _outcomeUncertain || _restoringPending || _gift == null ||
        _lifecycle != AppLifecycleState.resumed) return;
    final request = ++_generation;
    // Bind the action to the session that initiated it. A logout/login
    // while awaiting the callable must never submit under another account.
    final actionUid = widget.auth?.currentUser?.uid;
    if (widget.auth != null && (actionUid == null || actionUid.isEmpty)) {
      _invalidateAccess();
      return;
    }
    String? actionMessage;
    bool outcomeUncertain = false;
    setState(() { _gift = null; _busy = true; _actionBusy = true; _feedback = null; });
    try {
      // Verify ownership again immediately before submitting an action.
      final current = await widget.api.recipientView(widget.bookingId);
      if (current['bookingId'] != widget.bookingId) throw const FormatException('Invalid gift');
      RecipientGiftView.fromServer(current);
      if (!mounted || request != _generation || _lifecycle != AppLifecycleState.resumed ||
          (widget.auth != null && widget.auth!.currentUser?.uid != actionUid)) return;
      final name = switch (action) {
        GiftRecipientAction.accept => 'accept',
        GiftRecipientAction.decline => 'decline',
        GiftRecipientAction.requestReschedule => 'requestReschedule',
      };
      // Keep the same ID for an explicit retry after an ambiguous timeout.
      final requestId = widget.api.newRecipientActionRequestId();
      _pendingRequestId = requestId;
      _pendingAction = name;
      _pendingUid = actionUid;
      // Durable write must finish BEFORE the network request is sent.
      await widget.pendingStore.save(bookingId: widget.bookingId,
          uid: actionUid ?? '', action: name, requestId: requestId);
      await widget.api.recipientActionWithId(widget.bookingId, name, requestId);
      if (!mounted || request != _generation || _lifecycle != AppLifecycleState.resumed ||
          (widget.auth != null && widget.auth!.currentUser?.uid != actionUid)) return;
      await widget.pendingStore.clear(widget.bookingId);
      _clearPendingAction();
      actionMessage = 'تم إرسال طلبك للمراجعة';
    } on GiftApiException catch (_) {
      if (!mounted || request != _generation || _lifecycle != AppLifecycleState.resumed ||
          (widget.auth != null && widget.auth!.currentUser?.uid != actionUid)) return;
      // A timeout may happen AFTER the server commits. Never auto-resubmit.
      outcomeUncertain = true;
      _outcomeUncertain = true;
      actionMessage = 'تعذر تأكيد نتيجة الطلب. تحققي من حالة الهدية قبل المحاولة مجددًا';
    } catch (_) {
      if (!mounted || request != _generation || _lifecycle != AppLifecycleState.resumed ||
          (widget.auth != null && widget.auth!.currentUser?.uid != actionUid)) return;
      outcomeUncertain = true;
      _outcomeUncertain = true;
      actionMessage = 'تعذر تأكيد نتيجة الطلب. تحققي من حالة الهدية قبل المحاولة مجددًا';
    } finally {
      if (request == _generation &&
          (widget.auth == null || widget.auth!.currentUser?.uid == actionUid)) {
        _actionBusy = false;
        if (mounted && _lifecycle == AppLifecycleState.resumed) {
          await _refresh();
          // If status cannot be verified, hide action controls rather than
          // encouraging an unsafe duplicate submission.
          if (outcomeUncertain && mounted && _gift == null) {
            setState(() { _revoked = true; });
          }
          if (mounted && actionMessage != null) {
            ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(actionMessage)));
          }
        }
      }
    }
  }

  /// Recovery never sends the old action. Only a confirmed receipt clears it.
  Future<void> _reconcilePending() async {
    if (_actionBusy || _restoringPending || !_outcomeUncertain ||
        _lifecycle != AppLifecycleState.resumed) return;
    final uid = widget.auth?.currentUser?.uid;
    if (uid == null || uid.isEmpty) return;
    final generation = ++_generation;
    setState(() { _actionBusy = true; _gift = null; _busy = true; });
    try {
      final token = await widget.pendingStore.inspectForReconciliation(widget.bookingId, uid);
      final found = await widget.api.recipientActionReceipt(
          widget.bookingId, token.action, token.requestId);
      if (!mounted || generation != _generation ||
          widget.auth?.currentUser?.uid != uid ||
          _lifecycle != AppLifecycleState.resumed) return;
      if (found) {
        await widget.pendingStore.clear(widget.bookingId);
        _clearPendingAction();
        _feedback = 'تم التحقق من تسجيل العملية السابقة';
      } else {
        _feedback = 'لم يظهر إيصال مؤكد. لن نعيد تنفيذ الطلب تلقائيًا؛ تواصلي مع المشغل.';
      }
    } catch (_) {
      if (mounted && generation == _generation) {
        _feedback = 'تعذر التحقق الآن. بقي الطلب السابق محفوظًا دون إعادة إرسال.';
      }
    } finally {
      if (mounted && generation == _generation && widget.auth?.currentUser?.uid == uid) {
        _actionBusy = false;
        await _refresh();
        if (mounted && _feedback != null) {
          ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(_feedback!)));
        }
      }
    }
  }

  // V103: local-only recovery guidance. Never send legacy/corrupt tokens,
  // never clear them based on a displayed status or missing receipt.
  void _showUnverifiableOperationHelp() {
    if (!mounted || !_outcomeUncertain) return;
    showDialog<void>(context: context, builder: (dialogContext) => AlertDialog(
      title: const Text('مساعدة بشأن طلب هدية سابق'),
      content: const Text(
        'يوجد طلب سابق لا يمكن التحقق من معرّفه بأمان. '
        'قد يكون الطلب نُفذ قبل انقطاع الاتصال. '
        'لا تضغطي قبولًا أو رفضًا مرة أخرى. '
        'راجعي حالة الهدية مع المشغل عبر وسيلة الاتصال المعتادة. '
        'لا تشاركي رمز الدخول أو البيانات البنكية أو معلوماتك الخاصة. '
        'لن نحذف السجل أو نعيد إرسال الطلب تلقائيًا.'),
      actions: [TextButton(onPressed: () => Navigator.of(dialogContext).pop(),
        child: const Text('فهمت'))],
    ));
  }

  Future<void> _retryPendingAction() async {
    if (_restoringPending || _actionBusy || !_outcomeUncertain || _pendingRequestId == null ||
        _pendingAction == null || _gift == null ||
        _lifecycle != AppLifecycleState.resumed) return;
    final uid = widget.auth?.currentUser?.uid;
    if (uid != _pendingUid) { _clearPendingAction(); _invalidateAccess(); return; }
    final id = _pendingRequestId!;
    final action = _pendingAction!;
    final generation = ++_generation;
    setState(() { _actionBusy = true; _gift = null; _busy = true; });
    try {
      // Check current authorization and status before a user-triggered retry.
      final current = await widget.api.recipientView(widget.bookingId);
      if (current['bookingId'] != widget.bookingId) throw const FormatException('Invalid gift');
      RecipientGiftView.fromServer(current);
      if (!mounted || generation != _generation ||
          _lifecycle != AppLifecycleState.resumed ||
          widget.auth?.currentUser?.uid != uid) return;
      await widget.api.recipientActionWithId(widget.bookingId, action, id);
      if (!mounted || generation != _generation ||
          _lifecycle != AppLifecycleState.resumed ||
          widget.auth?.currentUser?.uid != uid) return;
      await widget.pendingStore.clear(widget.bookingId);
      _clearPendingAction();
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('تم تأكيد نتيجة العملية')));
    } catch (_) {
      // Retain the same token; never silently generate a new operation.
      if (mounted && generation == _generation) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('لا تزال النتيجة غير مؤكدة. حاولي بعد عودة الاتصال')));
      }
    } finally {
      if (mounted && generation == _generation &&
          widget.auth?.currentUser?.uid == uid) {
        _actionBusy = false;
        await _refresh();
      }
    }
  }

  @override
  void dispose() {
    ++_generation;
    _stopLiveGuard();
    _authSubscription?.cancel();
    WidgetsBinding.instance.removeObserver(this);
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final gift = _lifecycle == AppLifecycleState.resumed ? _gift : null;
    return Directionality(textDirection: TextDirection.rtl, child: Scaffold(
      appBar: AppBar(title: const Text('هدية لكِ 🎁')),
      body: SafeArea(child: gift == null
        ? Center(child: _busy || _lifecycle != AppLifecycleState.resumed
          ? const CircularProgressIndicator()
          : Column(mainAxisSize: MainAxisSize.min, children: [
              const Text('تعذر عرض الهدية. قد تكون صلاحية الوصول تغيرت.'),
              if (_revoked) TextButton(onPressed: _refresh, child: const Text('إعادة المحاولة')),
            ]))
        : ListView(padding: const EdgeInsets.all(20), children: [
            Text('هدية من ${gift.senderName}', style: Theme.of(context).textTheme.headlineSmall),
            const SizedBox(height: 14), Text('المشغل: ${gift.salonName}'),
            const SizedBox(height: 12), Text('الخدمات: ${gift.serviceNames.join('، ')}'),
            if (gift.appointmentAt != null) Text('الموعد: ${gift.appointmentAt}'),
            const SizedBox(height: 20),
            if (_restoringPending) ...[
              const CircularProgressIndicator(),
            ] else if (_outcomeUncertain && _pendingRequestId != null) ...[
              const Text('نتيجة الطلب غير مؤكدة. يمكنك إعادة إرسال نفس العملية بأمان.'),
              FilledButton(onPressed: _actionBusy ? null : _retryPendingAction,
                child: const Text('التحقق وإعادة المحاولة بنفس الطلب')),
            ] else if (_outcomeUncertain) ...[
              const Text('تعذر استعادة الطلب السابق بأمان. تحققي من إيصال الخادم دون إعادة إرسال الطلب.'),
              FilledButton(onPressed: _actionBusy ? null : _reconcilePending,
                child: const Text('التحقق من نتيجة الطلب السابق')),
              TextButton(onPressed: _actionBusy ? null : _showUnverifiableOperationHelp,
                child: const Text('كيف أتعامل مع طلب قديم أو غير صالح؟')),
            ] else if (gift.status == 'pending') ...[
              FilledButton(onPressed: _actionBusy ? null : () => _act(GiftRecipientAction.accept), child: const Text('أقبل الهدية')),
              OutlinedButton(onPressed: _actionBusy ? null : () => _act(GiftRecipientAction.requestReschedule), child: const Text('أطلب تغيير الموعد')),
              TextButton(onPressed: _actionBusy ? null : () => _act(GiftRecipientAction.decline), child: const Text('أرفض الهدية')),
            ] else const Text('تابعي حالة الهدية من صفحة الحجوزات'),
          ])),
    ));
  }
}
