import { Link } from 'react-router-dom'
import Avatar from '../components/Avatar'
import Status from '../components/Status'
import { useApp } from '../context/AppContext'

const Docs = () => {
  const { data, error } = useApp().nurses

  return (
    <div className='py-6'>
      <h1 className='page-title'>Our nurses</h1>
      <p className='mt-2 mb-8 text-gray-600'>Pick the person you'd like to see at your door.</p>
      {data?.length ? (
        <div className='grid gap-5 md:grid-cols-2'>
          {data.map((nurse) => (
            <article key={nurse._id} className='card flex gap-4'>
              <Avatar name={nurse.name} />
              <div className='flex flex-1 flex-col items-start gap-1'>
                <h2 className='text-lg font-semibold text-gray-800'>
                  {nurse.name}, <span className='font-normal'>{nurse.credentials}</span>
                </h2>
                <p className='text-sm font-medium text-orange-700'>{nurse.specialty}</p>
                <p className='text-sm text-gray-600'>{nurse.experienceYears} years of experience</p>
                <p className='py-2 text-sm text-gray-600'>{nurse.bio}</p>
                {nurse.available ? (
                  <Link to={`/book?nurse=${nurse._id}`} className='btn mt-auto text-sm' aria-label={`Book with ${nurse.name}`}>
                    Book
                  </Link>
                ) : (
                  <p className='mt-auto py-2 text-sm font-medium text-gray-600'>Not taking bookings right now</p>
                )}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <Status error={error} loading={!data}>No nurses yet.</Status>
      )}
    </div>
  )
}

export default Docs
