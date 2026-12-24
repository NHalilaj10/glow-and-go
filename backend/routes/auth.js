import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import User from '../models/User.js'
import { requireAuth, signToken } from '../middleware/auth.js'
import { schemas, validate } from '../lib/validate.js'
import { HttpError } from '../lib/errors.js'

const router = Router()

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many attempts. Please try again in a few minutes.' },
})

router.post('/register', limiter, validate(schemas.register), async (req, res) => {
  const { name, email, password } = req.body
  if (await User.exists({ email })) throw new HttpError(409, 'An account with this email already exists')
  const user = await User.create({ name, email, passwordHash: await User.hashPassword(password) })
  res.status(201).json({ token: signToken(user), user: user.toPublic() })
})

router.post('/login', limiter, validate(schemas.login), async (req, res) => {
  const user = await User.findOne({ email: req.body.email }).select('+passwordHash')
  if (!user || !(await user.checkPassword(req.body.password))) {
    throw new HttpError(401, 'Wrong email or password')
  }
  res.json({ token: signToken(user), user: user.toPublic() })
})

router.get('/me', requireAuth(), (req, res) => {
  res.json(req.user.toPublic())
})

router.put('/me', requireAuth(), validate(schemas.profile), async (req, res) => {
  req.user.set(req.body)
  await req.user.save()
  res.json(req.user.toPublic())
})

router.put('/password', limiter, requireAuth(), validate(schemas.password), async (req, res) => {
  const user = await User.findById(req.user.id).select('+passwordHash')
  if (!(await user.checkPassword(req.body.currentPassword))) {
    throw new HttpError(400, 'Your current password is wrong')
  }
  user.passwordHash = await User.hashPassword(req.body.newPassword)
  await user.save()
  res.json({ message: 'Password changed' })
})

export default router
