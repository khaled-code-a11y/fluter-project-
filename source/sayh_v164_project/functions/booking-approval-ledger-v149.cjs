'use strict';
// V149: advance approval reserves the employee interval in the SAME transaction.
// Missing employee assignment or provisioned shift fails closed; direct queues unchanged.
const {reserveInterval}=require('./booking-ledger-v147.cjs');
const ID=/^[A-Za-z0-9_-]{1,100}$/;
async function reserveForApproval({db,tx,salonId,booking}){
 if(booking.kind!=='advance')return {ok:true};
 if(typeof booking.employeeId!=='string'||!ID.test(booking.employeeId)||!Number.isSafeInteger(booking.appointmentAt))return {ok:false,reason:'employee-assignment-required'};
 const service=await tx.get(db.doc(`salons/${salonId}/services/${booking.serviceId}`));
 if(!service.exists||service.data().active!==true)return {ok:false,reason:'service-unavailable'};
 const durationMinutes=service.data().durationMinutes;
 if(!Number.isSafeInteger(durationMinutes)||durationMinutes<1||durationMinutes>480)return {ok:false,reason:'duration-unavailable'};
 return reserveInterval({db,tx,salonId,employeeId:booking.employeeId,bookingId:booking.id,start:booking.appointmentAt,durationMinutes});
}
module.exports={reserveForApproval};
