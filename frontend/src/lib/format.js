// Dates arrive as YYYY-MM-DD in the clinic's time zone. Formatting them as UTC
// keeps the calendar day the same wherever the visitor is.
export const formatDate = (date, options = { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString('en-US', { ...options, timeZone: 'UTC' })

export const formatTime = (time) => {
  const hour = Number(time.slice(0, 2))
  return `${hour % 12 || 12}:${time.slice(3)} ${hour < 12 ? 'AM' : 'PM'}`
}
