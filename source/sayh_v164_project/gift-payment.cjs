'use strict';
// Pure payment acknowledgement state machine. No bank transfer is performed here.
const ID=/^[A-Za-z0-9_-]{1,128}$/;
function requireId(v){if(typeof v!== 'string'||!ID.test(v))throw Error('Invalid identity');return v;}
function updatePayment({gift,action,actorUid,expectedRevision,now=new Date().toISOString()}){
 if(!gift||typeof gift!=='object'||!Number.isSafeInteger(expectedRevision)||expectedRevision<0||gift.revision!==expectedRevision)throw Error('Revision conflict');
 requireId(actorUid);
 if(!Number.isFinite(Date.parse(now)))throw Error('Invalid time');
 const actions={sender_report:{from:'awaiting_transfer',to:'transfer_reported',role:'senderUid'},salon_confirm:{from:'transfer_reported',to:'paid',role:'salonManagerUid'},salon_reject:{from:'transfer_reported',to:'awaiting_transfer',role:'salonManagerUid'}};
 if(!Object.hasOwn(actions,action))throw Error('Invalid action');
 const rule=actions[action];
 if(gift[rule.role]!==actorUid)throw Error('Unauthorized actor');
 if(gift.workflowStatus!==rule.from)throw Error('Invalid payment state');
 if(gift.bookingSalonId!==gift.salonId)throw Error('Salon mismatch');
 if(action==='salon_confirm' && !gift.transferReportedAt)throw Error('Transfer not reported');
 const next={...gift,workflowStatus:rule.to,revision:expectedRevision+1,updatedAt:now};
 if(action==='sender_report')next.transferReportedAt=now;
 if(action==='salon_confirm')next.paymentConfirmedAt=now;
 if(action==='salon_reject'){next.transferReportedAt=null;next.paymentRejectedAt=now;}
 return next;
}
module.exports={updatePayment};
