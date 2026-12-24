import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'

process.env.NODE_ENV = 'test'
// Set to empty so a developer's own .env can never point the tests at real data.
process.env.MONGODB_URI = ''
process.env.STRIPE_SECRET_KEY = ''

const { default: app } = await import('../app.js')
const { connectDB, disconnectDB } = await import('../config/db.js')
const { seedDemoData } = await import('../seed/demo.js')
const { setStripeClient } = await import('../lib/payments.js')

let server, base, patient, nurse, admin, treatments, nurses

async function api(method, path, { token, body } = {}) {
  const res = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  })
  return { status: res.status, body: await res.json() }
}

const login = async (email) =>
  (await api('POST', '/auth/login', { body: { email, password: 'glowgo123' } })).body.token

// Each nurse gets a different hour, because a patient can't be in two places at once.
async function freeSlot(nurseId) {
  const { body } = await api('GET', `/nurses/${nurseId}/slots`)
  const day = body.findLast((d) => d.times.length)
  return { date: day.date, time: day.times[nurses.findIndex((n) => n._id === nurseId)] }
}

const booking = async (nurseIndex, extra) => ({
  treatmentId: treatments[0]._id,
  nurseId: nurses[nurseIndex]._id,
  address: '1 Test St',
  phone: '555',
  ...(await freeSlot(nurses[nurseIndex]._id)),
  ...extra,
})

before(async () => {
  await connectDB('')
  await seedDemoData()
  server = app.listen(0)
  await new Promise((resolve) => server.once('listening', resolve))
  base = `http://localhost:${server.address().port}/api`
  patient = await login('patient@example.com')
  nurse = await login('maya@example.com')
  admin = await login('admin@example.com')
  treatments = (await api('GET', '/treatments')).body
  nurses = (await api('GET', '/nurses')).body
})

after(async () => {
  server.close()
  await disconnectDB()
})

test('registering always creates a patient, whatever role is sent', async () => {
  const res = await api('POST', '/auth/register', {
    body: { name: 'Eve', email: 'Eve@Example.com', password: 'password1', role: 'admin' },
  })
  assert.equal(res.status, 201)
  assert.equal(res.body.user.role, 'patient')
  assert.equal(res.body.user.email, 'eve@example.com')
  assert.equal(res.body.user.passwordHash, undefined)
})

test('bad logins are refused, including query objects', async () => {
  const wrong = await api('POST', '/auth/login', { body: { email: 'patient@example.com', password: 'nope' } })
  assert.equal(wrong.status, 401)
  const injected = await api('POST', '/auth/login', { body: { email: { $gt: '' }, password: 'glowgo123' } })
  assert.equal(injected.status, 400)
})

test('only one of two simultaneous bookings for a slot succeeds', async () => {
  const other = (
    await api('POST', '/auth/register', { body: { name: 'Bo', email: 'bo@example.com', password: 'password1' } })
  ).body.token
  const body = await booking(1)
  const results = await Promise.all([patient, other].map((token) => api('POST', '/appointments', { token, body })))
  assert.deepEqual(results.map((r) => r.status).sort(), [201, 409])
})

test('cancelling frees the slot again', async () => {
  const body = await booking(2)
  const made = await api('POST', '/appointments', { token: patient, body })
  assert.equal(made.status, 201)
  assert.notDeepEqual(await freeSlot(body.nurseId), { date: body.date, time: body.time })
  const cancelled = await api('POST', `/appointments/${made.body._id}/cancel`, { token: patient })
  assert.equal(cancelled.body.status, 'cancelled')
  assert.deepEqual(await freeSlot(body.nurseId), { date: body.date, time: body.time })
})

test('past dates and made-up times cannot be booked', async () => {
  for (const extra of [{ date: '2020-01-01' }, { time: '03:33' }]) {
    const res = await api('POST', '/appointments', { token: patient, body: await booking(1, extra) })
    assert.equal(res.status, 400)
  }
})

