'use strict';
// Atomic move using authoritative employee/day ledgers; reads precede all writes.
const {dayKey,ledgerPath}=require('./booking-ledger-v147.cjs');
const {interval,validateEmployeeSchedule}=require('./booking-interval-v146.cjs');
const DAY=86400000;
async function moveEmployeeReservation({db,tx,salonId,booking,proposedAt,now}){
 const old=booking.scheduledAt, duration=booking.durationMinutes,employeeId=booking.employeeId,id=booking.id;
 if(booking.bookingType!=='advance'||typeof employeeId!=='string'||!employeeId||!Number.isSafeInteger(old)||!Number.isSafeInteger(proposedAt)||proposedAt<=now||proposedAt>now+14*DAY||!interval(old,duration)||!interval(proposedAt,duration))return {ok:false,reason:'invalid-appointment'};
 if(old===proposedAt)return {ok:true};
 if(dayKey(old)!==dayKey(old+duration*60000-1)||dayKey(proposedAt)!==dayKey(proposedAt+duration*60000-1))return {ok:false,reason:'cross-day-not-supported'};
 let oldRef,newRef;
 try{oldRef=db.doc(ledgerPath(salonId,employeeId,old));newRef=db.doc(ledgerPath(salonId,employeeId,proposedAt));}catch{return {ok:false,reason:'invalid-ledger-key'};}
 const same=oldRef.path===newRef.path;
 const oldSnap=await tx.get(oldRef),newSnap=same?oldSnap:await tx.get(newRef);
 if(!oldSnap.exists||!newSnap.exists)return {ok:false,reason:'ledger-not-provisioned'};
 const before=oldSnap.data(),after=newSnap.data();
 for(const [ledger,date] of [[before,old],[after,proposedAt]])if(ledger.employeeId!==employeeId||ledger.day!==dayKey(date)||ledger.active!==true||!Array.isArray(ledger.reservations))return {ok:false,reason:'invalid-ledger'};
 const owned=before.reservations.filter(r=>r.bookingId===id&&r.status!=='cancelled');
 if(owned.length!==1||owned[0].start!==old||owned[0].durationMinutes!==duration)return {ok:false,reason:'old-reservation-not-owned'};
 const check=validateEmployeeSchedule({start:proposedAt,durationMinutes:duration,workingWindows:after.workingWindows,reservations:after.reservations,bookingId:id});
 if(!check.ok)return check;
 const released=before.reservations.map(r=>r===owned[0]?{...r,status:'cancelled'}:r);
 const inserted={bookingId:id,start:proposedAt,durationMinutes:duration,status:'held'};
 if(same)tx.update(oldRef,{reservations:[...released,inserted]});
 else{tx.update(oldRef,{reservations:released});tx.update(newRef,{reservations:[...after.reservations,inserted]});}
 return {ok:true};
}
module.exports={moveEmployeeReservation};
