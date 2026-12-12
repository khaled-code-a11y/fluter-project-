'use strict';
// Authenticated salon staff management. Firestore rules must prohibit direct client writes.
const ID=/^[A-Za-z0-9_-]{1,100}$/;
const valid=x=>typeof x==='string'&&ID.test(x);
const own=(x,k)=>Object.prototype.hasOwnProperty.call(x,k);
function createSalonEmployeeManager({db}){
 if(!db||typeof db.doc!=='function'||typeof db.runTransaction!=='function')throw Error('invalid db');
 return async request=>{
  const uid=request?.auth?.uid;
  if(!valid(uid))return {ok:false,code:'unauthenticated'};
  if(!request.app)return {ok:false,code:'failed-precondition'};
  const d=request.data;
  if(!d||typeof d!=='object'||Array.isArray(d)||!valid(d.salonId)||!valid(d.employeeId)||!['upsert','disable'].includes(d.action))return {ok:false,code:'invalid-argument'};
  const fields=d.action==='upsert'?['action','salonId','employeeId','displayName','serviceIds','active','expectedRevision']:['action','salonId','employeeId','expectedRevision'];
  if(Object.keys(d).some(k=>!fields.includes(k))||fields.some(k=>!own(d,k)))return {ok:false,code:'invalid-argument'};
  if(!Number.isSafeInteger(d.expectedRevision)||d.expectedRevision<0)return {ok:false,code:'invalid-argument'};
  if(d.action==='upsert'&&(typeof d.displayName!=='string'||d.displayName.trim().length<2||d.displayName.length>80||typeof d.active!=='boolean'||!Array.isArray(d.serviceIds)||d.serviceIds.length<1||d.serviceIds.length>30||d.serviceIds.some(x=>!valid(x))||new Set(d.serviceIds).size!==d.serviceIds.length))return {ok:false,code:'invalid-argument'};
  try{
   return await db.runTransaction(async tx=>{
    const staff=await tx.get(db.doc(`salons/${d.salonId}/staff/${uid}`));
    if(!staff.exists||staff.data().active!==true||!['owner','manager'].includes(staff.data().role))return {ok:false,code:'permission-denied'};
    const ref=db.doc(`salons/${d.salonId}/employees/${d.employeeId}`);
    const old=await tx.get(ref);
    const prev=old.exists?old.data():null;
    if((prev?.revision??0)!==d.expectedRevision||(!prev&&d.action==='disable'))return {ok:false,code:'aborted'};
    if(d.action==='upsert'){
     // Validate all referenced services against salon-owned service records.
     const services=await Promise.all(d.serviceIds.map(id=>tx.get(db.doc(`salons/${d.salonId}/services/${id}`))));
     if(services.some(s=>!s.exists||s.data().active!==true))return {ok:false,code:'failed-precondition'};
     // Do not allow changing employee service assignment while existing reservations need migration.
     if(prev&&prev.active===true&&(d.active===false||d.serviceIds.some(id=>!prev.serviceIds?.includes(id))||prev.serviceIds?.some(id=>!d.serviceIds.includes(id))))return {ok:false,code:'failed-precondition'};
     tx.set(ref,{displayName:d.displayName.trim(),serviceIds:d.serviceIds,active:d.active,revision:d.expectedRevision+1,updatedBy:uid},{merge:true});
    }else{
     // Disabling may strand future bookings: require separate safe migration workflow.
     return {ok:false,code:'failed-precondition'};
    }
    return {ok:true,employee:{id:d.employeeId,revision:d.expectedRevision+1}};
   });
  }catch{return {ok:false,code:'internal'};}
 };
}
module.exports={createSalonEmployeeManager};
