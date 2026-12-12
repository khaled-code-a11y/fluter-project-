'use strict';
// Firebase Admin Firestore adapter; inject db, never ship Admin credentials to browser.
const {claim,settle}=require('./dispatcher.cjs');
const PATH=/^salons\/([A-Za-z0-9_-]{1,128})\/notificationOutbox\/([A-Za-z0-9_-]{1,250})$/;
function validPath(path){if(typeof path!=='string'||!PATH.test(path))throw Error('invalid event path');return path;}
function createFirestoreStore({db,lookupToken}){
 if(!db||typeof db.runTransaction!=='function'||typeof lookupToken!=='function')throw Error('invalid dependencies');
 return {
  async claim(path,now,workerId){
   const ref=db.doc(validPath(path));
   return db.runTransaction(async tx=>{
    const snap=await tx.get(ref);if(!snap.exists)return null;
    const old=snap.data();if(old.salonId!==PATH.exec(path)[1]||old.eventId!==PATH.exec(path)[2])throw Error('event identity mismatch');
    const next=claim(old,now,workerId);if(!next)return null;
    tx.update(ref,next);return next;
   });
  },
  async settle(path,workerId,now,result){
   const ref=db.doc(validPath(path));
   return db.runTransaction(async tx=>{
    const snap=await tx.get(ref);if(!snap.exists)throw Error('event missing');
    const current=snap.data();
    // A worker cannot settle after its lease has expired, even when worker IDs are reused.
    if(!Number.isFinite(Date.parse(current.leaseUntil))||Date.parse(current.leaseUntil)<=now)throw Error('lease expired');
    const next=settle(current,workerId,now,result);
    tx.update(ref,next);return next;
   });
  },
  async getPrivateToken(uid){
   if(typeof uid!=='string'||!/^[A-Za-z0-9_-]{1,128}$/.test(uid))throw Error('invalid uid');
   return lookupToken(uid);
  }
 };
}
module.exports={createFirestoreStore,validPath};
