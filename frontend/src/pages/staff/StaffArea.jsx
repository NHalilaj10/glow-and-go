import { NavLink, Route, Routes } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import NotFound from '../NotFound'
import Dashboard from './Dashboard'
import ManageNurses from './ManageNurses'
import ManageTreatments from './ManageTreatments'
import NurseProfile from './NurseProfile'
import StaffAppointments from './StaffAppointments'

const StaffArea = () => {
  const { user } = useApp()
  const admin = user.role === 'admin'
  const tabs = [
    ['/staff', 'Dashboard'],
    ['/staff/appointments', 'Appointments'],
    ...(admin
      ? [['/staff/nurses', 'Nurses'], ['/staff/treatments', 'Treatments']]
      : [['/staff/profile', 'Public profile']]),
  ]

  return (
    <div className='py-4'>
      <nav aria-label='Staff' className='mb-8 flex gap-2 overflow-x-auto text-sm font-medium'>
        {tabs.map(([to, label]) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/staff'}
            className={({ isActive }) =>
              `shrink-0 rounded-full px-4 py-2 ${isActive ? 'bg-orange-100 text-orange-800' : 'text-gray-600 hover:text-orange-700'}`
            }
          >
            {label}
          </NavLink>
        ))}
      </nav>
      <Routes>
        <Route index element={<Dashboard />} />
        <Route path='appointments' element={<StaffAppointments />} />
        {admin && <Route path='nurses' element={<ManageNurses />} />}
        {admin && <Route path='treatments' element={<ManageTreatments />} />}
        {!admin && <Route path='profile' element={<NurseProfile />} />}
        <Route path='*' element={<NotFound />} />
      </Routes>
    </div>
  )
}

export default StaffArea
