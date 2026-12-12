const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const src = fs.readFileSync('flutter/lib/gift_firebase_transport_v68.dart','utf8');
const pubspec = fs.readFileSync('flutter/pubspec.yaml','utf8');
test('V68 uses Firebase callable endpoints instead of direct Firestore client writes', () => {
 assert.match(src, /httpsCallable\(operation/);
 assert.doesNotMatch(src, /FirebaseFirestore|\.collection\(/);
});
test('V68 rejects anonymous calls and unsupported operations', () => {
 assert.match(src, /auth\.currentUser == null/);
 assert.match(src, /_operations\.contains\(operation\)/);
});
test('V68 validates request shape and action', () => {
 assert.match(src, /expectedKeys\.difference/);
 assert.match(src, /requestReschedule/);
});
test('V68 redacts raw backend errors', () => {
 assert.doesNotMatch(src, /error\.message|error\.details/);
 assert.match(src, /FirebaseFunctionsException/);
});
test('V68 declares Firebase dependencies', () => {
 for (const dependency of ['firebase_core:', 'firebase_auth:', 'cloud_functions:']) assert.ok(pubspec.includes(dependency));
});
