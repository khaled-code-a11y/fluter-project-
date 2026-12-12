'use strict';
// Privileged, resumable migration helper. DRY RUN by default. Never invoke from client.
const {dueAtMs}=require('./indexed-due.cjs');
const {validPath}=require('./firestore-store.cjs');
function validRecord(path,doc){
 try{validPath(path)}catch{return false}
 const m=/^salons\/([^/]+)\/notificationOutbox\/([^/]+)$/.exec(path);
 return !!m && doc && doc.salonId===m[1] && doc.eventId===m[2] &&
  ['pending','sending','sent','failed'].includes(doc.status);
}
function computePatch(path,doc){
 if(!validRecord(path,doc))return {reason:'invalid_record'};
 const due=dueAtMs(doc);
 if(['pending','sending'].includes(doc.status) && !Number.isSafeInteger(due))return {reason:'invalid_timestamp'};
 const target=Number.isSafeInteger(due)?due:null;
 if(doc.dueAtMs===target)return {reason:'unchanged'};
 return {patch:{dueAtMs:target}};
}
function createBackfill({db,pageSize=100,dryRun=true,maxPages=100}){
 if(!db||typeof db.collectionGroup!=='function'||typeof db.runTransaction!=='function'||typeof db.doc!=='function')throw Error('invalid db');
 if(!Number.isSafeInteger(pageSize)||pageSize<1||pageSize>500)throw Error('invalid page size');
 if(!Number.isSafeInteger(maxPages)||maxPages<1||maxPages>10000)throw Error('invalid max pages');
 if(typeof dryRun!=='boolean')throw Error('invalid dryRun');
 return async function run(){
  const result={dryRun,pages:0,scanned:0,eligible:0,updated:0,unchanged:0,invalid:0,conflicts:0,errors:0,truncated:false,lastPath:null};
  let cursor=null;
  for(let p=0;p<maxPages;p++){
   let q=db.collectionGroup('notificationOutbox').orderBy('__name__').limit(pageSize);
   if(cursor)q=q.startAfter(cursor);
   const page=await q.get();
   if(!Array.isArray(page?.docs))throw Error('invalid page');
   if(!page.docs.length)return result;
   result.pages++;
   for(const snap of page.docs){
    const path=snap.ref?.path;
    result.scanned++;result.lastPath=path||null;
    const decision=computePatch(path,snap.data());
    if(decision.reason==='unchanged'){result.unchanged++;continue}
    if(decision.reason){result.invalid++;continue}
    result.eligible++;
    if(dryRun)continue;
    try{
     const outcome=await db.runTransaction(async tx=>{
      const ref=db.doc(path);const fresh=await tx.get(ref);
      if(!fresh.exists)return 'conflict';
      const latest=computePatch(path,fresh.data());
      if(latest.reason==='unchanged')return 'unchanged';
      if(latest.reason)return 'conflict';
      // A changed record is recalculated inside the transaction, not overwritten with stale scan values.
      tx.update(ref,latest.patch);
      return 'updated';
     });
     if(outcome==='updated')result.updated++;
     else if(outcome==='unchanged')result.unchanged++;
     else result.conflicts++;
    }catch{result.errors++}
   }
   cursor=page.docs.at(-1);
   if(page.docs.length<pageSize)return result;
  }
  result.truncated=true;return result;
 };
}
module.exports={validRecord,computePatch,createBackfill};
