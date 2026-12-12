'use strict';
const test=require('node:test'), assert=require('node:assert/strict'),fs=require('node:fs');
const read=p=>fs.readFileSync(__dirname+'/'+p,'utf8');
const api=read('flutter/lib/gift_api_v67.dart');
const screen=read('flutter/lib/recipient_gift_secure_detail_v93.dart');
const backend=read('functions/gift-callable-v69.cjs');
test('V99 API exposes explicit same-token submission without generating a token inside it',()=>{
 const fn=api.split('Future<void> recipientActionWithId(')[1].split('Future<void> recipientAction(')[0];
 assert.match(fn,/requestId/);assert.doesNotMatch(fn,/Random\.secure\(/);
});
test('V99 first action retains request ID and uses explicit token API',()=>{
 assert.match(screen,/_pendingRequestId = requestId/);
 assert.match(screen,/recipientActionWithId\(widget\.bookingId, name, requestId\)/);
});
test('V99 retry sends same saved token, never creates a new ID',()=>{
 const retry=screen.split('Future<void> _retryPendingAction()')[1].split('void dispose()')[0];
 assert.match(retry,/final id = _pendingRequestId!/);
 assert.match(retry,/recipientActionWithId\(widget\.bookingId, action, id\)/);
 assert.doesNotMatch(retry,/newRecipientActionRequestId\(/);
});
test('V99 uncertain action blocks new actions until explicit retry',()=>{
 assert.match(screen,/if \(_actionBusy \|\| _outcomeUncertain/);
 assert.match(screen,/onPressed: _actionBusy \? null : _retryPendingAction/);
});
test('V99 clears token on authentication change or revocation',()=>{
 assert.match(screen,/_authSubscription[\s\S]*?_clearPendingAction\(\)/);
 assert.match(screen,/void _invalidateAccess\(\)[\s\S]*?_clearPendingAction\(\)/);
});
test('V99 server receipt atomically prevents duplicate audit',()=>{
 assert.match(backend,/receiptSnap\.exists/);
 assert.match(backend,/tx\.create\(receiptRef/);
 assert.match(backend,/tx\.create\(ref\.collection\('audit'\)/);
});
