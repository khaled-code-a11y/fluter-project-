'use strict';
const test=require('node:test');const assert=require('node:assert/strict');
const {createNotificationWorker,createOutboxTrigger}=require('./worker.cjs');
const {createRetryScheduler}=require('./retry-scheduler.cjs');
const {validPath}=require('./firestore-store.cjs');
const {probe}=require('./emulator-readiness.cjs');
test('worker and trigger integrate using validated outbox path',async()=>{
 const calls=[];const trigger=createOutboxTrigger(async input=>{calls.push(input);return {status:'sent'}});
 const event={id:'event-001',data:{ref:{path:'salons/salon1/notificationOutbox/event_1'}}};
 assert.deepEqual(await trigger(event),{status:'sent'});assert.equal(calls.length,1);assert.equal(calls[0].eventPath,event.data.ref.path);
 assert.match(calls[0].workerId,/^trigger_[a-f0-9]{48}$/);
});
test('trigger uses stable id for duplicate delivery',async()=>{
 const calls=[];const trigger=createOutboxTrigger(async x=>{calls.push(x)});
 const event={id:'same',data:{ref:{path:'salons/s/notificationOutbox/e'}}};await trigger(event);await trigger(event);
 assert.equal(calls[0].workerId,calls[1].workerId);
});
test('trigger refuses invalid event path and missing event id',async()=>{
 const trigger=createOutboxTrigger(async()=>{});
 await assert.rejects(trigger({id:'ok',data:{ref:{path:'privateDeviceTokens/u'}}}),/invalid event path/);
 await assert.rejects(trigger({data:{ref:{path:'salons/s/notificationOutbox/e'}}}),/invalid trigger event/);
});
test('scheduler and trigger share exact tenant path contract',async()=>{
 const path='salons/s/notificationOutbox/e';assert.equal(validPath(path),path);
 const calls=[];const snap={ref:{path},data:()=>({status:'pending'})};
 const db={collectionGroup:()=>({where(){return this},orderBy(){return this},limit(){return this},async get(){return {docs:[snap]}}})};
 const scheduler=createRetryScheduler({db,worker:async x=>{calls.push(x);return {status:'sent'}},clock:()=>100});
 const result=await scheduler();assert.equal(result.processed,1);assert.equal(calls[0].eventPath,path);
});
test('emulator readiness probe never claims tests were run',()=>{const p=probe();assert.equal(p.officialEmulatorTested,false);assert.equal(typeof p.readyToRun,'boolean')});
test('worker refuses missing privileged dependencies',()=>{assert.throws(()=>createNotificationWorker({}),/invalid server dependencies/)});
