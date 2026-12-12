'use strict';
// Server-only Firebase Admin adapter. Inject initialized admin Firestore and verified auth context.
// Never expose this module to Flutter or browser clients.
const {transitionGift,senderBankView}=require('./gift-approval.cjs');
const ID=/^[A-Za-z0-9_-]{1,128}$/;
function validId(v){if(typeof v!=='string'||!ID.test(v))throw Error('Invalid identifier');return v;}
function requireAuth(auth){if(!auth||auth.email_verified===false||typeof auth.uid!=='string')throw Error('Unauthenticated');return validId(auth.uid);}
function assertRevision(n){if(!Number.isSafeInteger(n)||n<0)throw Error('Invalid expected revision');}
function makeGiftFirebaseAdapter({db,clock=()=>new Date().toISOString(),authorizeSalonManager}){
 if(!db||typeof db.collection!=='function'||typeof db.runTransaction!=='function')throw Error('Admin Firestore required');
 const giftRef=id=>db.collection('gifts').doc(validId(id));
 async function performAction({giftId,action,auth,expectedRevision}){
  const uid=requireAuth(auth);assertRevision(expectedRevision);
  return db.runTransaction(async tx=>{
   const ref=giftRef(giftId),snap=await tx.get(ref);
   if(!snap.exists)throw Error('Gift not found');
   const gift=snap.data();
   if(gift.revision!==expectedRevision)throw Error('Revision conflict');
   // Identity fields must come from server-stored gift, never from request payload.
   if(action.startsWith('salon_')){
    if(typeof authorizeSalonManager!=='function')throw Error('Salon membership verifier required');
    if(!await authorizeSalonManager({tx,salonId:validId(gift.salonId),uid,gift}))throw Error('Salon membership revoked');
   }
   const next=transitionGift({gift,action,actorUid:uid,now:clock()});
   const auditRef=ref.collection('audit').doc();
   tx.update(ref,{workflowStatus:next.workflowStatus,revision:next.revision,updatedAt:next.updatedAt});
   tx.create(auditRef,{action,actorUid:uid,fromStatus:gift.workflowStatus,toStatus:next.workflowStatus,revision:next.revision,at:next.updatedAt});
   return {giftId,workflowStatus:next.workflowStatus,revision:next.revision};
  });
 }
 async function getSenderBankDetails({giftId,auth}){
  const uid=requireAuth(auth),snap=await giftRef(giftId).get();
  if(!snap.exists)throw Error('Gift not found');
  const gift=snap.data();
  if(gift.senderUid!==uid)throw Error('Unauthorized actor');
  if(!['awaiting_transfer','transfer_reported','paid'].includes(gift.workflowStatus))throw Error('Approvals incomplete');
  const salonId=validId(gift.salonId);
  const salon=await db.collection('salons').doc(salonId).get();
  if(!salon.exists)throw Error('Salon not found');
  // Sensitive bank data comes only from trusted salon document.
  return senderBankView({gift,bank:salon.data().giftBankAccount,actorUid:uid});
 }
 return {performAction,getSenderBankDetails};
}
module.exports={makeGiftFirebaseAdapter};
