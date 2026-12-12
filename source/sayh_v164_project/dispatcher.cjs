'use strict';
const {publicNotification}=require('./outbox.cjs');
const {withDue}=require('./indexed-due.cjs');
const MAX_ATTEMPTS=5;
const LEASE_MS=60000;
const RETRY_BASE_MS=30000;
function retryDelay(attempts){return Math.min(3600000,RETRY_BASE_MS*2**Math.max(0,attempts-1));}
function eligible(doc,now){return !!doc && ((doc.status==='pending' && (!doc.nextAttemptAt || Date.parse(doc.nextAttemptAt)<=now)) || (doc.status==='sending' && Date.parse(doc.leaseUntil)<=now));}
function claim(doc,now,workerId){
 if(!eligible(doc,now))return null;
 if(!/^[a-zA-Z0-9_-]{1,80}$/.test(workerId))throw Error('invalid worker');
 const attempts=(doc.attempts||0)+1;
 if(attempts>MAX_ATTEMPTS)return withDue({...doc,status:'failed',lastError:'retry limit',leaseUntil:null});
 return withDue({...doc,status:'sending',attempts,leaseOwner:workerId,leaseUntil:new Date(now+LEASE_MS).toISOString()});
}
function settle(doc,workerId,now,result){
 if(doc.status!=='sending'||doc.leaseOwner!==workerId)throw Error('stale worker');
 if(result.ok)return withDue({...doc,status:'sent',sentAt:new Date(now).toISOString(),leaseUntil:null,leaseOwner:null,lastError:null});
 const permanent=!!result.permanent || doc.attempts>=MAX_ATTEMPTS;
 return withDue({...doc,status:permanent?'failed':'pending',nextAttemptAt:permanent?null:new Date(now+retryDelay(doc.attempts)).toISOString(),leaseUntil:null,leaseOwner:null,lastError:String(result.code||'delivery_failed').slice(0,80)});
}
// Adapter must atomically claim via Firestore transaction and CAS-settle by leaseOwner.
// Device token lookup must be server-only; do not log tokens, names, phones, or bank details.
async function dispatchOne({store,sender,eventPath,workerId,now=Date.now()}){
 const claimed=await store.claim(eventPath,now,workerId,claim);
 if(!claimed||claimed.status!=='sending')return {status:claimed?.status||'skipped'};
 let result;
 try{
  const token=await store.getPrivateToken(claimed.recipientUid);
  if(!token)result={ok:false,permanent:true,code:'no_device_token'};
  else {
   const payload=publicNotification({...claimed,status:'pending'});
   const sendResult=await sender.send({token,notification:{title:payload.title,body:payload.body},data:{bookingId:String(payload.data.bookingId),proposalId:String(payload.data.proposalId),eventId:claimed.eventId}});
   result={ok:true,messageId:sendResult?.messageId};
  }
 }catch(err){result={ok:false,permanent:err?.code==='messaging/registration-token-not-registered',code:err?.code||'send_failed'};}
 const updated=await store.settle(eventPath,workerId,Date.now(),result,settle);
 return {status:updated.status};
}
module.exports={MAX_ATTEMPTS,LEASE_MS,retryDelay,eligible,claim,settle,dispatchOne};
