'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {makeGiftBankAdmin,normalizeBank}=require('./gift-bank-admin.cjs');
function validIban(){const prefix='SA00'+'0'.repeat(16)+'1234';for(let i=0;i<100;i++){const candidate='SA'+String(i).padStart(2,'0')+prefix.slice(4);try{normalizeBank({bankName:'Bank',accountHolder:'Owner',iban:candidate});return candidate;}catch{}}throw Error('No checksum');}
const iban=validIban();
function fixture(allowed=true){let salon={giftBankRevision:0},audits=[];const ref={collection:()=>({doc:()=>({})})};const db={collection(name){assert.equal(name,'salons');return {doc(id){assert.equal(id,'salonA');return ref;}}},async runTransaction(fn){let patch;const tx={get:async()=>({exists:true,data:()=>({...salon})}),update:(_,p)=>{patch=p},create:(_,a)=>audits.push(a)};const result=await fn(tx);if(patch)salon={...salon,...patch};return result;}};return {admin:makeGiftBankAdmin({db,authorizeBankEditor:async({uid})=>allowed&&uid==='owner',clock:()=> '2026-11-15T07:00:00Z'}),get:()=>salon,audits};}
const args={salonId:'salonA',auth:{uid:'owner'},expectedBankRevision:0,bank:{bankName:' Bank ',accountHolder:' Owner ',iban}};
test('owner updates bank in a transaction without returning sensitive data',async()=>{const f=fixture();const r=await f.admin.updateBank(args);assert.deepEqual(r,{salonId:'salonA',bankRevision:1});assert.equal(f.get().giftBankAccount.iban,iban);assert.equal(f.audits.length,1);assert.equal(f.audits[0].iban,undefined);});
test('revoked editor denied',async()=>{const f=fixture(false);await assert.rejects(f.admin.updateBank(args),/unauthorized/);assert.equal(f.get().giftBankRevision,0)});
test('other user denied',async()=>{const f=fixture();await assert.rejects(f.admin.updateBank({...args,auth:{uid:'stranger'}}),/unauthorized/)});
test('revision replay denied',async()=>{const f=fixture();await f.admin.updateBank(args);await assert.rejects(f.admin.updateBank(args),/revision conflict/)});
test('invalid IBAN checksum denied',async()=>{const f=fixture();await assert.rejects(f.admin.updateBank({...args,bank:{...args.bank,iban:'SA'+'1'.repeat(22)}}),/checksum/)});
test('invalid salon ID denied',async()=>{const f=fixture();await assert.rejects(f.admin.updateBank({...args,salonId:'../salon'}),/identifier/)});
test('missing auth denied',async()=>{const f=fixture();await assert.rejects(f.admin.updateBank({...args,auth:null}),/identifier/)});
test('malformed bank revision denied',async()=>{const f=fixture();await assert.rejects(f.admin.updateBank({...args,expectedBankRevision:-1}),/revision/)});
