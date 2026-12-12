'use strict';
// Validate employee assignment from salon-owned documents, never from client claims.
const ID=/^[A-Za-z0-9_-]{1,100}$/;
async function verifyEmployee({db,tx,salonId,employeeId,serviceId}){
 if(typeof employeeId!=='string'||!ID.test(employeeId))return {ok:false,reason:'invalid-employee'};
 const snap=await tx.get(db.doc(`salons/${salonId}/employees/${employeeId}`));
 if(!snap.exists)return {ok:false,reason:'employee-unavailable'};
 const e=snap.data();
 if(e.active!==true||!Array.isArray(e.serviceIds)||!e.serviceIds.includes(serviceId))return {ok:false,reason:'employee-unavailable'};
 return {ok:true};
}
module.exports={verifyEmployee};
