import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import { config } from '../config/env.js'
import { HttpError } from '../lib/errors.js'

export const signToken = (user) => jwt.sign({ sub: user.id }, config.jwtSecret, { expiresIn: '7d' })

// requireAuth() lets any logged-in user through; requireAuth('admin') only admins.
export const requireAuth = (...roles) => async (req, res, next) => {
  const token = req.headers.authorization?.replace(/^Bearer /, '')
  let payload
  try {
    payload = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] })
  } catch {
    throw new HttpError(401, 'Please log in')
  }
  const user = await User.findById(payload.sub)
  if (!user) throw new HttpError(401, 'Please log in')
  if (roles.length && !roles.includes(user.role)) throw new HttpError(403, 'You do not have access to this')
  req.user = user
  next()
}
