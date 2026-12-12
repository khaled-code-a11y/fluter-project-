const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = f => fs.readFileSync(path.join(__dirname,f),'utf8');
const detail = read('flutter/lib/recipient_gift_secure_detail_v93.dart');
const entry = read('flutter/lib/recipient_gift_entry_v95.dart');
test('V95 provides a concrete Firebase-injected entry point',()=>{
  assert.match(entry,/class RecipientGiftEntryV95/);
  assert.match(entry,/FirebaseGiftTransportV68\(functions: functions, auth: auth\)/);
  assert.match(entry,/RecipientGiftNavigationV93\(api: api, firestore: firestore, auth: auth\)/);
});
test('V95 refuses anonymous entry',()=>assert.match(entry,/if \(auth\.currentUser == null\)/));
test('V95 does not initialize another Firebase app or poll',()=>{
  assert.doesNotMatch(entry,/Firebase\.initializeApp|Timer\.periodic/);
  assert.doesNotMatch(detail,/Timer\.periodic/);
});
test('V95 fails closed on cached Firestore projection',()=>{
  assert.match(detail,/snapshot\.metadata\.isFromCache/);
  assert.match(detail,/if \(snapshot\.metadata\.isFromCache\) \{\s*_invalidateAccess\(\)/);
});
test('V95 reauthorizes first server snapshot',()=>{
  assert.match(detail,/if \(!_seenFirstSnapshot\)/);
  assert.match(detail,/\n        _refresh\(\);/);
});
test('V95 discards responses when signed-in UID changes',()=>{
  assert.match(detail,/final uid = widget\.auth\?\.currentUser\?\.uid/);
  assert.match(detail,/widget\.auth!\.currentUser\?\.uid != uid/);
});
