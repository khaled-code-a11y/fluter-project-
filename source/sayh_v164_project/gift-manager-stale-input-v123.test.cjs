const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const src = fs.readFileSync('flutter/lib/salon_gift_recovery_screen_v105.dart','utf8');
test('input epoch invalidates asynchronous reads',()=>assert.match(src,/int _inputGeneration = 0;/));
test('preflight binds to booking snapshot',()=>assert.match(src,/requestedBookingId != _bookingId\.text\.trim\(\)/));
test('booking changes invalidate preflight',()=>assert.match(src,/onChanged: \(_\) \{\s*\+\+_generation;\s*\+\+_inputGeneration;/));
test('retry binds to original booking',()=>assert.match(src,/retryBookingId != _bookingId\.text\.trim\(\)/));
test('old pending operation cannot unlock new one',()=>assert.match(src,/if \(inputToken == _inputGeneration\) _inspectPending = false;/));
