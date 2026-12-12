const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const detail = fs.readFileSync(path.join(__dirname, 'flutter/lib/recipient_gift_secure_detail_v93.dart'), 'utf8');
const navigation = fs.readFileSync(path.join(__dirname, 'flutter/lib/recipient_gift_navigation_v93.dart'), 'utf8');
test('V96 captures UID before recipient action verification', () => {
  assert.match(detail, /final actionUid = widget\.auth\?\.currentUser\?\.uid/);
  assert.match(detail, /actionUid == null \|\| actionUid\.isEmpty/);
});
test('V96 prevents action submission if UID changed during preflight', () => {
  const before = detail.split('await widget.api.recipientAction')[0];
  assert.match(before, /widget\.auth!\.currentUser\?\.uid != actionUid/);
});
test('V96 discards late action results from another session', () => {
  const after = detail.split('await widget.api.recipientAction')[1];
  assert.match(after, /widget\.auth!\.currentUser\?\.uid != actionUid/);
  assert.match(after, /request == _generation &&[\s\S]*widget\.auth!\.currentUser\?\.uid == actionUid/);
});
test('V96 navigation binds open request to original UID', () => {
  assert.match(navigation, /final openingUid = widget\.auth\?\.currentUser\?\.uid/);
  assert.match(navigation, /widget\.auth!\.currentUser\?\.uid != openingUid/);
});
test('V96 keeps live guard without periodic reads', () => {
  assert.match(detail, /snapshots\(includeMetadataChanges: false\)/);
  assert.match(detail, /snapshot\.metadata\.isFromCache/);
  assert.doesNotMatch(detail, /Timer\.periodic/);
});
test('V96 hides gift on background and on listener failure', () => {
  assert.match(detail, /_stopLiveGuard\(\);[\s\S]*_gift = null; _busy = true/);
  assert.match(detail, /onError: \(Object _\) \{[\s\S]*?_invalidateAccess\(\)/);
});
