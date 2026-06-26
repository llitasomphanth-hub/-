import { cn } from '@/lib/utils';

const variants = {
  healthy: 'bg-emerald-500',
  warning: 'bg-orange-400',
  critical: 'bg-red-500',
  info: 'bg-blue-400',
  degraded: 'bg-orange-400',
  down: 'bg-red-500',
  active: 'bg-emerald-500',
  suspended: 'bg-red-500',
  pending: 'bg-orange-400',
};

export default function StatusDot({ status, className }) {
  return (
    <span className={cn('inline-block w-2 h-2 rounded-full shrink-0', variants[status] ?? 'bg-gray-400', className)} />
  );
}