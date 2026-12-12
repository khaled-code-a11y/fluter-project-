'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const rules = fs.readFileSync(path.join(__dirname, 'firestore.rules'), 'utf8');

test('V138: booking documents explicitly deny client reads and writes', () => {
  for (const p of ['/salons/{salonId}/bookings/{bookingId}', '/bookings/{bookingId}', '/salons/{salonId}/serviceQueues/{serviceId}', '/salons/{salonId}/bookingOperations/{operationId}']) {
    assert.ok(rules.includes(`match ${p} {`), `missing explicit rule for ${p}`);
  }
  assert.match(rules, /match \/salons\/\{salonId\}\/bookings\/\{bookingId\} \{\s*allow read, write: if false;/);
  assert.match(rules, /match \/bookings\/\{bookingId\} \{\s*allow read, write: if false;/);
});

test('V138: default deny remains last fallback', () => {
  assert.match(rules, /match \/\{document=\*\*\} \{\s*allow read, write: if false;/);
});
