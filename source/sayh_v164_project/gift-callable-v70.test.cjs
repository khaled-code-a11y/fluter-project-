const test=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const path=require('node:path');
const root=__dirname;const entry=fs.readFileSync(path.join(root,'functions/index.cjs'),'utf8');const cfg=JSON.parse(fs.readFileSync(path.join(root,'firebase.json'),'utf8'));const pkg=JSON.parse(fs.readFileSync(path.join(root,'functions/package.json'),'utf8'));
test('v2 callable uses App Check enforcement',()=>assert.match(entry,/enforceAppCheck:true/));
test('four callable exports exist',()=>{for(const name of ['recipientGiftView','recipientGiftAction','senderGiftBankDetails','senderMarkGiftTransferred'])assert.match(entry,new RegExp('exports\\.'+name+'=wrap'))});
test('no internal error leakage',()=>assert.match(entry,/code==='internal'\?'تعذر تنفيذ الطلب'/));
test('functions source and emulator configured',()=>{assert.equal(cfg.functions.source,'functions');assert.equal(cfg.emulators.functions.port,5001);assert.equal(cfg.emulators.auth.port,9099)});
test('firebase dependencies declared',()=>{assert.ok(pkg.dependencies['firebase-admin']);assert.ok(pkg.dependencies['firebase-functions'])});
test('deployable handler dependencies included',()=>{for(const f of ['gift-callable-v69.cjs','gift-approval.cjs','gift-payment.cjs'])assert.ok(fs.existsSync(path.join(root,'functions',f)))});
