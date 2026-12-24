import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import Status from './Status'
import TreatmentCard from './TreatmentCard'

const TopTreatments = () => {
  const { data, error } = useApp().treatments

  return (
    <section className='flex flex-col items-center gap-8 py-16'>
      <h2 className='text-3xl font-semibold tracking-wide text-gray-800'>
        OUR <span className='text-orange-700'>TREATMENTS</span>
      </h2>
      {data?.length ? (
        <div className='grid w-full gap-5 sm:grid-cols-2 lg:grid-cols-3'>
          {data.slice(0, 3).map((t) => <TreatmentCard key={t._id} treatment={t} />)}
        </div>
      ) : (
        <Status error={error} loading={!data}>New treatments are coming soon.</Status>
      )}
      <Link to='/treatments' className='btn-outline'>See all treatments</Link>
    </section>
  )
}

export default TopTreatments
