'use strict';
// Server-only payment state transitions. Authentication MUST be verified by the caller.
const {updatePayment}=require('./gift-payment.cjs');
const ID=/^[A-Za-z0-9_-]{1,128}$/;
const id=v=>{if(typeof v!=='string'||!ID.test(v))throw Error('Invalid identifier');return v;};
function makeGiftPaymentFirebase({db,verifyAuth,authorizeSalonManager,clock=()=>new Date().toISOString()}){
 if(!db||typeof db.collection!=='function'||typeof db.runTransaction!=='function')throw Error('Admin Firestore required');
 if(typeof verifyAuth!=='function'||typeof authorizeSalonManager!=='function')throw Error('Trusted auth and membership verifiers required');
 return {async performPaymentAction({giftId,action,idToken,expectedRevision}){
  id(giftId);
  if(!Number.isSafeInteger(expectedRevision)||expectedRevision<0)throw Error('Invalid revision');
  if(!['sender_report','salon_confirm','salon_reject'].includes(action))throw Error('Invalid action');
  const verified=await verifyAuth(idToken);const uid=id(verified?.uid);
  return db.runTransaction(async tx=>{
   const ref=db.collection('gifts').doc(giftId);const snap=await tx.get(ref);
   if(!snap.exists)throw Error('Gift not found');
   const gift=snap.data();
   if(gift.revision!==expectedRevision)throw Error('Revision conflict');
   if(action!=='sender_report'){
    if(!await authorizeSalonManager({tx,salonId:id(gift.salonId),uid}))throw Error('Salon membership revoked');
    // The state machine also checks the stored manager UID. Never trust client-provided roles.
   }
   const next=updatePayment({gift,action,actorUid:uid,expectedRevision,now:clock()});
   const changes={workflowStatus:next.workflowStatus,revision:next.revision,updatedAt:next.updatedAt};
   if(action==='sender_report')changes.transferReportedAt=next.transferReportedAt;
   if(action==='salon_confirm')changes.paymentConfirmedAt=next.paymentConfirmedAt;
   if(action==='salon_reject'){changes.transferReportedAt=null;changes.paymentRejectedAt=next.paymentRejectedAt;}
   tx.update(ref,changes);
   tx.create(ref.collection('audit').doc(),{action,actorUid:uid,fromStatus:gift.workflowStatus,toStatus:next.workflowStatus,revision:next.revision,at:next.updatedAt});
   return {giftId,workflowStatus:next.workflowStatus,revision:next.revision};
  });
 }};
}
module.exports={makeGiftPaymentFirebase};
