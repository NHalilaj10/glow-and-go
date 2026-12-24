import Status from '../../components/Status'
import StatusBadge from '../../components/StatusBadge'
import { useApp } from '../../context/AppContext'
import { formatDate, formatTime } from '../../lib/format'
import { useFetch } from '../../lib/useFetch'

const Dashboard = () => {
  const { user } = useApp()
  const { data, error } = useFetch('/appointments/summary')
  if (!data) return <Status error={error} loading />

  const stats = [
    ['Earnings', `$${data.earnings.toLocaleString('en-US')}`],
    ['Upcoming visits', data.upcoming],
    ['Completed visits', data.completed],
    ['Patients', data.patients],
  ]

  return (
    <>
      <h1 className='page-title mb-6'>Hello, {user.name.split(' ')[0]}</h1>
      <dl className='grid grid-cols-2 gap-4 lg:grid-cols-4'>
        {stats.map(([label, value]) => (
          <div key={label} className='card flex flex-col-reverse'>
            <dt className='text-sm text-gray-600'>{label}</dt>
            <dd className='text-3xl font-semibold text-gray-800'>{value}</dd>
          </div>
        ))}
      </dl>
      <h2 className='mt-10 mb-4 text-xl font-semibold text-gray-800'>Latest bookings</h2>
      {data.latest.length ? (
        <ul className='card divide-y divide-gray-200 py-1'>
          {data.latest.map((a) => (
            <li key={a._id} className='flex flex-wrap items-center justify-between gap-2 py-3 text-sm text-gray-600'>
              <div>
                <p className='font-medium text-gray-800'>{a.patient.name}, {a.treatmentName}</p>
                <p>{formatDate(a.date)} at {formatTime(a.time)} with {a.nurse.name}</p>
              </div>
              <StatusBadge appointment={a} />
            </li>
          ))}
        </ul>
      ) : (
        <Status>No bookings yet.</Status>
      )}
    </>
  )
}

export default Dashboard
