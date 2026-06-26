import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { format } from 'date-fns';
import { Search } from 'lucide-react';

const eventTypeColors = {
  create: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  update: 'bg-blue-50 text-blue-700 border-blue-200',
  delete: 'bg-red-50 text-red-700 border-red-200',
  login: 'bg-slate-50 text-slate-600 border-slate-200',
  logout: 'bg-slate-50 text-slate-600 border-slate-200',
  view: 'bg-slate-50 text-slate-500 border-slate-200',
  export: 'bg-yellow-50 text-yellow-700 border-yellow-200',
  system: 'bg-violet-50 text-violet-700 border-violet-200',
};

export default function Logs() {
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('all');

  const { data: logs = [], isLoading } = useQuery({
    queryKey: ['logs'],
    queryFn: () => base44.entities.Log.list('-created_date', 200),
    initialData: [],
  });

  const filtered = logs.filter(l => {
    const matchSearch = !search || 
      l.description?.toLowerCase().includes(search.toLowerCase()) || 
      l.actor_name?.toLowerCase().includes(search.toLowerCase()) ||
      l.entity_type?.toLowerCase().includes(search.toLowerCase());
    const matchType = filterType === 'all' || l.event_type === filterType;
    return matchSearch && matchType;
  });

  return (
    <div className="max-w-[1000px]">
      {/* Filters */}
      <div className="flex items-center gap-3 mb-4">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search logs…"
            className="w-full pl-8 pr-3 py-2 text-[13px] border border-border rounded-md bg-background focus:outline-none focus:ring-1 focus:ring-ring"
          />
        </div>
        <div className="flex items-center gap-1 flex-wrap">
          {['all', 'create', 'update', 'delete', 'login', 'system'].map(t => (
            <button
              key={t}
              onClick={() => setFilterType(t)}
              className={`px-2.5 py-1.5 text-[11px] rounded-md transition-colors ${filterType === t ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/80'}`}
            >
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <p className="text-[12px] text-muted-foreground mb-3">{filtered.length} events</p>

      {/* Log entries */}
      <div className="bg-card border border-border rounded-lg overflow-hidden">
        {isLoading ? (
          <div className="p-4 space-y-3">
            {Array(6).fill(0).map((_, i) => <div key={i} className="h-10 bg-muted animate-pulse rounded" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-[13px] text-muted-foreground">No log entries found</p>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-left px-4 py-2.5 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Time</th>
                <th className="text-left px-4 py-2.5 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Actor</th>
                <th className="text-left px-4 py-2.5 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Event</th>
                <th className="text-left px-4 py-2.5 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Description</th>
                <th className="text-left px-4 py-2.5 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Entity</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(log => (
                <tr key={log.id} className="border-b border-border hover:bg-muted/20 transition-colors">
                  <td className="px-4 py-2.5 text-[11px] text-muted-foreground font-mono whitespace-nowrap">
                    {log.created_date ? format(new Date(log.created_date), 'MMM d, HH:mm:ss') : '—'}
                  </td>
                  <td className="px-4 py-2.5">
                    <div>
                      <p className="text-[12px] font-medium text-foreground">{log.actor_name ?? 'System'}</p>
                      {log.actor_role && <p className="text-[10px] text-muted-foreground capitalize">{log.actor_role.replace(/_/g, ' ')}</p>}
                    </div>
                  </td>
                  <td className="px-4 py-2.5">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium border ${eventTypeColors[log.event_type] ?? 'bg-muted text-muted-foreground border-border'}`}>
                      {log.event_type}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-[12px] text-foreground max-w-[300px] truncate">{log.description}</td>
                  <td className="px-4 py-2.5 text-[11px] text-muted-foreground">{log.entity_type ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}