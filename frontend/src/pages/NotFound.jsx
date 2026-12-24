import { Link } from 'react-router-dom'

const NotFound = () => (
  <div className='flex flex-col items-center gap-5 py-20'>
    <h1 className='page-title'>Page not found</h1>
    <Link to='/' className='btn'>Back to home</Link>
  </div>
)

export default NotFound
