'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const host = process.env.FIRESTORE_EMULATOR_HOST;
let sdk;
try { sdk = require('@firebase/rules-unit-testing'); } catch { sdk = null; }

test('V138 Firestore client security rules: anonymous and authenticated access denied', { skip: !host || !sdk ? 'Requires FIRESTORE_EMULATOR_HOST and @firebase/rules-unit-testing' : false }, async () => {
  const { initializeTestEnvironment, assertFails } = sdk;
  const projectId = 'demo-sayh-v138';
  const [hostname, portString] = host.split(':');
  const env = await initializeTestEnvironment({ projectId, firestore: { host: hostname, port: Number(portString), rules: fs.readFileSync(path.join(__dirname, 'firestore.rules'), 'utf8') } });
  try {
    for (const ctx of [env.unauthenticatedContext(), env.authenticatedContext('staff-a'), env.authenticatedContext('staff-b')]) {
      const db = ctx.firestore();
      for (const p of ['salons/salon-a/bookings/booking-1','bookings/booking-1','salons/salon-a/serviceQueues/hair','salons/salon-a/bookingOperations/op-1']) {
        await assertFails(db.doc(p).get());
        await assertFails(db.doc(p).set({ status: 'approved' }));
      }
      await assertFails(db.collection('salons/salon-a/bookings').get());
    }
  } finally { await env.cleanup(); }
});
