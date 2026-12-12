const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const source = fs.readFileSync(__dirname + '/flutter/lib/recipient_gift_secure_detail_v93.dart', 'utf8');
const api = fs.readFileSync(__dirname + '/flutter/lib/gift_firebase_transport_v68.dart', 'utf8');
const server = fs.readFileSync(__dirname + '/functions/gift-callable-v69.cjs', 'utf8');
test('V97 does not automatically retry a potentially committed action', () => {
  assert.equal((source.match(/await widget\.api\.recipientActionWithId\(/g)||[]).length, 2);
  assert.match(source, /_retryPendingAction/);
  assert.doesNotMatch(source, /Timer\.periodic/);
});
test('V97 tells recipient uncertain outcome after callable failure', () => {
  assert.match(source, /on GiftApiException catch/);
  assert.match(source, /تعذر تأكيد نتيجة الطلب/);
});
test('V97 reloads authoritative state before presenting action controls again', () => {
  assert.match(source, /finally \{[\s\S]*await _refresh\(\)/);
  assert.match(source, /if \(outcomeUncertain && mounted && _gift == null\)/);
});
test('V97 callable timeout is bounded and error is sanitized', () => {
  assert.match(api, /timeout: const Duration\(seconds: 15\)/);
  assert.match(api, /تعذر الاتصال بالخدمة/);
});
test('V97 server checks recipient ownership and transitions atomically', () => {
  const action = server.split('async function recipientGiftAction(request)')[1].split('async function salonGiftAction(request)')[0];
  assert.match(action, /db\.runTransaction/);
  assert.match(action, /gift\.recipientUid!==uid/);
  assert.match(action, /transitionGift/);
});
