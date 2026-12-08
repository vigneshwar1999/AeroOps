import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import StatusBadge from '../components/StatusBadge.jsx'

function Skeleton() {
  return (
    <div className="animate-pulse" aria-label="Loading fleet data">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{[1,2,3,4].map((item) => <div key={item} className="h-28 rounded-xl bg-slate-200" />)}</div>
      <div className="mt-6 h-96 rounded-xl bg-slate-200" />
    </div>
  )
}

export default function Dashboard({ records, status, error, reload, actionMessage }) {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [base, setBase] = useState('All bases')
  const [sort, setSort] = useState('utilization')

  const bases = useMemo(() => ['All bases', ...new Set(records.map((item) => item.base))], [records])
  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return records
      .filter((item) => filter === 'All' || item.status === filter)
      .filter((item) => base === 'All bases' || item.base === base)
      .filter((item) => !query || [item.registration, item.model, item.id, item.route].join(' ').toLowerCase().includes(query))
      .sort((a, b) => sort === 'registration' ? a.registration.localeCompare(b.registration) : sort === 'status' ? a.status.localeCompare(b.status) : b.utilization - a.utilization)
  }, [records, search, filter, base, sort])

  const counts = useMemo(() => ({
    total: records.length,
    service: records.filter((item) => item.status === 'In service').length,
    maintenance: records.filter((item) => item.status === 'Scheduled maintenance').length,
    aog: records.filter((item) => item.status === 'AOG').length,
  }), [records])

  if (status === 'loading') return <Skeleton />
  if (status === 'error') return (
    <div className="grid min-h-[520px] place-items-center rounded-xl border border-slate-200 bg-white">
      <div className="max-w-sm text-center">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-red-50 text-red-600">!</span>
        <h1 className="mt-4 text-xl font-bold">Unable to load fleet</h1>
        <p className="mt-2 text-sm text-slate-500">{error}</p>
        <button onClick={() => reload()} className="mt-5 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-700">Try again</button>
      </div>
    </div>
  )

  return (
    <div>
      {actionMessage && <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800" role="status">{actionMessage}</div>}
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-slate-500">Operations control · Sample fleet data</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight md:text-[28px]">Fleet operations</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => reload(true)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50" title="Demonstrate error handling">Demo load failure</button>
          <button onClick={() => reload()} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white shadow-sm hover:bg-blue-700">Refresh fleet</button>
        </div>
      </div>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label="Fleet summary">
        {[
          ['Fleet size', counts.total, 'aircraft', 'text-slate-900'],
          ['In service', counts.service, `${counts.total ? Math.round(counts.service / counts.total * 100) : 0}% available`, 'text-emerald-600'],
          ['Maintenance', counts.maintenance, 'scheduled', 'text-amber-600'],
          ['AOG', counts.aog, 'requires action', 'text-red-600'],
        ].map(([label, value, note, color]) => (
          <article key={label} className="rounded-xl border border-slate-200 bg-white p-4 md:p-5">
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-400">{label}</p>
            <p className={`mt-3 text-3xl font-bold tracking-tight ${color}`}>{value}</p>
            <p className="mt-1 text-xs text-slate-500">{note}</p>
          </article>
        ))}
      </section>

      <section className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]" aria-label="Fleet workspace">
        <div className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="border-b border-slate-100 p-4">
            <div className="flex flex-col gap-3 md:flex-row md:items-center">
              <label className="relative min-w-0 flex-1">
                <span className="sr-only">Search fleet</span>
                <svg className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>
                <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search tail number, model, route…" className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
              </label>
              <div className="flex gap-2">
                <label className="sr-only" htmlFor="status-filter">Status</label>
                <select id="status-filter" value={filter} onChange={(event) => setFilter(event.target.value)} className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-600 outline-none focus:border-blue-500">
                  {['All', 'In service', 'Scheduled maintenance', 'AOG'].map((item) => <option key={item}>{item}</option>)}
                </select>
                <label className="sr-only" htmlFor="base-filter">Base</label>
                <select id="base-filter" value={base} onChange={(event) => setBase(event.target.value)} className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-600 outline-none focus:border-blue-500">
                  {bases.map((item) => <option key={item}>{item}</option>)}
                </select>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between gap-3 text-sm text-slate-500">
              <span role="status">{filtered.length} of {records.length} aircraft</span>
              <label className="flex items-center gap-2" htmlFor="sort">Sort by
                <select id="sort" value={sort} onChange={(event) => setSort(event.target.value)} className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-sm font-semibold text-slate-700">
                  <option value="utilization">Utilization</option><option value="registration">Tail number</option><option value="status">Status</option>
                </select>
              </label>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="grid min-h-80 place-items-center px-6 text-center">
              <div><span className="mx-auto block h-10 w-10 rounded-full bg-slate-100" /><h2 className="mt-3 font-bold">No aircraft match</h2><p className="mt-1 text-sm text-slate-500">Try changing your search or filters.</p><button onClick={() => { setSearch(''); setFilter('All'); setBase('All bases') }} className="mt-4 text-sm font-bold text-blue-600">Clear filters</button></div>
            </div>
          ) : (
            <>
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left">
                  <thead className="border-b border-slate-100 bg-slate-50/60 text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">
                    <tr><th scope="col" className="px-5 py-3">Aircraft</th><th scope="col" className="px-5 py-3">Base</th><th scope="col" className="px-5 py-3">Status</th><th scope="col" className="px-5 py-3">Next flight</th><th scope="col" className="px-5 py-3">Utilization</th></tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filtered.map((item) => (
                      <tr key={item.id} className="hover:bg-blue-50/40">
                        <td className="px-5 py-4"><button onClick={() => navigate(`/aircraft/${item.id}`)} className="text-left"><span className="block text-sm font-bold text-blue-700">{item.registration}</span><span className="block text-xs text-slate-500">{item.model}</span></button></td>
                        <td className="px-5 py-4 text-sm font-semibold text-slate-600">{item.base}</td>
                        <td className="px-5 py-4"><StatusBadge status={item.status} /></td>
                        <td className="px-5 py-4"><span className="block text-sm font-semibold text-slate-700">{item.nextFlight}</span><span className="block text-xs text-slate-400">{item.route}</span></td>
                        <td className="px-5 py-4"><div className="flex items-center gap-3"><div className="h-1.5 w-20 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full ${item.utilization < 40 ? 'bg-amber-400' : 'bg-blue-500'}`} style={{ width: `${item.utilization}%` }} /></div><span className="w-8 text-xs font-bold text-slate-600">{item.utilization}%</span></div></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="divide-y divide-slate-100 md:hidden">
                {filtered.map((item) => (
                  <button key={item.id} onClick={() => navigate(`/aircraft/${item.id}`)} className="w-full px-4 py-4 text-left hover:bg-slate-50">
                    <div className="flex items-start justify-between gap-3"><div><p className="font-bold">{item.registration}</p><p className="text-xs text-slate-500">{item.model} · {item.base}</p></div><StatusBadge status={item.status} /></div>
                    <div className="mt-3 flex justify-between text-xs text-slate-500"><span>{item.route}</span><span className="font-bold text-slate-700">{item.utilization}%</span></div>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        <aside className="space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="font-bold">Fleet status breakdown</h2>
            <p className="mt-1 text-xs text-slate-500">All aircraft, independent of filters</p>
            <div className="mt-5 space-y-4">
              {[['In service', counts.service, 'bg-emerald-500'], ['Maintenance', counts.maintenance, 'bg-amber-500'], ['AOG', counts.aog, 'bg-red-500']].map(([label, count, color]) => (
                <div key={label}>
                  <div className="mb-1 flex justify-between text-sm"><span>{label}</span><span className="font-bold">{count} / {counts.total}</span></div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100" aria-hidden="true"><div className={`h-full rounded-full ${color}`} style={{ width: `${counts.total ? count / counts.total * 100 : 0}%` }} /></div>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-xl border border-red-100 bg-red-50 p-5">
            <div className="flex items-center gap-2 text-red-700"><span className="text-lg">!</span><h2 className="font-bold">Attention required</h2></div>
            <p className="mt-3 text-sm text-slate-700"><span className="font-bold">{counts.aog} aircraft</span> {counts.aog === 1 ? 'is' : 'are'} grounded and need maintenance review.</p>
            {counts.aog > 0 && <button onClick={() => { setSearch(''); setBase('All bases'); setFilter('AOG') }} className="mt-4 text-sm font-bold text-red-700">Review AOG fleet →</button>}
          </div>
        </aside>
      </section>
    </div>
  )
}
