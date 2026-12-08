import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import StatusBadge from '../components/StatusBadge.jsx'

export default function AircraftDetail({ records, release, status, error, reload, actionMessage, actionError }) {
  const { id } = useParams()
  const [confirming, setConfirming] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const confirmationRef = useRef(null)
  const releaseButtonRef = useRef(null)
  const titleRef = useRef(null)
  const aircraft = records.find((item) => item.id === id)

  useEffect(() => {
    if (confirming) confirmationRef.current?.focus()
  }, [confirming])

  useEffect(() => {
    if (actionError && !confirming) releaseButtonRef.current?.focus()
  }, [actionError, confirming])

  if (status === 'loading') return <div className="h-96 animate-pulse rounded-xl bg-slate-200" aria-label="Loading aircraft" />
  if (status === 'error') return <div role="alert" className="rounded-xl border border-red-200 bg-white p-6"><h1 className="text-xl font-bold">Unable to load fleet</h1><p className="mt-2 text-sm text-slate-600">{error}</p><button onClick={() => reload()} className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white">Try again</button></div>
  if (!aircraft) return <div className="grid min-h-96 place-items-center rounded-xl border border-slate-200 bg-white"><div className="text-center"><h1 className="text-xl font-bold">Aircraft not found</h1><Link to="/" className="mt-3 inline-block text-sm font-bold text-blue-600">Return to fleet</Link></div></div>

  const canRelease = aircraft.status === 'AOG' || aircraft.status === 'Scheduled maintenance'
  async function handleRelease() {
    setSubmitting(true)
    const success = await release(aircraft.id)
    setSubmitting(false)
    setConfirming(false)
    if (success) titleRef.current?.focus()
  }

  return (
    <div>
      <div className="mb-6">
        <Link to="/" className="text-sm font-semibold text-slate-500 hover:text-blue-600">← Fleet overview</Link>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
          <div><p className="text-sm font-semibold text-slate-500">{aircraft.model}</p><h1 ref={titleRef} tabIndex={-1} className="mt-1 text-3xl font-bold tracking-tight">{aircraft.registration}</h1></div>
          {canRelease && !confirming && <button ref={releaseButtonRef} onClick={() => setConfirming(true)} className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-700">Release to service</button>}
        </div>
      </div>

      {confirming && (
        <section aria-labelledby="release-title" className="mb-6 rounded-xl border border-blue-200 bg-blue-50 p-5">
          <h2 ref={confirmationRef} tabIndex={-1} id="release-title" className="text-lg font-bold">Release {aircraft.registration}?</h2>
          <p className="mt-2 text-sm text-slate-600">Demo only: confirm that open work is complete. This does not constitute a real maintenance release.</p>
          <div className="mt-4 flex gap-3"><button disabled={submitting} onClick={() => { setConfirming(false); requestAnimationFrame(() => releaseButtonRef.current?.focus()) }} className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-bold disabled:opacity-60">Cancel</button><button disabled={submitting} onClick={handleRelease} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white disabled:opacity-60">{submitting ? 'Submitting…' : 'Confirm release'}</button></div>
        </section>
      )}
      {actionMessage && <p role="status" className="mb-6 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{actionMessage}</p>}
      {actionError && <p role="alert" className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{actionError}</p>}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6">
          <section className="rounded-xl border border-slate-200 bg-white p-5 md:p-6" aria-labelledby="status-heading">
            <div className="flex items-center justify-between"><h2 id="status-heading" className="font-bold">Aircraft status</h2><StatusBadge status={aircraft.status} /></div>
            <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
              {[['Base', aircraft.base], ['Next flight', aircraft.nextFlight], ['Route', aircraft.route], ['Condition', aircraft.condition]].map(([label, value]) => <div key={label}><p className="text-xs font-bold uppercase tracking-wider text-slate-400">{label}</p><p className="mt-2 text-sm font-bold text-slate-800">{value}</p></div>)}
            </div>
          </section>

          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-100 p-5"><h2 className="font-bold">Maintenance summary</h2></div>
            <div className="px-5 py-4 text-sm text-slate-600">
              <p>Last inspection: <span className="font-semibold text-slate-900">{aircraft.lastInspection}</span></p>
              <p className="mt-2">Open work orders: <span className="font-semibold text-slate-900">{aircraft.openWorkOrders}</span></p>
              <p className="mt-3 text-xs text-slate-500">Detailed maintenance history is not included in this demo.</p>
            </div>
          </section>
        </div>

        <aside className="space-y-6">
          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="font-bold">Aircraft metrics</h2>
            <dl className="mt-5 space-y-4">
              {[['Flight hours', aircraft.flightHours.toLocaleString()], ['Cycles', aircraft.cycles.toLocaleString()], ['Last inspection', aircraft.lastInspection], ['Open work orders', aircraft.openWorkOrders]].map(([label, value]) => <div key={label} className="flex justify-between border-b border-slate-100 pb-3 last:border-0"><dt className="text-sm text-slate-500">{label}</dt><dd className="text-sm font-bold">{value}</dd></div>)}
            </dl>
          </section>
          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="font-bold">Assigned technician</h2>
            {aircraft.technician === '—' ? <p className="mt-4 text-sm text-slate-500">No technician assigned</p> : <div className="mt-4 flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-full bg-slate-900 text-xs font-bold text-white">{aircraft.technician.split(' ').map((word) => word[0]).join('')}</span><div><p className="text-sm font-bold">{aircraft.technician}</p><p className="text-xs text-slate-500">Line maintenance</p></div></div>}
          </section>
        </aside>
      </div>
    </div>
  )
}
