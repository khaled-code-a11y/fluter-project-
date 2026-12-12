'use strict';
const {test}=require('node:test');const assert=require('node:assert/strict');
const {validWindows,createShiftManager}=require('./employee-shifts-v152.cjs');
const start=Date.parse('2026-11-16T09:00:00Z');const day='2026-11-16';
const windows=[{start,durationMinutes:480}];
test('valid day window',()=>assert.equal(validWindows(windows,day),true));
test('reject crossing day',()=>assert.equal(validWindows([{start:Date.parse('2026-11-16T23:00:00Z'),durationMinutes:120}],day),false));
test('reject overlapping shifts',()=>assert.equal(validWindows([...windows,{start:start+60000,durationMinutes:60}],day),false));
function mock({role='owner',existing=null,employee=true}={}){const writes=[];const db={doc:path=>({path}),runTransaction:async fn=>fn({get:async ref=>{if(ref.path.includes('/staff/'))return {exists:true,data:()=>({active:true,role})};if(ref.path.includes('/employees/'))return {exists:employee,data:()=>({active:true})};return {exists:!!existing,data:()=>existing};},set:(...args)=>writes.push(args)})};return {handler:createShiftManager({db}),writes};}
const req={auth:{uid:'u'},app:{},data:{salonId:'s',employeeId:'e',day,workingWindows:windows,expectedRevision:0}};
test('authorized provision writes ledger',async()=>{const m=mock();assert.deepEqual(await m.handler(req),{ok:true,revision:1});assert.equal(m.writes.length,1)});
test('reception cannot provision',async()=>assert.equal((await mock({role:'reception'}).handler(req)).code,'permission-denied'));
test('active reservations block changes',async()=>assert.equal((await mock({existing:{employeeId:'e',day,revision:0,reservations:[{status:'held'}]}}).handler(req)).code,'failed-precondition'));
test('stale revision blocked',async()=>assert.equal((await mock({existing:{employeeId:'e',day,revision:1,reservations:[]}}).handler(req)).code,'aborted'));
test('missing employee blocked',async()=>assert.equal((await mock({employee:false}).handler(req)).code,'failed-precondition'));
