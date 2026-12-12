'use strict';
// Transactional employee/day ledger. All writers MUST use this same ledger to guarantee exclusion.
const {interval,validateEmployeeSchedule}=require('./booking-interval-v146.cjs');
const ID=/^[A-Za-z0-9_-]{1,100}$/;
const DAY=86400000;
function dayKey(ms){return new Date(ms).toISOString().slice(0,10);}
function ledgerPath(salonId,employeeId,start){
 if(!ID.test(salonId)||!ID.test(employeeId)||!Number.isSafeInteger(start)||start<0)throw Error('invalid ledger key');
 return `salons/${salonId}/employeeDayLedgers/${employeeId}_${dayKey(start)}`;
}
// A trusted admin must provision the ledger and working windows. Never accept client-provided windows.
async function reserveInterval({db,tx,salonId,employeeId,bookingId,start,durationMinutes}){
 if(!ID.test(bookingId)||!interval(start,durationMinutes))return {ok:false,reason:'invalid-interval'};
 const target=interval(start,durationMinutes);
 if(dayKey(start)!==dayKey(target.end-1))return {ok:false,reason:'cross-day-not-supported'};
 const ref=db.doc(ledgerPath(salonId,employeeId,start));
 const snap=await tx.get(ref);
 if(!snap.exists)return {ok:false,reason:'ledger-not-provisioned'};
 const ledger=snap.data();
 if(ledger.employeeId!==employeeId||ledger.day!==dayKey(start)||ledger.active!==true||!Array.isArray(ledger.reservations))return {ok:false,reason:'invalid-ledger'};
 if(ledger.reservations.some(r=>r.bookingId===bookingId&&r.status!=='cancelled'))return {ok:false,reason:'already-reserved'};
 const check=validateEmployeeSchedule({start,durationMinutes,workingWindows:ledger.workingWindows,reservations:ledger.reservations,bookingId});
 if(!check.ok)return check;
 tx.update(ref,{reservations:[...ledger.reservations,{bookingId,start,durationMinutes,status:'held'}]});
 return {ok:true};
}
async function releaseInterval({db,tx,salonId,employeeId,bookingId,start}){
 if(!ID.test(bookingId)||!Number.isSafeInteger(start))return {ok:false,reason:'invalid-interval'};
 const ref=db.doc(ledgerPath(salonId,employeeId,start));
 const snap=await tx.get(ref);
 if(!snap.exists)return {ok:false,reason:'ledger-not-provisioned'};
 const ledger=snap.data();
 if(ledger.employeeId!==employeeId||ledger.day!==dayKey(start)||!Array.isArray(ledger.reservations))return {ok:false,reason:'invalid-ledger'};
 const matches=ledger.reservations.filter(r=>r.bookingId===bookingId&&r.status!=='cancelled');
 if(matches.length!==1||matches[0].start!==start)return {ok:false,reason:'reservation-not-owned'};
 tx.update(ref,{reservations:ledger.reservations.map(r=>r===matches[0]?{...r,status:'cancelled'}:r)});
 return {ok:true};
}
module.exports={dayKey,ledgerPath,reserveInterval,releaseInterval};
