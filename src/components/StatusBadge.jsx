const styles = {
  'In service': ['bg-emerald-50 text-emerald-700 ring-emerald-600/15', 'bg-emerald-500'],
  'Scheduled maintenance': ['bg-amber-50 text-amber-700 ring-amber-600/15', 'bg-amber-500'],
  AOG: ['bg-red-50 text-red-700 ring-red-600/15', 'bg-red-500'],
}

export default function StatusBadge({ status }) {
  const [badge, dot] = styles[status]
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ring-1 ring-inset ${badge}`}><span className={`h-1.5 w-1.5 rounded-full ${dot}`} />{status}</span>
}
