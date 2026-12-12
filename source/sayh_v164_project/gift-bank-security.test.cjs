'use strict';
// Offline regression tests for sender-only bank view and deny-by-default rules.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {senderBankView,transitionGift}=require('./gift-approval.cjs');
const rules=fs.readFileSync(require('node:path').join(__dirname,'firestore.rules'),'utf8');
for(const path of ['giftBankAccounts','gifts']) assert.match(rules,new RegExp('match \/'+path+'\/\{'));
for(const path of ['giftBankAccounts','gifts']) assert.match(rules,new RegExp('match \/salons\/\{salonId\}\/'+path+'\/\{'));
const base={bookingId:'bookingA',senderUid:'senderA',recipientUid:'recipientA',salonManagerUid:'managerA',workflowStatus:'requested',revision:0};
const bank={bankName:'Example',accountHolder:'Example Owner',iban:'SA'+'1'.repeat(22)};
for(const state of ['requested','awaiting_recipient','recipient_accepted','declined','reschedule_requested']) assert.throws(()=>senderBankView({gift:{...base,workflowStatus:state},bank,actorUid:'senderA'}),/Approvals incomplete/);
for(const state of ['awaiting_transfer','transfer_reported','paid']){
 assert.deepEqual(senderBankView({gift:{...base,workflowStatus:state},bank,actorUid:'senderA'}).iban,bank.iban);
 for(const uid of ['recipientA','managerA','stranger'])assert.throws(()=>senderBankView({gift:{...base,workflowStatus:state},bank,actorUid:uid}),/Unauthorized actor/);
}
let gift=transitionGift({gift:base,action:'salon_preapprove',actorUid:'managerA'});
gift=transitionGift({gift,action:'recipient_accept',actorUid:'recipientA'});
assert.throws(()=>senderBankView({gift,bank,actorUid:'senderA'}),/Approvals incomplete/);
gift=transitionGift({gift,action:'salon_confirm',actorUid:'managerA'});
assert.equal(senderBankView({gift,bank,actorUid:'senderA'}).iban,bank.iban);
console.log('PASS V60 bank-access regression checks');
