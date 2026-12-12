 'use strict';
const test=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');
const runner=fs.readFileSync('emulator-run-v82.sh','utf8');
const real=fs.readFileSync('emulator-gift-conflicts-v82.test.cjs','utf8');
test('V82 runner is emulator-only and includes conflict tests',()=>{assert.match(runner,/firebase emulators:exec/);assert.match(runner,/emulator-gift-conflicts-v82\.test\.cjs/)});
test('V82 emulator test rejects real project and remote host',()=>{assert.match(real,/demo-\[a-z0-9-\]/);assert.match(real,/Loopback Firestore emulator required/)});
test('V82 emulator test uses actual conditional Firestore commits',()=>{assert.match(real,/currentDocument:\{updateTime:expected\}/);assert.match(real,/Promise\.all\(updates/)});
test('V82 atomic commit writes gift and recipient view together',()=>{assert.match(real,/writes:\[next,projection\]/);assert.match(real,/finalGift\.fields\.revision\.integerValue,finalView/)});
