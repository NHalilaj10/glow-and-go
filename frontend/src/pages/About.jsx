import { Link } from 'react-router-dom'
import { assets } from '../assets/assets'

const points = [
  ['We come to you', 'Your nurse brings everything needed, so there is no waiting room and no drive home.'],
  ['You choose your nurse', "Read each nurse's background, then book the one you feel comfortable with."],
  ['Clear prices', 'The price you see on a treatment is the price of the visit.'],
]

const About = () => {
  return (
    <div className='py-6'>
      <h1 className='page-title'>About us</h1>
      <div className='mt-8 flex flex-col items-center gap-10 md:flex-row'>
        <img className='w-full max-w-md rounded-xl bg-orange-100 md:w-2/5' src={assets.tea} alt='' />
        <div className='flex flex-col items-start gap-4 text-gray-600'>
          <p>
            Glow&amp;Go IV brings IV therapy to your living room. We started with a simple idea: looking after yourself
            should feel restful from start to finish, and it's easier to rest at home.
          </p>
          <p>
            IV therapy isn't right for everyone. Tell us about any conditions, medicines or allergies when you book, and
            talk to your doctor first if you are pregnant or have heart or kidney problems.
          </p>
          <Link to='/book' className='btn'>Book a visit</Link>
        </div>
      </div>
      <h2 className='mt-14 mb-6 text-2xl font-semibold text-gray-800'>Why Glow&amp;Go</h2>
      <div className='grid gap-5 md:grid-cols-3'>
        {points.map(([title, text]) => (
          <div key={title} className='card'>
            <h3 className='font-semibold text-gray-800'>{title}</h3>
            <p className='mt-2 text-sm text-gray-600'>{text}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

export default About
