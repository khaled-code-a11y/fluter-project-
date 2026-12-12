'use strict';
// Server-only projection. Never pass raw booking or gift documents to the recipient.
const ID=/^[A-Za-z0-9_-]{1,128}$/;
const STATUSES=new Set(['pending','accepted','declined','reschedule_requested','confirmed','cancelled','completed']);
function requiredId(value,label){if(typeof value!=='string'||!ID.test(value))throw Error(`Invalid ${label}`);return value;}
function makeGiftRecipientView({booking, gift, recipientUid}){
  if(!booking||!gift||typeof booking!=='object'||typeof gift!=='object')throw Error('Missing booking or gift');
  requiredId(recipientUid,'recipientUid');
  if(gift.recipientUid!==recipientUid)throw Error('Recipient mismatch');
  if(booking.id!==gift.bookingId||booking.salonId!==gift.salonId)throw Error('Gift/booking mismatch');
  const bookingId=requiredId(booking.id,'bookingId');
  const salonId=requiredId(booking.salonId,'salonId');
  if(!STATUSES.has(gift.status))throw Error('Invalid status');
  if(!Array.isArray(booking.serviceNames)||booking.serviceNames.length<1||booking.serviceNames.length>20||!booking.serviceNames.every(s=>typeof s==='string'&&s.length>0&&s.length<=100))throw Error('Invalid service names');
  if(typeof gift.senderName!=='string'||!gift.senderName.trim()||gift.senderName.length>100)throw Error('Invalid sender name');
  // Explicit allowlist: no prices, bank details, phone numbers, or arbitrary nested objects.
  return Object.freeze({bookingId,salonId,senderName:gift.senderName.trim(),salonName:typeof booking.salonName==='string'?booking.salonName.slice(0,100):'',serviceNames:[...booking.serviceNames],status:gift.status,appointmentAt:typeof booking.appointmentAt==='string'?booking.appointmentAt:null});
}
function recipientViewPath(uid,bookingId){return `giftRecipientViews/${requiredId(uid,'uid')}/items/${requiredId(bookingId,'bookingId')}`;}
module.exports={makeGiftRecipientView,recipientViewPath};
