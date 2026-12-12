'use strict';
// Server-only read: derive salon from the trusted gift document, never from the client.
const {senderBankView}=require('./gift-approval.cjs');
const ID=/^[A-Za-z0-9_-]{1,128}$/;
function validId(v){if(typeof v!== 'string'||!ID.test(v))throw Error('Invalid identifier');return v;}
function makeGiftBankReader({db,authorizeSender,clock=()=>new Date().toISOString()}){
 if(!db||typeof db.collection!=='function'||typeof db.runTransaction!=='function'||typeof authorizeSender!=='function')throw Error('Trusted dependencies required');
 async function readForSender({giftId,auth}){
  const id=validId(giftId),uid=validId(auth?.uid);
  return db.runTransaction(async tx=>{
   const giftSnap=await tx.get(db.collection('gifts').doc(id));
   if(!giftSnap.exists)throw Error('Gift not found');
   const gift=giftSnap.data();
   if(gift.senderUid!==uid)throw Error('Unauthorized actor');
   if(!await authorizeSender({tx,uid,giftId:id,gift}))throw Error('Sender unauthorized');
   if(!['awaiting_transfer','transfer_reported','paid'].includes(gift.workflowStatus))throw Error('Approvals incomplete');
   const salonId=validId(gift.salonId);
   const salonSnap=await tx.get(db.collection('salons').doc(salonId));
   if(!salonSnap.exists)throw Error('Salon not found');
   const salon=salonSnap.data();
   if(salon.giftsEnabled!==true)throw Error('Gifts disabled');
   if(gift.bookingSalonId!==salonId)throw Error('Gift booking salon mismatch');
   const bank=salon.giftBankAccount;
   // Refuse stale bank data if gift explicitly pinned to a different bank revision.
   if(gift.giftBankRevision!==undefined && gift.giftBankRevision!==salon.giftBankRevision)throw Error('Bank revision changed');
   return senderBankView({gift,bank,actorUid:uid});
  });
 }
 return Object.freeze({readForSender});
}
module.exports={makeGiftBankReader};
