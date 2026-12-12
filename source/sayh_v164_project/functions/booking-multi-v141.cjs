'use strict';
// V141 additive endpoint: one atomic request, independent booking per service.
const {createRequest}=require('./booking-domain.cjs');
const {verifyEmployee}=require('./booking-employee-v150.cjs');
const valid=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,100}$/.test(x);
const keys=['salonId','serviceIds','kind','appointmentAt','employeeIds'];
function createMultiServiceBooking({db,now=Date.now}){
 if(!db?.collection||!db?.doc||!db?.runTransaction)throw Error('invalid db');
 return async request=>{
  const uid=request?.auth?.uid,d=request?.data;
  if(!valid(uid))return {ok:false,code:'unauthenticated'};
  if(!request.app)return {ok:false,code:'failed-precondition'};
  if(!d||typeof d!=='object'||Array.isArray(d)||Object.keys(d).some(k=>!keys.includes(k))||!valid(d.salonId)||!Array.isArray(d.serviceIds)||d.serviceIds.length<2||d.serviceIds.length>8||d.serviceIds.some(x=>!valid(x))||new Set(d.serviceIds).size!==d.serviceIds.length||!['direct','advance'].includes(d.kind)|| (d.kind==='direct'&&Object.hasOwn(d,'appointmentAt'))||(d.kind==='advance'&&!Object.hasOwn(d,'appointmentAt')))return {ok:false,code:'invalid-argument'};
  if(d.kind==='advance'&&(!Array.isArray(d.employeeIds)||d.employeeIds.length!==d.serviceIds.length||d.employeeIds.some(x=>!valid(x))))return {ok:false,code:'invalid-argument'};
  if(d.kind==='direct'&&Object.hasOwn(d,'employeeIds')&&(!Array.isArray(d.employeeIds)||d.employeeIds.length!==d.serviceIds.length||d.employeeIds.some(x=>!valid(x))))return {ok:false,code:'invalid-argument'};
  const requestedAt=now();
  const groupRef=db.collection(`salons/${d.salonId}/bookingGroups`).doc();
  const refs=d.serviceIds.map(()=>db.collection(`salons/${d.salonId}/bookings`).doc());
  if(!valid(groupRef.id)||refs.some(r=>!valid(r.id)))return {ok:false,code:'internal'};
  let bookings;
  try{bookings=refs.map((ref,i)=>createRequest({id:ref.id,salonId:d.salonId,serviceId:d.serviceIds[i],kind:d.kind,requestedAt,appointmentAt:d.kind==='advance'?d.appointmentAt:null}));}
  catch{return {ok:false,code:'invalid-argument'};}
  try{
   await db.runTransaction(async tx=>{
    // All reads before writes; all bookings and the group commit together.
    const snapshots=[];
    for(const id of d.serviceIds)snapshots.push(await tx.get(db.doc(`salons/${d.salonId}/services/${id}`)));
    if(snapshots.some(s=>!s.exists||s.data()?.active!==true))throw Error('service-unavailable');
    if(d.employeeIds){for(let i=0;i<d.serviceIds.length;i++){const a=await verifyEmployee({db,tx,salonId:d.salonId,employeeId:d.employeeIds[i],serviceId:d.serviceIds[i]});if(!a.ok)throw Error('employee-unavailable');}}
    // A price is shown only if every service has a valid published integer price in halalas.
    const prices=snapshots.map(s=>s.data()?.priceHalalas);
    const hasTotal=prices.every(p=>Number.isSafeInteger(p)&&p>=0)&&Number.isSafeInteger(prices.reduce((a,b)=>a+b,0));
    tx.create(groupRef,{salonId:d.salonId,customerUid:uid,bookingIds:refs.map(r=>r.id),serviceIds:d.serviceIds,kind:d.kind,requestedAt,appointmentAt:d.kind==='advance'?d.appointmentAt:null,state:'pending',...(hasTotal?{totalPriceHalalas:prices.reduce((a,b)=>a+b,0)}:{})});
    bookings.forEach((b,i)=>tx.create(refs[i],{...b,customerUid:uid,groupId:groupRef.id,...(hasTotal?{priceHalalas:prices[i]}:{}),...(d.employeeIds?{employeeId:d.employeeIds[i]}:{})}));
    refs.forEach(ref=>tx.create(db.doc(`customerBookingIndex/${uid}/items/${ref.id}`),{salonId:d.salonId,bookingId:ref.id}));
   });
   return {ok:true,groupId:groupRef.id,bookings:bookings.map(b=>({id:b.id,serviceId:b.serviceId,state:b.state,revision:b.revision}))};
  }catch(e){return {ok:false,code:['service-unavailable','employee-unavailable'].includes(e?.message)?'failed-precondition':'internal'};}
 };
}
module.exports={createMultiServiceBooking};
