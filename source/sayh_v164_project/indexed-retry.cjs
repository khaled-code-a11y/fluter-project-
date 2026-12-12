'use strict';
// New production candidate. Requires dueAtMs backfill and Firestore collection-group index.
const {randomUUID}=require('node:crypto');
const {validPath}=require('./firestore-store.cjs');
const {eligible}=require('./dispatcher.cjs');
const {dueAtMs,withDue}=require('./indexed-due.cjs');
function createIndexedRetry({db,worker,clock=Date.now,batchSize=50}){
 if(!db||typeof db.collectionGroup!=='function'||typeof worker!=='function'||typeof clock!=='function')throw Error('invalid dependencies');
 if(!Number.isSafeInteger(batchSize)||batchSize<1||batchSize>500)throw Error('invalid batch size');
 return async function run(){
  const now=clock();if(!Number.isFinite(now))throw Error('invalid clock');
  const query=db.collectionGroup('notificationOutbox').where('dueAtMs','<=',now).orderBy('dueAtMs').limit(batchSize);
  const result=await query.get();if(!Array.isArray(result?.docs))throw Error('invalid query result');
  const stats={scanned:0,processed:0,errors:0,truncated:result.docs.length===batchSize};
  const runId=randomUUID().replaceAll('-','').slice(0,20);
  for(const snap of result.docs){
   stats.scanned++;
   try{validPath(snap.ref?.path);}catch{continue;}
   const doc=snap.data();
   if(!doc||!['pending','sending'].includes(doc.status)||!eligible(doc,now))continue;
   // Reject inconsistent stale dueAtMs; migration must backfill and all writes maintain this field.
   if(dueAtMs(doc)!==doc.dueAtMs)continue;
   try{await worker({eventPath:snap.ref.path,workerId:`retry_${runId}_${stats.scanned}`});}
   catch{stats.errors++;}
   stats.processed++;
  }
  return stats;
 };
}
module.exports={dueAtMs,withDue,createIndexedRetry};
