'use strict';
// Trusted scheduled Cloud Function only. Never expose as a client-callable endpoint.
const {randomUUID}=require('node:crypto');
const {eligible}=require('./dispatcher.cjs');
const {validPath}=require('./firestore-store.cjs');
function createRetryScheduler({db,worker,clock=Date.now,pageSize=100,maxPages=10,maxDispatch=50}){
 if(!db||typeof db.collectionGroup!=='function'||typeof worker!=='function'||typeof clock!=='function')throw Error('invalid scheduler dependencies');
 for(const [name,value,limit] of [['pageSize',pageSize,500],['maxPages',maxPages,100],['maxDispatch',maxDispatch,500]]){
  if(!Number.isSafeInteger(value)||value<1||value>limit)throw Error(`invalid ${name}`);
 }
 return async function runScheduledRetries(){
  const now=clock();if(!Number.isFinite(now))throw Error('invalid clock');
  const stats={scanned:0,eligible:0,processed:0,errors:0,byStatus:{},truncated:false};
  const runId=randomUUID().replaceAll('-','').slice(0,24);
  for(const status of ['pending','sending']){
   let cursor=null;
   for(let page=0;page<maxPages;page++){
    let query=db.collectionGroup('notificationOutbox').where('status','==',status).orderBy('__name__').limit(pageSize);
    if(cursor)query=query.startAfter(cursor);
    const result=await query.get();const docs=result.docs||[];
    if(!Array.isArray(docs))throw Error('invalid query result');
    for(const snap of docs){
     stats.scanned++;
     // Firestore collection-group queries may include other parent paths; enforce exact tenancy path.
     try{validPath(snap.ref?.path);}catch{continue;}
     const record=snap.data();
     if(record?.status!==status||!eligible(record,now))continue;
     stats.eligible++;
     try{
      const workerId=`retry_${runId}_${stats.processed}`;
      const outcome=await worker({eventPath:snap.ref.path,workerId});
      stats.byStatus[outcome?.status||'unknown']=(stats.byStatus[outcome?.status||'unknown']||0)+1;
     }catch{stats.errors++;} // Do not log tokens or booking details.
     stats.processed++;
     if(stats.processed>=maxDispatch){stats.truncated=true;return stats;}
    }
    if(docs.length<pageSize)break;
    cursor=docs[docs.length-1];
    if(page===maxPages-1)stats.truncated=true;
   }
  }
  return stats;
 };
}
module.exports={createRetryScheduler};
