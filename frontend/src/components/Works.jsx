import { assets } from '../assets/assets'

const steps = [
  { image: assets.pick_therapy, text: 'Select your treatment' },
  { image: assets.pick_nurse, text: 'Choose your favorite nurse' },
  { image: assets.calendar, text: 'Book your appointment' },
]

const Works = () => {
  return (
    <section id='works' className='flex flex-col items-center gap-8 pt-16 text-gray-800'>
      <h2 className='text-3xl font-semibold tracking-wide'>
        HOW IT <span className='text-orange-700'>WORKS</span>
      </h2>
      <ol className='flex w-full max-w-4xl flex-col items-center justify-between gap-10 pt-6 text-center sm:flex-row sm:items-end'>
        {steps.map(({ image, text }, i) => (
          <li key={text} className='flex w-60 flex-col items-center gap-4'>
            <img className='h-36 object-contain' src={image} alt='' />
            <p className='font-medium'>{i + 1}. {text}</p>
          </li>
        ))}
      </ol>
      <p className='text-center sm:w-2/3 mt-4 text-gray-600'>
        Our team arrives at the scheduled time. You relax in the comfort and privacy of home.
      </p>
    </section>
  )
}

export default Works
