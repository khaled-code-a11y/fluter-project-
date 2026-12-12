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
 async function recipientGiftView(request){
  const {uid,bookingId}=check(request,['bookingId']);
  const snap=await db.collection('giftRecipientViews').doc(uid).collection('items').doc(bookingId).get();
  if(!snap.exists)throw publicError('not-found');
  const view=snap.data();
  const allowed=['bookingId','salonId','senderName','salonName','serviceNames','status','appointmentAt'];
  if(view.bookingId!==bookingId||Object.keys(view).some(k=>!allowed.includes(k)))throw publicError('failed-precondition');
  return Object.fromEntries(allowed.filter(k=>Object.hasOwn(view,k)).map(k=>[k,view[k]]));
 }
 async function recipientGiftAction(request){
  const {uid,bookingId,data}=check(request,['bookingId','action']);
  const map={accept:'recipient_accept',decline:'recipient_decline',requestReschedule:'recipient_request_reschedule'};
  if(!Object.hasOwn(map,data.action))throw publicError('invalid-argument');
  return db.runTransaction(async tx=>{
   const ref=giftRef(bookingId),snap=await tx.get(ref);
   if(!snap.exists)throw publicError('not-found');
   const gift=snap.data();
   if(gift.bookingId!==bookingId||gift.recipientUid!==uid)throw publicError('permission-denied');
   let next;
   try{next=transitionGift({gift,action:map[data.action],actorUid:uid,now:clock()});}catch{throw publicError('failed-precondition');}
   tx.update(ref,{workflowStatus:next.workflowStatus,revision:next.revision,updatedAt:next.updatedAt});
   tx.create(ref.collection('audit').doc(),{action:map[data.action],actorUid:uid,revision:next.revision,at:next.updatedAt});
   return {status:next.workflowStatus};
  });
 }
 async function senderGiftBankDetails(request){
  const {uid,bookingId}=check(request,['bookingId']);
  const snap=await giftRef(bookingId).get();
  if(!snap.exists)throw publicError('not-found');
  const gift=snap.data();
  if(gift.bookingId!==bookingId||gift.senderUid!==uid||!valid(gift.salonId))throw publicError('permission-denied');
  if(!['awaiting_transfer','transfer_reported','paid'].includes(gift.workflowStatus))throw publicError('failed-precondition');
  const salon=await db.collection('salons').doc(gift.salonId).get();
  if(!salon.exists||salon.data().giftsEnabled!==true)throw publicError('failed-precondition');
  let result;
  try{result=senderBankView({gift,bank:salon.data().giftBankAccount,actorUid:uid});}catch{throw publicError('failed-precondition');}
  return {bankName:result.bankName,accountHolder:result.accountHolder,iban:result.iban};
 }
 async function senderMarkGiftTransferred(request){
  const {uid,bookingId}=check(request,['bookingId']);
  return db.runTransaction(async tx=>{
   const ref=giftRef(bookingId),snap=await tx.get(ref);
   if(!snap.exists)throw publicError('not-found');
   const gift=snap.data();
   if(gift.bookingId!==bookingId||gift.senderUid!==uid)throw publicError('permission-denied');
   let next;
   try{next=updatePayment({gift,action:'sender_report',actorUid:uid,expectedRevision:gift.revision,now:clock()});}catch{throw publicError('failed-precondition');}
   tx.update(ref,{workflowStatus:next.workflowStatus,revision:next.revision,updatedAt:next.updatedAt,transferReportedAt:next.transferReportedAt});
   tx.create(ref.collection('audit').doc(),{action:'sender_report',actorUid:uid,revision:next.revision,at:next.updatedAt});
   return {status:next.workflowStatus};
  });
 }
 return Object.freeze({recipientGiftView,recipientGiftAction,senderGiftBankDetails,senderMarkGiftTransferred});
}
module.exports={createGiftCallables};
