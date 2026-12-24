import { Router } from 'express'
import Appointment from '../models/Appointment.js'
import Nurse from '../models/Nurse.js'
import Treatment from '../models/Treatment.js'
import { requireAuth } from '../middleware/auth.js'
import { schemas, validate } from '../lib/validate.js'
import { HttpError } from '../lib/errors.js'
import { hasStarted, isBookable } from '../lib/slots.js'
import { releasePayment, startCheckout, syncPayment } from '../lib/payments.js'

const router = Router()
router.use(requireAuth())

// Which appointments the current user may see and act on.
async function scope(user) {
  if (user.role === 'admin') return {}
  if (user.role === 'nurse') {
    const nurse = await Nurse.findOne({ user: user.id })
    return { nurse: nurse?._id ?? null }
  }
  return { patient: user._id }
}

const withPeople = (query) =>
  query.populate('patient', 'name email').populate('nurse', 'name credentials')

async function findOwn(req) {
  const appointment = await Appointment.findOne({ _id: req.params.id, ...(await scope(req.user)) }).select(
    '+stripeSessionId',
  )
  if (!appointment) throw new HttpError(404, 'Appointment not found')
  return appointment
}

async function send(res, id, status = 200) {
  res.status(status).json(await withPeople(Appointment.findById(id)))
}

router.get('/', async (req, res) => {
  res.json(await withPeople(Appointment.find(await scope(req.user)).sort({ date: -1, time: -1 })))
})

router.get('/summary', requireAuth('nurse', 'admin'), async (req, res) => {
  const all = await withPeople(Appointment.find(await scope(req.user)).sort({ createdAt: -1 }))
  const live = all.filter((a) => a.status !== 'cancelled')
  res.json({
    earnings: live.filter((a) => a.paid || a.status === 'completed').reduce((sum, a) => sum + a.price, 0),
    upcoming: live.filter((a) => a.status === 'booked' && !hasStarted(a.date, a.time)).length,
    completed: live.filter((a) => a.status === 'completed').length,
    patients: new Set(all.map((a) => String(a.patient?._id))).size,
    latest: all.slice(0, 5),
  })
})

router.post('/', requireAuth('patient'), validate(schemas.booking), async (req, res) => {
  const { treatmentId, nurseId, ...details } = req.body
  const [treatment, nurse] = await Promise.all([
    Treatment.findOne({ _id: treatmentId, active: true }),
    Nurse.findOne({ _id: nurseId, available: true }),
  ])
  if (!treatment) throw new HttpError(400, 'This treatment is not available')
  if (!nurse) throw new HttpError(400, 'This nurse is not taking bookings right now')
  if (!isBookable(details.date, details.time)) throw new HttpError(400, 'This time cannot be booked')

  try {
    const appointment = await Appointment.create({
      ...details,
      patient: req.user.id,
      nurse: nurse.id,
      treatment: treatment.id,
      treatmentName: treatment.name,
      price: treatment.price,
    })
    await send(res, appointment.id, 201)
  } catch (err) {
    if (err.code !== 11000) throw err
    throw new HttpError(
      409,
      err.keyPattern?.patient
        ? 'You already have an appointment at this time'
        : 'Someone just booked this time. Please pick another.',
    )
  }
})

router.post('/:id/cancel', async (req, res) => {
  const appointment = await findOwn(req)
  if (appointment.status !== 'booked') throw new HttpError(400, `This appointment is already ${appointment.status}`)
  if (req.user.role === 'patient' && hasStarted(appointment.date, appointment.time)) {
    throw new HttpError(400, 'Past appointments cannot be cancelled')
  }
  await releasePayment(appointment)
  appointment.status = 'cancelled'
  await appointment.save()
  await send(res, appointment.id)
})

router.post('/:id/complete', requireAuth('nurse', 'admin'), async (req, res) => {
  const appointment = await findOwn(req)
  if (appointment.status !== 'booked') throw new HttpError(400, `This appointment is already ${appointment.status}`)
  if (!hasStarted(appointment.date, appointment.time)) {
    throw new HttpError(400, 'This appointment has not started yet')
  }
  appointment.status = 'completed'
  await appointment.save()
  await send(res, appointment.id)
})

// Returns a Stripe Checkout link, or a null url if it turns out to be paid already.
router.post('/:id/checkout', requireAuth('patient'), async (req, res) => {
  const appointment = await findOwn(req)
  if (appointment.status === 'cancelled') throw new HttpError(400, 'This appointment was cancelled')
  if (appointment.paid) throw new HttpError(400, 'This appointment is already paid')
  res.json({ url: await startCheckout(appointment, req.user.email) })
})

router.post('/:id/verify-payment', requireAuth('patient'), async (req, res) => {
  const appointment = await findOwn(req)
  await syncPayment(appointment)
  res.json({ paid: appointment.paid })
})

export default router
