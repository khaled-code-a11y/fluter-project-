'use strict';
// Bounded collection-group sweep; the V77 dispatcher owns the atomic lease.
const LIMIT=40;
function createGiftNotificationRetrySweep({db,dispatch,clock=()=>Date.now(),limit=LIMIT}){
 if(!db?.collectionGroup||typeof dispatch!=='function')throw Error('dependencies required');
 if(!Number.isInteger(limit)||limit<1||limit>100)throw Error('invalid limit');
 return async function sweep(){
  const now=clock();
  const scans=[
   db.collectionGroup('notificationOutbox').where('status','==','retry').where('nextAttemptAt','<=',now).limit(limit),
   db.collectionGroup('notificationOutbox').where('status','==','sending').where('leaseUntil','<=',now).limit(limit)
  ];
  const results=await Promise.all(scans.map(q=>q.get()));
  const seen=new Set(),out={scanned:0,dispatched:0,failed:0};
  for(const snapshot of results){
   for(const doc of snapshot.docs){
    if(seen.has(doc.ref.path))continue;
    seen.add(doc.ref.path);out.scanned++;
    // Path is gifts/{bookingId}/notificationOutbox/{eventId}; never accept other parents.
    const parts=doc.ref.path.split('/');
    if(parts.length!==4||parts[0]!=='gifts'||parts[2]!=='notificationOutbox')continue;
    try{await dispatch({bookingId:parts[1],eventId:parts[3]});out.dispatched++;}
    catch(_){out.failed++;} // Leave lease/retry state for next sweep; no sensitive logs.
   }
  }
  return out;
 };
}
module.exports={createGiftNotificationRetrySweep,LIMIT};
