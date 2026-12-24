import Status from '../components/Status'
import TreatmentCard from '../components/TreatmentCard'
import { useApp } from '../context/AppContext'

const Treatments = () => {
  const { data, error } = useApp().treatments

  return (
    <div className='py-6'>
      <h1 className='page-title'>Treatments</h1>
      <p className='mt-2 mb-8 text-gray-600'>Every visit includes a short health check before the drip starts.</p>
      {data?.length ? (
        <div className='grid gap-5 sm:grid-cols-2 lg:grid-cols-3'>
          {data.map((t) => <TreatmentCard key={t._id} treatment={t} />)}
        </div>
      ) : (
        <Status error={error} loading={!data}>New treatments are coming soon.</Status>
      )}
    </div>
  )
}

export default Treatments
