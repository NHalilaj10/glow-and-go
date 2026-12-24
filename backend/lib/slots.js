import { config } from '../config/env.js'

export const BOOKING_DAYS = 14
export const TIMES = ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00']

// Dates and times are plain strings in the clinic's time zone, so they sort and
// compare correctly without depending on where the server or patient is.
export function clinicNow() {
  const formatted = new Intl.DateTimeFormat('sv-SE', {
    timeZone: config.timezone,
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date())
  const [date, time] = formatted.split(' ')
  return { date, time }
}

export function addDays(date, days) {
  const d = new Date(`${date}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

export function hasStarted(date, time) {
  const now = clinicNow()
  return `${date} ${time}` <= `${now.date} ${now.time}`
}

export function bookingDates() {
  const { date } = clinicNow()
  return Array.from({ length: BOOKING_DAYS }, (_, i) => addDays(date, i))
}

export function isBookable(date, time) {
  return bookingDates().includes(date) && TIMES.includes(time) && !hasStarted(date, time)
}
