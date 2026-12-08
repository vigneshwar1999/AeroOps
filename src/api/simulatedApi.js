import { aircraft as initialAircraft } from '../data/aircraft.js'

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
let records = [...initialAircraft]

export async function fetchAircraft({ shouldFail = false } = {}) {
  await wait(650)
  if (shouldFail) throw new Error('Fleet telemetry could not be loaded.')
  return structuredClone(records)
}

export async function releaseAircraft(id) {
  await wait(500)
  const aircraft = records.find((item) => item.id === id)
  if (!aircraft) throw new Error('Aircraft not found.')
  if (aircraft.status === 'In service') throw new Error('Aircraft is already in service.')
  records = records.map((aircraft) => aircraft.id === id ? {
    ...aircraft,
    status: 'In service',
    nextFlight: '—',
    route: 'Not scheduled',
    condition: 'Healthy',
    issues: 0,
    openWorkOrders: 0,
  } : aircraft)
  return structuredClone(records.find((aircraft) => aircraft.id === id))
}
