'use strict';
// Trusted server boundary: client never supplies UID or roles.
function makeVerifiedGiftEntry({authAdmin,appCheckAdmin,adapter,requireAppCheck=true}){
 if(!authAdmin||typeof authAdmin.verifyIdToken!=='function'||!adapter)throw Error('Missing trusted dependencies');
 if(requireAppCheck&&(!appCheckAdmin||typeof appCheckAdmin.verifyToken!=='function'))throw Error('App Check verifier required');
 async function verifiedContext({idToken,appCheckToken}){
  if(typeof idToken!=='string'||!idToken||idToken.length>8192)throw Error('Missing ID token');
  if(requireAppCheck){if(typeof appCheckToken!=='string'||!appCheckToken)throw Error('Missing App Check token');await appCheckAdmin.verifyToken(appCheckToken);}
  const claims=await authAdmin.verifyIdToken(idToken,true);
  if(!claims||typeof claims.uid!=='string'||claims.disabled===true)throw Error('Invalid verified identity');
  return {uid:claims.uid};
 }
 return Object.freeze({
  async performAction({idToken,appCheckToken,giftId,action,expectedRevision}){
   const auth=await verifiedContext({idToken,appCheckToken});
   return adapter.performAction({auth,giftId,action,expectedRevision});
  },
  async getSenderBankDetails({idToken,appCheckToken,giftId}){
   const auth=await verifiedContext({idToken,appCheckToken});
   return adapter.getSenderBankDetails({auth,giftId});
  }
 });
}
module.exports={makeVerifiedGiftEntry};
