import { useEffect, useState } from 'react'
import { api, getToken, saveToken } from '../lib/api'
import { useFetch } from '../lib/useFetch'
import { AppContext } from './AppContext'

const AppProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(!getToken())
  const treatments = useFetch('/treatments')
  const nurses = useFetch('/nurses')
  const config = useFetch('/config')

  // Restore the login from the last visit.
  useEffect(() => {
    if (!getToken()) return
    api
      .get('/auth/me')
      .then((res) => setUser(res.data))
      .catch((err) => err.response?.status === 401 && saveToken(null))
      .finally(() => setReady(true))
  }, [])

  const logIn = ({ token, user }) => {
    saveToken(token)
    setUser(user)
  }

  const logOut = () => {
    saveToken(null)
    setUser(null)
  }

  const value = {
    user,
    setUser,
    ready,
    logIn,
    logOut,
    treatments,
    nurses,
    paymentsEnabled: Boolean(config.data?.paymentsEnabled),
  }
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export default AppProvider
