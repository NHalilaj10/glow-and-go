import { Router } from 'express'
import Nurse from '../models/Nurse.js'
import User from '../models/User.js'
import Appointment from '../models/Appointment.js'
import { requireAuth } from '../middleware/auth.js'
import { schemas, validate } from '../lib/validate.js'
import { HttpError } from '../lib/errors.js'
import { bookingDates, hasStarted, TIMES } from '../lib/slots.js'

const router = Router()

async function updateNurse(filter, changes) {
  const nurse = await Nurse.findOneAndUpdate(filter, changes, { returnDocument: 'after' })
  if (!nurse) throw new HttpError(404, 'Nurse not found')
  if (changes.name) await User.updateOne({ _id: nurse.user }, { name: changes.name })
  return nurse
}

router.get('/', async (req, res) => {
  res.json(await Nurse.find().select('-user').sort('name'))
})

router.get('/me', requireAuth('nurse'), async (req, res) => {
  res.json(await Nurse.findOne({ user: req.user.id }))
})

router.patch('/me', requireAuth('nurse'), validate(schemas.nurseUpdate), async (req, res) => {
  res.json(await updateNurse({ user: req.user.id }, req.body))
})

router.post('/', requireAuth('admin'), validate(schemas.newNurse), async (req, res) => {
  const { email, password, ...profile } = req.body
  if (await User.exists({ email })) throw new HttpError(409, 'An account with this email already exists')
  const user = await User.create({
    name: profile.name,
    email,
    role: 'nurse',
    passwordHash: await User.hashPassword(password),
  })
  try {
    res.status(201).json(await Nurse.create({ ...profile, user: user.id }))
  } catch (err) {
    await user.deleteOne() // don't leave a login with no profile behind
    throw err
  }
})

router.patch('/:id', requireAuth('admin'), validate(schemas.nurseUpdate), async (req, res) => {
  res.json(await updateNurse({ _id: req.params.id }, req.body))
})

router.get('/:id/slots', async (req, res) => {
  const nurse = await Nurse.findById(req.params.id)
  if (!nurse) throw new HttpError(404, 'Nurse not found')

  const dates = bookingDates()
  const taken = new Set()
  if (nurse.available) {
    const appointments = await Appointment.find({
      nurse: nurse.id,
      date: { $in: dates },
      status: { $ne: 'cancelled' },
    }).select('date time')
    for (const a of appointments) taken.add(`${a.date} ${a.time}`)
  }

  res.json(
    dates.map((date) => ({
      date,
      times: nurse.available ? TIMES.filter((t) => !taken.has(`${date} ${t}`) && !hasStarted(date, t)) : [],
    })),
  )
})

export default router
