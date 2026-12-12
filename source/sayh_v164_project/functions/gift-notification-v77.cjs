 'use strict';
// V77: bounded delivery attempts and transactional lease for concurrent Firestore triggers.
// At-least-once FCM delivery remains possible after send succeeds but before acknowledgement.
const ID=/^[A-Za-z0-9_-]{1,128}$/;
const TYPES=new Set(['gift.recipient.changed','gift.appointment.changed']);
const MAX_ATTEMPTS=5, LEASE_MS=60000;
function createGiftNotificationDispatcher({db,messaging,clock=()=>Date.now()}){
 if(!db?.collection||!db?.runTransaction||!messaging?.send)throw Error('server dependencies required');
 return async function dispatch({bookingId,eventId}){
  if(!ID.test(bookingId)||!ID.test(eventId))throw Error('invalid event');
  const giftRef=db.collection('gifts').doc(bookingId);
  const eventRef=giftRef.collection('notificationOutbox').doc(eventId);
  const now=clock();
  const claimed=await db.runTransaction(async tx=>{
   const snap=await tx.get(eventRef);
   if(!snap.exists)return {result:'missing'};
   const e=snap.data();
   if(!TYPES.has(e.type)||e.bookingId!==bookingId||!ID.test(e.recipientUid)||!Number.isSafeInteger(e.revision))return {result:'ignored'};
   if(['sent','obsolete','dead','no_token'].includes(e.status))return {result:e.status};
   if(e.status==='sending'&&Number(e.leaseUntil)>now)return {result:'leased'};
   if(e.status==='retry'&&Number(e.nextAttemptAt)>now)return {result:'not_due'};
   if(!['pending','retry','sending'].includes(e.status))return {result:'ignored'};
   const attempts=(Number.isSafeInteger(e.attempts)?e.attempts:0)+1;
   if(attempts>MAX_ATTEMPTS){tx.update(eventRef,{status:'dead',leaseUntil:null});return {result:'dead'};}
   tx.update(eventRef,{status:'sending',attempts,leaseUntil:now+LEASE_MS});
   return {result:'claimed',event:e,attempts,leaseUntil:now+LEASE_MS};
  });
  if(claimed.result!=='claimed')return {result:claimed.result};
  const {event:e,attempts,leaseUntil}=claimed;
  async function finish(status,extra={}){
   // Only the current lease holder may acknowledge its attempt.
   await db.runTransaction(async tx=>{
    const snap=await tx.get(eventRef);if(!snap.exists)return;
    const current=snap.data();
    if(current.status==='sending'&&current.attempts===attempts&&current.leaseUntil===leaseUntil)
      tx.update(eventRef,{status,leaseUntil:null,...extra});
   });
  }
  try{
   const giftSnap=await giftRef.get();const gift=giftSnap.exists?giftSnap.data():null;
   if(!gift||gift.recipientUid!==e.recipientUid||gift.revision!==e.revision||gift.salonId!==e.salonId||gift.workflowStatus!=='awaiting_recipient'){
    await finish('obsolete');return {result:'obsolete'};
   }
   const tokenSnap=await db.collection('privateDeviceTokens').doc(e.recipientUid).get();
   const token=tokenSnap.exists?tokenSnap.data():null;
   if(token?.enabled!==true||typeof token.token!=='string'||!token.token){await finish('no_token');return {result:'no_token'};}
   const latest=await giftRef.get();
   if(!latest.exists||latest.data().recipientUid!==e.recipientUid||latest.data().revision!==e.revision||latest.data().salonId!==e.salonId||latest.data().workflowStatus!=='awaiting_recipient'){
    await finish('obsolete');return {result:'obsolete'};
   }
   await messaging.send({token:token.token,notification:{title:'سيح',body:e.type==='gift.recipient.changed'?'وصلتك هدية جديدة 🎁':'تم تعديل موعد هديتك 🌸'},data:{bookingId,revision:String(e.revision),kind:'gift_update'}});
   await finish('sent',{sentAt:clock()});return {result:'sent'};
  }catch(err){
   const code=String(err?.code||'');
   if(['messaging/registration-token-not-registered','messaging/invalid-registration-token'].includes(code)){
    await finish('no_token');return {result:'no_token'};
   }
   const dead=attempts>=MAX_ATTEMPTS;
   const delay=Math.min(3600000,30000*2**(attempts-1));
   await finish(dead?'dead':'retry',dead?{}:{nextAttemptAt:clock()+delay});
   return {result:dead?'dead':'retry'};
  }
 };
}
module.exports={createGiftNotificationDispatcher,MAX_ATTEMPTS,LEASE_MS};
