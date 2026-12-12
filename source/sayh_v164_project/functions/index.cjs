 'use strict';
// Firebase Functions v2 production entrypoint; no deployment performed.
const {onCall,HttpsError}=require('firebase-functions/v2/https');
const {initializeApp,getApps}=require('firebase-admin/app');
const {getFirestore}=require('firebase-admin/firestore');
const {createGiftCallables}=require('./gift-callable-v69.cjs');
if(!getApps().length)initializeApp();
const handlers=createGiftCallables({db:getFirestore()});
const allowed=new Set(['unauthenticated','permission-denied','invalid-argument','failed-precondition','not-found']);
const wrap=(name)=>onCall({region:'me-central2',enforceAppCheck:true},async request=>{
 try{return await handlers[name](request);}catch(e){
  // Do not expose internal errors, identifiers, or banking details.
  const code=allowed.has(e?.code)?e.code:'internal';
  throw new HttpsError(code,code==='internal'?'تعذر تنفيذ الطلب':code);
 }
});
exports.recipientGiftView=wrap('recipientGiftView');
exports.recipientGiftAction=wrap('recipientGiftAction');
exports.recipientGiftActionReceipt=wrap('recipientGiftActionReceipt');
exports.senderGiftBankDetails=wrap('senderGiftBankDetails');
exports.senderMarkGiftTransferred=wrap('senderMarkGiftTransferred');

exports.salonGiftAction=wrap('salonGiftAction');
exports.salonGiftRecoveryStatus=wrap('salonGiftRecoveryStatus');
exports.salonGiftManagerAccess=wrap('salonGiftManagerAccess');

exports.salonGiftAmend=wrap('salonGiftAmend');

// Firestore event trigger: only server creates these revision-bound outbox documents.
const {onDocumentCreated}=require('firebase-functions/v2/firestore');
const {getMessaging}=require('firebase-admin/messaging');
const {createGiftNotificationDispatcher}=require('./gift-notification-v77.cjs');
const dispatchGiftNotification=createGiftNotificationDispatcher({db:getFirestore(),messaging:getMessaging()});
exports.onGiftNotificationCreated=onDocumentCreated({document:'gifts/{bookingId}/notificationOutbox/{eventId}',region:'me-central2'},async event=>{
 const {bookingId,eventId}=event.params;
 return dispatchGiftNotification({bookingId,eventId});
});

// Optional low-frequency scheduled retry. Cloud Scheduler may incur a small charge.
const {onSchedule}=require('firebase-functions/v2/scheduler');
const {createGiftNotificationRetrySweep}=require('./gift-notification-retry-v78.cjs');
const retryGiftNotifications=createGiftNotificationRetrySweep({db:getFirestore(),dispatch:dispatchGiftNotification});
exports.retryGiftNotifications=onSchedule({schedule:'every 5 minutes',region:'me-central2',timeZone:'Asia/Riyadh',maxInstances:1},async()=>retryGiftNotifications());

// V90 bounded, owner-validated recipient gift inbox.
const {createRecipientGiftInbox}=require('./gift-inbox-v90.cjs');
const recipientGiftInboxHandler=createRecipientGiftInbox({db:getFirestore()});
exports.recipientGiftInbox=onCall({region:'me-central2',enforceAppCheck:true},async request=>{
 try{return await recipientGiftInboxHandler(request);}catch(e){
  const code=allowed.has(e?.code)?e.code:'internal';
  throw new HttpsError(code,code==='internal'?'تعذر تنفيذ الطلب':code);
 }
});

// V136: authenticated salon booking transaction endpoint.
const {makeBookingCallableV135}=require('./booking-callable-v135.cjs');
const bookingActionHandler=makeBookingCallableV135({db:getFirestore(),requireAppCheck:true});
exports.salonBookingAction=onCall({region:'me-central2',enforceAppCheck:true},async request=>{
 try{
  const result=await bookingActionHandler(request);
  if(result.ok)return {booking:result.booking};
  const bookingCodes=new Set(['unauthenticated','permission-denied','invalid-argument','failed-precondition','not-found','aborted']);
  const code=bookingCodes.has(result.code)?result.code:'internal';
  throw new HttpsError(code,code==='internal'?'تعذر تنفيذ الطلب':code);
 }catch(err){
  if(err instanceof HttpsError)throw err;
  throw new HttpsError('internal','تعذر تنفيذ الطلب');
 }
});

// V139: authenticated minimal booking views, no direct client Firestore access.
const {createBookingViews}=require('./booking-views-v139.cjs');
const bookingViewsHandler=createBookingViews({db:getFirestore()});
exports.salonBookingView=onCall({region:'me-central2',enforceAppCheck:true},async request=>{
 try{const result=await bookingViewsHandler(request);if(result.ok)return {bookings:result.bookings};throw new HttpsError(result.code,result.code);}
 catch(e){if(e instanceof HttpsError)throw e;throw new HttpsError('internal','تعذر عرض الحجوزات');}
});

