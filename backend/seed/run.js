// Fills an empty database with demo data: npm run seed
import { config } from '../config/env.js'
import { connectDB, disconnectDB } from '../config/db.js'
import Treatment from '../models/Treatment.js'
import { DEMO_LOGINS, seedDemoData } from './demo.js'

if (config.production) throw new Error('The demo accounts have public passwords, so they cannot be added in production')
if (!config.mongoUri) throw new Error('Set MONGODB_URI in backend/.env first')

await connectDB(config.mongoUri)
if (await Treatment.exists()) {
  console.log('This database already has treatments, so nothing was added.')
} else {
  await seedDemoData()
  console.table(DEMO_LOGINS)
}
await disconnectDB()
