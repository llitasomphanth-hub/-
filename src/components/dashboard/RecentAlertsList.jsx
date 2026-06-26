import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { formatDistanceToNow } from 'date-fns';
import { Link } from 'react-router-dom';
import StatusDot from '@/components/ui/StatusDot';
import { ArrowRight } from 'lucide-react';

const severityToStatus = { critical: 'critical', warning: 'warning', info: 'info' };

export default function RecentAlertsList() {
  const { data: alerts, isLoading } = useQuery({
    queryKey: ['recent-alerts'],
    queryFn: () => base44.entities.Alert.filter({ status: 'active' }, '-created_date', 6),
    initialData: [],
  });

  if (isLoading) {
    return (
      <div className="space-y-2">
        {[1,2,3].map(i => <div key={i} className="h-10 bg-muted animate-pulse rounded" />)}
      </div>
    );
  }

  if (!alerts.length) {
    return (
      <div className="py-6 text-center">
        <p className="text-[13px] text-muted-foreground">No active alerts</p>
      </div>
    );
  }

  return (
    <div className="space-y-1">
      {alerts.map(alert => (
        <div key={alert.id} className="flex items-start gap-3 py-2 px-3 rounded-md hover:bg-muted/50 transition-colors">
          <div className="mt-1.5">
            <StatusDot status={severityToStatus[alert.severity]} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[13px] font-medium text-foreground truncate">{alert.title}</p>
            <p className="text-[11px] text-muted-foreground">{alert.description?.slice(0, 60)}{alert.description?.length > 60 ? '…' : ''}</p>
          </div>
          <span className="text-[11px] text-muted-foreground shrink-0">
            {alert.created_date ? formatDistanceToNow(new Date(alert.created_date), { addSuffix: true }) : ''}
          </span>
        </div>
      ))}
      <div className="pt-2">
        <Link to="/alerts" className="flex items-center gap-1 text-[12px] text-primary hover:underline">
          View all alerts <ArrowRight className="w-3 h-3" />
        </Link>
      </div>
    </div>
  );
}