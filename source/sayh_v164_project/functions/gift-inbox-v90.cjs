'use strict';
// Server-only, bounded, cursor-paginated recipient inbox. Never trust projection ownership.
const ID=/^[A-Za-z0-9_-]{1,128}$/;
const allowed=['bookingId','salonId','senderName','salonName','serviceNames','status','appointmentAt','revision'];
const err=code=>Object.assign(new Error(code),{code});
function createRecipientGiftInbox({db,maxPageSize=10}){
 if(!db?.collection||!db?.runTransaction)throw Error('Firestore Admin required');
 return async function recipientGiftInbox(request){
  const uid=request?.auth?.uid;
  if(typeof uid!=='string'||!ID.test(uid))throw err('unauthenticated');
  if(request.app==null)throw err('failed-precondition');
  const data=request.data;
  if(!data||typeof data!=='object'||Array.isArray(data)||Object.keys(data).some(k=>!['limit','cursor'].includes(k)))throw err('invalid-argument');
  const limit=data.limit===undefined?10:data.limit;
  if(!Number.isInteger(limit)||limit<1||limit>maxPageSize|| (data.cursor!==undefined&&(typeof data.cursor!=='string'||!ID.test(data.cursor))))throw err('invalid-argument');
  // Scan a bounded batch; cursor always advances past scanned items, even stale ones.
  // No Firestore index required for document-name ordering within one collection.
  let query=db.collection('giftRecipientViews').doc(uid).collection('items').orderBy('__name__');
  if(data.cursor)query=query.startAfter(data.cursor);
  const snaps=await query.limit(limit+1).get();
  const docs=snaps.docs.slice(0,limit);
  const items=await db.runTransaction(async tx=>{
   const output=[];
   for(const snap of docs){
    const id=snap.id;
    if(!ID.test(id))continue;
    const giftSnap=await tx.get(db.collection('gifts').doc(id));
    if(!giftSnap.exists)continue;
    const gift=giftSnap.data(),view=snap.data();
    if(gift.bookingId!==id||gift.recipientUid!==uid||gift.salonId!==view.salonId||view.bookingId!==id||gift.revision!==view.revision)continue;
    if(Object.keys(view).some(k=>!allowed.includes(k)))continue;
    output.push(Object.fromEntries(allowed.filter(k=>Object.hasOwn(view,k)).map(k=>[k,view[k]])));
   }
   return output;
  });
  return {items,nextCursor:snaps.docs.length>limit&&docs.length?docs[docs.length-1].id:null};
 };
}
module.exports={createRecipientGiftInbox};
