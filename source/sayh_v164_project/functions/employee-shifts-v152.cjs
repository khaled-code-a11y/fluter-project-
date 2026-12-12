'use strict';
// Provision one UTC employee/day ledger using server-authorized staff, never overwrite live reservations.
const {dayKey,ledgerPath}=require('./booking-ledger-v147.cjs');
const {interval,overlaps}=require('./booking-interval-v146.cjs');
const ID=/^[A-Za-z0-9_-]{1,100}$/;
function validWindows(windows,day){
 if(!Array.isArray(windows)||windows.length<1||windows.length>8)return false;
 const parsed=windows.map(w=>w&&interval(w.start,w.durationMinutes));
 if(parsed.some(x=>!x||dayKey(x.start)!==day||dayKey(x.end-1)!==day))return false;
 return parsed.every((x,i)=>parsed.every((y,j)=>i===j||!overlaps(x,y)));
}
function createShiftManager({db}){
 return async request=>{
  const uid=request?.auth?.uid,d=request?.data;
  if(typeof uid!=='string'||!ID.test(uid))return {ok:false,code:'unauthenticated'};
  if(!request.app)return {ok:false,code:'failed-precondition'};
  if(!d||typeof d!=='object'||Array.isArray(d)||Object.keys(d).sort().join(',')!=='day,employeeId,expectedRevision,salonId,workingWindows'||![d.salonId,d.employeeId].every(x=>typeof x==='string'&&ID.test(x))||typeof d.day!=='string'||!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(d.day)||!Number.isSafeInteger(d.expectedRevision)||d.expectedRevision<0||!validWindows(d.workingWindows,d.day))return {ok:false,code:'invalid-argument'};
  try{return await db.runTransaction(async tx=>{
   const staff=await tx.get(db.doc(`salons/${d.salonId}/staff/${uid}`));
   if(!staff.exists||staff.data().active!==true||!['owner','manager'].includes(staff.data().role))return {ok:false,code:'permission-denied'};
   const emp=await tx.get(db.doc(`salons/${d.salonId}/employees/${d.employeeId}`));
   if(!emp.exists||emp.data().active!==true)return {ok:false,code:'failed-precondition'};
   const start=d.workingWindows[0].start;
   const ref=db.doc(ledgerPath(d.salonId,d.employeeId,start));
   const old=await tx.get(ref),prev=old.exists?old.data():null;
   if((prev?.revision??0)!==d.expectedRevision)return {ok:false,code:'aborted'};
   if(prev&&(prev.employeeId!==d.employeeId||prev.day!==d.day||!Array.isArray(prev.reservations)))return {ok:false,code:'failed-precondition'};
   if(prev?.reservations?.some(r=>r.status!=='cancelled'))return {ok:false,code:'failed-precondition'};
   tx.set(ref,{employeeId:d.employeeId,day:d.day,active:true,workingWindows:d.workingWindows.map(w=>({start:w.start,durationMinutes:w.durationMinutes})),reservations:prev?.reservations??[],revision:d.expectedRevision+1,updatedBy:uid});
   return {ok:true,revision:d.expectedRevision+1};
  });}catch{return {ok:false,code:'internal'};}
 };
}
module.exports={createShiftManager,validWindows};
