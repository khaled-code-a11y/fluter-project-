'use strict';
// Pure lease fencing: claim attempt is a monotonic fencing token, even if a worker ID is reused.
const {claim,settle}=require('./dispatcher.cjs');
function claimFenced(doc,now,workerId){
 const next=claim(doc,now,workerId);
 if(!next)return null;
 if(next.status!=='sending')return next;
 return {...next,leaseEpoch:(doc.leaseEpoch||0)+1};
}
function settleFenced(doc,{workerId,leaseEpoch,now,result}){
 if(!Number.isSafeInteger(leaseEpoch)||leaseEpoch<1||doc.leaseEpoch!==leaseEpoch)throw Error('stale lease epoch');
 if(!Number.isFinite(now)||Date.parse(doc.leaseUntil)<=now)throw Error('lease expired');
 if(!result||typeof result.ok!=='boolean')throw Error('invalid result');
 return settle(doc,workerId,now,result);
}
module.exports={claimFenced,settleFenced};
