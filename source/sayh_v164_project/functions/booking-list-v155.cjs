'use strict';
// Read only server-owned customer index; re-verify every referenced booking.
const valid=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,100}$/.test(x);
function createCustomerBookingList({db}) {
 if(!db?.collection||!db?.doc)throw Error('invalid db');
 return async request=>{
  const uid=request?.auth?.uid;
  if(!valid(uid))return {ok:false,code:'unauthenticated'};
  if(!request.app)return {ok:false,code:'failed-precondition'};
  if(!request.data||typeof request.data!=='object'||Array.isArray(request.data)||Object.keys(request.data).length)return {ok:false,code:'invalid-argument'};
  try {
   const entries=await db.collection(`customerBookingIndex/${uid}/items`).limit(30).get();
   const bookings=[];
   for(const entry of entries.docs){
    const p=entry.data();
    if(!valid(p.salonId)||!valid(p.bookingId))continue;
    const snap=await db.doc(`salons/${p.salonId}/bookings/${p.bookingId}`).get();
    if(!snap.exists)continue;
    const b=snap.data();
    if(b.customerUid!==uid||b.salonId!==p.salonId||b.id!==p.bookingId)continue;
    // V158: expose only an allowlisted amendment proposal belonging to this booking.
    // Never expose staff identity, customer identifiers, group records or banking details.
    let amendment=null;
    if(valid(b.groupId)&&b.amendment?.status==='pending'&&
       b.amendment.proposal&&typeof b.amendment.proposal==='object'&&
       !Array.isArray(b.amendment.proposal)) {
      const proposal={};
      const a=b.amendment.proposal;
      if(Number.isSafeInteger(a.scheduledAt)&&a.scheduledAt>0)proposal.scheduledAt=a.scheduledAt;
      if(Number.isSafeInteger(a.priceHalalas)&&a.priceHalalas>=0&&a.priceHalalas<=100000000)proposal.priceHalalas=a.priceHalalas;
      if(Object.keys(proposal).length)amendment={status:'pending',groupId:b.groupId,proposal};
    }
    bookings.push({id:b.id,salonId:b.salonId,serviceId:b.serviceId,kind:b.kind,state:b.state,number:b.number??null,revision:b.revision,appointmentAt:b.appointmentAt??null,requestedAt:b.requestedAt??null,...(amendment?{amendment}:{}),...(valid(b.groupId)?{groupId:b.groupId}:{})});
   }
   bookings.sort((a,b)=>(b.requestedAt??0)-(a.requestedAt??0));
   return {ok:true,bookings:bookings.map(({requestedAt,...b})=>b)};
  }catch{return {ok:false,code:'internal'};}
 };
}
module.exports={createCustomerBookingList};
