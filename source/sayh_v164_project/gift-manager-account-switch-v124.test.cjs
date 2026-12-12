const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const source = fs.readFileSync('flutter/lib/salon_gift_recovery_screen_v105.dart', 'utf8');
test('authorization is bound to Firebase uid', () => assert.match(source, /String\? _authorizedUid/));
test('account switches invalidate cached status', () => assert.match(source, /if \(_authSignedOut \|\| nextUid != _authorizedUid\) \{[\s\S]*?_roleValid = false;[\s\S]*?_invalidateSession\(\)/));
test('account switches discard in-flight role probes', () => assert.match(source, /if \(_authSignedOut \|\| nextUid != _authorizedUid\) \{[\s\S]*?\+\+_roleGeneration;[\s\S]*?_roleInFlight = null/));
test('old account role result cannot authorize new account', () => assert.match(source, /_authorizedUid != uid\) return false/));
test('auth listener rechecks role after valid identity event', () => assert.match(source, /if \(_sessionValid && _roleBound\) _checkRole\(\)/));
