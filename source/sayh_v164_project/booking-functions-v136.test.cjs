const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=__dirname;
test('production booking endpoint and dependencies are packaged',()=>{
 const source=fs.readFileSync(path.join(root,'functions/index.cjs'),'utf8');
 assert.match(source,/exports\.salonBookingAction=onCall\(\{region:'me-central2',enforceAppCheck:true\}/);
 assert.match(source,/makeBookingCallableV135\(\{db:getFirestore\(\),requireAppCheck:true\}\)/);
 for(const file of ['booking-domain.cjs','booking-firestore.cjs','booking-callable-v135.cjs']){
  assert.equal(fs.readFileSync(path.join(root,file),'utf8'),fs.readFileSync(path.join(root,'functions',file),'utf8'));
 }
});
