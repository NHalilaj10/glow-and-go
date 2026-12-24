import { useCallback, useEffect, useState } from 'react'
import { api, errorMessage } from './api'

// Loads `path` and gives back { data, error, reload }. Pass null to skip.
export function useFetch(path) {
  const [state, setState] = useState({})
  const [version, setVersion] = useState(0)

  useEffect(() => {
    if (!path) return
    let current = true
    api
      .get(path)
      .then((res) => current && setState({ path, data: res.data }))
      .catch((err) => current && setState({ path, error: errorMessage(err) }))
    return () => {
      current = false
    }
  }, [path, version])

  const reload = useCallback(() => setVersion((v) => v + 1), [])
  // Never show the previous path's data while a new one loads.
  return state.path === path ? { ...state, reload } : { reload }
}
