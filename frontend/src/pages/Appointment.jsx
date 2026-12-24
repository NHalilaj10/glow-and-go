import { useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'react-toastify'
import Avatar from '../components/Avatar'
import Status from '../components/Status'
import { useApp } from '../context/AppContext'
import { api, errorMessage } from '../lib/api'
import { formatDate, formatTime } from '../lib/format'
import { useFetch } from '../lib/useFetch'

const choice = (selected) =>
  `rounded-xl border p-4 text-left cursor-pointer transition-colors ${
    selected ? 'border-orange-700 bg-orange-50 ring-1 ring-orange-700' : 'border-gray-300 hover:border-orange-700'
  }`

const Step = ({ number, title, children }) => (
  <section className='py-6'>
    <h2 className='mb-4 text-xl font-semibold text-gray-800'>
      <span className='text-orange-700'>{number}.</span> {title}
    </h2>
    {children}
  </section>
)

const Appointment = () => {
  const { user, treatments, nurses } = useApp()
  const navigate = useNavigate()
  const location = useLocation()
  // Choices live in the URL, so they survive a refresh or a trip to the login page.
  const [params, setParams] = useSearchParams()
  const [busy, setBusy] = useState(false)

  const treatment = treatments.data?.find((t) => t._id === params.get('treatment'))
  const openNurses = nurses.data?.filter((n) => n.available)
  const nurse = openNurses?.find((n) => n._id === params.get('nurse'))
  const slots = useFetch(nurse ? `/nurses/${nurse._id}/slots` : null)
  const openDays = slots.data?.filter((d) => d.times.length)
  const day = openDays?.find((d) => d.date === params.get('date')) ?? openDays?.[0]
  const time = day?.times.find((t) => t === params.get('time'))

  const choose = (changes) =>
    setParams(
      (current) => {
        for (const [key, value] of Object.entries(changes)) {
          if (value) current.set(key, value)
          else current.delete(key)
        }
        return current
      },
      { replace: true, preventScrollReset: true },
    )

  const submit = async (e) => {
    e.preventDefault()
    const details = Object.fromEntries(new FormData(e.target))
    setBusy(true)
    try {
      await api.post('/appointments', {
        ...details,
        treatmentId: treatment._id,
        nurseId: nurse._id,
        date: day.date,
        time,
      })
      toast.success('Your visit is booked')
      navigate('/my-appointments')
    } catch (err) {
      toast.error(errorMessage(err))
      setBusy(false)
      if (err.response?.status === 409) {
        choose({ time: null })
        slots.reload()
      }
    }
  }

  const complete = treatment && nurse && time

  return (
    <div className='max-w-4xl py-6'>
      <h1 className='page-title'>Book a visit</h1>

      <Step number={1} title='Select your treatment'>
        {treatments.data?.length ? (
          <div className='grid gap-3 sm:grid-cols-2 lg:grid-cols-3'>
            {treatments.data.map((t) => (
              <button key={t._id} type='button' aria-pressed={t === treatment} className={choice(t === treatment)} onClick={() => choose({ treatment: t._id })}>
                <span className='block font-semibold text-gray-800'>{t.name}</span>
                <span className='text-sm text-gray-600'>${t.price} · {t.durationMinutes} min</span>
              </button>
            ))}
          </div>
        ) : (
          <Status error={treatments.error} loading={!treatments.data}>No treatments can be booked right now.</Status>
        )}
      </Step>

      <Step number={2} title='Choose your nurse'>
        {openNurses?.length ? (
          <div className='grid gap-3 sm:grid-cols-2'>
            {openNurses.map((n) => (
              <button
                key={n._id}
                type='button'
                aria-pressed={n === nurse}
                className={`${choice(n === nurse)} flex items-center gap-3`}
                onClick={() => choose({ nurse: n._id, date: null, time: null })}
              >
                <Avatar name={n.name} className='size-11 text-base' />
                <span>
                  <span className='block font-semibold text-gray-800'>{n.name}, {n.credentials}</span>
                  <span className='text-sm text-gray-600'>{n.specialty}</span>
                </span>
              </button>
            ))}
          </div>
        ) : (
          <Status error={nurses.error} loading={!nurses.data}>No nurses are taking bookings right now.</Status>
        )}
      </Step>

      <Step number={3} title='Pick a time'>
        {!nurse ? (
          <p className='text-gray-600'>Choose a nurse to see their open times.</p>
        ) : !day ? (
          <Status error={slots.error} loading={!slots.data}>{nurse.name} is fully booked for the next two weeks.</Status>
        ) : (
          <>
            <div className='grid grid-cols-4 gap-2 sm:grid-cols-7'>
              {openDays.map((d) => (
                <button key={d.date} type='button' aria-pressed={d === day} className={`${choice(d === day)} px-1 py-3 text-center`} onClick={() => choose({ date: d.date, time: null })}>
                  <span className='block text-center text-sm text-gray-600'>{formatDate(d.date, { weekday: 'short' })}</span>
                  <span className='block text-center font-semibold text-gray-800'>{formatDate(d.date, { month: 'short', day: 'numeric' })}</span>
                </button>
              ))}
            </div>
            <div className='mt-5 flex flex-wrap gap-2'>
              {day.times.map((t) => (
                <button key={t} type='button' aria-pressed={t === time} className={`${choice(t === time)} px-4 py-2 text-sm`} onClick={() => choose({ date: day.date, time: t })}>
                  {formatTime(t)}
                </button>
              ))}
            </div>
          </>
        )}
      </Step>

      <Step number={4} title='Where should we come?'>
        {!user ? (
          <button className='btn' onClick={() => navigate('/login', { state: { from: location.pathname + location.search } })}>
            Log in to finish booking
          </button>
        ) : user.role !== 'patient' ? (
          <p className='text-gray-600'>Staff accounts can't book visits. Log in as a patient instead.</p>
        ) : (
          <form onSubmit={submit} className='card flex flex-col gap-4'>
            <label className='text-sm'>Address
              <input className='field' name='address' autoComplete='street-address' defaultValue={user.address} maxLength={300} required />
            </label>
            <label className='text-sm'>Phone
              <input className='field' name='phone' type='tel' autoComplete='tel' defaultValue={user.phone} maxLength={40} required />
            </label>
            <label className='text-sm'>Allergies, conditions or medicines we should know about (optional)
              <textarea className='field' name='notes' rows={3} maxLength={1000} />
            </label>
            <p className='text-gray-800'>
              {complete
                ? `${treatment.name} with ${nurse.name}, ${formatDate(day.date)} at ${formatTime(time)}. $${treatment.price}.`
                : 'Choose a treatment, a nurse and a time above to continue.'}
            </p>
            <button className='btn self-start' disabled={!complete || busy}>Book visit</button>
          </form>
        )}
      </Step>
    </div>
  )
}

export default Appointment
