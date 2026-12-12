'use strict';
const test=require('node:test');const assert=require('node:assert/strict');
const {createSalonEmployeeManager}=require('./salon-employee-manage-v151.cjs');
function mock({role='manager',staffActive=true,employee=null,serviceActive=true}={}){
 const writes=[];
 const db={doc:path=>({path}),runTransaction:async fn=>fn({get:async ref=>{
 if(ref.path.includes('/staff/'))return {exists:true,data:()=>({active:staffActive,role})};
 if(ref.path.includes('/employees/'))return employee?{exists:true,data:()=>employee}:{exists:false};
 return {exists:serviceActive,data:()=>({active:serviceActive})};
 },set:(...a)=>writes.push(a)})};return {handler:createSalonEmployeeManager({db}),writes};
}
const data={action:'upsert',salonId:'salon',employeeId:'e1',displayName:'Sara',serviceIds:['hair'],active:true,expectedRevision:0};
const req=(d=data,uid='staff')=>({auth:{uid},app:{},data:d});
test('creates active employee for authorized manager',async()=>{const m=mock();assert.deepEqual(await m.handler(req()),{ok:true,employee:{id:'e1',revision:1}});assert.equal(m.writes.length,1);});
test('rejects receptionist updates',async()=>{const m=mock({role:'reception'});assert.equal((await m.handler(req())).code,'permission-denied');assert.equal(m.writes.length,0);});
test('rejects unauthenticated calls',async()=>{assert.equal((await mock().handler({data})).code,'unauthenticated');});
test('rejects invalid service references',async()=>{assert.equal((await mock({serviceActive:false}).handler(req())).code,'failed-precondition');});
test('rejects stale revision',async()=>{assert.equal((await mock({employee:{revision:3,active:true,serviceIds:['hair']}}).handler(req())).code,'aborted');});
test('rejects removing services from active employee',async()=>{const m=mock({employee:{revision:0,active:true,serviceIds:['hair','spa']}});assert.equal((await m.handler(req())).code,'failed-precondition');});
test('rejects disabling before booking migration',async()=>{const m=mock({employee:{revision:0,active:true,serviceIds:['hair']}});assert.equal((await m.handler(req({...data,active:false}))).code,'failed-precondition');});
test('rejects unexpected fields',async()=>{assert.equal((await mock().handler(req({...data,role:'owner'}))).code,'invalid-argument');});
