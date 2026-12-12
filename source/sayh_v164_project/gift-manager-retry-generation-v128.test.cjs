const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const s = fs.readFileSync('flutter/lib/salon_gift_recovery_screen_v105.dart','utf8');
test('V128 retry has independent generation', () => assert.match(s, /int _retryGeneration = 0;/));
test('V128 session invalidation invalidates pending retries', () => assert.match(s, /void _invalidateSession\(\)[\s\S]*?\+\+_retryGeneration/));
test('V128 booking edits invalidate retries', () => assert.match(s, /onChanged: \(_\) \{[\s\S]*?\+\+_retryGeneration/));
test('V128 retry snapshots both generations', () => assert.match(s, /final retryToken = \+\+_retryGeneration;\s*final inputToken = _inputGeneration;/));
test('V128 retry rejects stale responses', () => assert.match(s, /retryToken != _retryGeneration \|\| inputToken != _inputGeneration/));
