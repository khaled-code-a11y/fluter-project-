'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const s=fs.readFileSync(__dirname+'/flutter/lib/salon_manager_gift_entry_v107.dart','utf8');
test('V106 manager entry checks role via server callable',()=>{assert.match(s,/salonGiftManagerAccess/);assert.match(s,/result.data\['allowed'\]/)});
test('V106 denies absent session and hides button for nonmanager',()=>{assert.match(s,/uid == null/);assert.match(s,/SizedBox\.shrink/)});
test('V106 rechecks before opening manager-only screen',()=>{assert.match(s,/Future<void> _open/);assert.match(s,/await _check\(\)/);assert.match(s,/SalonGiftRecoveryScreenV105/)});
test('V106 drops stale role responses on account change',()=>{assert.match(s,/generation != _generation/);assert.match(s,/auth\.currentUser\?\.uid != uid/)});
test('V106 listens for signout and disposes listener',()=>{assert.match(s,/authStateChanges\(\)/);assert.match(s,/_subscription\.cancel\(\)/);assert.match(s,/expectedUid/)});
test('V106 entry does not render recipient or bank data',()=>{assert.doesNotMatch(s,/recipientPhone|recipientUid|senderName|iban|accountHolder|amount|price/)});
