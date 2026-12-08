import { useCallback, useEffect, useState } from 'react'
import { fetchAircraft, releaseAircraft } from '../api/simulatedApi.js'

export function useAircraft() {
  const [records, setRecords] = useState([])
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')
  const [actionMessage, setActionMessage] = useState('')
  const [actionError, setActionError] = useState('')

  const load = useCallback(async (shouldFail = false) => {
    setStatus('loading')
    setError('')
    try {
      const data = await fetchAircraft({ shouldFail })
      setRecords(data)
      setStatus('success')
    } catch (reason) {
      setError(reason.message)
      setStatus('error')
    }
  }, [])

  useEffect(() => {
    let active = true
    fetchAircraft().then((data) => {
      if (!active) return
      setRecords(data)
      setStatus('success')
    }, (reason) => {
      if (!active) return
      setError(reason.message)
      setStatus('error')
    })
    return () => { active = false }
  }, [])

  const release = useCallback(async (id) => {
    const previous = records.find((aircraft) => aircraft.id === id)
    if (!previous) {
      setActionError('Aircraft not found.')
      return false
    }
    setActionError('')
    setRecords((current) => current.map((aircraft) => aircraft.id === id ? { ...aircraft, status: 'In service', condition: 'Healthy', issues: 0, openWorkOrders: 0, nextFlight: '—', route: 'Not scheduled' } : aircraft))
    setActionMessage('Release request submitted')
    try {
      const updated = await releaseAircraft(id)
      setRecords((current) => current.map((aircraft) => aircraft.id === id ? updated : aircraft))
      setActionMessage(`${updated.registration} released to service`)
      return true
    } catch (reason) {
      setRecords((current) => current.map((aircraft) => aircraft.id === id ? previous : aircraft))
      setActionMessage('')
      setActionError(`Unable to release aircraft: ${reason.message}`)
      return false
    }
  }, [records])

  return { records, status, error, actionMessage, actionError, reload: load, release }
}
