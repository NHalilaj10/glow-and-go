import { Link } from 'react-router-dom'
import { assets } from '../assets/assets'

const Header = () => {
  return (
    <div className='bg-gradient-to-r from-orange-700 via-orange-500 to-orange-400 md:to-orange-100 flex flex-col md:flex-row rounded-lg overflow-hidden'>
      <div className='md:w-1/2 flex flex-col items-start justify-center gap-4 py-10 px-6 md:px-10 lg:pl-16 lg:pr-6 md:py-[7vw]'>
        <h1 className='text-3xl lg:text-4xl text-white font-bold leading-tight'>GLOW&GO IV Therapy</h1>
        <p className='text-xl md:text-2xl lg:text-3xl text-white font-semibold leading-tight'>
          Wellness isn't just a goal, <br className='hidden sm:block' />
          it's a lifestyle
        </p>
        <p className='text-white max-w-md'>
          We bring IV therapy directly to your door: a calm, comfortable experience at home, with a nurse by your side
          the whole time.
        </p>
        <Link
          to='/book'
          className='flex items-center gap-2 bg-white py-3 px-5 rounded-full text-gray-700 text-sm font-medium hover:scale-105 transition-all duration-300'
        >
          Book Appointment <img className='w-3' src={assets.arrow} alt='' />
        </Link>
      </div>

      <div className='md:w-1/2 relative'>
        <img className='w-full md:absolute bottom-0 right-0 h-auto' src={assets.tea} alt='Woman relaxing on a sofa with a cup of tea' />
      </div>
    </div>
  )
}

export default Header
