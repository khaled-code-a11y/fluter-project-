const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const s = fs.readFileSync('flutter/lib/salon_gift_recovery_screen_v105.dart','utf8');
test('inspection has a synchronous pending lock before preflight await', () => assert.match(s, /if \(_inspectPending \|\| _loading \|\| !_canInspect\) return;\s*_inspectPending = true;[\s\S]*?try \{\s*if \(!await _checkRole\(\)/));
test('pending lock is always cleared by outer finally', () => assert.match(s, /\} finally \{\s*if \(inputToken == _inputGeneration\) _inspectPending = false;\s*\}/));
test('button is disabled while preflight is pending', () => assert.match(s, /onPressed: \(_inspectPending \|\| _loading \|\| !_canInspect\)/));
test('existing generation guards still reject stale responses', () => assert.match(s, /generation != _generation \|\| !_canInspect/));
test('post-response authorization remains fresh', () => assert.match(s, /if \(!await _checkRoleFresh\(\)\) return/));
