'use strict';
const fs=require('node:fs');
const path=require('node:path');
const root=__dirname;
function audit(){
 const read=p=>fs.readFileSync(path.join(root,p),'utf8');
 const rules=read('firestore.rules'),entry=read('functions/index.cjs'),callable=read('functions/gift-callable-v69.cjs');
 const checks={
  'server gift documents denied to clients':/match \/gifts\/\{giftId\}[\s\S]*?allow read, write: if false;/.test(rules),
  'bank account documents denied to clients':/match \/giftBankAccounts\/\{accountId\}[\s\S]*?allow read, write: if false;/.test(rules),
  'device token documents denied to clients':/match \/privateDeviceTokens\/\{uid\}[\s\S]*?allow read, write: if false;/.test(rules),
  'recipient projection write denied':/match \/giftRecipientViews\/\{uid\}\/items\/\{bookingId\}[\s\S]*?allow create, update, delete: if false;/.test(rules),
  'callables require App Check':/onCall\(\{region:'me-central2',enforceAppCheck:true\}/.test(entry),
  'callables check authentication':/request\?\.auth\?\.uid/.test(callable),
  'recipient view allowlists fields':/const allowed=\['bookingId','salonId','senderName','salonName','serviceNames','status','appointmentAt','revision'\]/.test(callable),
  'callable errors sanitize internal details':/const allowed=new Set\(/.test(entry)&&/code==='internal'\?'تعذر تنفيذ الطلب'/.test(entry),
  'emulator test launcher exists':fs.existsSync(path.join(root,'emulator-run-v84.sh')),
  'Firebase emulator configured':fs.existsSync(path.join(root,'firebase.json')),
 };
 return {checks,passed:Object.values(checks).filter(Boolean).length,total:Object.keys(checks).length,
  warnings:[
   'Static source checks only; Firebase Auth/App Check and Firestore rules must be tested on running emulators.',
   'Recipient projection rule checks uid only; stale projection revocation relies on atomic server-side deletion, not a live gift lookup.',
   'Deny-by-default firestore.rules is limited to gift functionality and is NOT a full app ruleset.',
   'Cloud Scheduler retry may incur charges; not enabled by this package.',
   'A notification may race with recipient reassignment after its final database check; client must revalidate on open.'
  ]};
}
module.exports={audit};
if(require.main===module){const result=audit();console.log(JSON.stringify(result,null,2));if(result.passed!==result.total)process.exitCode=1;}
