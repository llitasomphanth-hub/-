import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { format, formatDistanceToNow } from 'date-fns';
import StatusDot from '@/components/ui/StatusDot';
import { cn } from '@/lib/utils';

const monitoredComponents = [
  { key: 'api', label: 'API Status' },
  { key: 'database', label: 'Database Status' },
  { key: 'payment_gateway', label: 'Payment Status' },
  { key: 'bot', label: 'Bot Status' },
];

export default function SystemHealthRow() {
  const { data: statuses, isLoading } = useQuery({
    queryKey: ['system-statuses'],
    queryFn: () => base44.entities.SystemStatus.list(),
    initialData: [],
    refetchInterval: 60000,
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[1,2,3,4].map(i => (
          <div key={i} className="h-24 bg-muted animate-pulse rounded-lg" />
        ))}
      </div>
    );
  }

  const byComponent = Object.fromEntries(statuses.map(status => [status.component, status]));

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
      {monitoredComponents.map(component => {
        const status = byComponent[component.key];
        const currentStatus = status?.status || 'unknown';
        return (
          <div
            key={component.key}
            className={cn(
              'bg-card border border-border rounded-lg px-4 py-3',
              currentStatus === 'down' && 'border-red-200 bg-red-50/50',
              currentStatus === 'degraded' && 'border-orange-200 bg-orange-50/50',
            )}
          >
            <div className="flex items-center gap-2 mb-2">
              <StatusDot status={currentStatus} />
              <span className="text-[12px] font-medium text-foreground">{component.label}</span>
            </div>
            <p className="text-[16px] font-semibold text-foreground capitalize">{currentStatus}</p>
            <p className="text-[11px] text-muted-foreground mt-1 line-clamp-1">{status?.message || 'Awaiting backend signal'}</p>
            <p className="text-[10px] text-muted-foreground/70 mt-2">
              Last checked: {status?.last_checked ? `${format(new Date(status.last_checked), 'MMM d, h:mm a')} · ${formatDistanceToNow(new Date(status.last_checked), { addSuffix: true })}` : 'Not checked yet'}
            </p>
          </div>
        );
      })}
    </div>
  );
}