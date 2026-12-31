import { useCallback, useEffect, useState } from 'react'
import { api } from './api'

// Loads `path` again whenever it changes. Old data stays on screen while the new data loads.
export default function useApi(path) {
  const [state, setState] = useState({ data: null, error: null, path: null })
  const [turn, setTurn] = useState(0)

  useEffect(() => {
    if (!path) return
    const stop = new AbortController()
    api(path, { signal: stop.signal })
      .then((data) => setState({ data, error: null, path }))
      .catch((error) => { if (error.name !== 'AbortError') setState({ data: null, error, path }) })
    return () => stop.abort()
  }, [path, turn])

  const reload = useCallback(() => setTurn((n) => n + 1), [])
  return { data: state.data, error: state.error, loading: Boolean(path) && state.path !== path, reload }
}
