'use strict';
// V164: old customer requestCancel commits directly; salon decisions are retired.
const {createCustomerCancellation}=require('./booking-cancel-v164.cjs');
const valid=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,100}$/.test(x);
function createGroupChangeHandler({db,now=Date.now}){
 if(!db?.doc||!db?.runTransaction)throw Error('invalid firestore');
 return async request=>{
  if(!valid(request?.auth?.uid))return {ok:false,code:'unauthenticated'};
  if(!request?.app)return {ok:false,code:'failed-precondition'};
  const d=request.data;
  if(!d||typeof d!=='object'||Array.isArray(d)||Object.keys(d).some(k=>!['salonId','groupId','bookingId','action','expectedRevision'].includes(k))||!valid(d.groupId)||!valid(d.salonId)||!valid(d.bookingId)||!['requestCancel','cancel'].includes(d.action))return {ok:false,code:'invalid-argument'};
  // Bind the legacy group ID in the SAME transaction as all other validation.
  const boundDb={doc:db.doc.bind(db),runTransaction:fn=>db.runTransaction(async tx=>{
   const snap=await tx.get(db.doc(`salons/${d.salonId}/bookings/${d.bookingId}`));
   if(!snap.exists)return {ok:false,code:'not-found'};
   if(snap.data().groupId!==d.groupId)return {ok:false,code:'permission-denied'};
   return fn(tx);
  })};
  const result=await createCustomerCancellation({db:boundDb,now}).cancel({...request,data:{salonId:d.salonId,bookingId:d.bookingId,scope:'booking',expectedRevision:d.expectedRevision}});
  if(!result.ok)return result;
  const b=result.bookings[0];
  return {...result,bookingId:b.id,state:b.state,revision:b.revision,cancelRequestStatus:'cancelled'};
 };
}
module.exports={createGroupChangeHandler};
