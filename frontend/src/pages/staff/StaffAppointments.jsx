import { useState } from 'react'
import { toast } from 'react-toastify'
import Status from '../../components/Status'
import StatusBadge from '../../components/StatusBadge'
import { api, errorMessage } from '../../lib/api'
import { formatDate, formatTime } from '../../lib/format'
import { useFetch } from '../../lib/useFetch'

const filters = ['all', 'booked', 'completed', 'cancelled']

const StaffAppointments = () => {
  const { data, error, reload } = useFetch('/appointments')
  const [filter, setFilter] = useState('all')
  const [busy, setBusy] = useState(false)
  const shown = data?.filter((a) => filter === 'all' || a.status === filter)

  const act = async (id, action) => {
    if (action === 'cancel' && !window.confirm('Cancel this visit?')) return
    setBusy(true)
    try {
      await api.post(`/appointments/${id}/${action}`)
      toast.success(action === 'cancel' ? 'Visit cancelled' : 'Visit completed')
    } catch (err) {
      toast.error(errorMessage(err))
    }
    reload()
    setBusy(false)
  }

  return (
    <>
      <div className='mb-6 flex flex-wrap items-center justify-between gap-4'>
        <h1 className='page-title'>Appointments</h1>
        <label className='text-sm'>Show{' '}
          <select className='field ml-1 inline w-auto capitalize' value={filter} onChange={(e) => setFilter(e.target.value)}>
            {filters.map((f) => <option key={f}>{f}</option>)}
          </select>
        </label>
      </div>
      {shown?.length ? (
        <ul className='flex flex-col gap-4'>
          {shown.map((a) => (
            <li key={a._id} className='card flex flex-col justify-between gap-4 text-sm text-gray-600 md:flex-row md:items-center'>
              <div className='flex flex-col gap-1'>
                <h2 className='text-base font-semibold text-gray-800'>
                  {formatDate(a.date)} at {formatTime(a.time)}
                </h2>
                <p>{a.treatmentName} (${a.price}) with {a.nurse.name}</p>
                <p>{a.patient.name} · {a.phone} · {a.address}</p>
                {a.notes && <p><span className='font-medium text-gray-800'>Health notes:</span> {a.notes}</p>}
              </div>
              <div className='flex shrink-0 flex-col items-start gap-3 md:items-end'>
                <StatusBadge appointment={a} />
                {a.status === 'booked' && (
                  <div className='flex gap-2'>
                    {a.started && (
                      <button className='btn' disabled={busy} onClick={() => act(a._id, 'complete')}>Complete</button>
                    )}
                    <button className='btn-outline' disabled={busy} onClick={() => act(a._id, 'cancel')}>Cancel</button>
                  </div>
                )}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <Status error={error} loading={!data}>No appointments to show.</Status>
      )}
    </>
  )
}

export default StaffAppointments
