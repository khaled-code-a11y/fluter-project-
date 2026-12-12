const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = p => fs.readFileSync(path.join(__dirname, p),'utf8');
const detail = read('flutter/lib/recipient_gift_secure_detail_v93.dart');
const nav = read('flutter/lib/recipient_gift_navigation_v93.dart');
test('V93 observes and unregisters lifecycle', () => {
  assert.match(detail,/with WidgetsBindingObserver/);
  assert.match(detail,/addObserver\(this\)/);
  assert.match(detail,/removeObserver\(this\)/);
});
test('V93 conceals gift when inactive and revalidates on resume', () => {
  assert.match(detail,/state != AppLifecycleState\.resumed/);
  assert.match(detail,/_gift = null; _busy = true/);
  assert.match(detail,/else \{\s*_refresh\(\)/);
});
test('V93 ignores stale async responses', () => {
  assert.match(detail,/\+\+_generation/);
  assert.match(detail,/request != _generation/);
});
test('V93 checks authorization before action', () => {
  assert.match(detail,/await widget\.api\.recipientView\(widget\.bookingId\)/);
  assert.match(detail,/await widget\.api\.recipientActionWithId\(widget\.bookingId, name, requestId\)/);
});
test('V93 navigation uses secure detail rather than cached DTO', () => {
  assert.match(nav,/RecipientGiftSecureDetailV93\(/);
  assert.doesNotMatch(nav,/RecipientGiftScreen\(/);
});
test('V93 does not render bank details or price', () => {
  assert.doesNotMatch(detail,/iban|bankName|accountHolder|price|amount/i);
});
