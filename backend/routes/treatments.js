import { Router } from 'express'
import Treatment from '../models/Treatment.js'
import { requireAuth } from '../middleware/auth.js'
import { schemas, validate } from '../lib/validate.js'
import { HttpError } from '../lib/errors.js'

const router = Router()

router.get('/', async (req, res) => {
  res.json(await Treatment.find({ active: true }).sort('price'))
})

// Includes treatments that are hidden from patients.
router.get('/all', requireAuth('admin'), async (req, res) => {
  res.json(await Treatment.find().sort('price'))
})

router.post('/', requireAuth('admin'), validate(schemas.newTreatment), async (req, res) => {
  res.status(201).json(await Treatment.create(req.body))
})

router.patch('/:id', requireAuth('admin'), validate(schemas.treatmentUpdate), async (req, res) => {
  const treatment = await Treatment.findByIdAndUpdate(req.params.id, req.body, { returnDocument: 'after' })
  if (!treatment) throw new HttpError(404, 'Treatment not found')
  res.json(treatment)
})

export default router
