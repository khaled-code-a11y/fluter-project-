'use strict';
const test=require('node:test');const assert=require('node:assert/strict');
const {createNotificationWorker,createOutboxTrigger}=require('./worker.cjs');
function mock({token='secret-token',enabled=true,eventStatus='pending',type='appointment.change.proposed'}={}){
 let doc={eventId:'p_appointment_change_proposed',salonId:'s',bookingId:'b',proposalId:'p',recipientUid:'u',type,status:eventStatus,attempts:0};
 let sends=[];let now=1000000;
 const eventPath='salons/s/notificationOutbox/p_appointment_change_proposed';
 const db={doc(path){return {path,async get(){return path==='privateDeviceTokens/u'?{exists:true,data:()=>({token,enabled})}:{exists:true,data:()=>({...doc})}}}},async runTransaction(fn){return fn({get:async ref=>({exists:true,data:()=>({...doc})}),update:(ref,next)=>{assert.equal(ref.path,eventPath);doc={...next}}})}};
 const messaging={send:async payload=>{sends.push(payload);return 'message-id'}};
 return {db,messaging,eventPath,sends,getDoc:()=>doc,clock:()=>now,advance:ms=>{now+=ms}};
}
test('worker sends only generic notification with private token lookup',async()=>{
 const m=mock();const worker=createNotificationWorker(m);
 assert.deepEqual(await worker({eventPath:m.eventPath,workerId:'w'}),{status:'sent'});
 assert.equal(m.sends.length,1);assert.equal(m.sends[0].token,'secret-token');
 assert.deepEqual(Object.keys(m.sends[0].data).sort(),['bookingId','eventId','proposalId']);
 assert.equal(JSON.stringify(m.sends[0]).includes('iban'),false);
 assert.equal(m.getDoc().status,'sent');
});
test('missing token fails permanently without sending',async()=>{
 const m=mock({enabled:false});await createNotificationWorker(m)({eventPath:m.eventPath,workerId:'w'});
 assert.equal(m.sends.length,0);assert.equal(m.getDoc().status,'failed');
});
test('duplicate trigger after success does not send again',async()=>{
 const m=mock();const worker=createNotificationWorker(m);const trigger=createOutboxTrigger(worker);
 const event={id:'event123',data:{ref:{path:m.eventPath}}};
 await trigger(event);await trigger(event);assert.equal(m.sends.length,1);
});
test('reject invalid event path before db access',async()=>{
 const m=mock();await assert.rejects(createNotificationWorker(m)({eventPath:'privateDeviceTokens/u',workerId:'w'}),/invalid event path/);
});
test('reject invalid worker identity',async()=>{
 const m=mock();await assert.rejects(createNotificationWorker(m)({eventPath:m.eventPath,workerId:'bad/worker'}),/invalid worker/);
});
test('reject missing trigger identity',async()=>{
 const m=mock();await assert.rejects(createOutboxTrigger(createNotificationWorker(m))({data:{ref:{path:m.eventPath}}}),/invalid trigger event/);
});
test('reject invalid server dependencies',()=>assert.throws(()=>createNotificationWorker({}),/invalid server dependencies/));
