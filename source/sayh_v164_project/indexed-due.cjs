'use strict';
function dueAtMs(doc){if(doc.status==='pending')return doc.nextAttemptAt?Date.parse(doc.nextAttemptAt):Date.parse(doc.createdAt);if(doc.status==='sending')return Date.parse(doc.leaseUntil);return null;}
function withDue(doc){const n=dueAtMs(doc);return {...doc,dueAtMs:Number.isFinite(n)?n:null};}
module.exports={dueAtMs,withDue};
