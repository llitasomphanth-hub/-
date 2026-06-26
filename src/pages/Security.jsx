import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { format, formatDistanceToNow } from 'date-fns';
import StatusBadge from '@/components/ui/StatusBadge';
import StatusDot from '@/components/ui/StatusDot';
import { ShieldAlert, ShieldCheck, Lock, Plus } from 'lucide-react';

export default function Security() {
  const [filter, setFilter] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const qc = useQueryClient();

  const { data: events = [], isLoading } = useQuery({
    queryKey: ['security-events'],
    queryFn: () => base44.entities.SecurityEvent.list('-created_date', 100),
    initialData: [],
  });

  const flagged = events.filter(e => e.outcome === 'flagged');
  const blocked = events.filter(e => e.outcome === 'blocked');

  const filtered = filter === 'all' ? events : events.filter(e => e.outcome === filter);

  const eventTypeLabel = {
    login_attempt: 'Login Attempt',
    suspicious_activity: 'Suspicious Activity',
    session_revoked: 'Session Revoked',
    ip_whitelisted: 'IP Whitelisted',
    account_locked: 'Account Locked',
  };

  return (
    <div className="max-w-[1000px]">
      {/* Summary */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        <div className={`border rounded-lg px-4 py-3 ${flagged.length > 0 ? 'bg-orange-50 border-orange-200' : 'bg-card border-border'}`}>
          <div className="flex items-center gap-2 mb-1">
            <ShieldAlert className={`w-4 h-4 ${flagged.length > 0 ? 'text-orange-500' : 'text-muted-foreground'}`} />
            <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide">Flagged</p>
          </div>
          <p className={`text-[22px] font-semibold ${flagged.length > 0 ? 'text-orange-600' : 'text-foreground'}`}>{flagged.length}</p>
        </div>
        <div className={`border rounded-lg px-4 py-3 ${blocked.length > 0 ? 'bg-red-50 border-red-200' : 'bg-card border-border'}`}>
          <div className="flex items-center gap-2 mb-1">
            <Lock className={`w-4 h-4 ${blocked.length > 0 ? 'text-red-500' : 'text-muted-foreground'}`} />
            <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide">Blocked</p>
          </div>
          <p className={`text-[22px] font-semibold ${blocked.length > 0 ? 'text-red-600' : 'text-foreground'}`}>{blocked.length}</p>
        </div>
        <div className="bg-card border border-border rounded-lg px-4 py-3">
          <div className="flex items-center gap-2 mb-1">
            <ShieldCheck className="w-4 h-4 text-muted-foreground" />
            <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide">Total Events</p>
          </div>
          <p className="text-[22px] font-semibold text-foreground">{events.length}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          {['all', 'success', 'flagged', 'blocked'].map(s => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-3 py-1.5 text-[12px] rounded-md transition-colors ${filter === s ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/80'}`}
            >
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-3 py-2 bg-primary text-primary-foreground text-[13px] font-medium rounded-md hover:bg-primary/90 transition-colors"
        >
          <Plus className="w-4 h-4" /> Log Event
        </button>
      </div>

      {showForm && <SecurityEventForm onClose={() => { setShowForm(false); qc.invalidateQueries({ queryKey: ['security-events'] }); }} />}

      {/* Table */}
      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th className="text-left px-4 py-2.5 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Event</th>
              <th className="text-left px-4 py-2.5 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Actor</th>
              <th className="text-left px-4 py-2.5 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">IP Address</th>
              <th className="text-left px-4 py-2.5 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Outcome</th>
              <th className="text-left px-4 py-2.5 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Time</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              Array(5).fill(0).map((_, i) => (
                <tr key={i} className="border-b border-border">
                  {[1,2,3,4,5].map(j => <td key={j} className="px-4 py-3"><div className="h-4 bg-muted animate-pulse rounded w-24" /></td>)}
                </tr>
              ))
            ) : filtered.length === 0 ? (
              <tr><td colSpan={5} className="px-4 py-10 text-center text-[13px] text-muted-foreground">No events found</td></tr>
            ) : (
              filtered.map(evt => (
                <tr key={evt.id} className={`border-b border-border hover:bg-muted/20 transition-colors ${evt.outcome === 'flagged' ? 'bg-orange-50/30' : evt.outcome === 'blocked' ? 'bg-red-50/30' : ''}`}>
                  <td className="px-4 py-3 text-[13px] font-medium text-foreground">{eventTypeLabel[evt.event_type] ?? evt.event_type}</td>
                  <td className="px-4 py-3 text-[12px] text-muted-foreground">{evt.actor_name ?? '—'}</td>
                  <td className="px-4 py-3 text-[12px] font-mono text-muted-foreground">{evt.ip_address ?? '—'}</td>
                  <td className="px-4 py-3"><StatusBadge status={evt.outcome} /></td>
                  <td className="px-4 py-3 text-[12px] text-muted-foreground">
                    {evt.created_date ? formatDistanceToNow(new Date(evt.created_date), { addSuffix: true }) : '—'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function SecurityEventForm({ onClose }) {
  const qc = useQueryClient();
  const [form, setForm] = useState({ event_type: 'login_attempt', actor_name: '', ip_address: '', outcome: 'success', notes: '' });
  const mutation = useMutation({
    mutationFn: data => base44.entities.SecurityEvent.create(data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['security-events'] }); onClose(); },
  });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div className="bg-card border border-border rounded-lg p-4 mb-4">
      <h3 className="text-[14px] font-semibold text-foreground mb-3">Log Security Event</h3>
      <div className="grid grid-cols-2 gap-3 mb-3">
        <select value={form.event_type} onChange={e => set('event_type', e.target.value)} className="px-3 py-2 text-[13px] border border-border rounded-md bg-background focus:outline-none focus:ring-1 focus:ring-ring">
          {['login_attempt', 'suspicious_activity', 'session_revoked', 'ip_whitelisted', 'account_locked'].map(t => <option key={t} value={t}>{t.replace(/_/g, ' ')}</option>)}
        </select>
        <select value={form.outcome} onChange={e => set('outcome', e.target.value)} className="px-3 py-2 text-[13px] border border-border rounded-md bg-background focus:outline-none focus:ring-1 focus:ring-ring">
          {['success', 'blocked', 'flagged'].map(o => <option key={o} value={o}>{o}</option>)}
        </select>
        <input value={form.actor_name} onChange={e => set('actor_name', e.target.value)} placeholder="Actor name" className="px-3 py-2 text-[13px] border border-border rounded-md bg-background focus:outline-none focus:ring-1 focus:ring-ring" />
        <input value={form.ip_address} onChange={e => set('ip_address', e.target.value)} placeholder="IP address" className="px-3 py-2 text-[13px] border border-border rounded-md bg-background focus:outline-none focus:ring-1 focus:ring-ring" />
      </div>
      <div className="flex justify-end gap-2">
        <button onClick={onClose} className="px-3 py-1.5 text-[12px] border border-border rounded-md hover:bg-muted">Cancel</button>
        <button onClick={() => mutation.mutate(form)} disabled={mutation.isPending} className="px-3 py-1.5 text-[12px] bg-primary text-primary-foreground rounded-md hover:bg-primary/90 disabled:opacity-60">
          {mutation.isPending ? 'Saving…' : 'Log Event'}
        </button>
      </div>
    </div>
  );
}