const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const src = fs.readFileSync('flutter/lib/salon_gift_recovery_screen_v105.dart', 'utf8');
test('V125 sign-out state gates session', () => {
  assert.match(src, /bool _authSignedOut = false/);
  assert.match(src, /!_authSignedOut && widget\.expectedUid != null/);
});
test('V125 logout invalidates all outstanding request generations', () => {
  const block = src.split('void _onAuthChanged(User? user) {')[1].split('void initState()')[0];
  assert.match(block, /if \(nextUid == null\) \{[\s\S]*?_authSignedOut = true;[\s\S]*?\+\+_roleGeneration;[\s\S]*?_invalidateSession\(\);/);
});
test('V125 logout does not query backend role', () => {
  const block = src.split('void _onAuthChanged(User? user) {')[1].split('void initState()')[0];
  assert.match(block, /_invalidateSession\(\);\s*return; \/\/ Never probe manager access while signed out/);
});
test('V125 same uid re-login is new session', () => {
  assert.match(src, /if \(_authSignedOut \|\| nextUid != _authorizedUid\)/);
});
test('V125 logout clears role grant and coalesced probe', () => {
  const block = src.split('void _onAuthChanged(User? user) {')[1].split('void initState()')[0];
  assert.match(block, /_roleInFlight = null;\s*_roleValid = false;\s*_invalidateSession\(\);/);
});
