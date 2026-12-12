const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = (file) => fs.readFileSync(path.join(__dirname, file), 'utf8');
const detail = read('flutter/lib/recipient_gift_secure_detail_v93.dart');
const navigation = read('flutter/lib/recipient_gift_navigation_v93.dart');
test('V94 listens to only the authenticated recipient projection document', () => {
  assert.match(detail, /collection\('giftRecipientViews'\)\.doc\(uid\)/);
  assert.match(detail, /collection\('items'\)\.doc\(widget\.bookingId\)\.snapshots/);
});
test('V94 never displays projection payload as trusted gift details', () => {
  assert.match(detail, /widget\.api\.recipientView\(widget\.bookingId\)/);
  assert.match(detail, /_refresh\(\);/);
  assert.doesNotMatch(detail, /RecipientGiftView\.fromServer\(snapshot\.data/);
});
test('V94 revokes on deletion or listener errors', () => {
  assert.match(detail, /if \(!snapshot\.exists\)\s*\{\s*_invalidateAccess\(\)/);
  assert.match(detail, /onError: \(Object _\) \{[\s\S]*?_invalidateAccess\(\)/);
});
test('V94 cancels listener on background and dispose', () => {
  assert.match(detail, /state != AppLifecycleState\.resumed[\s\S]*?_stopLiveGuard\(\)/);
  assert.match(detail, /void dispose\(\)[\s\S]*?_stopLiveGuard\(\)/);
});
test('V94 reacts to auth changes and ignores stale responses', () => {
  assert.match(detail, /authStateChanges\(\)\.listen/);
  assert.match(detail, /request != _generation/);
});
test('V94 wires optional live guard and Firestore dependency', () => {
  assert.match(navigation, /firestore: widget\.firestore/);
  assert.match(navigation, /auth: widget\.auth/);
  assert.match(read('flutter/pubspec.yaml'), /cloud_firestore:/);
});
