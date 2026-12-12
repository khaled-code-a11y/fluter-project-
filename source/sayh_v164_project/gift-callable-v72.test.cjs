'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createGiftCallables}=require('./functions/gift-callable-v69.cjs');
function setup(gift,view){
 const ref=p=>({path:p,collection:n=>({doc:id=>ref(p+'/'+n+'/'+id)})});
 const docs={'gifts/b1':gift,'giftRecipientViews/r1/items/b1':view};
 const db={collection:n=>({doc:id=>ref(n+'/'+id)}),runTransaction:fn=>fn({get:async r=>({exists:Object.hasOwn(docs,r.path),data:()=>docs[r.path]})})};
 return createGiftCallables({db}).recipientGiftView({auth:{uid:'r1'},app:{appId:'app'},data:{bookingId:'b1'}});
}
const gift={bookingId:'b1',recipientUid:'r1',salonId:'s1',revision:5};
const view={bookingId:'b1',salonId:'s1',revision:5,status:'awaiting_recipient'};
test('current revision is readable',async()=>{assert.equal((await setup(gift,view)).revision,5)});
test('older recipient view is rejected',async()=>{await assert.rejects(setup(gift,{...view,revision:4}),{code:'failed-precondition'})});
test('future recipient view is rejected',async()=>{await assert.rejects(setup(gift,{...view,revision:6}),{code:'failed-precondition'})});
test('missing revision is rejected when authoritative gift is versioned',async()=>{const {revision,...old}=view;await assert.rejects(setup(gift,old),{code:'failed-precondition'})});
test('legacy unversioned gift view remains readable for migration',async()=>{const {revision,...oldGift}=gift;const {revision:_,...oldView}=view;assert.equal((await setup(oldGift,oldView)).status,'awaiting_recipient')});
