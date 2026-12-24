import { z } from 'zod'
import { HttpError } from './errors.js'

const text = (label, max = 200) =>
  z.string({ error: `${label} is required` }).trim().min(1, `${label} is required`).max(max, `${label} is too long`)
const id = (label) => z.string({ error: `Choose a ${label}` }).regex(/^[a-f\d]{24}$/i, `Choose a ${label}`)
const email = z.string({ error: 'Email is required' }).trim().toLowerCase().pipe(z.email('Enter a valid email'))
// bcrypt only reads the first 72 bytes.
const password = z
  .string({ error: 'Password is required' })
  .min(8, 'Password must be at least 8 characters')
  .refine((p) => Buffer.byteLength(p) <= 72, 'Password is too long')

const nurseProfile = {
  name: text('Name'),
  credentials: text('Credentials'),
  specialty: text('Specialty'),
  experienceYears: z.number('Enter years of experience').int().min(0).max(60),
  bio: z.string().trim().max(1000, 'Bio is too long'),
  available: z.boolean(),
}

const treatment = {
  name: text('Name'),
  summary: text('Summary', 500),
  ingredients: z.array(text('Ingredient')).max(20),
  durationMinutes: z.number('Enter a duration').int().min(15, 'Duration must be 15 to 60 minutes').max(60, 'Duration must be 15 to 60 minutes'),
  price: z.number('Enter a price').int('Price must be in whole dollars').min(1, 'Price must be at least $1').max(10000),
  active: z.boolean(),
}

export const schemas = {
  register: z.object({ name: text('Name'), email, password }),
  login: z.object({ email, password: z.string({ error: 'Password is required' }).min(1, 'Password is required') }),
  profile: z.object({
    name: text('Name'),
    phone: z.string().trim().max(40),
    address: z.string().trim().max(300),
  }),
  password: z.object({ currentPassword: z.string().min(1, 'Enter your current password'), newPassword: password }),
  booking: z.object({
    treatmentId: id('treatment'),
    nurseId: id('nurse'),
    date: text('Date'),
    time: text('Time'),
    address: text('Address', 300),
    phone: text('Phone', 40),
    notes: z.string().trim().max(1000, 'Notes are too long').default(''),
  }),
  newNurse: z.object({ ...nurseProfile, email, password }).partial({ bio: true, available: true }),
  nurseUpdate: z.object(nurseProfile).partial(),
  newTreatment: z.object(treatment).partial({ ingredients: true, active: true }),
  treatmentUpdate: z.object(treatment).partial(),
}

// Replaces req.body with only the known, checked fields.
export const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body ?? {})
  if (!result.success) throw new HttpError(400, result.error.issues[0].message)
  req.body = result.data
  next()
}
