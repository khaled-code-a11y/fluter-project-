'use strict';
// Execute via: firebase emulators:exec --only firestore,auth,functions 'node --test booking-emulator-v137.test.cjs'
const test=require('node:test');
const assert=require('node:assert/strict');
const {randomUUID}=require('node:crypto');
const {makeBookingCallableV135}=require('./functions/booking-callable-v135.cjs');
const enabled=Boolean(process.env.FIRESTORE_EMULATOR_HOST);
const integration=test;
integration('V137: real Firestore transaction, authorization, replay and tenant isolation', {skip:!enabled?'Firestore emulator not running':false},async()=>{
 const admin=require('./functions/node_modules/firebase-admin');
 const app=admin.initializeApp({projectId:process.env.GCLOUD_PROJECT||'demo-sayh-v137'},`v137-${randomUUID()}`);
 const db=app.firestore();
 const id=randomUUID().replace(/-/g,'').slice(0,20);
 const salon=`s${id}`, other=`o${id}`, booking=`b${id}`, uid=`u${id}`;
 const refs=[`salons/${salon}/staff/${uid}`,`salons/${salon}/bookings/${booking}`,`salons/${salon}/queueCounters/hair`,`salons/${other}/bookings/${booking}`];
 try{
  await db.doc(refs[0]).set({active:true,role:'reception'});
  await db.doc(refs[1]).set({id:booking,salonId:salon,serviceId:'hair',kind:'direct',requestedAt:1,appointmentAt:null,state:'pending',number:null,revision:0});
  await db.doc(refs[2]).set({lastNumber:5});
  await db.doc(refs[3]).set({id:booking,salonId:other,serviceId:'hair',kind:'direct',requestedAt:1,appointmentAt:null,state:'pending',number:null,revision:0});
  const action=makeBookingCallableV135({db,requireAppCheck:true});
  const request=(salonId,uidValue,rev=0)=>({auth:{uid:uidValue},app:{appId:'emulator-test'},data:{salonId,bookingId:booking,action:'approve',expectedRevision:rev}});
  assert.equal((await action(request(salon,'intruder'))).code,'permission-denied');
  assert.equal((await action(request(other,uid))).code,'permission-denied');
  assert.equal((await action({...request(salon,uid),app:null})).code,'failed-precondition');
  const [a,b]=await Promise.all([action(request(salon,uid)),action(request(salon,uid))]);
  assert.deepEqual([a.ok,b.ok].sort(),[false,true]);
  assert.equal((await db.doc(refs[2]).get()).data().lastNumber,6);
  assert.equal((await db.doc(refs[1]).get()).data().revision,1);
  assert.equal((await db.doc(refs[3]).get()).data().revision,0);
  assert.equal((await action(request(salon,uid))).code,'aborted');
  await db.doc(refs[0]).update({active:false});
  assert.equal((await action(request(salon,uid,1))).code,'permission-denied');
 }finally{await Promise.all(refs.map(p=>db.doc(p).delete().catch(()=>{})));await app.delete();}
});
