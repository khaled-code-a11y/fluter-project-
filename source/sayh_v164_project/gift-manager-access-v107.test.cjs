'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const {createGiftCallables}=require('./functions/gift-callable-v69.cjs');
const rules=fs.readFileSync(__dirname+'/firestore.rules','utf8');
const ui=fs.readFileSync(__dirname+'/flutter/lib/salon_manager_gift_entry_v107.dart','utf8');
const index=fs.readFileSync(__dirname+'/functions/index.cjs','utf8');
const fake=(salon)=>createGiftCallables({db:{collection(name){assert.equal(name,'salons');return {doc(id){assert.equal(id,'salon_1');return {async get(){return salon;}}}}},runTransaction(){} }});
const request=(uid,app={})=>({auth:{uid},app,data:{salonId:'salon_1'}});
test('V107 current manager with enabled gifts receives minimal allowed boolean',async()=>{
 const h=fake({exists:true,data:()=>({giftManagerUid:'manager',giftsEnabled:true,iban:'SECRET'})});
 assert.deepEqual(await h.salonGiftManagerAccess(request('manager')),{allowed:true});
});
test('V107 receptionist and revoked manager cannot probe role',async()=>{
 const h=fake({exists:true,data:()=>({giftManagerUid:'manager',giftsEnabled:true})});
 await assert.rejects(h.salonGiftManagerAccess(request('reception')), {code:'permission-denied'});
 const revoked=fake({exists:true,data:()=>({giftManagerUid:'other',giftsEnabled:true})});
 await assert.rejects(revoked.salonGiftManagerAccess(request('manager')), {code:'permission-denied'});
});
test('V107 disabled or missing salon denies access',async()=>{
 for(const salon of [{exists:false},{exists:true,data:()=>({giftManagerUid:'manager',giftsEnabled:false})}])
  await assert.rejects(fake(salon).salonGiftManagerAccess(request('manager')),{code:'permission-denied'});
});
test('V107 unauthenticated, missing App Check, malformed input fail closed',async()=>{
 const h=fake({exists:true,data:()=>({giftManagerUid:'manager',giftsEnabled:true})});
 await assert.rejects(h.salonGiftManagerAccess({app:{},data:{salonId:'salon_1'}}),{code:'unauthenticated'});
 await assert.rejects(h.salonGiftManagerAccess({...request('manager'),app:null}),{code:'failed-precondition'});
 await assert.rejects(h.salonGiftManagerAccess({...request('manager'),data:{salonId:'salon_1',extra:1}}),{code:'invalid-argument'});
});
test('V107 Firestore still denies direct salon document reads and all other paths',()=>{
 assert.doesNotMatch(rules,/match \/salons\/\{salonId\} \{/);
 assert.match(rules,/match \/\{document=\*\*\} \{\s*allow read, write: if false;/);
});
test('V107 client uses callable, not direct Firestore, and callable is exported',()=>{
 assert.match(ui,/httpsCallable\('salonGiftManagerAccess'/);
 assert.doesNotMatch(ui,/FirebaseFirestore|Source\.server|collection\('salons'\)/);
 assert.match(index,/exports\.salonGiftManagerAccess=wrap\('salonGiftManagerAccess'\)/);
});
