'use strict';
// Pure server-side state transitions. Authentication and trusted Firestore reads belong to caller.
const ID=/^[A-Za-z0-9_-]{1,128}$/;
const actions=Object.freeze({salon_preapprove:'salon',recipient_accept:'recipient',recipient_decline:'recipient',recipient_request_reschedule:'recipient',salon_confirm:'salon',sender_mark_transferred:'sender',salon_confirm_payment:'salon'});
function assertId(s){if(typeof s!=='string'||!ID.test(s))throw Error('Invalid UID');}
function transitionGift({gift,action,actorUid,now=new Date().toISOString()}){
  if(!gift||typeof gift!=='object'||!Object.hasOwn(actions,action))throw Error('Invalid gift/action');
  assertId(actorUid);
  const owner={salon:gift.salonManagerUid,recipient:gift.recipientUid,sender:gift.senderUid}[actions[action]];
  if(owner!==actorUid)throw Error('Unauthorized actor');
  const state=gift.workflowStatus;
  const allowed={salon_preapprove:['requested'],recipient_accept:['awaiting_recipient'],recipient_decline:['awaiting_recipient'],recipient_request_reschedule:['awaiting_recipient'],salon_confirm:['recipient_accepted'],sender_mark_transferred:['awaiting_transfer'],salon_confirm_payment:['transfer_reported']};
  if(!allowed[action].includes(state))throw Error('Invalid transition');
  const next={salon_preapprove:'awaiting_recipient',recipient_accept:'recipient_accepted',recipient_decline:'declined',recipient_request_reschedule:'reschedule_requested',salon_confirm:'awaiting_transfer',sender_mark_transferred:'transfer_reported',salon_confirm_payment:'paid'}[action];
  if(typeof now!=='string'||!Number.isFinite(Date.parse(now)))throw Error('Invalid timestamp');
  return {...gift,workflowStatus:next,updatedAt:now,revision:(Number.isSafeInteger(gift.revision)&&gift.revision>=0?gift.revision:0)+1};
}
function senderBankView({gift,bank,actorUid}){
  if(!gift||!bank)throw Error('Missing data');
  assertId(actorUid);
  if(gift.senderUid!==actorUid)throw Error('Unauthorized actor');
  if(!['awaiting_transfer','transfer_reported','paid'].includes(gift.workflowStatus))throw Error('Approvals incomplete');
  if(typeof bank.bankName!=='string'||typeof bank.accountHolder!=='string'||typeof bank.iban!=='string'||!/^SA\d{22}$/.test(bank.iban.replace(/\s/g,'')))throw Error('Invalid bank data');
  return Object.freeze({bankName:bank.bankName,accountHolder:bank.accountHolder,iban:bank.iban.replace(/\s/g,''),bookingId:gift.bookingId});
}
module.exports={transitionGift,senderBankView};
