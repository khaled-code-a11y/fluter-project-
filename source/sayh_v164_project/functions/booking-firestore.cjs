'use strict';
// Server-side only. Firebase Admin credentials must never be bundled into Flutter.
const {transition,STATES}=require('./booking-domain.cjs');
const {reserveForApproval}=require('./booking-approval-ledger-v149.cjs');
const ID=/^[A-Za-z0-9_-]{1,100}$/;
function checkId(value,name){if(typeof value!=='string'||!ID.test(value))throw Error(`invalid ${name}`);return value;}
function makeBookingFirestore({db}){
 if(!db||typeof db.doc!=='function'||typeof db.runTransaction!=='function')throw Error('invalid firestore');
 async function salonAction({salonId,bookingId,uid,action,expectedRevision}){
  checkId(salonId,'salonId');checkId(bookingId,'bookingId');checkId(uid,'uid');
  if(!['approve','reject','skip','restore','complete'].includes(action))throw Error('invalid action');
  if(!Number.isSafeInteger(expectedRevision)||expectedRevision<0)throw Error('invalid revision');
  const memberRef=db.doc(`salons/${salonId}/staff/${uid}`);
  const bookingRef=db.doc(`salons/${salonId}/bookings/${bookingId}`);
  return db.runTransaction(async tx=>{
   // All reads before writes; membership is revalidated on every attempt/retry.
   const memberSnap=await tx.get(memberRef);
   const bookingSnap=await tx.get(bookingRef);
   if(!memberSnap.exists||memberSnap.data().active!==true||!['owner','manager','reception'].includes(memberSnap.data().role))throw Error('unauthorized');
   if(!bookingSnap.exists)throw Error('booking missing');
   const booking=bookingSnap.data();
   if(booking.id!==bookingId||booking.salonId!==salonId||booking.revision!==expectedRevision)throw Error('stale or mismatched booking');
   let nextNumber;
   let counterRef;
   if(action==='approve'&&booking.kind==='direct'){
    checkId(booking.serviceId,'serviceId');
    counterRef=db.doc(`salons/${salonId}/queueCounters/${booking.serviceId}`);
    const counterSnap=await tx.get(counterRef);
    const current=counterSnap.exists?counterSnap.data().lastNumber:0;
    if(!Number.isSafeInteger(current)||current<0||current>=Number.MAX_SAFE_INTEGER)throw Error('invalid counter');
    nextNumber=current+1;
   }
   const next=transition(booking,action,{role:'salon',verified:true},{nextNumber});
   if(action==='approve'&&booking.kind==='advance'){
    const reserved=await reserveForApproval({db,tx,salonId,booking});
    if(!reserved.ok)throw Error('appointment-unavailable:'+reserved.reason);
   }
   if(counterRef)tx.set(counterRef,{lastNumber:nextNumber},{merge:true});
   tx.update(bookingRef,{state:next.state,number:next.number,revision:next.revision});
   return next;
  });
 }
 return {salonAction};
}
module.exports={makeBookingFirestore};
