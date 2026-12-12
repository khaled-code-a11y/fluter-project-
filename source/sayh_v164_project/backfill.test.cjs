'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {computePatch,createBackfill}=require('./backfill.cjs');
const base='2026-11-15T12:00:00.000Z';
const path=id=>`salons/s/notificationOutbox/${id}`;
const doc=(id,extra={})=>({salonId:'s',eventId:id,status:'pending',createdAt:base,...extra});
function fake(initial){
 const records=new Map(initial.map(([id,data])=>[path(id),data]));let writes=0;
 const db={doc:p=>({path:p}),collectionGroup:()=>({orderBy(k){assert.equal(k,'__name__');return this},limit(n){this.n=n;return this},startAfter(s){this.after=s.ref.path;return this},async get(){const paths=[...records.keys()].sort().filter(x=>!this.after||x>this.after).slice(0,this.n);return {docs:paths.map(p=>({ref:{path:p},data:()=>({...records.get(p)})}))}}}),async runTransaction(fn){const pending=[];const out=await fn({get:async ref=>({exists:records.has(ref.path),data:()=>({...records.get(ref.path)})}),update:(ref,patch)=>pending.push([ref.path,patch])});for(const [p,patch] of pending){records.set(p,{...records.get(p),...patch});writes++}return out}};
 return {db,records,get writes(){return writes}};
}
test('dry run counts without writes',async()=>{const f=fake([['a',doc('a')]]);const r=await createBackfill({db:f.db})();assert.equal(r.eligible,1);assert.equal(f.writes,0);assert.equal(r.dryRun,true)});
test('write mode backfills and is idempotent',async()=>{const f=fake([['a',doc('a')]]);const run=createBackfill({db:f.db,dryRun:false});assert.equal((await run()).updated,1);assert.equal(f.records.get(path('a')).dueAtMs,Date.parse(base));assert.equal((await run()).updated,0);assert.equal(f.writes,1)});
test('paginates without skipping',async()=>{const f=fake(Array.from({length:7},(_,i)=>[String(i),doc(String(i))]));const r=await createBackfill({db:f.db,dryRun:false,pageSize:3})( );assert.equal(r.updated,7);assert.equal(r.pages,3)});
test('maxPages limits scans and reports truncation',async()=>{const f=fake(Array.from({length:7},(_,i)=>[String(i),doc(String(i))]));const r=await createBackfill({db:f.db,pageSize:2,maxPages:1})();assert.equal(r.scanned,2);assert.equal(r.truncated,true)});
test('terminal statuses get null due',()=>{assert.deepEqual(computePatch(path('a'),doc('a',{status:'sent'})),{patch:{dueAtMs:null}})});
test('sending status uses leaseUntil',()=>{assert.deepEqual(computePatch(path('a'),doc('a',{status:'sending',leaseUntil:base})),{patch:{dueAtMs:Date.parse(base)}})});
test('pending nextAttemptAt is preferred',()=>{assert.equal(computePatch(path('a'),doc('a',{nextAttemptAt:'2026-11-16T00:00:00Z'})).patch.dueAtMs,Date.parse('2026-11-16T00:00:00Z'))});
test('malformed timestamp skipped',()=>{assert.equal(computePatch(path('a'),doc('a',{createdAt:'oops'})).reason,'invalid_timestamp')});
test('tenant mismatch skipped',()=>{assert.equal(computePatch(path('a'),doc('a',{salonId:'other'})).reason,'invalid_record')});
test('malformed path skipped',()=>{assert.equal(computePatch('elsewhere/a',doc('a')).reason,'invalid_record')});
test('unchanged record skipped',()=>{assert.equal(computePatch(path('a'),doc('a',{dueAtMs:Date.parse(base)})).reason,'unchanged')});
test('invalid configuration rejected',()=>{const f=fake([]);assert.throws(()=>createBackfill({db:f.db,pageSize:0}));assert.throws(()=>createBackfill({db:f.db,maxPages:0}));assert.throws(()=>createBackfill({db:f.db,dryRun:'no'}))});
test('transaction recomputes fresh document, not stale scan',async()=>{const f=fake([['a',doc('a')]]);const orig=f.db.runTransaction;f.db.runTransaction=async fn=>{f.records.set(path('a'),doc('a',{status:'sent'}));return orig(fn)};const r=await createBackfill({db:f.db,dryRun:false})();assert.equal(r.updated,1);assert.equal(f.records.get(path('a')).dueAtMs,null)});
