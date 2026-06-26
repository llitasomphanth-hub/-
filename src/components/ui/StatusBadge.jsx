import { cn } from '@/lib/utils';

const variants = {
  healthy:   'bg-emerald-50 text-emerald-700 border-emerald-200',
  warning:   'bg-orange-50 text-orange-700 border-orange-200',
  critical:  'bg-red-50 text-red-700 border-red-200',
  info:      'bg-blue-50 text-blue-700 border-blue-200',
  degraded:  'bg-orange-50 text-orange-700 border-orange-200',
  down:      'bg-red-50 text-red-700 border-red-200',
  active:    'bg-emerald-50 text-emerald-700 border-emerald-200',
  handled:   'bg-emerald-50 text-emerald-700 border-emerald-200',
  dismissed: 'bg-slate-100 text-slate-600 border-slate-200',
  escalated: 'bg-orange-50 text-orange-700 border-orange-200',
  suspended: 'bg-red-50 text-red-700 border-red-200',
  pending:   'bg-orange-50 text-orange-700 border-orange-200',
  succeeded: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  failed:    'bg-red-50 text-red-700 border-red-200',
  refunded:  'bg-blue-50 text-blue-700 border-blue-200',
  Silver:    'bg-slate-100 text-slate-600 border-slate-200',
  Gold:      'bg-yellow-50 text-yellow-700 border-yellow-200',
  Platinum:  'bg-violet-50 text-violet-700 border-violet-200',
  Custom:    'bg-sky-50 text-sky-700 border-sky-200',
  success:   'bg-emerald-50 text-emerald-700 border-emerald-200',
  blocked:   'bg-red-50 text-red-700 border-red-200',
  flagged:   'bg-orange-50 text-orange-700 border-orange-200',
  unchecked: 'bg-slate-100 text-slate-600 border-slate-200',
  investigating: 'bg-orange-50 text-orange-700 border-orange-200',
  fixed:     'bg-emerald-50 text-emerald-700 border-emerald-200',
  cannot_reproduce: 'bg-blue-50 text-blue-700 border-blue-200',
  ignored:   'bg-slate-100 text-slate-600 border-slate-200',
  retrying:  'bg-orange-50 text-orange-700 border-orange-200',
  api:       'bg-blue-50 text-blue-700 border-blue-200',
  database:  'bg-violet-50 text-violet-700 border-violet-200',
  payment:   'bg-emerald-50 text-emerald-700 border-emerald-200',
  bot:       'bg-sky-50 text-sky-700 border-sky-200',
  system:    'bg-slate-100 text-slate-600 border-slate-200',
  manual:    'bg-yellow-50 text-yellow-700 border-yellow-200',
};

export default function StatusBadge({ status, label, className }) {
  const text = label ?? (status ? status.charAt(0).toUpperCase() + status.slice(1) : '');
  return (
    <span className={cn('inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium border', variants[status] ?? 'bg-gray-50 text-gray-600 border-gray-200', className)}>
      {text}
    </span>
  );
}