const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const s = fs.readFileSync('flutter/lib/salon_gift_recovery_screen_v105.dart', 'utf8');
test('V127 role failure helper requires valid session', () => assert.match(s, /void _showRoleCheckFailure\(\) \{[\s\S]*?!mounted \|\| !_sessionValid/));
test('V127 role failure clears old data before message', () => assert.match(s, /void _showRoleCheckFailure\(\)[\s\S]*?_invalidateSession\(\);[\s\S]*?_error = 'تعذر التحقق من الصلاحية/));
test('V127 role failure enables manual retry', () => assert.match(s, /void _showRoleCheckFailure\(\)[\s\S]*?_retryAvailable = true/));
test('V127 denied role fails closed', () => assert.match(s, /if \(!allowed\) \{\s*_showRoleCheckFailure\(\);\s*return false/));
test('V127 role exceptions show safe recovery only for current generation', () => assert.match(s, /catch \(_\) \{\s*if \(mounted && token == _roleGeneration\) \{\s*_showRoleCheckFailure\(\)/));
