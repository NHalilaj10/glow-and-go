import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { toast } from 'react-toastify'
import Status from '../components/Status'
import StatusBadge from '../components/StatusBadge'
import { useApp } from '../context/AppContext'
import { api, errorMessage } from '../lib/api'
import { formatDate, formatTime } from '../lib/format'
import { useFetch } from '../lib/useFetch'

const MyAppointments = () => {
  const { paymentsEnabled } = useApp()
  const { data, error, reload } = useFetch('/appointments')
  const [params, setParams] = useSearchParams()
  const [busy, setBusy] = useState(false)
  const paidId = params.get('paid')

  // Stripe sends people back here with ?paid=<appointment id>. That alone proves
  // nothing, so the server checks with Stripe.
  useEffect(() => {
    if (!paidId) return
    api
      .post(`/appointments/${paidId}/verify-payment`)
      .then((res) => {
        if (res.data.paid) toast.success('Payment received', { toastId: paidId })
        else toast.info('Your payment is still processing', { toastId: paidId })
        reload()
      })
      .catch((err) => toast.error(errorMessage(err), { toastId: paidId }))
      .finally(() => setParams({}, { replace: true }))
  }, [paidId, reload, setParams])

  const act = async (action) => {
    setBusy(true)
    try {
      await action()
    } catch (err) {
      toast.error(errorMessage(err))
    }
    reload()
    setBusy(false)
  }

  const cancel = (id) =>
    window.confirm('Cancel this visit?') &&
    act(async () => {
      await api.post(`/appointments/${id}/cancel`)
      toast.success('Visit cancelled')
    })

  const pay = (id) =>
    act(async () => {
      const { data } = await api.post(`/appointments/${id}/checkout`)
      if (data.url) window.location.assign(data.url)
      else toast.success('This visit is already paid')
    })

  return (
    <div className='py-6'>
      <h1 className='page-title mb-6'>My appointments</h1>
      {data?.length ? (
        <ul className='flex flex-col gap-4'>
          {data.map((a) => (
            <li key={a._id} className='card flex flex-col justify-between gap-4 sm:flex-row sm:items-center'>
              <div className='flex flex-col gap-1 text-sm text-gray-600'>
                <h2 className='text-lg font-semibold text-gray-800'>{a.treatmentName}</h2>
                <p>{formatDate(a.date)} at {formatTime(a.time)}</p>
                <p>{a.nurse.name}, {a.nurse.credentials}</p>
                <p>{a.address}</p>
              </div>
              <div className='flex flex-col items-start gap-3 sm:items-end'>
                <div className='flex items-center gap-3'>
                  <StatusBadge appointment={a} />
                  <span className='font-semibold text-gray-800'>${a.price}</span>
                </div>
                <div className='flex gap-2 text-sm'>
                  {paymentsEnabled && !a.paid && a.status !== 'cancelled' && (
                    <button className='btn' disabled={busy} onClick={() => pay(a._id)}>Pay online</button>
                  )}
                  {a.status === 'booked' && !a.started && (
                    <button className='btn-outline' disabled={busy} onClick={() => cancel(a._id)}>Cancel</button>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <Status error={error} loading={!data}>
          You have no appointments yet. <Link className='text-orange-700 underline' to='/book'>Book your first visit</Link>
        </Status>
      )}
    </div>
  )
}

export default MyAppointments
