'use strict';
const {test}=require('node:test');const assert=require('node:assert/strict');
const {transitionGift,senderBankView}=require('./gift-approval.cjs');
const base={bookingId:'b1',senderUid:'sender1',recipientUid:'recipient1',salonManagerUid:'salon1',workflowStatus:'requested',revision:0};
const bank={bankName:'Bank',accountHolder:'Salon',iban:'SA'+'1'.repeat(22)};
function go(g,a,u){return transitionGift({gift:g,action:a,actorUid:u,now:'2026-11-15T04:00:00Z'});}
test('complete approval and transfer flow',()=>{let g=go(base,'salon_preapprove','salon1');g=go(g,'recipient_accept','recipient1');assert.throws(()=>senderBankView({gift:g,bank,actorUid:'sender1'}),/Approvals/);g=go(g,'salon_confirm','salon1');assert.equal(senderBankView({gift:g,bank,actorUid:'sender1'}).iban,bank.iban);g=go(g,'sender_mark_transferred','sender1');g=go(g,'salon_confirm_payment','salon1');assert.equal(g.workflowStatus,'paid');assert.equal(g.revision,5);});
test('unauthorized role rejected',()=>assert.throws(()=>go(base,'salon_preapprove','sender1'),/Unauthorized/));
test('recipient cannot see bank details',()=>{let g=go(go(go(base,'salon_preapprove','salon1'),'recipient_accept','recipient1'),'salon_confirm','salon1');assert.throws(()=>senderBankView({gift:g,bank,actorUid:'recipient1'}),/Unauthorized/);});
test('bank hidden before all approvals',()=>assert.throws(()=>senderBankView({gift:base,bank,actorUid:'sender1'}),/Approvals/));
test('declined gift cannot be confirmed',()=>{const g=go(go(base,'salon_preapprove','salon1'),'recipient_decline','recipient1');assert.throws(()=>go(g,'salon_confirm','salon1'),/Invalid transition/);});
test('reschedule requires new approval workflow',()=>{const g=go(go(base,'salon_preapprove','salon1'),'recipient_request_reschedule','recipient1');assert.throws(()=>go(g,'salon_confirm','salon1'),/Invalid transition/);});
test('cannot report transfer twice',()=>{let g=go(go(go(base,'salon_preapprove','salon1'),'recipient_accept','recipient1'),'salon_confirm','salon1');g=go(g,'sender_mark_transferred','sender1');assert.throws(()=>go(g,'sender_mark_transferred','sender1'),/Invalid transition/);});
test('invalid bank data rejected',()=>{let g=go(go(go(base,'salon_preapprove','salon1'),'recipient_accept','recipient1'),'salon_confirm','salon1');assert.throws(()=>senderBankView({gift:g,bank:{...bank,iban:'bad'},actorUid:'sender1'}),/Invalid bank/);});
