'use strict';
// Trusted backend only: db is Firebase Admin Firestore, actorUid is verified Auth UID.
const {makeGiftRecipientView,recipientViewPath}=require('./gift-view.cjs');
const ID=/^[A-Za-z0-9_-]{1,128}$/;
function validId(x,label){if(typeof x!=='string'||!ID.test(x))throw Error(`Invalid ${label}`);return x;}
/**
 * Atomic publication of recipient-only projection. Caller supplies trusted backend
 * documents, and must authorize the workflow before invoking this function.
 * A reassignment removes the previous recipient view in the same transaction.
 * The optional expectedRevision prevents stale events overwriting newer views.
 */
async function syncGiftView({db,booking,gift,previousRecipientUid=null,expectedRevision=null}){
  if(!db||typeof db.runTransaction!=='function'||typeof db.doc!=='function')throw Error('Admin Firestore required');
  if(!booking||!gift)throw Error('Booking and gift required');
  const uid=validId(gift.recipientUid,'recipientUid');
  const bid=validId(gift.bookingId,'bookingId');
  if(previousRecipientUid!==null)validId(previousRecipientUid,'previousRecipientUid');
  const view=makeGiftRecipientView({booking,gift,recipientUid:uid});
  if(expectedRevision!==null&&(!Number.isSafeInteger(expectedRevision)||expectedRevision<0))throw Error('Invalid revision');
  const target=db.doc(recipientViewPath(uid,bid));
  const prior=previousRecipientUid&&previousRecipientUid!==uid?db.doc(recipientViewPath(previousRecipientUid,bid)):null;
  return db.runTransaction(async tx=>{
    const current=await tx.get(target);
    const existing=current.exists?current.data():null;
    if(expectedRevision!==null&&existing&&Number.isSafeInteger(existing.revision)&&existing.revision>expectedRevision)return {outcome:'stale'};
    if(prior){const old=await tx.get(prior);if(old.exists)tx.delete(prior);}
    tx.set(target,{...view,...(expectedRevision!==null?{revision:expectedRevision}:{})});
    return {outcome:'published',path:target.path};
  });
}
async function revokeGiftView({db,recipientUid,bookingId}){
  if(!db||typeof db.runTransaction!=='function'||typeof db.doc!=='function')throw Error('Admin Firestore required');
  const ref=db.doc(recipientViewPath(recipientUid,bookingId));
  return db.runTransaction(async tx=>{const snap=await tx.get(ref);if(!snap.exists)return {outcome:'absent'};tx.delete(ref);return {outcome:'revoked'};});
}
module.exports={syncGiftView,revokeGiftView};
