import app from './app.js'
import { config } from './config/env.js'
import { connectDB, disconnectDB } from './config/db.js'
import { DEMO_LOGINS, ensureAdmin, seedDemoData } from './seed/demo.js'

await connectDB(config.mongoUri)
await ensureAdmin(config.adminEmail, config.adminPassword)

if (!config.mongoUri) {
  await seedDemoData()
  console.log('No MONGODB_URI set: using a temporary database. Data is lost on restart.')
  console.table(DEMO_LOGINS)
}

const server = app.listen(config.port, (err) => {
  if (err) throw err
  console.log(`API running on http://localhost:${config.port}`)
})

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => {
    server.close()
    server.closeAllConnections()
    disconnectDB().finally(() => process.exit(0))
  })
}
