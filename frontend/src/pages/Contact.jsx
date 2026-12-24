import { assets } from '../assets/assets'

// Placeholder details: replace them with real ones before using this for a business.
const Contact = () => {
  return (
    <div className='py-6'>
      <h1 className='page-title'>Contact</h1>
      <div className='mt-8 flex flex-col items-center gap-10 md:flex-row'>
        <img className='w-full max-w-sm rounded-xl bg-orange-100 px-6 pt-6' src={assets.pick_nurse} alt='' />
        <dl className='grid gap-5 text-gray-600 [&_dt]:font-semibold [&_dt]:text-gray-800'>
          <div>
            <dt>Phone</dt>
            <dd><a className='hover:text-orange-700' href='tel:+15550100100'>(555) 010-0100</a></dd>
          </div>
          <div>
            <dt>Email</dt>
            <dd><a className='hover:text-orange-700' href='mailto:hello@example.com'>hello@example.com</a></dd>
          </div>
          <div>
            <dt>Visits</dt>
            <dd>Every day, first visit at 9 AM and last at 5 PM</dd>
          </div>
          <div>
            <dt>Need to change a booking?</dt>
            <dd>You can cancel any upcoming visit from My Appointments, then book a new time.</dd>
          </div>
        </dl>
      </div>
    </div>
  )
}

export default Contact
