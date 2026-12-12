'use strict';
// Pure booking state machine; not a Firebase endpoint. No PII or bank details.
const STATES = Object.freeze({ PENDING:'pending', CONFIRMED:'confirmed', SKIPPED:'skipped', COMPLETED:'completed', REJECTED:'rejected', CANCELLED:'cancelled' });
function assertId(value, field) { if (typeof value !== 'string' || !/^[a-zA-Z0-9_-]{1,100}$/.test(value)) throw new Error(`invalid ${field}`); }
function assertActor(actor, role) { if (!actor || actor.role !== role || !actor.verified) throw new Error('unauthorized'); }
function createRequest({ id, salonId, serviceId, kind, requestedAt, appointmentAt=null }) {
  [ ['id',id],['salonId',salonId],['serviceId',serviceId] ].forEach(([k,v])=>assertId(v,k));
  if (!['direct','advance'].includes(kind)) throw new Error('invalid kind');
  if (!Number.isSafeInteger(requestedAt) || requestedAt < 0) throw new Error('invalid timestamp');
  if (kind === 'advance') {
    if (!Number.isSafeInteger(appointmentAt) || appointmentAt < requestedAt || appointmentAt > requestedAt + 14*86400000) throw new Error('appointment outside 14 days');
  } else if (appointmentAt !== null) throw new Error('direct booking cannot specify appointment');
  return Object.freeze({id,salonId,serviceId,kind,requestedAt,appointmentAt,state:STATES.PENDING,number:null,revision:0});
}
function transition(booking, action, actor, { nextNumber }={}) {
  if (!booking || !Number.isSafeInteger(booking.revision)) throw new Error('invalid booking');
  if (!['approve','reject','cancel','skip','restore','complete'].includes(action)) throw new Error('invalid action');
  if (action === 'cancel') {
    assertActor(actor,'customer');
    if (![STATES.PENDING,STATES.CONFIRMED,STATES.SKIPPED].includes(booking.state)) throw new Error('invalid transition');
    return Object.freeze({...booking,state:STATES.CANCELLED,revision:booking.revision+1});
  }
  assertActor(actor,'salon');
  const allowed = {
    approve:[STATES.PENDING], reject:[STATES.PENDING],
    skip:[STATES.CONFIRMED], restore:[STATES.SKIPPED],
    complete:[STATES.CONFIRMED,STATES.SKIPPED]
  };
  if (!allowed[action].includes(booking.state)) throw new Error('invalid transition');
  let number=booking.number;
  if (action === 'approve' && booking.kind === 'direct') {
    if (!Number.isSafeInteger(nextNumber) || nextNumber < 1) throw new Error('number must be allocated transactionally');
    number=nextNumber;
  }
  const next = {approve:STATES.CONFIRMED,reject:STATES.REJECTED,skip:STATES.SKIPPED,restore:STATES.CONFIRMED,complete:STATES.COMPLETED}[action];
  return Object.freeze({...booking,state:next,number,revision:booking.revision+1});
}
function aheadCount(booking, activeBookings) {
  if (booking.kind !== 'direct' || booking.number === null || ![STATES.CONFIRMED,STATES.SKIPPED].includes(booking.state)) return null;
  return activeBookings.filter(b=>b.id!==booking.id && b.salonId===booking.salonId && b.serviceId===booking.serviceId && b.kind==='direct' && b.state===STATES.CONFIRMED && Number.isSafeInteger(b.number) && b.number < booking.number).length;
}
module.exports={STATES,createRequest,transition,aheadCount};
