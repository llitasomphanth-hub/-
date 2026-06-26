import { format } from 'date-fns';
import StatusDot from '@/components/ui/StatusDot';
import StatusBadge from '@/components/ui/StatusBadge';

const severityMap = { critical: 'critical', warning: 'warning', info: 'info' };

export default function AlertCard({ alert, selected, onSelect }) {
  const source = alert.source || alert.type || 'system';

  return (
    <button
      type="button"
      onClick={() => onSelect(alert)}
      className={`w-full text-left bg-card border rounded-lg px-4 py-3 transition-colors hover:bg-muted/20 ${
        alert.severity === 'critical' ? 'border-l-4 border-l-red-400' :
        alert.severity === 'warning' ? 'border-l-4 border-l-orange-400' :
        'border-l-4 border-l-blue-400'
      } ${selected ? 'ring-1 ring-ring' : ''} ${!alert.is_read ? 'bg-muted/20' : ''}`}
    >
      <div className="flex items-start gap-3">
        <StatusDot status={severityMap[alert.severity]} className="mt-1.5" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="text-[13px] font-medium text-foreground">{alert.title}</p>
            {!alert.is_read && (
              <span className="text-[10px] bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded font-medium">New</span>
            )}
            <StatusBadge status={alert.status} />
            <StatusBadge status={source} label={source} />
            {alert.fix_status && <StatusBadge status={alert.fix_status} label={alert.fix_status} />}
          </div>
          {alert.description && <p className="text-[12px] text-muted-foreground mt-0.5 line-clamp-2">{alert.description}</p>}
          <p className="text-[11px] text-muted-foreground mt-1">
            {alert.created_date ? format(new Date(alert.created_date), 'MMM d, yyyy · h:mm a') : 'No timestamp'}
            {alert.assigned_to && ` · Assigned: ${alert.assigned_to}`}
            {alert.failure_count > 1 && ` · Failures: ${alert.failure_count}`}
            {alert.current_status && ` · ${alert.current_status}`}
          </p>
        </div>
      </div>
    </button>
  );
}