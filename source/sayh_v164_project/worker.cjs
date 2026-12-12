'use strict';
// Server-only wiring. Pass firebase-admin Firestore and messaging instances from a trusted runtime.
const {createFencedStore,dispatchFenced}=require('./firestore-fenced.cjs');
const {validPath}=require('./firestore-store.cjs');
const UID=/^[A-Za-z0-9_-]{1,128}$/;
function createNotificationWorker({db,messaging,clock=Date.now}){
 if(!db||typeof db.doc!=='function'||typeof db.runTransaction!=='function'||!messaging||typeof messaging.send!=='function'||typeof clock!=='function')throw Error('invalid server dependencies');
 const store=createFencedStore({db,lookupToken:async uid=>{
  if(!UID.test(uid))throw Error('invalid recipient');
  // Tokens live outside salon documents; only privileged backend reads this path.
  const snap=await db.doc(`privateDeviceTokens/${uid}`).get();
  if(!snap.exists)return null;
  const value=snap.data();
  return value?.enabled===true && typeof value.token==='string' && value.token.length>0 ? value.token:null;
 }});
 return async function processEvent({eventPath,workerId}){
  validPath(eventPath);
  if(typeof workerId!=='string'||!/^[A-Za-z0-9_-]{1,80}$/.test(workerId))throw Error('invalid worker');
  return dispatchFenced({store,sender:messaging,eventPath,workerId,now:clock(),clock});
 };
}
// Safe handler for Firestore onDocumentCreated trigger. Do not expose as a public HTTP endpoint.
function createOutboxTrigger(worker){
 if(typeof worker!=='function')throw Error('invalid worker');
 return async function onOutboxCreated(event){
  const path=event?.data?.ref?.path;
  validPath(path);
  // Each invocation has a distinct stable worker ID; fence epoch also protects reused IDs.
  const id=event?.id;
  if(typeof id!=='string'||!id.length)throw Error('invalid trigger event');
  const workerId='trigger_'+require('node:crypto').createHash('sha256').update(id).digest('hex').slice(0,48);
  return worker({eventPath:path,workerId});
 };
}
module.exports={createNotificationWorker,createOutboxTrigger};
