'use strict';
// V143: salon proposes service/time/price changes; customer must accept before application.
const {moveEmployeeReservation}=require('./booking-ledger-move-v148.cjs');
const ID=/^[A-Za-z0-9_-]{1,100}$/;
const valid=x=>typeof x==='string'&&ID.test(x);
const allowed=['salonId','groupId','bookingId','action','expectedRevision','proposal'];
function createBookingAmendHandler({db,now=Date.now}){
 if(!db?.doc||!db?.runTransaction)throw Error('invalid firestore');
 return async request=>{
  const uid=request?.auth?.uid,d=request?.data;
  if(!valid(uid))return {ok:false,code:'unauthenticated'};
  if(!request?.app)return {ok:false,code:'failed-precondition'};
  if(!d||typeof d!=='object'||Array.isArray(d)||Object.keys(d).some(k=>!allowed.includes(k))||!valid(d.salonId)||!valid(d.groupId)||!valid(d.bookingId)||!['propose','accept','reject'].includes(d.action)||!Number.isSafeInteger(d.expectedRevision)||d.expectedRevision<0)return {ok:false,code:'invalid-argument'};
  if(d.action!=='propose'&&Object.hasOwn(d,'proposal'))return {ok:false,code:'invalid-argument'};
  let p;
  if(d.action==='propose'){
   p=d.proposal;
   if(!p||typeof p!=='object'||Array.isArray(p)||Object.keys(p).some(k=>!['scheduledAt','priceHalalas'].includes(k))||Object.keys(p).length===0)return {ok:false,code:'invalid-argument'};
   if(Object.hasOwn(p,'scheduledAt')&&(!Number.isSafeInteger(p.scheduledAt)||p.scheduledAt<=now()||p.scheduledAt>now()+14*86400000))return {ok:false,code:'invalid-argument'};
   if(Object.hasOwn(p,'priceHalalas')&&(!Number.isSafeInteger(p.priceHalalas)||p.priceHalalas<0||p.priceHalalas>100000000))return {ok:false,code:'invalid-argument'};
  }
  const groupRef=db.doc(`salons/${d.salonId}/bookingGroups/${d.groupId}`),bookingRef=db.doc(`salons/${d.salonId}/bookings/${d.bookingId}`),staffRef=db.doc(`salons/${d.salonId}/staff/${uid}`);
  try{return await db.runTransaction(async tx=>{
   const gs=await tx.get(groupRef),bs=await tx.get(bookingRef),ss=d.action==='propose'?await tx.get(staffRef):null;
   if(!gs.exists||!bs.exists)return {ok:false,code:'not-found'};
   const g=gs.data(),b=bs.data();
   if(g.salonId!==d.salonId||b.salonId!==d.salonId||b.groupId!==d.groupId||b.id!==d.bookingId||!Array.isArray(g.bookingIds)||!g.bookingIds.includes(d.bookingId))return {ok:false,code:'permission-denied'};
   if(b.revision!==d.expectedRevision)return {ok:false,code:'aborted'};
   if(!['pending','confirmed'].includes(b.state)||b.cancelRequest?.status==='pending')return {ok:false,code:'failed-precondition'};
   if(d.action==='propose'){
    if(!ss.exists||ss.data()?.active!==true||!['owner','manager','reception'].includes(ss.data()?.role))return {ok:false,code:'permission-denied'};
    if(b.amendment?.status==='pending')return {ok:false,code:'failed-precondition'};
    tx.update(bookingRef,{amendment:{status:'pending',proposal:{...p},proposedBy:uid,proposedAt:now()},revision:b.revision+1});
    return {ok:true,status:'pending',revision:b.revision+1};
   }
   if(g.customerUid!==uid||b.customerUid!==uid)return {ok:false,code:'permission-denied'};
   if(b.amendment?.status!=='pending')return {ok:false,code:'failed-precondition'};
   const accept=d.action==='accept';
   const patch={amendment:{...b.amendment,status:accept?'accepted':'rejected',decidedBy:uid,decidedAt:now()},revision:b.revision+1};
   if(accept){
    const proposal=b.amendment.proposal;
    // Fail closed: a date change needs verified employee/slot availability and queue rules.
    // The current schema does not yet supply an authoritative slot reservation.
    if(Object.hasOwn(proposal,'scheduledAt')){
     const slot=await moveEmployeeReservation({db,tx,salonId:d.salonId,booking:b,proposedAt:proposal.scheduledAt,now:now()});
     if(!slot.ok)return {ok:false,code:'failed-precondition',reason:slot.reason};
     patch.scheduledAt=proposal.scheduledAt;
    }
    if(Object.hasOwn(proposal,'priceHalalas')){
     const oldPrice=b.priceHalalas,newPrice=proposal.priceHalalas,total=g.totalPriceHalalas;
     if(!Number.isSafeInteger(oldPrice)||oldPrice<0||!Number.isSafeInteger(total)||total<oldPrice)
      return {ok:false,code:'failed-precondition',reason:'group-price-unavailable'};
     const nextTotal=total-oldPrice+newPrice;
     if(!Number.isSafeInteger(nextTotal)||nextTotal<0)return {ok:false,code:'failed-precondition'};
     patch.priceHalalas=newPrice;
     tx.update(groupRef,{totalPriceHalalas:nextTotal});
    }
   }
   tx.update(bookingRef,patch);
   return {ok:true,status:accept?'accepted':'rejected',revision:b.revision+1};
  });}catch{return {ok:false,code:'internal'};}
 };
}
module.exports={createBookingAmendHandler};
