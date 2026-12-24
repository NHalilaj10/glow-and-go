import crypto from 'node:crypto'

try {
  process.loadEnvFile(new URL('../.env', import.meta.url))
} catch (err) {
  if (err.code !== 'ENOENT') throw err
}

const { env } = process
const production = env.NODE_ENV === 'production'

if (production) {
  for (const key of ['MONGODB_URI', 'JWT_SECRET']) {
    if (!env[key]) throw new Error(`${key} must be set in production`)
  }
}

export const config = {
  production,
  port: Number(env.PORT) || 4000,
  mongoUri: env.MONGODB_URI || '',
  // Without a configured secret, logins last until the server restarts.
  jwtSecret: env.JWT_SECRET || crypto.randomBytes(32).toString('hex'),
  adminEmail: env.ADMIN_EMAIL || '',
  adminPassword: env.ADMIN_PASSWORD || '',
  timezone: env.CLINIC_TIMEZONE || 'America/New_York',
  frontendUrl: (env.FRONTEND_URL || 'http://localhost:5173').replace(/\/$/, ''),
  stripeKey: env.STRIPE_SECRET_KEY || '',
}
