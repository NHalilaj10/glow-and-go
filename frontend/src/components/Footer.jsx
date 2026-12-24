import { Link } from 'react-router-dom'

const Footer = () => (
  <footer className='mt-16 border-t border-gray-300 py-8 text-sm text-gray-600'>
    <div className='flex flex-col justify-between gap-4 sm:flex-row'>
      <p className='max-w-xl'>
        Glow&amp;Go IV is a portfolio project, not a real clinic. Nothing here is medical advice, and bookings are not
        real.
      </p>
      <nav aria-label='Footer' className='flex gap-5'>
        <Link className='hover:text-orange-700' to='/treatments'>Treatments</Link>
        <Link className='hover:text-orange-700' to='/about'>About</Link>
        <Link className='hover:text-orange-700' to='/contact'>Contact</Link>
      </nav>
    </div>
  </footer>
)

export default Footer
