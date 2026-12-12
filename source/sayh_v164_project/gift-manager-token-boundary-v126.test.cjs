const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const s = fs.readFileSync('flutter/lib/salon_gift_recovery_screen_v105.dart', 'utf8');
test('V126 subscribes to token refresh and claim events', () => assert.match(s, /idTokenChanges\(\)\.listen\(\(user\)/));
test('V126 token events revoke cached manager role', () => assert.match(s, /void _onTokenChanged\(User\? user\)[\s\S]*?_roleValid = false;[\s\S]*?_invalidateSession\(\)/));
test('V126 token events invalidate pending role checks', () => assert.match(s, /void _onTokenChanged\(User\? user\)[\s\S]*?\+\+_roleGeneration;[\s\S]*?_roleInFlight = null/));
test('V126 valid token events reauthorize without polling', () => assert.match(s, /void _onTokenChanged\(User\? user\)[\s\S]*?if \(_sessionValid && _roleBound\) _checkRole\(\)/));
test('V126 token subscription cancelled on dispose and widget replacement', () => assert.equal((s.match(/_tokenSubscription\?\.cancel\(\)/g)||[]).length, 2));
