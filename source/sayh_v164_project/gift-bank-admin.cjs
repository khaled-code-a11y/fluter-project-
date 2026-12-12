'use strict';
// Server-only. Authorize against trusted Firestore salon membership inside the transaction.
const ID=/^[A-Za-z0-9_-]{1,128}$/;
const IBAN=/^SA[0-9]{22}$/;
function id(v){if(typeof v!=='string'||!ID.test(v))throw Error('Invalid identifier');return v;}
function normalizeBank(input){
 if(!input||typeof input!=='object')throw Error('Invalid bank details');
 const bankName=input.bankName,accountHolder=input.accountHolder;
 const iban=typeof input.iban==='string'?input.iban.replace(/\s/g,'').toUpperCase():'';
 if(typeof bankName!=='string'||!bankName.trim()||bankName.length>100||typeof accountHolder!=='string'||!accountHolder.trim()||accountHolder.length>150||!IBAN.test(iban))throw Error('Invalid bank details');
 // Saudi IBAN mod-97 checksum (ISO 13616)
 const moved=iban.slice(4)+iban.slice(0,4);
 let remainder=0;
 for(const char of moved){const digits=/[A-Z]/.test(char)?String(char.charCodeAt(0)-55):char;for(const digit of digits)remainder=(remainder*10+Number(digit))%97;}
 if(remainder!==1)throw Error('Invalid IBAN checksum');
 return {bankName:bankName.trim(),accountHolder:accountHolder.trim(),iban};
}
function makeGiftBankAdmin({db,authorizeBankEditor,clock=()=>new Date().toISOString()}){
 if(!db||typeof db.collection!=='function'||typeof db.runTransaction!=='function'||typeof authorizeBankEditor!=='function')throw Error('Trusted dependencies required');
 async function updateBank({salonId,auth,bank,expectedBankRevision}){
  const salon=id(salonId),uid=id(auth?.uid);
  if(!Number.isSafeInteger(expectedBankRevision)||expectedBankRevision<0)throw Error('Invalid bank revision');
  const cleaned=normalizeBank(bank);
  return db.runTransaction(async tx=>{
   const ref=db.collection('salons').doc(salon),snap=await tx.get(ref);
   if(!snap.exists)throw Error('Salon not found');
   const data=snap.data(),revision=data.giftBankRevision??0;
   if(revision!==expectedBankRevision)throw Error('Bank revision conflict');
   if(!await authorizeBankEditor({tx,salonId:salon,uid,salon:data}))throw Error('Bank editor unauthorized');
   const at=clock();
   tx.update(ref,{giftBankAccount:cleaned,giftBankRevision:revision+1,giftBankUpdatedAt:at});
   tx.create(ref.collection('bankAudit').doc(),{actorUid:uid,revision:revision+1,at,action:'bank_details_updated'});
   return {salonId:salon,bankRevision:revision+1}; // Never return IBAN in mutation response.
  });
 }
 return Object.freeze({updateBank});
}
module.exports={makeGiftBankAdmin,normalizeBank};
