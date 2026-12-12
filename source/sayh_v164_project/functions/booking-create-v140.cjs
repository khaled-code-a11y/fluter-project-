 'use strict';
// V140: server-owned customer UID binding. Never accept a customer UID from client input.
const {createRequest}=require('./booking-domain.cjs');
const {verifyEmployee}=require('./booking-employee-v150.cjs');
const ID=/^[A-Za-z0-9_-]{1,100}$/;
const valid=x=>typeof x==='string'&&ID.test(x);
const FIELDS=['salonId','serviceId','kind','appointmentAt','employeeId'];
function createCustomerBooking({db,now=Date.now}){
 if(!db||typeof db.doc!=='function'||typeof db.collection!=='function'||typeof db.runTransaction!=='function')throw Error('invalid db');
 return async function customerBookingCreate(request){
  const uid=request?.auth?.uid;
  if(!valid(uid))return {ok:false,code:'unauthenticated'};
  if(!request.app)return {ok:false,code:'failed-precondition'};
  const d=request.data;
  if(!d||typeof d!=='object'||Array.isArray(d)||Object.keys(d).some(k=>!FIELDS.includes(k))||!valid(d.salonId)||!valid(d.serviceId)||!['direct','advance'].includes(d.kind))return {ok:false,code:'invalid-argument'};
  if(d.kind==='direct'&&Object.hasOwn(d,'appointmentAt'))return {ok:false,code:'invalid-argument'};
  if(d.kind==='advance'&&!Object.hasOwn(d,'appointmentAt'))return {ok:false,code:'invalid-argument'};
  if(d.kind==='advance'&&!valid(d.employeeId))return {ok:false,code:'invalid-argument'};
  if(d.kind==='direct'&&Object.hasOwn(d,'employeeId')&&!valid(d.employeeId))return {ok:false,code:'invalid-argument'};
  const requestedAt=now();
  if(!Number.isSafeInteger(requestedAt)||requestedAt<0)return {ok:false,code:'internal'};
  const ref=db.collection(`salons/${d.salonId}/bookings`).doc();
  if(!valid(ref.id))return {ok:false,code:'internal'};
  let booking;
  try {booking=createRequest({id:ref.id,salonId:d.salonId,serviceId:d.serviceId,kind:d.kind,requestedAt,appointmentAt:d.kind==='advance'?d.appointmentAt:null});}
  catch{return {ok:false,code:'invalid-argument'};}
  try{
   await db.runTransaction(async tx=>{
    // Validate active service inside transaction before creating booking.
    const service=await tx.get(db.doc(`salons/${d.salonId}/services/${d.serviceId}`));
    if(!service.exists||service.data().active!==true)throw Error('service-unavailable');
    if(d.employeeId){const assignment=await verifyEmployee({db,tx,salonId:d.salonId,employeeId:d.employeeId,serviceId:d.serviceId});if(!assignment.ok)throw Error('employee-unavailable');}
    tx.create(ref,{...booking,customerUid:uid,...(d.employeeId?{employeeId:d.employeeId}:{})});
    tx.create(db.doc(`customerBookingIndex/${uid}/items/${ref.id}`),{salonId:d.salonId,bookingId:ref.id});
   });
   return {ok:true,booking:{id:ref.id,state:booking.state,revision:booking.revision}};
  }catch(e){return {ok:false,code:['service-unavailable','employee-unavailable'].includes(e?.message)?'failed-precondition':'internal'};}
 };
}
module.exports={createCustomerBooking};
