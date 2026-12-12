'use strict';
// Run ONLY under local Firebase Auth and Firestore emulators. Never against production.
const assert = require('node:assert/strict');
const {test} = require('node:test');
const project = process.env.GCLOUD_PROJECT;
const authHost = process.env.FIREBASE_AUTH_EMULATOR_HOST;
const firestoreHost = process.env.FIRESTORE_EMULATOR_HOST;
const local = value => /^(localhost|127\.0\.0\.1|\[::1\]):\d+$/.test(value || '');
if (!project?.startsWith('demo-') || !local(authHost) || !local(firestoreHost) || process.env.GOOGLE_APPLICATION_CREDENTIALS) {
  throw Error('V112 requires local demo Auth and Firestore emulators with no production credentials');
}
const api = `http://${firestoreHost}/v1/projects/${project}/databases/(default)/documents`;
async function signup() {
  const response = await fetch(`http://${authHost}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo-key`, {
    method:'POST', headers:{'content-type':'application/json'}, body:JSON.stringify({returnSecureToken:true})
  });
  assert.equal(response.status, 200);
  return (await response.json()).idToken;
}
async function request(path, token, method='GET', body) {
  const response = await fetch(`${api}/${path}`, {method, headers:{...(token?{authorization:`Bearer ${token}`}:{}) , ...(body?{'content-type':'application/json'}:{})}, ...(body?{body:JSON.stringify(body)}:{})});
  const text = await response.text();
  assert.ok(text.length < 16000, 'No unbounded response');
  return {status:response.status, text};
}
const doc = {fields:{workflowStatus:{stringValue:'awaiting_recipient'},revision:{integerValue:'1'}}};
test('V112 unauthenticated client cannot read authoritative gifts or banking records', async () => {
  for (const path of ['gifts/demoBooking','salons/demoSalon/gifts/demoBooking','salons/demoSalon/giftBankAccounts/demoBank','giftBankAccounts/demoBank']) {
    const result = await request(path);
    assert.equal(result.status,403,`${path}: ${result.status}`);
  }
});
test('V112 authenticated receptionist cannot read or mutate private gift records', async () => {
  const token = await signup();
  for (const path of ['gifts/demoBooking','salons/demoSalon/gifts/demoBooking','salons/demoSalon/giftBankAccounts/demoBank','privateDeviceTokens/demoUid']) {
    assert.equal((await request(path,token)).status,403,`read ${path}`);
    assert.equal((await request(path,token,'PATCH',doc)).status,403,`write ${path}`);
  }
});
test('V112 authenticated manager cannot bypass Firestore rules by direct REST access', async () => {
  const token = await signup();
  for (const path of ['gifts/demoBooking','salons/demoSalon/giftBankAccounts/demoBank','salons/demoSalon/notificationOutbox/demoEvent']) {
    assert.equal((await request(path,token)).status,403,`read ${path}`);
    assert.equal((await request(path,token,'PATCH',doc)).status,403,`write ${path}`);
  }
});
test('V112 recipient projections cannot be listed or written by a signed-in user', async () => {
  const token = await signup();
  assert.equal((await request('giftRecipientViews/demoUid/items',token)).status,403);
  assert.equal((await request('giftRecipientViews/demoUid/items/demoBooking',token,'PATCH',doc)).status,403);
});
