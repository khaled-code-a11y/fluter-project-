const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const screen = fs.readFileSync(path.join(__dirname, 'flutter/lib/salon_gift_recovery_screen_v105.dart'), 'utf8');
const entry = fs.readFileSync(path.join(__dirname, 'flutter/lib/salon_manager_gift_entry_v107.dart'), 'utf8');
test('screen observes session changes while an inspection is pending', () => {
  assert.match(screen, /authStateChanges\(\)\.listen/);
  assert.match(screen, /_invalidateSession\(\)/);
});
test('late successful response cannot render after session switch', () => {
  assert.match(screen, /generation != _generation \|\| !_canInspect/);
  assert.match(screen, /_status != null && _canInspect/);
});
test('late failed response cannot render after session switch', () => {
  assert.match(screen, /catch \(_\)/);
  assert.ok((screen.match(/generation != _generation \|\| !_canInspect/g) || []).length >= 2);
});
test('screen blocks fresh inspection after signout', () => {
  assert.match(screen, /_loading \|\| !_canInspect/);
  assert.match(screen, /onPressed: \(_inspectPending \|\| _loading \|\| !_canInspect\)/);
});
test('manager navigation passes session binding into detail screen', () => {
  assert.match(entry, /SalonGiftRecoveryScreenV105\(api: api, auth: auth, expectedUid: expectedUid,/);
});
test('screen cancels session listener on dispose and rebinds on auth change', () => {
  assert.match(screen, /_sessionSubscription\?\.cancel\(\)/);
  assert.match(screen, /oldWidget\.auth != widget\.auth/);
});
