'use strict';
const TYPES=new Set(['appointment.change.proposed','appointment.change.accepted','appointment.change.rejected','appointment.change.withdrawn']);
function enqueue(tx,db,{salonId,bookingId,proposalId,type,recipientUid,now}){
 if(!TYPES.has(type)||!recipientUid||!/^[A-Za-z0-9_-]{1,128}$/.test(recipientUid))throw Error('invalid notification');
 const eventId=`${proposalId}_${type.replaceAll('.','_')}`;
 const ref=db.doc(`salons/${salonId}/notificationOutbox/${eventId}`);
 // No phone numbers, names, IBAN, service details or push tokens in the outbox.
 tx.create(ref,{eventId,type,salonId,bookingId,proposalId,recipientUid,status:'pending',createdAt:new Date(now).toISOString(),attempts:0,dueAtMs:now});
 return eventId;
}
function publicNotification(doc){
 if(!doc||!TYPES.has(doc.type)||doc.status!=='pending')throw Error('invalid outbox item');
 return {title:'سيح',body:doc.type==='appointment.change.proposed'?'لديك طلب تعديل موعد 🌸':doc.type==='appointment.change.accepted'?'تمت الموافقة على تعديل الموعد 🌸':doc.type==='appointment.change.rejected'?'لم تتم الموافقة على تعديل الموعد': 'تم سحب طلب تعديل الموعد',data:{bookingId:doc.bookingId,proposalId:doc.proposalId}};
}
module.exports={enqueue,publicNotification};
