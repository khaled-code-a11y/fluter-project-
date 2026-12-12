'use strict';
const test=require('node:test');const assert=require('node:assert/strict');
const {createRetryScheduler}=require('./retry-scheduler.cjs');
const now=Date.parse('2026-11-15T12:00:00Z');
function setup(rows){
 const calls=[];const queries=[];
 const db={collectionGroup(name){assert.equal(name,'notificationOutbox');let status,limit,cursor;
  const query={where(field,op,val){assert.deepEqual([field,op],['status','==']);status=val;return this},orderBy(field){assert.equal(field,'__name__');return this},limit(n){limit=n;return this},startAfter(snap){cursor=snap;return this},async get(){queries.push({status,cursor:cursor?.ref.path});const filtered=rows.filter(r=>r.data().status===status).sort((a,b)=>a.ref.path.localeCompare(b.ref.path));const start=cursor?filtered.findIndex(x=>x.ref.path===cursor.ref.path)+1:0;return {docs:filtered.slice(start,start+limit)}}};return query;
 }};
 const worker=async args=>{calls.push(args);return {status:'sent'}};
 return {db,worker,calls,queries};
}
const snap=(id,status,extra={})=>({ref:{path:`salons/s/notificationOutbox/${id}`},data:()=>({status,...extra})});
test('processes pending and expired leases, skips future and active',async()=>{
 const m=setup([snap('a','pending'),snap('b','pending',{nextAttemptAt:new Date(now+1000).toISOString()}),snap('c','sending',{leaseUntil:new Date(now-1).toISOString()}),snap('d','sending',{leaseUntil:new Date(now+1000).toISOString()}),snap('e','sent')]);
 const result=await createRetryScheduler({...m,clock:()=>now})();assert.equal(result.processed,2);assert.equal(result.scanned,4);assert.deepEqual(m.calls.map(x=>x.eventPath),['salons/s/notificationOutbox/a','salons/s/notificationOutbox/c']);
});
test('paginates without repeating records',async()=>{const m=setup(Array.from({length:5},(_,i)=>snap('p'+i,'pending')));const result=await createRetryScheduler({...m,clock:()=>now,pageSize:2})();assert.equal(result.processed,5);assert.equal(new Set(m.calls.map(x=>x.eventPath)).size,5);});
test('limits dispatch work and reports truncation',async()=>{const m=setup(Array.from({length:9},(_,i)=>snap('p'+i,'pending')));const r=await createRetryScheduler({...m,clock:()=>now,maxDispatch:3})();assert.equal(r.processed,3);assert.equal(r.truncated,true);});
test('limits scan pages and reports truncation',async()=>{const m=setup(Array.from({length:8},(_,i)=>snap('p'+i,'pending',{nextAttemptAt:new Date(now+1000).toISOString()})));const r=await createRetryScheduler({...m,clock:()=>now,pageSize:2,maxPages:2})();assert.equal(r.processed,0);assert.equal(r.scanned,4);assert.equal(r.truncated,true);});
test('rejects unrelated collection group documents',async()=>{const m=setup([{ref:{path:'other/a/notificationOutbox/evil'},data:()=>({status:'pending'})},snap('good','pending')]);const r=await createRetryScheduler({...m,clock:()=>now})();assert.equal(r.processed,1);assert.equal(m.calls[0].eventPath,'salons/s/notificationOutbox/good');});
test('isolates one worker failure and continues',async()=>{const m=setup([snap('a','pending'),snap('b','pending')]);const worker=async x=>{if(x.eventPath.endsWith('/a'))throw Error('secret');m.calls.push(x);return {status:'sent'}};const r=await createRetryScheduler({...m,worker,clock:()=>now})();assert.equal(r.errors,1);assert.equal(r.processed,2);assert.equal(m.calls.length,1);});
test('invalid scheduler inputs rejected',()=>{const m=setup([]);assert.throws(()=>createRetryScheduler({...m,pageSize:0}),/invalid pageSize/);assert.throws(()=>createRetryScheduler({...m,maxPages:101}),/invalid maxPages/);assert.throws(()=>createRetryScheduler({}),/invalid scheduler dependencies/);});
test('invalid clock rejected',async()=>{const m=setup([]);await assert.rejects(createRetryScheduler({...m,clock:()=>NaN})(),/invalid clock/);});
test('worker ids differ per dispatch',async()=>{const m=setup([snap('a','pending'),snap('b','pending')]);await createRetryScheduler({...m,clock:()=>now})();assert.equal(new Set(m.calls.map(x=>x.workerId)).size,2);});
