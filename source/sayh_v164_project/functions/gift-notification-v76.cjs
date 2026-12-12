 'use strict';
// Trigger-safe dispatcher: checks current gift recipient + revision before sending.
// The push contains no names, prices, phone numbers, or banking details.
const ID=/^[A-Za-z0-9_-]{1,128}$/;
const TYPES=new Set(['gift.recipient.changed','gift.appointment.changed']);
function createGiftNotificationDispatcher({db,messaging}){
 if(!db?.collection||!messaging?.send)throw Error('server dependencies required');
 return async function dispatch({bookingId,eventId}){
  if(!ID.test(bookingId)||!ID.test(eventId))throw Error('invalid event');
  const giftRef=db.collection('gifts').doc(bookingId);
  const eventRef=giftRef.collection('notificationOutbox').doc(eventId);
  const eventSnap=await eventRef.get();
  if(!eventSnap.exists)return {result:'missing'};
  const event=eventSnap.data();
  if(event.status!=='pending'||!TYPES.has(event.type)||event.bookingId!==bookingId||
     !ID.test(event.recipientUid)||!Number.isSafeInteger(event.revision))return {result:'ignored'};
  const giftSnap=await giftRef.get();
  const gift=giftSnap.exists?giftSnap.data():null;
  if(!gift||gift.recipientUid!==event.recipientUid||gift.revision!==event.revision||
     gift.salonId!==event.salonId||gift.workflowStatus!=='awaiting_recipient'){
   await eventRef.update({status:'obsolete'});return {result:'obsolete'};
  }
  const tokenSnap=await db.collection('privateDeviceTokens').doc(event.recipientUid).get();
  const token=tokenSnap.exists?tokenSnap.data():null;
  if(token?.enabled!==true||typeof token.token!=='string'||!token.token){
   await eventRef.update({status:'no_token'});return {result:'no_token'};
  }
  // One more live check before dispatch, to reduce stale delivery risk.
  const latest=await giftRef.get();
  if(!latest.exists||latest.data().recipientUid!==event.recipientUid||latest.data().revision!==event.revision){
   await eventRef.update({status:'obsolete'});return {result:'obsolete'};
  }
  await messaging.send({token:token.token,notification:{title:'سيح',body:event.type==='gift.recipient.changed'?'وصلتك هدية جديدة 🎁':'تم تعديل موعد هديتك 🌸'},data:{bookingId,revision:String(event.revision),kind:'gift_update'}});
  await eventRef.update({status:'sent'});
  return {result:'sent'};
 };
}
module.exports={createGiftNotificationDispatcher};
