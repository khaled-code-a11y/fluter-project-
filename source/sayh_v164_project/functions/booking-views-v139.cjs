'use strict';
// Minimal, allowlisted, server-generated booking projections. Never return full Firestore documents.
const ID=/^[A-Za-z0-9_-]{1,100}$/;
const valid=x=>typeof x==='string'&&ID.test(x);
function project(b,staff){
 const result={id:b.id,salonId:b.salonId,serviceId:b.serviceId,kind:b.kind,state:b.state,number:b.number??null,revision:b.revision,appointmentAt:b.appointmentAt??null};
 // Staff list deliberately contains no customer names, phone numbers, prices or bank details.
 return result;
}
function createBookingViews({db}){
 if(!db||typeof db.doc!=='function')throw Error('invalid db');
 return async function bookingView(request){
  const uid=request?.auth?.uid;
  if(!valid(uid))return {ok:false,code:'unauthenticated'};
  if(!request.app)return {ok:false,code:'failed-precondition'};
  const d=request.data;
  if(!d||typeof d!=='object'||Array.isArray(d)||!valid(d.salonId)||!['staff','customer'].includes(d.mode))return {ok:false,code:'invalid-argument'};
  if(d.mode==='customer'){
   if(Object.keys(d).sort().join(',')!=='bookingId,mode,salonId'||!valid(d.bookingId))return {ok:false,code:'invalid-argument'};
   const snap=await db.doc(`salons/${d.salonId}/bookings/${d.bookingId}`).get();
   if(!snap.exists)return {ok:false,code:'not-found'};
   const b=snap.data();
   // Require verified Firebase UID binding. Legacy bookings without it are not exposed.
   if(b.customerUid!==uid||b.salonId!==d.salonId||b.id!==d.bookingId)return {ok:false,code:'permission-denied'};
   return {ok:true,bookings:[project(b,false)]};
  }
  if(Object.keys(d).sort().join(',')!=='mode,salonId')return {ok:false,code:'invalid-argument'};
  const staff=await db.doc(`salons/${d.salonId}/staff/${uid}`).get();
  if(!staff.exists||staff.data().active!==true||!['owner','manager','reception'].includes(staff.data().role))return {ok:false,code:'permission-denied'};
  // Bounded, no unrestricted scans. Query is scoped to salon and returns no personal data.
  const qs=await db.collection(`salons/${d.salonId}/bookings`).orderBy('requestedAt','desc').limit(30).get();
  return {ok:true,bookings:qs.docs.filter(s=>s.data().salonId===d.salonId&&s.data().id===s.id).map(s=>project(s.data(),true))};
 };
}
module.exports={createBookingViews};
