import { Link, Route, Routes, useNavigate } from 'react-router-dom'
import Dashboard from './features/Dashboard.jsx'
import AircraftDetail from './features/AircraftDetail.jsx'
import { useAircraft } from './hooks/useAircraft.js'

function Icon({ name, className = 'h-5 w-5' }) {
  const paths = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
    plane: <><path d="M22 2 13.5 10.5"/><path d="M22 2l-7 20-4-9-9-4Z"/></>,
  }
  return <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

function App() {
  const aircraftState = useAircraft()
  const navigate = useNavigate()
  return (
    <div className="min-h-screen bg-slate-50 text-slate-950">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-slate-200 bg-white lg:block">
        <button onClick={() => navigate('/')} className="flex h-20 items-center gap-3 border-b border-slate-100 px-6" aria-label="AeroOps home">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-blue-600 text-white"><Icon name="plane" /></span>
          <span className="text-lg font-bold tracking-tight">AeroOps</span>
        </button>
        <nav className="p-4" aria-label="Primary navigation">
          <p className="mb-2 px-3 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">Operations</p>
          <Link to="/" className="mb-1 flex h-11 items-center gap-3 rounded-lg bg-blue-50 px-3 text-sm font-semibold text-blue-700">
            <Icon name="grid" /><span>Fleet overview</span>
          </Link>
        </nav>
        <div className="absolute bottom-0 left-0 right-0 border-t border-slate-100 p-4">
          <div className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-600">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-slate-900 text-xs font-bold text-white">AM</span>
            <span className="text-left"><span className="block text-slate-900">Alex Morgan</span><span className="block text-xs font-normal text-slate-500">Operations control</span></span>
          </div>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-20 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur md:px-8">
          <div className="flex items-center gap-3 lg:hidden">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-blue-600 text-white"><Icon name="plane" /></span>
            <span className="font-bold">AeroOps</span>
          </div>
          <div className="hidden text-sm text-slate-500 lg:block">Operations Control <span className="mx-2 text-slate-300">/</span> <span className="font-semibold text-slate-800">Fleet overview</span></div>
          <Link to="/" className="ml-auto text-sm font-semibold text-blue-700 lg:hidden">Fleet overview</Link>
        </header>

        <main className="mx-auto max-w-[1500px] p-4 md:p-8">
          <Routes>
            <Route path="/" element={<Dashboard {...aircraftState} />} />
            <Route path="/aircraft/:id" element={<AircraftDetail {...aircraftState} />} />
            <Route path="*" element={<div><h1 className="text-xl font-bold">Page not found</h1><Link to="/" className="mt-3 inline-block text-blue-700">Return to fleet</Link></div>} />
          </Routes>
        </main>
      </div>
    </div>
  )
}

export default App
