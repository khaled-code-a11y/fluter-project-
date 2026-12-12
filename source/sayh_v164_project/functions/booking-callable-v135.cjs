'use strict';
// Callable adapter: use only behind Firebase Functions onCall, which verifies auth tokens.
const {makeBookingFirestore}=require('./booking-firestore.cjs');
const FIELDS=['salonId','bookingId','action','expectedRevision'];
function makeBookingCallableV135({db,requireAppCheck=false}){
 const api=makeBookingFirestore({db});
 return async function bookingAction(request){
  if(!request||!request.auth||typeof request.auth.uid!=='string'||!request.auth.uid) return {ok:false,code:'unauthenticated'};
  if(requireAppCheck&&!request.app) return {ok:false,code:'failed-precondition'};
  const data=request.data;
  if(!data||typeof data!=='object'||Array.isArray(data)||Object.keys(data).some(k=>!FIELDS.includes(k)))return {ok:false,code:'invalid-argument'};
  if(FIELDS.some(k=>!Object.prototype.hasOwnProperty.call(data,k)))return {ok:false,code:'invalid-argument'};
  try {
   const result=await api.salonAction({...data,uid:request.auth.uid});
   return {ok:true,booking:{state:result.state,number:result.number,revision:result.revision}};
  }catch(err){
   const message=String(err&&err.message||'');
   const code=message==='unauthorized'?'permission-denied':message==='booking missing'?'not-found':message==='stale or mismatched booking'?'aborted':message.startsWith('invalid')?'invalid-argument':message.startsWith('appointment-unavailable:')||message.startsWith('cannot')||message.includes('transition')?'failed-precondition':'internal';
   return {ok:false,code};
  }
 };
}
module.exports={makeBookingCallableV135};
