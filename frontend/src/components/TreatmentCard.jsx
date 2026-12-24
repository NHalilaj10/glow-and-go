import { Link } from 'react-router-dom'

const TreatmentCard = ({ treatment }) => (
  <article className='card flex flex-col gap-3 transition-shadow hover:shadow-md'>
    <div className='flex items-start justify-between gap-3'>
      <h2 className='text-lg font-semibold text-gray-800'>{treatment.name}</h2>
      <p className='text-lg font-semibold text-orange-700'>${treatment.price}</p>
    </div>
    <p className='text-sm text-gray-600'>{treatment.summary}</p>
    <p className='text-sm text-gray-600'>
      <span className='font-medium text-gray-800'>Contains:</span> {treatment.ingredients.join(', ') || 'Ask your nurse'}
    </p>
    <div className='mt-auto flex items-center justify-between pt-2 text-sm'>
      <span className='text-gray-600'>{treatment.durationMinutes} min</span>
      <Link to={`/book?treatment=${treatment._id}`} className='btn' aria-label={`Book ${treatment.name}`}>
        Book
      </Link>
    </div>
  </article>
)

export default TreatmentCard
