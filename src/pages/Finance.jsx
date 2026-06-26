import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { format, isWithinInterval, parseISO, startOfDay, endOfDay } from 'date-fns';
import StatusBadge from '@/components/ui/StatusBadge';
import { RefreshCw, Flag } from 'lucide-react';

export default function Finance() {
  const [filter, setFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const qc = useQueryClient();

  const { data: transactions = [], isLoading } = useQuery({
    queryKey: ['transactions'],
    queryFn: () => base44.entities.Transaction.list('-created_date', 200),
    initialData: [],
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Transaction.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['transactions'] }),
  });

  const succeeded = transactions.filter(t => t.status === 'succeeded');
  const failed = transactions.filter(t => t.status === 'failed');
  const pending = transactions.filter(t => t.status === 'pending');

  const totalRevenue = succeeded.reduce((s, t) => s + (t.amount ?? 0), 0);

  const filtered = transactions.filter(t => {
    const matchStatus = filter === 'all' || t.status === filter;
    let matchDate = true;
    if (dateFrom || dateTo) {
      const txDate = t.created_date ? parseISO(t.created_date) : null;
      if (txDate) {
        if (dateFrom && dateTo) {
          matchDate = isWithinInterval(txDate, { start: startOfDay(parseISO(dateFrom)), end: endOfDay(parseISO(dateTo)) });
        } else if (dateFrom) {
          matchDate = txDate >= startOfDay(parseISO(dateFrom));
        } else if (dateTo) {
          matchDate = txDate <= endOfDay(parseISO(dateTo));
        }
      }
    }
    return matchStatus && matchDate;
  });

  return (
    <div className="max-w-[1000px]">
      {/* Summary row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        {[
          { label: 'Total Revenue', value: `$${totalRevenue.toLocaleString()}`, sub: `${succeeded.length} transactions`, color: 'text-emerald-600' },
          { label: 'Failed Payments', value: failed.length, sub: 'Require attention', color: failed.length > 0 ? 'text-red-600' : 'text-foreground' },
          { label: 'Pending', value: pending.length, sub: 'Awaiting confirmation', color: pending.length > 0 ? 'text-orange-600' : 'text-foreground' },
          { label: 'Refunded', value: transactions.filter(t => t.status === 'refunded').length, sub: '', color: 'text-muted-foreground' },
        ].map(stat => (
          <div key={stat.label} className="bg-card border border-border rounded-lg px-4 py-3">
            <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide mb-1">{stat.label}</p>
            <p className={`text-[20px] font-semibold ${stat.color}`}>{stat.value}</p>
            <p className="text-[11px] text-muted-foreground">{stat.sub}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <div className="flex items-center gap-1">
          {['all', 'succeeded', 'failed', 'pending', 'refunded'].map(s => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-3 py-1.5 text-[12px] rounded-md transition-colors ${filter === s ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/80'}`}
            >
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 ml-auto">
          <span className="text-[12px] text-muted-foreground">Date:</span>
          <input
            type="date"
            value={dateFrom}
            onChange={e => setDateFrom(e.target.value)}
            className="px-2 py-1.5 text-[12px] border border-border rounded-md bg-background focus:outline-none focus:ring-1 focus:ring-ring"
          />
          <span className="text-[12px] text-muted-foreground">to</span>
          <input
            type="date"
            value={dateTo}
            onChange={e => setDateTo(e.target.value)}
            className="px-2 py-1.5 text-[12px] border border-border rounded-md bg-background focus:outline-none focus:ring-1 focus:ring-ring"
          />
          {(dateFrom || dateTo) && (
            <button
              onClick={() => { setDateFrom(''); setDateTo(''); }}
              className="px-2 py-1.5 text-[11px] text-muted-foreground hover:text-foreground border border-border rounded-md hover:bg-muted transition-colors"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th className="text-left px-4 py-2.5 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Member</th>
              <th className="text-left px-4 py-2.5 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Description</th>
              <th className="text-left px-4 py-2.5 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Amount</th>
              <th className="text-left px-4 py-2.5 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Status</th>
              <th className="text-left px-4 py-2.5 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Date</th>
              <th className="px-4 py-2.5" />
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              Array(5).fill(0).map((_, i) => (
                <tr key={i} className="border-b border-border">
                  {[1,2,3,4,5,6].map(j => <td key={j} className="px-4 py-3"><div className="h-4 bg-muted animate-pulse rounded w-20" /></td>)}
                </tr>
              ))
            ) : filtered.length === 0 ? (
              <tr><td colSpan={6} className="px-4 py-10 text-center text-[13px] text-muted-foreground">No transactions found</td></tr>
            ) : (
              filtered.map(tx => (
                <tr key={tx.id} className={`border-b border-border hover:bg-muted/20 transition-colors ${tx.status === 'failed' ? 'bg-red-50/30' : ''}`}>
                  <td className="px-4 py-3 text-[13px] font-medium text-foreground">{tx.member_name ?? '—'}</td>
                  <td className="px-4 py-3 text-[12px] text-muted-foreground">{tx.description ?? '—'}</td>
                  <td className="px-4 py-3">
                    <span className={`text-[13px] font-semibold ${tx.status === 'failed' ? 'text-red-600' : 'text-foreground'}`}>
                      ${(tx.amount ?? 0).toLocaleString()}
                    </span>
                  </td>
                  <td className="px-4 py-3"><StatusBadge status={tx.status} /></td>
                  <td className="px-4 py-3 text-[12px] text-muted-foreground">
                    {tx.created_date ? format(new Date(tx.created_date), 'MMM d, yyyy') : '—'}
                  </td>
                  <td className="px-4 py-3">
                   {tx.status === 'failed' && (
                     <div className="flex items-center gap-1.5">
                       <button
                         onClick={() => updateMutation.mutate({ id: tx.id, data: { status: 'pending' } })}
                         className="flex items-center gap-1 px-2 py-1 text-[11px] bg-orange-50 text-orange-700 border border-orange-200 rounded hover:bg-orange-100 transition-colors"
                       >
                         <RefreshCw className="w-3 h-3" /> Retry
                       </button>
                       <button
                         onClick={() => updateMutation.mutate({ id: tx.id, data: { status: 'failed', flagged: true, description: (tx.description ?? '') + ' [FLAGGED]' } })}
                         className="flex items-center gap-1 px-2 py-1 text-[11px] bg-red-50 text-red-700 border border-red-200 rounded hover:bg-red-100 transition-colors"
                         title="Flag for manual resolution"
                       >
                         <Flag className="w-3 h-3" /> Flag
                       </button>
                     </div>
                   )}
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