'use strict';
// Customer-owned cancellation; one transaction, no salon decision or refund.
const {ledgerPath,dayKey}=require('./booking-ledger-v147.cjs');
const {summarizeGroup}=require('./booking-group-summary-v161.cjs');
const {transition}=require('./booking-domain.cjs');
const valid=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,100}$/.test(x);
const revision=x=>Number.isSafeInteger(x)&&x>=0&&x<Number.MAX_SAFE_INTEGER;
const cancellable=b=>['pending','confirmed','skipped'].includes(b.state);
const fail=code=>{throw Object.assign(new Error(code),{code});};
function input(request,preview){
 const uid=request?.auth?.uid,d=request?.data;
 if(!valid(uid))fail('unauthenticated');
 if(!request?.app)fail('failed-precondition');
 const fields=preview?['salonId','bookingId']:['salonId','bookingId','scope','expectedRevision','expectedRevisions'];
 if(!d||typeof d!=='object'||Array.isArray(d)||Object.keys(d).some(k=>!fields.includes(k))||!valid(d.salonId)||!valid(d.bookingId))fail('invalid-argument');
 if(!preview&&(!['booking','group'].includes(d.scope)||!revision(d.expectedRevision)))fail('invalid-argument');
 if(!preview&&d.scope==='booking'&&Object.hasOwn(d,'expectedRevisions'))fail('invalid-argument');
 if(!preview&&d.scope==='group'){
  const r=d.expectedRevisions;
  if(!r||typeof r!=='object'||Array.isArray(r)||Object.keys(r).length<2||Object.keys(r).length>8||Object.entries(r).some(([id,v])=>!valid(id)||!revision(v)))fail('invalid-argument');
 }
 return {uid,d};
}
async function loadOwned({db,tx,uid,d}){
 const ref=db.doc(`salons/${d.salonId}/bookings/${d.bookingId}`),snap=await tx.get(ref);
 if(!snap.exists)fail('not-found');
 const b=snap.data();
 if(b.id!==d.bookingId||b.salonId!==d.salonId||b.customerUid!==uid)fail('permission-denied');
 if(!revision(b.revision))fail('failed-precondition');
 if(b.groupId==null)return {anchor:b,members:[{ref,b}],groupRef:null};
 if(!valid(b.groupId))fail('failed-precondition');
 const groupRef=db.doc(`salons/${d.salonId}/bookingGroups/${b.groupId}`),groupSnap=await tx.get(groupRef);
 if(!groupSnap.exists)fail('failed-precondition');
 const group=groupSnap.data(),ids=group.bookingIds;
 if(group.salonId!==d.salonId||group.customerUid!==uid)fail('permission-denied');
 if(!Array.isArray(ids)||ids.length<2||ids.length>8||ids.some(id=>!valid(id))||new Set(ids).size!==ids.length||!ids.includes(b.id))fail('failed-precondition');
 const members=[];
 for(const id of ids){
  const memberRef=id===b.id?ref:db.doc(`salons/${d.salonId}/bookings/${id}`);
  const s=id===b.id?snap:await tx.get(memberRef);
  if(!s.exists)fail('failed-precondition');
  const item=s.data();
  if(item.id!==id||item.salonId!==d.salonId||item.customerUid!==uid||item.groupId!==b.groupId||!revision(item.revision))fail('failed-precondition');
  members.push({ref:memberRef,b:item});
 }
 return {anchor:b,members,groupRef};
}
function createCustomerCancellation({db,now=Date.now}){
 if(!db?.doc||!db?.runTransaction)throw Error('invalid firestore');
 const run=preview=>async request=>{
  try{
   const {uid,d}=input(request,preview);
   return await db.runTransaction(async tx=>{
    const {anchor,members,groupRef}=await loadOwned({db,tx,uid,d});
    if(preview)return {ok:true,group:!!groupRef,bookings:members.map(({b})=>({id:b.id,revision:b.revision,state:b.state,serviceId:b.serviceId}))};
    if(anchor.revision!==d.expectedRevision)fail('aborted');
    if(d.scope==='group'){
     if(!groupRef)fail('invalid-argument');
     if(Object.keys(d.expectedRevisions).length!==members.length||members.some(({b})=>!Object.hasOwn(d.expectedRevisions,b.id)||d.expectedRevisions[b.id]!==b.revision))fail('aborted');
    }
    const targets=d.scope==='group'?members.filter(({b})=>cancellable(b)):members.filter(({b})=>b.id===d.bookingId);
    if(!targets.length||targets.some(({b})=>!cancellable(b)))fail('failed-precondition');
    const changed=new Map(targets.map(({b})=>[b.id,transition(b,'cancel',{role:'customer',verified:true})]));
    const summary=groupRef?summarizeGroup(members.map(({b})=>changed.get(b.id)||b)):null;
    if(groupRef&&!summary.ok)fail('failed-precondition');
    // Stage releases: multiple services can share a ledger. Read ALL before writing.
    const ledgers=new Map();
    for(const {b} of targets){
     if(!['direct','advance'].includes(b.kind))fail('failed-precondition');
     if(b.kind!=='advance'||b.state==='pending')continue;
     if(!valid(b.employeeId)||!Number.isSafeInteger(b.appointmentAt)||b.appointmentAt<0)fail('failed-precondition');
     const path=ledgerPath(d.salonId,b.employeeId,b.appointmentAt);
     if(!ledgers.has(path)){
      const ref=db.doc(path),snap=await tx.get(ref);
      if(!snap.exists)fail('failed-precondition');
      const ledger=snap.data();
      if(ledger.employeeId!==b.employeeId||ledger.day!==dayKey(b.appointmentAt)||!Array.isArray(ledger.reservations))fail('failed-precondition');
      ledgers.set(path,{ref,reservations:ledger.reservations});
     }
     const ledger=ledgers.get(path),matches=ledger.reservations.filter(r=>r.bookingId===b.id&&r.status!=='cancelled');
     if(matches.length!==1||matches[0].start!==b.appointmentAt)fail('failed-precondition');
     ledger.reservations=ledger.reservations.map(r=>r===matches[0]?{...r,status:'cancelled'}:r);
    }
    const at=now();
    if(!Number.isSafeInteger(at)||at<0)fail('internal');
    for(const ledger of ledgers.values())tx.update(ledger.ref,{reservations:ledger.reservations});
    for(const {ref,b} of targets){
     tx.update(ref,{state:'cancelled',revision:b.revision+1,
      cancellation:{cancelledBy:uid,cancelledAt:at},
      cancelRequest:{status:'cancelled',decidedBy:uid,decidedAt:at},
      ...(b.amendment?.status==='pending'?{amendment:{...b.amendment,status:'voided',decidedAt:at}}:{})});
    }
    if(groupRef){const {ok,...fields}=summary;tx.update(groupRef,fields);}
    return {ok:true,bookings:targets.map(({b})=>({id:b.id,state:'cancelled',revision:b.revision+1}))};
   });
  }catch(e){return {ok:false,code:['unauthenticated','failed-precondition','invalid-argument','not-found','permission-denied','aborted'].includes(e?.code)?e.code:'internal'};}
 };
 return {preview:run(true),cancel:run(false)};
}
module.exports={createCustomerCancellation};
