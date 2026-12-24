import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import { config } from './config/env.js'
import { HttpError } from './lib/errors.js'
import { paymentsEnabled } from './lib/payments.js'
import appointments from './routes/appointments.js'
import auth from './routes/auth.js'
import nurses from './routes/nurses.js'
import treatments from './routes/treatments.js'

const app = express()
if (config.production) app.set('trust proxy', 1)

app.use(helmet())
app.use(cors({ origin: config.frontendUrl }))
app.use(express.json({ limit: '50kb' }))

app.get('/api/config', (req, res) => res.json({ paymentsEnabled: paymentsEnabled() }))
app.use('/api/auth', auth)
app.use('/api/treatments', treatments)
app.use('/api/nurses', nurses)
app.use('/api/appointments', appointments)
app.use('/api', () => {
  throw new HttpError(404, 'Not found')
})

// After `npm run build`, this server can serve the website too.
const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), '../frontend/dist')
if (config.production && fs.existsSync(dist)) {
  app.use(express.static(dist))
  app.use((req, res) => res.sendFile(path.join(dist, 'index.html')))
}

// eslint-disable-next-line no-unused-vars -- Express needs all four arguments
app.use((err, req, res, next) => {
  if (err.name === 'CastError') return res.status(404).json({ message: 'Not found' })
  if (err.code === 11000) return res.status(409).json({ message: 'That name or email is already in use' })
  const status = err.status || 500
  if (status >= 500 && !(err instanceof HttpError)) console.error(err)
  res.status(status).json({ message: status >= 500 && !(err instanceof HttpError) ? 'Something went wrong' : err.message })
})

export default app
