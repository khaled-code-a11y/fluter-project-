'use strict';
// Pure fail-closed interval and shift validation. Times are UTC epoch milliseconds.
const MINUTE=60000;
function interval(start,durationMinutes){
 if(!Number.isSafeInteger(start)||!Number.isSafeInteger(durationMinutes)||durationMinutes<1||durationMinutes>480)return null;
 const end=start+durationMinutes*MINUTE;
 return Number.isSafeInteger(end)?{start,end}:null;
}
function overlaps(a,b){return a.start<b.end&&b.start<a.end;}
function validateEmployeeSchedule({start,durationMinutes,workingWindows,reservations,bookingId}){
 const target=interval(start,durationMinutes);
 if(!target||!Array.isArray(workingWindows)||!Array.isArray(reservations)||typeof bookingId!=='string'||!bookingId)return {ok:false,reason:'invalid-schedule'};
 if(workingWindows.length===0||workingWindows.length>100||reservations.length>500)return {ok:false,reason:'invalid-schedule'};
 const windows=workingWindows.map(w=>interval(w?.start,w?.durationMinutes));
 if(windows.some(w=>!w))return {ok:false,reason:'invalid-working-hours'};
 if(!windows.some(w=>w.start<=target.start&&target.end<=w.end))return {ok:false,reason:'outside-working-hours'};
 for(const r of reservations){
  if(typeof r?.bookingId!=='string'||!r.bookingId||typeof r?.status!=='string')return {ok:false,reason:'invalid-reservation'};
  if(!['confirmed','held','cancelled'].includes(r.status))return {ok:false,reason:'invalid-reservation'};
  if(r.status==='cancelled'||r.bookingId===bookingId)continue;
  const other=interval(r.start,r.durationMinutes);
  if(!other)return {ok:false,reason:'invalid-reservation'};
  if(overlaps(target,other))return {ok:false,reason:'overlap'};
 }
 return {ok:true};
}
module.exports={interval,overlaps,validateEmployeeSchedule};
