'use strict';
// Derived group status; no extra service, dependency or network call.
const ACTIVE=new Set(['pending','confirmed','skipped','completed','rejected','cancelled']);
function summarizeGroup(bookings){
 if(!Array.isArray(bookings)||bookings.length<2||bookings.length>8||bookings.some(b=>!b||!ACTIVE.has(b.state)))return {ok:false};
 const active=bookings.filter(b=>!['cancelled','rejected'].includes(b.state));
 const cancelled=bookings.filter(b=>b.state==='cancelled');
 const state=active.length===0?'cancelled':active.some(b=>b.state==='pending')?'pending':active.every(b=>b.state==='completed')?'completed':active.some(b=>b.state==='skipped')?'skipped':'confirmed';
 const prices=active.map(b=>b.priceHalalas);
 const total=prices.every(p=>Number.isSafeInteger(p)&&p>=0)?prices.reduce((a,b)=>a+b,0):null;
 return {ok:true,state,activeServiceCount:active.length,cancelledServiceCount:cancelled.length,totalPriceHalalas:Number.isSafeInteger(total)?total:null};
}
module.exports={summarizeGroup};
