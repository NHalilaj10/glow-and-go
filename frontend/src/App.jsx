import { lazy, Suspense, useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import Footer from './components/Footer'
import Menu from './components/Menu'
import RequireRole from './components/RequireRole'
import About from './pages/About'
import Appointment from './pages/Appointment'
import Contact from './pages/Contact'
import CreateAccount from './pages/CreateAccount'
import Docs from './pages/Docs'
import Home from './pages/Home'
import Login from './pages/Login'
import MyAppointments from './pages/MyAppointments'
import MyProfile from './pages/MyProfile'
import NotFound from './pages/NotFound'
import Treatments from './pages/Treatments'

// Patients never need the staff pages, so they load separately.
const StaffArea = lazy(() => import('./pages/staff/StaffArea'))

const App = () => {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className='mx-4 flex min-h-screen flex-col sm:mx-[10%]'>
      <Menu />
      <main className='flex-1'>
        <Suspense fallback={<p className='py-16 text-center text-gray-600'>Loading…</p>}>
          <Routes>
            <Route path='/' element={<Home />} />
            <Route path='/treatments' element={<Treatments />} />
            <Route path='/nurses' element={<Docs />} />
            <Route path='/book' element={<Appointment />} />
            <Route path='/about' element={<About />} />
            <Route path='/contact' element={<Contact />} />
            <Route path='/login' element={<Login />} />
            <Route path='/create' element={<CreateAccount />} />
            <Route path='/my-profile' element={<RequireRole><MyProfile /></RequireRole>} />
            <Route path='/my-appointments' element={<RequireRole roles={['patient']}><MyAppointments /></RequireRole>} />
            <Route path='/staff/*' element={<RequireRole roles={['nurse', 'admin']}><StaffArea /></RequireRole>} />
            <Route path='*' element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
      <ToastContainer position='bottom-right' />
    </div>
  )
}

export default App
