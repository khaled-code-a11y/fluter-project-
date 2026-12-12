const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const s = fs.readFileSync('flutter/lib/salon_gift_recovery_screen_v105.dart','utf8');
test('V129 tracks auth listener generation', () => assert.match(s, /int _authListenerGeneration = 0;/));
test('V129 auth-state listener rejects obsolete sources', () => assert.match(s, /authStateChanges\(\)\.listen\(\(user\) \{[\s\S]*?listenerGeneration != _authListenerGeneration \|\|[\s\S]*?!identical\(source, widget\.auth\)/));
test('V129 token listener rejects obsolete sources', () => assert.match(s, /idTokenChanges\(\)\.listen\(\(user\) \{[\s\S]*?listenerGeneration != _authListenerGeneration \|\|[\s\S]*?!identical\(source, widget\.auth\)/));
test('V129 parent update invalidates before cancel', () => assert.match(s, /didUpdateWidget[\s\S]*?\+\+_authListenerGeneration; \/\/ invalidate callbacks before cancellation[\s\S]*?_subscribeToAuth\(\)/));
test('V129 disposal invalidates callbacks', () => assert.match(s, /void dispose\(\) \{\s*\+\+_authListenerGeneration;/));