test('people cannot touch appointments that are not theirs', async () => {
  const body = await booking(nurses.findIndex((n) => n.name === 'Priya Shah'))
  const made = await api('POST', '/appointments', { token: patient, body })
  const stranger = (
    await api('POST', '/auth/register', { body: { name: 'Cy', email: 'cy@example.com', password: 'password1' } })
  ).body.token
  assert.equal((await api('POST', `/appointments/${made.body._id}/cancel`, { token: stranger })).status, 404)
  assert.equal((await api('POST', `/appointments/${made.body._id}/cancel`, { token: nurse })).status, 404)
})

test('staff routes refuse patients', async () => {
  assert.equal((await api('GET', '/appointments/summary', { token: patient })).status, 403)
  assert.equal((await api('POST', '/treatments', { token: patient, body: {} })).status, 403)
  assert.equal((await api('POST', '/nurses', { token: nurse, body: {} })).status, 403)
  assert.equal((await api('GET', '/appointments')).status, 401)
})

test('a nurse can complete a past visit but not a future one', async () => {
  const { body: list } = await api('GET', '/appointments', { token: nurse })
  const booked = list.filter((a) => a.status === 'booked')
  const past = booked.at(-1)
  const future = booked[0]
  assert.equal((await api('POST', `/appointments/${future._id}/complete`, { token: nurse })).status, 400)
  const before = (await api('GET', '/appointments/summary', { token: nurse })).body.earnings
  assert.equal((await api('POST', `/appointments/${past._id}/complete`, { token: nurse })).body.status, 'completed')
  const after = (await api('GET', '/appointments/summary', { token: nurse })).body.earnings
  assert.equal(after - before, past.price)
})

test('admin can add a nurse who can then log in, and pause their bookings', async () => {
  const made = await api('POST', '/nurses', {
    token: admin,
    body: { name: 'New Nurse', email: 'new@example.com', password: 'glowgo123', credentials: 'RN', specialty: 'General', experienceYears: 2 },
  })
  assert.equal(made.status, 201)
  assert.ok(await login('new@example.com'))
  await api('PATCH', `/nurses/${made.body._id}`, { token: admin, body: { available: false } })
  const { body: slots } = await api('GET', `/nurses/${made.body._id}/slots`)
  assert.ok(slots.every((d) => d.times.length === 0))
})

test('payment is off without a Stripe key; with one it can be paid and refunded', async () => {
  const { body: made } = await api('POST', '/appointments', { token: patient, body: await booking(0) })
  assert.equal((await api('POST', `/appointments/${made._id}/checkout`, { token: patient })).status, 503)

  const session = { id: 'cs_1', url: 'https://stripe.test/pay', status: 'open', payment_status: 'unpaid', payment_intent: 'pi_1' }
  const refunds = []
  let charged
  setStripeClient({
    checkout: {
      sessions: {
        create: async (args) => ((charged = args.line_items[0].price_data.unit_amount), session),
        retrieve: async () => session,
        expire: async () => {},
      },
    },
    refunds: { create: async (args) => refunds.push(args) },
  })
  try {
    assert.equal((await api('POST', `/appointments/${made._id}/checkout`, { token: patient })).body.url, session.url)
    assert.equal(charged, made.price * 100)
    assert.equal((await api('POST', `/appointments/${made._id}/verify-payment`, { token: patient })).body.paid, false)
    Object.assign(session, { status: 'complete', payment_status: 'paid' })
    assert.equal((await api('POST', `/appointments/${made._id}/verify-payment`, { token: patient })).body.paid, true)
    const cancelled = await api('POST', `/appointments/${made._id}/cancel`, { token: patient })
    assert.equal(cancelled.body.refunded, true)
    assert.deepEqual(refunds, [{ payment_intent: 'pi_1' }])
  } finally {
    setStripeClient(null)
  }
})
