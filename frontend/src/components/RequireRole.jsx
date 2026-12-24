import { Navigate, useLocation } from 'react-router-dom'
import { useApp } from '../context/AppContext'

// Any logged-in user when no roles are given. The API checks access as well.
const RequireRole = ({ roles, children }) => {
  const { user, ready } = useApp()
  const location = useLocation()
  if (!ready) return <p className='py-16 text-center text-gray-600'>Loading…</p>
  if (!user) return <Navigate to='/login' replace state={{ from: location.pathname + location.search }} />
  if (roles && !roles.includes(user.role)) return <Navigate to={user.role === 'patient' ? '/' : '/staff'} replace />
  return children
}

export default RequireRole
