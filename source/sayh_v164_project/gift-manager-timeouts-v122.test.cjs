const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const s = fs.readFileSync('flutter/lib/salon_gift_recovery_screen_v105.dart', 'utf8');
test('authorization probe is bounded', () => assert.match(s, /call<Map<String, dynamic>>\(\{'salonId': salon\}\)\.timeout\(_roleWaitLimit\)/));
test('gift status request is bounded', () => assert.match(s, /salonGiftRecoveryStatus\(bookingId\)\s*\.timeout\(_giftWaitLimit\)/));
test('authorization timeout fails closed', () => assert.match(s, /catch \(_\) \{\s*if \(mounted && token == _roleGeneration\) \{\s*_showRoleCheckFailure\(\)/));
test('gift timeout clears status and enables manual retry', () => assert.match(s, /catch \(_\) \{[\s\S]*?_invalidateSession\(\);[\s\S]*?_retryAvailable = true/));
test('late gift response cannot publish after generation changes', () => assert.match(s, /if \(!mounted \|\| generation != _generation \|\| !_canInspect\) return;/));
