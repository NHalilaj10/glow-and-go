import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { assets } from '../assets/assets'
import { useApp } from '../context/AppContext'

const pages = [
  ['/', 'HOME'],
  ['/treatments', 'TREATMENTS'],
  ['/nurses', 'NURSES'],
  ['/about', 'ABOUT'],
  ['/contact', 'CONTACT'],
]

const Menu = () => {
  const { user, ready, logOut } = useApp()
  const navigate = useNavigate()
  const location = useLocation()
  const [open, setOpen] = useState(null) // 'nav' (phones), 'account' or null

  // Close whichever menu is open after moving to another page.
  useEffect(() => setOpen(null), [location])

  const toggle = (name) => setOpen(open === name ? null : name)

  const accountLinks =
    user?.role === 'patient'
      ? [['/my-profile', 'My Profile'], ['/my-appointments', 'My Appointments']]
      : [['/staff', 'Dashboard'], ['/my-profile', 'My Profile']]

  return (
    <header
      className='relative flex items-center justify-between gap-4 text-sm py-1 mb-5 border-b border-gray-400'
      onKeyDown={(e) => e.key === 'Escape' && setOpen(null)}
    >
      <Link to='/'>
        <img className='w-40 lg:w-52' src={assets.logo} alt='Glow&Go IV home' />
      </Link>

      <nav aria-label='Main' className='hidden md:flex items-start gap-5 lg:gap-10 font-medium'>
        {pages.map(([to, label]) => (
          <NavLink key={to} to={to} className='hover:text-orange-700'>
            <span className='block py-1'>{label}</span>
            <hr className='border-none h-0.5 bg-orange-500 w-3/5 m-auto hidden' />
          </NavLink>
        ))}
      </nav>

      <div className='flex items-center gap-2'>
        {user && (
          <div className='relative'>
            <button
              className='flex items-center gap-2 cursor-pointer p-1'
              aria-label='Account menu'
              aria-expanded={open === 'account'}
              onClick={() => toggle('account')}
            >
              <img className='w-8' src={assets.profile} alt='' />
              <img className='w-2.5' src={assets.dropdown} alt='' />
            </button>
            {open === 'account' && (
              <div className='absolute top-full right-0 mt-2 z-20 min-w-48 bg-stone-100 rounded shadow-md flex flex-col items-start gap-4 p-4 text-base font-medium text-gray-700'>
                {accountLinks.map(([to, label]) => (
                  <Link key={to} to={to} className='hover:text-orange-700'>{label}</Link>
                ))}
                <button
                  className='hover:text-orange-700 cursor-pointer'
                  onClick={() => {
                    navigate('/')
                    logOut()
                  }}
                >
                  Log Out
                </button>
              </div>
            )}
          </div>
        )}
        {ready && !user && (
          <>
            <Link to='/create' className='btn hidden lg:inline-flex'>Create Account</Link>
            <Link to='/login' className='btn-outline'>Log In</Link>
          </>
        )}
        <button
          className='md:hidden p-2 text-2xl leading-none cursor-pointer'
          aria-label='Menu'
          aria-expanded={open === 'nav'}
          onClick={() => toggle('nav')}
        >
          {open === 'nav' ? '✕' : '☰'}
        </button>
      </div>

      {open === 'nav' && (
        <nav aria-label='Mobile' className='md:hidden absolute top-full inset-x-0 z-20 bg-white shadow-lg rounded-b-lg flex flex-col p-4 font-medium'>
          {pages.map(([to, label]) => (
            <NavLink key={to} to={to} className={({ isActive }) => `py-3 ${isActive ? 'text-orange-700' : ''}`}>
              {label}
            </NavLink>
          ))}
          {!user && <Link to='/create' className='btn mt-3'>Create Account</Link>}
        </nav>
      )}
    </header>
  )
}

export default Menu
