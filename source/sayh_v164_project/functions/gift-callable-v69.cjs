'use strict';
// Dependency-injected callable handlers. Bind these to Firebase onCall in a host project.
// Contract: gifts/{bookingId} and giftRecipientViews/{uid}/items/{bookingId}.
const {transitionGift,senderBankView}=require('./gift-approval.cjs');
const {updatePayment}=require('./gift-payment.cjs');
const ID=/^[A-Za-z0-9_-]{1,128}$/;
const valid=v=>typeof v==='string'&&ID.test(v);
const publicError=(code)=>Object.assign(new Error(code),{code});
function createGiftCallables({db,authorizeSalonManager,clock=()=>new Date().toISOString()}){
 if(!db?.collection||!db?.runTransaction)throw Error('Firestore Admin required');
 const check=(request,keys)=>{
  if(!request?.auth?.uid||!valid(request.auth.uid))throw publicError('unauthenticated');
  if(request.app===undefined||request.app===null)throw publicError('failed-precondition');
  const d=request.data;
  if(!d||typeof d!=='object'||Array.isArray(d)||Object.keys(d).sort().join(',')!==keys.slice().sort().join(','))throw publicError('invalid-argument');
  if(!valid(d.bookingId))throw publicError('invalid-argument');
  return {uid:request.auth.uid,bookingId:d.bookingId,data:d};
 };
 const giftRef=id=>db.collection('gifts').doc(id);
 const recipientRef=(uid,id)=>db.collection('giftRecipientViews').doc(uid).collection('items').doc(id);
 const recipientStatuses={recipient_accepted:'accepted',declined:'declined',reschedule_requested:'reschedule_requested',transfer_reported:'confirmed'};
 // Read projection BEFORE any writes, and commit it alongside the gift revision.
 async function checkedProjection(tx,gift,bookingId){
  if(!valid(gift.recipientUid))throw publicError('failed-precondition');
  const ref=recipientRef(gift.recipientUid,bookingId),snap=await tx.get(ref);
  if(!snap.exists)throw publicError('failed-precondition');
  const view=snap.data();
  if(view.bookingId!==bookingId||view.salonId!==gift.salonId||
    (Number.isSafeInteger(gift.revision)&&gift.revision>=0&&view.revision!==gift.revision))
   throw publicError('failed-precondition');
  return ref;
 }
 async function recipientGiftView(request){
  const {uid,bookingId}=check(request,['bookingId']);
  // Verify live ownership against the authoritative gift document, not only a cached view.
  return db.runTransaction(async tx=>{
   const giftSnap=await tx.get(giftRef(bookingId));
   if(!giftSnap.exists)throw publicError('not-found');
   const gift=giftSnap.data();
   if(gift.bookingId!==bookingId||gift.recipientUid!==uid)throw publicError('permission-denied');
   const viewRef=db.collection('giftRecipientViews').doc(uid).collection('items').doc(bookingId);
   const snap=await tx.get(viewRef);
   if(!snap.exists)throw publicError('not-found');
   const view=snap.data();
   const allowed=['bookingId','salonId','senderName','salonName','serviceNames','status','appointmentAt','revision'];
   if(view.bookingId!==bookingId||view.salonId!==gift.salonId||(Number.isSafeInteger(gift.revision)&&gift.revision>=0&&view.revision!==gift.revision)||Object.keys(view).some(k=>!allowed.includes(k)))throw publicError('failed-precondition');
   return Object.fromEntries(allowed.filter(k=>Object.hasOwn(view,k)).map(k=>[k,view[k]]));
  });
 }
 // Read-only reconciliation: never executes a recipient action.
 async function recipientGiftActionReceipt(request){
  const {uid,bookingId,data}=check(request,['bookingId','action','requestId']);
  if(!valid(data.requestId)||!['accept','decline','requestReschedule'].includes(data.action))throw publicError('invalid-argument');
  return db.runTransaction(async tx=>{
   const ref=giftRef(bookingId),snap=await tx.get(ref);
   if(!snap.exists)throw publicError('not-found');
   const gift=snap.data();
   if(gift.bookingId!==bookingId||gift.recipientUid!==uid)throw publicError('permission-denied');
   const receipt=await tx.get(ref.collection('recipientActionReceipts').doc(data.requestId));
   if(!receipt.exists)return {found:false};
   const value=receipt.data();
   if(value.actorUid!==uid||value.bookingId!==bookingId||value.action!==data.action)throw publicError('failed-precondition');
   return {found:true,status:value.status};
  });
 }
 async function recipientGiftAction(request){
  const payload=request?.data;
  const withId=payload && Object.hasOwn(payload,'requestId');
  const {uid,bookingId,data}=check(request,withId?['bookingId','action','requestId']:['bookingId','action']);
  if(withId && !valid(data.requestId))throw publicError('invalid-argument');
  const map={accept:'recipient_accept',decline:'recipient_decline',requestReschedule:'recipient_request_reschedule'};
  if(!Object.hasOwn(map,data.action))throw publicError('invalid-argument');
  return db.runTransaction(async tx=>{
   const ref=giftRef(bookingId),snap=await tx.get(ref);
   if(!snap.exists)throw publicError('not-found');
   const gift=snap.data();
   if(gift.bookingId!==bookingId||gift.recipientUid!==uid)throw publicError('permission-denied');
   // Stable request identity is scoped to this booking. Read the receipt before
   // any projection reads or writes so retries can return the committed outcome.
   const receiptRef=withId?ref.collection('recipientActionReceipts').doc(data.requestId):null;
   if(receiptRef){
    const receiptSnap=await tx.get(receiptRef);
    if(receiptSnap.exists){
     const receipt=receiptSnap.data();
     if(receipt.actorUid!==uid||receipt.action!==data.action||receipt.bookingId!==bookingId)
      throw publicError('failed-precondition');
     return {status:receipt.status};
    }
   }
   const viewRef=await checkedProjection(tx,gift,bookingId);
   let next;
   try{next=transitionGift({gift,action:map[data.action],actorUid:uid,now:clock()});}catch{throw publicError('failed-precondition');}
   tx.update(ref,{workflowStatus:next.workflowStatus,revision:next.revision,updatedAt:next.updatedAt});
   tx.update(viewRef,{status:recipientStatuses[next.workflowStatus],revision:next.revision});
   if(receiptRef)tx.create(receiptRef,{bookingId,actorUid:uid,action:data.action,status:next.workflowStatus,revision:next.revision,at:next.updatedAt});
   tx.create(ref.collection('audit').doc(),{action:map[data.action],actorUid:uid,revision:next.revision,at:next.updatedAt});
   return {status:next.workflowStatus};
  });
 }
 // V107: manager-only role probe; never return salon document fields.
 async function salonGiftManagerAccess(request){
  if(!request?.auth?.uid||!valid(request.auth.uid))throw publicError('unauthenticated');
  if(request.app===undefined||request.app===null)throw publicError('failed-precondition');
  const data=request.data;
  if(!data||typeof data!=='object'||Array.isArray(data)||
     Object.keys(data).length!==1||!valid(data.salonId))throw publicError('invalid-argument');
  const snap=await db.collection('salons').doc(data.salonId).get();
  if(!snap.exists||snap.data().giftManagerUid!==request.auth.uid||
     snap.data().giftsEnabled!==true)throw publicError('permission-denied');
  return {allowed:true};
 }
 // V104: manager-only, read-only diagnostic. No recipient identifiers or banking data.
 async function salonGiftRecoveryStatus(request){
  const {uid,bookingId}=check(request,['bookingId']);
  return db.runTransaction(async tx=>{
   const giftSnap=await tx.get(giftRef(bookingId));
   if(!giftSnap.exists)throw publicError('not-found');
   const gift=giftSnap.data();
   if(gift.bookingId!==bookingId||!valid(gift.salonId)||gift.salonManagerUid!==uid)
    throw publicError('permission-denied');
   // Check current ownership and that the salon still permits gifts.
   const salonSnap=await tx.get(db.collection('salons').doc(gift.salonId));
   if(!salonSnap.exists||salonSnap.data().giftManagerUid!==uid||salonSnap.data().giftsEnabled!==true)
    throw publicError('permission-denied');
   const allowedStatuses=new Set(['requested','awaiting_recipient','recipient_accepted','declined','reschedule_requested','awaiting_transfer','transfer_reported','paid']);
   if(!allowedStatuses.has(gift.workflowStatus)||!Number.isSafeInteger(gift.revision)||gift.revision<0)
    throw publicError('failed-precondition');
   return {bookingId,workflowStatus:gift.workflowStatus,revision:gift.revision,
    requiresManualReview:true};
  });
 }
 async function salonGiftAction(request){
  const {uid,bookingId,data}=check(request,['bookingId','action']);
  const actions={preapprove:{from:'requested',kind:'approval',event:'salon_preapprove',status:'pending'},confirmBooking:{from:'recipient_accepted',kind:'approval',event:'salon_confirm',status:'confirmed'},confirmPayment:{from:'transfer_reported',kind:'payment',event:'salon_confirm',status:'confirmed'},rejectPayment:{from:'transfer_reported',kind:'payment',event:'salon_reject',status:'confirmed'}};
  if(!Object.hasOwn(actions,data.action))throw publicError('invalid-argument');
  const rule=actions[data.action];
  return db.runTransaction(async tx=>{
   const ref=giftRef(bookingId),snap=await tx.get(ref);
   if(!snap.exists)throw publicError('not-found');
   const gift=snap.data();
   if(gift.bookingId!==bookingId||!valid(gift.salonId)||gift.salonManagerUid!==uid)throw publicError('permission-denied');
   // Revalidate current salon ownership, not only a potentially stale gift field.
   const salonSnap=await tx.get(db.collection('salons').doc(gift.salonId));
   if(!salonSnap.exists||salonSnap.data().giftManagerUid!==uid||salonSnap.data().giftsEnabled!==true)throw publicError('permission-denied');
   const viewRef=await checkedProjection(tx,gift,bookingId);
   if(gift.workflowStatus!==rule.from)throw publicError('failed-precondition');
   let next;
   try{
    next=rule.kind==='approval'?transitionGift({gift,action:rule.event,actorUid:uid,now:clock()}):updatePayment({gift,action:rule.event,actorUid:uid,expectedRevision:gift.revision,now:clock()});
   }catch{throw publicError('failed-precondition');}
   const patch={workflowStatus:next.workflowStatus,revision:next.revision,updatedAt:next.updatedAt};
   if(rule.kind==='payment'){
    if(data.action==='confirmPayment')patch.paymentConfirmedAt=next.paymentConfirmedAt;
    else {patch.transferReportedAt=null;patch.paymentRejectedAt=next.paymentRejectedAt;}
   }
   tx.update(ref,patch);
   tx.update(viewRef,{status:rule.status,revision:next.revision});
   tx.create(ref.collection('audit').doc(),{action:data.action,actorUid:uid,revision:next.revision,at:next.updatedAt});
   return {status:next.workflowStatus};
  });
 }
 async function senderGiftBankDetails(request){
  const {uid,bookingId}=check(request,['bookingId']);
  // Atomic reads avoid returning banking data based on an obsolete approval/salon state.
  return db.runTransaction(async tx=>{
   const snap=await tx.get(giftRef(bookingId));
   if(!snap.exists)throw publicError('not-found');
   const gift=snap.data();
   if(gift.bookingId!==bookingId||gift.senderUid!==uid||!valid(gift.salonId))throw publicError('permission-denied');
   if(!['awaiting_transfer','transfer_reported','paid'].includes(gift.workflowStatus))throw publicError('failed-precondition');
   const salon=await tx.get(db.collection('salons').doc(gift.salonId));
   if(!salon.exists||salon.data().giftsEnabled!==true)throw publicError('failed-precondition');
   let result;
   try{result=senderBankView({gift,bank:salon.data().giftBankAccount,actorUid:uid});}catch{throw publicError('failed-precondition');}
   return {bankName:result.bankName,accountHolder:result.accountHolder,iban:result.iban};
  });
 }
 async function senderMarkGiftTransferred(request){
  const {uid,bookingId}=check(request,['bookingId']);
  return db.runTransaction(async tx=>{
   const ref=giftRef(bookingId),snap=await tx.get(ref);
   if(!snap.exists)throw publicError('not-found');
   const gift=snap.data();
   if(gift.bookingId!==bookingId||gift.senderUid!==uid)throw publicError('permission-denied');
   const viewRef=await checkedProjection(tx,gift,bookingId);
   let next;
   try{next=updatePayment({gift,action:'sender_report',actorUid:uid,expectedRevision:gift.revision,now:clock()});}catch{throw publicError('failed-precondition');}
   tx.update(ref,{workflowStatus:next.workflowStatus,revision:next.revision,updatedAt:next.updatedAt,transferReportedAt:next.transferReportedAt});
   tx.update(viewRef,{status:recipientStatuses[next.workflowStatus],revision:next.revision});
   tx.create(ref.collection('audit').doc(),{action:'sender_report',actorUid:uid,revision:next.revision,at:next.updatedAt});
   return {status:next.workflowStatus};
  });
 }
 async function salonGiftAmend(request){
  // Manager-only reassignment or rescheduling; all affected documents commit atomically.
  const d=request?.data;
  if(!d||typeof d!=='object'||Array.isArray(d))throw publicError('invalid-argument');
  const action=d.action;
  const keys=action==='reassignRecipient'?['bookingId','action','newRecipientUid']:['bookingId','action','appointmentAt'];
  const {uid,bookingId}=check(request,keys);
  if(!['reassignRecipient','reschedule'].includes(action))throw publicError('invalid-argument');
  if(action==='reassignRecipient'&&!valid(d.newRecipientUid))throw publicError('invalid-argument');
  if(action==='reschedule'&&(typeof d.appointmentAt!=='string'||!/^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(d.appointmentAt)||!Number.isFinite(Date.parse(d.appointmentAt))))throw publicError('invalid-argument');
  return db.runTransaction(async tx=>{
   const ref=giftRef(bookingId),snap=await tx.get(ref);
   if(!snap.exists)throw publicError('not-found');
   const gift=snap.data();
   if(gift.bookingId!==bookingId||!valid(gift.salonId)||gift.salonManagerUid!==uid||!valid(gift.recipientUid))throw publicError('permission-denied');
   const salon=await tx.get(db.collection('salons').doc(gift.salonId));
   if(!salon.exists||salon.data().giftManagerUid!==uid||salon.data().giftsEnabled!==true)throw publicError('permission-denied');
   const oldRef=recipientRef(gift.recipientUid,bookingId),oldSnap=await tx.get(oldRef);
   if(!oldSnap.exists)throw publicError('failed-precondition');
   const old=oldSnap.data();
   if(old.bookingId!==bookingId||old.salonId!==gift.salonId||old.revision!==gift.revision)throw publicError('failed-precondition');
   // Changes invalidate prior recipient approval and transfer state; no edits after payment.
   if(!['awaiting_recipient','recipient_accepted','reschedule_requested'].includes(gift.workflowStatus))throw publicError('failed-precondition');
   const nextRevision=gift.revision+1;
   if(!Number.isSafeInteger(nextRevision)||nextRevision<1)throw publicError('failed-precondition');
   let newRef=null;
   if(action==='reassignRecipient'){
    if(d.newRecipientUid===gift.recipientUid)throw publicError('failed-precondition');
    newRef=recipientRef(d.newRecipientUid,bookingId);
    const existing=await tx.get(newRef);
    if(existing.exists)throw publicError('failed-precondition');
   }
   let bookingRef=null;
   if(action==='reschedule'){
    bookingRef=db.collection('bookings').doc(bookingId);
    const bookingSnap=await tx.get(bookingRef);
    if(!bookingSnap.exists||bookingSnap.data().salonId!==gift.salonId)throw publicError('failed-precondition');
   }
   const patch={revision:nextRevision,workflowStatus:'awaiting_recipient',updatedAt:clock()};
   if(action==='reassignRecipient')patch.recipientUid=d.newRecipientUid;
   tx.update(ref,patch);
   if(action==='reassignRecipient'){
    tx.delete(oldRef);
    tx.create(newRef,{bookingId,salonId:gift.salonId,senderName:old.senderName,salonName:old.salonName,serviceNames:old.serviceNames,status:'pending',appointmentAt:old.appointmentAt??null,revision:nextRevision});
   }else{
    tx.update(oldRef,{appointmentAt:d.appointmentAt,status:'pending',revision:nextRevision});
    // Keep canonical booking appointment in sync with recipient projection.
    tx.update(bookingRef,{appointmentAt:d.appointmentAt});
   }
   // A revision-bound, recipient-specific outbox item is committed with the amendment.
   // The dispatcher checks the LIVE gift before sending; no sensitive data in payload.
   const eventId=`gift_amended_${nextRevision}`;
   tx.create(ref.collection('notificationOutbox').doc(eventId),{
    eventId,bookingId,salonId:gift.salonId,recipientUid:action==='reassignRecipient'?d.newRecipientUid:gift.recipientUid,
    revision:nextRevision,type:action==='reassignRecipient'?'gift.recipient.changed':'gift.appointment.changed',
    status:'pending',createdAt:patch.updatedAt
   });
   tx.create(ref.collection('audit').doc(),{action,actorUid:uid,revision:nextRevision,at:patch.updatedAt});
   return {status:'awaiting_recipient',revision:nextRevision};
  });
 }
 return Object.freeze({recipientGiftView,recipientGiftAction,recipientGiftActionReceipt,salonGiftRecoveryStatus,salonGiftManagerAccess,senderGiftBankDetails,senderMarkGiftTransferred,salonGiftAction,salonGiftAmend});
}
module.exports={createGiftCallables};
