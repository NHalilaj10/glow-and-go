import Stripe from 'stripe'
import { config } from '../config/env.js'
import { HttpError } from './errors.js'

let stripe = config.stripeKey ? new Stripe(config.stripeKey) : null

export const paymentsEnabled = () => Boolean(stripe)

// Lets the tests swap in a fake Stripe client.
export const setStripeClient = (client) => {
  stripe = client
}

const requireStripe = () => {
  if (!stripe) throw new HttpError(503, 'Online payment is not set up')
  return stripe
}

// Asks Stripe whether the appointment's checkout was paid, and records it.
// Returns the Stripe session, or null if checkout was never started.
export async function syncPayment(appointment) {
  if (!appointment.stripeSessionId) return null
  const session = await requireStripe().checkout.sessions.retrieve(appointment.stripeSessionId)
  if (session.payment_status === 'paid' && !appointment.paid) {
    appointment.paid = true
    await appointment.save()
  }
  return session
}

export async function startCheckout(appointment, email) {
  const client = requireStripe()
  const existing = await syncPayment(appointment)
  if (appointment.paid) return null
  if (existing?.status === 'open') return existing.url

  const session = await client.checkout.sessions.create({
    mode: 'payment',
    customer_email: email,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: 'usd',
          unit_amount: appointment.price * 100,
          product_data: { name: `${appointment.treatmentName} on ${appointment.date} at ${appointment.time}` },
        },
      },
    ],
    metadata: { appointmentId: appointment.id },
    success_url: `${config.frontendUrl}/my-appointments?paid=${appointment.id}`,
    cancel_url: `${config.frontendUrl}/my-appointments`,
  })
  appointment.stripeSessionId = session.id
  await appointment.save()
  return session.url
}

// Run before cancelling: closes an unfinished checkout, or refunds a paid one.
export async function releasePayment(appointment) {
  const session = await syncPayment(appointment)
  if (!session) return
  if (session.status === 'open') {
    await stripe.checkout.sessions.expire(session.id)
  } else if (appointment.paid && !appointment.refunded) {
    await stripe.refunds.create(
      { payment_intent: session.payment_intent },
      { idempotencyKey: `refund-${appointment.id}` },
    )
    appointment.refunded = true
  }
}