// V140: identity-bound booking creation; no caller-supplied customerUid.
const {createCustomerBooking}=require('./booking-create-v140.cjs');
const customerBookingCreateHandler=createCustomerBooking({db:getFirestore()});
exports.customerBookingCreate=onCall({region:'me-central2',enforceAppCheck:true},async request=>{
 try{const result=await customerBookingCreateHandler(request);if(result.ok)return {booking:result.booking};throw new HttpsError(result.code,result.code);}
 catch(e){if(e instanceof HttpsError)throw e;throw new HttpsError('internal','تعذر إنشاء الحجز');}
});

// V141: atomic multi-service request, independent service queues after salon approval.
const {createMultiServiceBooking}=require('./booking-multi-v141.cjs');
const multiServiceHandler=createMultiServiceBooking({db:getFirestore()});
exports.customerMultiBookingCreate=onCall({region:'me-central2',enforceAppCheck:true},async request=>{
 try{const result=await multiServiceHandler(request);if(result.ok)return result;throw new HttpsError(result.code,result.code);}
 catch(e){if(e instanceof HttpsError)throw e;throw new HttpsError('internal','تعذر إنشاء الحجز المتعدد');}
});

// V164: compatibility route for immediate customer cancellation; no salon decision.
const {createGroupChangeHandler}=require('./booking-group-change-v142.cjs');
const groupChangeHandler=createGroupChangeHandler({db:getFirestore()});
exports.multiBookingServiceCancel=onCall({region:'me-central2',enforceAppCheck:true},async request=>{
 try{const result=await groupChangeHandler(request);if(result.ok)return result;throw new HttpsError(result.code,result.code);}
 catch(e){if(e instanceof HttpsError)throw e;throw new HttpsError('internal','تعذر معالجة طلب الإلغاء');}
});

// V164: cancellation and read-only group confirmation snapshot, both owner-bound.
const {createCustomerCancellation}=require('./booking-cancel-v164.cjs');
const customerCancellationV164=createCustomerCancellation({db:getFirestore()});
exports.customerBookingCancel=onCall({region:'me-central2',enforceAppCheck:true},async request=>{
 const result=await customerCancellationV164.cancel(request);
 if(result.ok)return result;
 throw new HttpsError(result.code,result.code);
});
exports.customerBookingCancellationPreview=onCall({region:'me-central2',enforceAppCheck:true},async request=>{
 const result=await customerCancellationV164.preview(request);
 if(result.ok)return result;
 throw new HttpsError(result.code,result.code);
});

// V143: two-party booking amendment. Never apply proposed values before customer acceptance.
const {createBookingAmendHandler}=require('./booking-amend-v143.cjs');
const bookingAmendHandler=createBookingAmendHandler({db:getFirestore()});
exports.multiBookingServiceAmend=onCall({region:'me-central2',enforceAppCheck:true},async request=>{
 try{const result=await bookingAmendHandler(request);if(result.ok)return result;throw new HttpsError(result.code,result.code);}
 catch(e){if(e instanceof HttpsError)throw e;throw new HttpsError('internal','تعذر معالجة تعديل الحجز');}
});

// V151: staff-managed employee records, server-side role and service validation.
const {createSalonEmployeeManager}=require('./salon-employee-manage-v151.cjs');
const employeeManagerV151=createSalonEmployeeManager({db:getFirestore()});
exports.salonEmployeeManage=onCall({region:'me-central2',enforceAppCheck:true},async request=>{
 const result=await employeeManagerV151(request);
 if(result.ok)return {employee:result.employee};
 const code=new Set(['unauthenticated','permission-denied','invalid-argument','failed-precondition','aborted']).has(result.code)?result.code:'internal';
 throw new HttpsError(code,code==='internal'?'تعذر تحديث الموظفة':code);
});

// V152: provision employee shifts for the transactional booking ledger.
const {createShiftManager}=require('./employee-shifts-v152.cjs');
const shiftManagerV152=createShiftManager({db:getFirestore()});
exports.salonEmployeeShiftManage=onCall({region:'me-central2',enforceAppCheck:true},async request=>{
 const result=await shiftManagerV152(request);
 if(result.ok)return {revision:result.revision};
 const code=new Set(['unauthenticated','permission-denied','invalid-argument','failed-precondition','aborted']).has(result.code)?result.code:'internal';
 throw new HttpsError(code,code);
});

// V155: indexed customer booking discovery. No salon IDs or booking IDs supplied by client.
const {createCustomerBookingList}=require('./booking-list-v155.cjs');
const customerBookingListHandler=createCustomerBookingList({db:getFirestore()});
exports.customerBookingList=onCall({region:'me-central2',enforceAppCheck:true},async request=>{
 try{const result=await customerBookingListHandler(request);if(result.ok)return {bookings:result.bookings};throw new HttpsError(result.code,result.code);}
 catch(e){if(e instanceof HttpsError)throw e;throw new HttpsError('internal','تعذر عرض حجوزاتك');}
});
