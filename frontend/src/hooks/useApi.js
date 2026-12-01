import { useEffect, useState } from 'react'
import { apiFetch } from '../lib/api'

// Loads GET <path> from the backend and reloads when the path changes
// refreshMs: load again every N milliseconds 
// stopWhen(data) stops refreshing once it returns true
export function useApi(path, { refreshMs = 0, stopWhen } = {}) {
  const [result, setResult] = useState({ path: null, data: null, error: null })
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let active = true
    let timer = null

    function load() {
      apiFetch(path)
        .then((data) => {
          if (!active) return
          setResult({ path, data, error: null })
          if (timer && stopWhen?.(data)) {
            clearInterval(timer)
            timer = null
          }
        })
        .catch((error) => active && setResult({ path, data: null, error }))
    }

    load()
    if (refreshMs > 0) timer = setInterval(load, refreshMs)

    // Ignore answers and stop the timer if the page closes or the path changes
    return () => {
      active = false
      if (timer) clearInterval(timer)
    }
  }, [path, refreshMs, stopWhen, version])

  // Still loading until we have a result for this exact path
  const ready = result.path === path
  return {
    data: ready ? result.data : null,
    error: ready ? result.error : null,
    loading: !ready,
    // Load again now, e.g. after the user changed something
    reload: () => setVersion((v) => v + 1),
  }
}