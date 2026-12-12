'use strict';
const test=require('node:test');const assert=require('node:assert/strict');
const {makeBookingFirestore}=require('./booking-firestore.cjs');
function fixture({role='reception',active=true,state='pending',revision=0,counter=3,kind='direct'}={}){
 const records=new Map([
 ['salons/s1/staff/u1',{active,role}],
 ['salons/s1/bookings/b1',{id:'b1',salonId:'s1',serviceId:'hair',kind,requestedAt:1,appointmentAt:kind==='advance'?2:null,state,number:state==='pending'?null:3,revision}],
 ['salons/s1/queueCounters/hair',{lastNumber:counter}]
 ]);
 let writes=0;
 const db={doc:path=>({path}),runTransaction:async fn=>{
  const pending=[];
  const tx={get:async ref=>({exists:records.has(ref.path),data:()=>({...records.get(ref.path)})}),set:(ref,data)=>pending.push([ref.path,data]),update:(ref,data)=>pending.push([ref.path,data])};
  const result=await fn(tx);for(const [path,data] of pending){records.set(path,{...records.get(path),...data});writes++;}return result;
 }};
 return {records,get writes(){return writes},api:makeBookingFirestore({db})};
}
const args={salonId:'s1',bookingId:'b1',uid:'u1',action:'approve',expectedRevision:0};
test('approves and atomically increments service counter',async()=>{const f=fixture();const r=await f.api.salonAction(args);assert.equal(r.number,4);assert.equal(f.records.get('salons/s1/queueCounters/hair').lastNumber,4);assert.equal(f.records.get('salons/s1/bookings/b1').revision,1);});
test('rejects inactive staff without writing',async()=>{const f=fixture({active:false});await assert.rejects(f.api.salonAction(args),/unauthorized/);assert.equal(f.writes,0);});
test('rejects unprivileged staff',async()=>{const f=fixture({role:'customer'});await assert.rejects(f.api.salonAction(args),/unauthorized/);});
test('rejects stale revision',async()=>{const f=fixture({revision:1});await assert.rejects(f.api.salonAction(args),/stale/);assert.equal(f.writes,0);});
test('rejects invalid path identifiers',async()=>{const f=fixture();await assert.rejects(f.api.salonAction({...args,salonId:'../other'}),/invalid/);});
test('rejects duplicate approval',async()=>{const f=fixture();await f.api.salonAction(args);await assert.rejects(f.api.salonAction(args),/stale/);assert.equal(f.records.get('salons/s1/queueCounters/hair').lastNumber,4);});
test('advance approval does not allocate queue number',async()=>{const f=fixture({kind:'advance'});const r=await f.api.salonAction(args);assert.equal(r.number,null);assert.equal(f.records.get('salons/s1/queueCounters/hair').lastNumber,3);});
test('reject action does not allocate number',async()=>{const f=fixture();const r=await f.api.salonAction({...args,action:'reject'});assert.equal(r.state,'rejected');assert.equal(f.records.get('salons/s1/queueCounters/hair').lastNumber,3);});
test('invalid counter fails closed',async()=>{const f=fixture({counter:-1});await assert.rejects(f.api.salonAction(args),/counter/);assert.equal(f.writes,0);});
