'use strict';
const test=require('node:test'), assert=require('node:assert/strict'),fs=require('node:fs');
const read=p=>fs.readFileSync(__dirname+'/'+p,'utf8');
const store=read('flutter/lib/gift_pending_operation_v100.dart');
const screen=read('flutter/lib/recipient_gift_secure_detail_v93.dart');
const pubspec=read('flutter/pubspec.yaml');
test('V100 uses device secure storage, not shared preferences or plaintext files',()=>{
 assert.match(pubspec,/flutter_secure_storage:/);
 assert.match(store,/FlutterSecureStorage/);
 assert.doesNotMatch(store,/SharedPreferences|File\(/);
});
test('V100 persists only operation binding, not gift financial data',()=>{
 assert.match(store,/'bookingId': bookingId, 'uid': uid/);
 assert.match(store,/'action': action, 'requestId': requestId/);
 assert.doesNotMatch(store,/iban|bankName|senderName|serviceNames|appointmentAt/);
});
test('V100 validates user and booking before recovery',()=>{
 assert.match(store,/data\['bookingId'\] != bookingId \|\| data\['uid'\] != uid/);
 assert.match(store,/data\['v'\] != 1/);
});
test('V100 durable write precedes first callable',()=>{
 const action=screen.split('Future<void> _act(')[1].split('Future<void> _retryPendingAction()')[0];
 assert.ok(action.indexOf('await widget.pendingStore.save(')<action.indexOf('await widget.api.recipientActionWithId('));
});
test('V100 recovery gates new action until secure storage completes',()=>{
 assert.match(screen,/bool _restoringPending = true/);
 assert.match(screen,/if \(_actionBusy \|\| _outcomeUncertain \|\| _restoringPending/);
 assert.match(screen,/Future<void> _restorePending\(\)/);
});
test('V100 retry keeps same token and deletes it only after confirmed response',()=>{
 const retry=screen.split('Future<void> _retryPendingAction()')[1].split('void dispose()')[0];
 assert.match(retry,/recipientActionWithId\(widget\.bookingId, action, id\)/);
 assert.ok(retry.indexOf('await widget.api.recipientActionWithId(')<retry.indexOf('await widget.pendingStore.clear('));
});
