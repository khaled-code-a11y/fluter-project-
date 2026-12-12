'use strict';
const {validPath}=require('./firestore-store.cjs');
const {claimFenced,settleFenced}=require('./lease-guard.cjs');
function createFencedStore({db,lookupToken}){
 if(!db||typeof db.runTransaction!=='function'||typeof db.doc!=='function'||typeof lookupToken!=='function')throw Error('invalid dependencies');
 return {
  async claim(path,now,workerId){
   const ref=db.doc(validPath(path));
   return db.runTransaction(async tx=>{
    const snap=await tx.get(ref);if(!snap.exists)return null;
    const doc=snap.data();const [,salonId,eventId]=/^salons\/([^/]+)\/notificationOutbox\/([^/]+)$/.exec(path);
    if(doc.salonId!==salonId||doc.eventId!==eventId)throw Error('identity mismatch');
    const next=claimFenced(doc,now,workerId);
    if(next)tx.update(ref,next);
    return next;
   });
  },
  async settle(path,workerId,leaseEpoch,now,result){
   const ref=db.doc(validPath(path));
   return db.runTransaction(async tx=>{
    const snap=await tx.get(ref);if(!snap.exists)throw Error('event missing');
    const doc=snap.data();const next=settleFenced(doc,{workerId,leaseEpoch,now,result});
    tx.update(ref,next);return next;
   });
  },
  async getPrivateToken(uid){if(typeof uid!=='string'||!/^[A-Za-z0-9_-]{1,128}$/.test(uid))throw Error('invalid uid');return lookupToken(uid);}
 };
}
async function dispatchFenced({store,sender,eventPath,workerId,now=Date.now(),clock=Date.now}){
 const claimed=await store.claim(eventPath,now,workerId);
 if(!claimed||claimed.status!=='sending')return {status:claimed?.status||'skipped'};
 let result;
 try{
  const token=await store.getPrivateToken(claimed.recipientUid);
  if(!token)result={ok:false,permanent:true,code:'no_device_token'};
  else {
   const {publicNotification}=require('./outbox.cjs');
   const payload=publicNotification({...claimed,status:'pending'});
   await sender.send({token,notification:{title:payload.title,body:payload.body},data:{bookingId:String(payload.data.bookingId),proposalId:String(payload.data.proposalId),eventId:claimed.eventId}});
   result={ok:true};
  }
 }catch(err){result={ok:false,permanent:err?.code==='messaging/registration-token-not-registered',code:err?.code||'send_failed'};}
 try {const updated=await store.settle(eventPath,workerId,claimed.leaseEpoch,clock(),result);return {status:updated.status};}
 catch(err){if(/stale lease epoch|lease expired|stale worker/.test(err.message))return {status:'stale_result'};throw err;}
}
module.exports={createFencedStore,dispatchFenced};
