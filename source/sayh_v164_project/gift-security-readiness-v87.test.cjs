'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {audit}=require('./gift-security-readiness-v87.cjs');
test('V87: all documented static security checks pass',()=>{const r=audit();assert.equal(r.passed,r.total,JSON.stringify(r.checks));assert.ok(r.total>=10);});
test('V87: report does not claim emulator tests ran',()=>{const r=audit();assert.ok(r.warnings.some(w=>w.includes('Static source checks only')));});
test('V87: report explicitly flags stale recipient projection risk',()=>{const r=audit();assert.ok(r.warnings.some(w=>w.includes('stale projection')));});
test('V87: report explicitly flags scheduler cost and notification race',()=>{const r=audit();assert.ok(r.warnings.some(w=>w.includes('charges')));assert.ok(r.warnings.some(w=>w.includes('race')));});
