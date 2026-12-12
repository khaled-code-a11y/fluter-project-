const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const s = fs.readFileSync('flutter/lib/salon_gift_recovery_screen_v105.dart', 'utf8');
test('retry has independent synchronous lock before awaiting role probe', () => assert.match(s, /if \(_retryPending \|\| _inspectPending \|\| _loading \|\| !_sessionValid\) return;[\s\S]*?setState\(\(\) => _retryPending = true\);\s*try \{/));
test('retry always performs fresh authorization before inspection', () => assert.match(s, /if \(!await _checkRoleFresh\(\) \|\| !mounted \|\| !_sessionValid \|\|[\s\S]*?\) return;\s*await _inspect\(\)/));
test('retry lock released even on exception', () => assert.match(s, /finally \{\s*if \(mounted && retryToken == _retryGeneration\) setState\(\(\) => _retryPending = false\)/));
test('retry button hidden while any operation is active', () => assert.match(s, /if \(_retryAvailable && !_retryPending && !_inspectPending && !_loading && _sessionValid\)/));
test('neutral Arabic progress status avoids exposing gift or bank details', () => assert.match(s, /if \(_retryPending\) const Text\('جارٍ التحقق من الصلاحية…'\)/));
