const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ui = fs.readFileSync(__dirname+'/flutter/lib/gift_screens.dart','utf8');
test('recipient view rejects unapproved keys',()=>assert.match(ui,/data\.keys\.any\(\(key\) => !allowed\.contains\(key\)\)/));
test('recipient UI does not display bank or price fields',()=>{
 const part=ui.split('class SenderBankDetails')[0];
 assert.doesNotMatch(part,/\$\{gift\.(?:iban|price|amount|accountHolder|bankName)\}/);
});
test('recipient actions use injected server callback',()=>assert.match(ui,/await widget\.onAction\(widget\.gift\.bookingId, action\)/));
test('transfer button only reports transfer',()=>assert.match(ui,/الضغط على الزر لا يؤكد استلام المشغل للمبلغ/));
test('buttons disabled during submission',()=>assert.match(ui,/onPressed: busy \? null : mark/));
