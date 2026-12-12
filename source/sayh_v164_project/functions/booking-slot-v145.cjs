'use strict';
// Explicit, pre-created authoritative slot documents; no automatic queue priority changes.
const ID=/^[A-Za-z0-9_-]{1,100}$/;
const slotKey=(employeeId,at)=>`${employeeId}_${at}`;
async function reserveAmendedSlot({db,tx,salonId,booking,proposedAt,now}){
 if(!ID.test(booking.employeeId||'')||!Number.isSafeInteger(booking.scheduledAt)||!Number.isSafeInteger(proposedAt)||proposedAt<=now||proposedAt>now+14*86400000||booking.bookingType!=='advance')return {ok:false,reason:'slot-verification-required'};
 if(proposedAt===booking.scheduledAt)return {ok:true};
 const nextRef=db.doc(`salons/${salonId}/employeeSlots/${slotKey(booking.employeeId,proposedAt)}`);
 const prevRef=db.doc(`salons/${salonId}/employeeSlots/${slotKey(booking.employeeId,booking.scheduledAt)}`);
 const next=await tx.get(nextRef),prev=await tx.get(prevRef);
 // A slot must have been explicitly created by trusted scheduling administration.
 if(!next.exists||next.data()?.employeeId!==booking.employeeId||next.data()?.scheduledAt!==proposedAt||next.data()?.available!==true||next.data()?.bookingId)return {ok:false,reason:'slot-unavailable'};
 if(!prev.exists||prev.data()?.bookingId!==booking.id||prev.data()?.employeeId!==booking.employeeId)return {ok:false,reason:'old-slot-not-owned'};
 tx.update(nextRef,{available:false,bookingId:booking.id});
 tx.update(prevRef,{available:true,bookingId:null});
 return {ok:true};
}
module.exports={reserveAmendedSlot,slotKey};
