import { format } from 'date-fns';
import StatusBadge from '@/components/ui/StatusBadge';

export default function AlertFailureDetails({ alert }) {
  const fields = [
    ['Reference', alert.ref_key],
    ['Payment Ref', alert.payment_ref],
    ['Voucher Ref', alert.voucher_ref],
    ['Transaction ID', alert.transaction_id],
    ['Amount', alert.amount ? `$${Number(alert.amount).toLocaleString()}` : '—'],
    ['Failures', alert.failure_count ?? '—'],
    ['Attempts', alert.attempt_count ?? '—'],
    ['Retries', alert.retry_count ?? 0],
    ['Source Record', [alert.source_table, alert.source_id].filter(Boolean).join(' / ') || '—'],
    ['Route', alert.route || '—'],
  ];

  return (
    <section className="mb-4 rounded-lg border border-border bg-muted/20 p-3">
      <div className="flex items-center justify-between gap-2 mb-2">
        <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide">Failure Details</p>
        <StatusBadge status={alert.fix_status || 'unchecked'} label={alert.fix_status || 'unchecked'} />
      </div>
      <dl className="grid grid-cols-1 gap-1.5 text-[12px]">
        {fields.map(([label, value]) => <DetailLine key={label} label={label} value={value} />)}
        <DetailLine label="Last Handled" value={alert.handled_at ? format(new Date(alert.handled_at), 'MMM d, yyyy · h:mm a') : 'Not handled'} />
      </dl>
    </section>
  );
}

function DetailLine({ label, value }) {
  return (
    <div className="flex justify-between gap-3 border-b border-border/50 pb-1 last:border-0 last:pb-0">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-foreground text-right break-all">{value || '—'}</dd>
    </div>
  );
}