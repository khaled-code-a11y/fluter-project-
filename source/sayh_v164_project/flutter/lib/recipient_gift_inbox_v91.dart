import 'package:flutter/material.dart';
import 'gift_api_v67.dart';

/// Recipient-only inbox. No financial information is rendered or requested.
/// [onOpen] should fetch the authoritative gift view again before opening.
class RecipientGiftInboxV91 extends StatefulWidget {
  final GiftApiV67 api;
  final void Function(String bookingId) onOpen;
  const RecipientGiftInboxV91({super.key, required this.api, required this.onOpen});

  @override
  State<RecipientGiftInboxV91> createState() => _RecipientGiftInboxV91State();
}

class _RecipientGiftInboxV91State extends State<RecipientGiftInboxV91> {
  final List<Map<String, dynamic>> _items = [];
  String? _cursor;
  bool _busy = false, _started = false, _hasMore = true;
  String? _error;
  int _generation = 0;
  final Set<String> _seen = {};

  @override
  void initState() {
    super.initState();
    Future.microtask(_load);
  }

  Future<void> _refresh() async {
    if (_busy) return;
    setState(() {
      _generation++;
      _items.clear();
      _seen.clear();
      _cursor = null;
      _hasMore = true;
      _started = false;
      _error = null;
    });
    await _load();
  }

  Future<void> _load() async {
    if (_busy || !_hasMore) return;
    final generation = _generation;
    setState(() { _busy = true; _error = null; });
    try {
      final page = await widget.api.recipientInbox(limit: 10, cursor: _cursor);
      if (!mounted || generation != _generation) return;
      if (page.nextCursor != null && page.nextCursor == _cursor) {
        throw const GiftApiException('تعذر استكمال قائمة الهدايا');
      }
      setState(() {
        for (final gift in page.items) {
          final id = gift['bookingId'] as String;
          if (_seen.add(id)) _items.add(gift);
        }
        _cursor = page.nextCursor;
        _hasMore = page.nextCursor != null;
        _started = true;
      });
    } catch (_) {
      if (mounted && generation == _generation) {
        setState(() { _error = 'تعذر تحميل الهدايا، حاولي مجددًا'; _started = true; });
      }
    } finally {
      if (mounted && generation == _generation) setState(() => _busy = false);
    }
  }

  @override
  Widget build(BuildContext context) => Directionality(
    textDirection: TextDirection.rtl,
    child: Scaffold(
      appBar: AppBar(title: const Text('هداياي 🎁'), actions: [
        IconButton(onPressed: _busy ? null : _refresh, tooltip: 'تحديث الهدايا', icon: const Icon(Icons.refresh)),
      ]),
      body: SafeArea(child: ListView(padding: const EdgeInsets.all(16), children: [
        if (_items.isEmpty && _started && !_busy && _error == null && !_hasMore)
          const Padding(padding: EdgeInsets.all(24), child: Text('ما عندك هدايا حاليًا 🌸')),
        for (final gift in _items)
          Card(child: ListTile(
            title: Text((gift['salonName'] as String?) ?? 'هدية لكِ 🎁'),
            subtitle: Text('من ${(gift['senderName'] as String?) ?? 'مُهدي'}'),
            trailing: const Icon(Icons.chevron_left),
            onTap: () => widget.onOpen(gift['bookingId'] as String),
          )),
        if (_error != null) Padding(padding: const EdgeInsets.all(12), child: Text(_error!)),
        if (_busy) const Center(child: CircularProgressIndicator()),
        if (!_busy && _hasMore)
          OutlinedButton(onPressed: _load, child: Text(_error == null ? 'عرض المزيد' : 'إعادة المحاولة')),
      ])),
    ),
  );
}
