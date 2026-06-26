import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import StatusDot from '@/components/ui/StatusDot';

export default function DashboardCard({ title, value, sub, status, icon: Icon, to, trend, trendUp, lastEvent, loading }) {
  const statusBorder = {
    critical: 'border-l-red-400',
    warning: 'border-l-orange-400',
    healthy: 'border-l-emerald-500',
    info: 'border-l-blue-400',
  }[status] ?? 'border-l-border';

  return (
    <Link
      to={to}
      className={cn(
        'group block bg-card border border-border rounded-lg p-4 hover:shadow-sm hover:border-primary/30 transition-all cursor-pointer border-l-[3px]',
        statusBorder
      )}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          {status && <StatusDot status={status} />}
          <span className="text-[12px] font-medium text-muted-foreground uppercase tracking-wide">{title}</span>
        </div>
        <ArrowRight className="w-3.5 h-3.5 text-muted-foreground/40 group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
      </div>

      {loading ? (
        <div className="h-7 w-16 bg-muted animate-pulse rounded mb-2" />
      ) : (
        <div className="flex items-baseline gap-2 mb-1">
          <span className="text-[22px] font-semibold text-foreground leading-none">{value ?? '—'}</span>
          {trend != null && (
            <span className={cn('text-[12px] font-medium', trendUp ? 'text-emerald-600' : 'text-red-500')}>
              {trendUp ? '+' : ''}{trend}%
            </span>
          )}
        </div>
      )}

      <div className="flex items-center justify-between">
        <p className="text-[12px] text-muted-foreground">{sub}</p>
        {lastEvent && <p className="text-[11px] text-muted-foreground/60">{lastEvent}</p>}
      </div>
    </Link>
  );
}