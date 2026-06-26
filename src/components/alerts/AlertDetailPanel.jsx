import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import StatusBadge from '@/components/ui/StatusBadge';
import AlertFailureDetails from '@/components/alerts/AlertFailureDetails';
import AlertResolutionControls from '@/components/alerts/AlertResolutionControls';

const emptyDraft = {
  admin_note: '',
  assigned_to: '',
  reason: '',
  current_status: '',
  next_action: '',
  fix_status: 'unchecked',
  fix_summary: '',
};

export default function AlertDetailPanel({ alert, onSaveChanges, onMarkHandled, onRecordRetry, onChangeStatus, saving }) {
  const [draft, setDraft] = useState(emptyDraft);

  useEffect(() => {
    setDraft({
      admin_note: alert?.admin_note || '',
      assigned_to: alert?.assigned_to || '',
      reason: alert?.reason || '',
      current_status: alert?.current_status || '',
      next_action: alert?.next_action || '',
      fix_status: alert?.fix_status || 'unchecked',
      fix_summary: alert?.fix_summary || '',
    });
  }, [alert?.id, alert?.updated_date]);

  if (!alert) {
    return (
      <aside className="bg-card border border-border rounded-lg p-5 text-center text-[13px] text-muted-foreground">
        Select an alert to inspect, retry, escalate, or resolve it.
      </aside>
    );
  }

  const source = alert.source || alert.type || 'system';
  const set = (key, value) => setDraft(current => ({ ...current, [key]: value }));
  const save = () => onSaveChanges(alert.id, draft);

  return (
    <aside className="bg-card border border-border rounded-lg p-4 sticky top-16 max-h-[calc(100vh-5rem)] overflow-auto">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide mb-1">Alert Investigation</p>
          <h3 className="text-[15px] font-semibold text-foreground">{alert.title}</h3>
        </div>
        <StatusBadge status={alert.status} />
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        <StatusBadge status={alert.severity} label={`Level: ${alert.severity}`} />
        <StatusBadge status={source} label={`Source: ${source}`} />
      </div>

      <dl className="space-y-2 text-[12px] mb-4">
        <Detail label="Created" value={alert.created_date ? format(new Date(alert.created_date), 'MMM d, yyyy · h:mm a') : '—'} />
        <Detail label="Assigned" value={alert.assigned_to || 'Unassigned'} />
        <Detail label="Handled By" value={alert.handled_by || '—'} />
      </dl>

      {alert.description && (
        <div className="mb-4">
          <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide mb-1">Description</p>
          <p className="text-[13px] text-foreground leading-relaxed">{alert.description}</p>
        </div>
      )}

      <AlertFailureDetails alert={alert} />

      <div className="space-y-3 mb-4">
        <Field label="Assigned to" value={draft.assigned_to} onChange={value => set('assigned_to', value)} placeholder="Admin or team owner" />
        <Field label="Failure reason" value={draft.reason} onChange={value => set('reason', value)} placeholder="What failed and why?" />
        <Field label="Current status" value={draft.current_status} onChange={value => set('current_status', value)} placeholder="investigating, retrying, fixed..." />
        <label className="block">
          <span className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide">Fix status</span>
          <select value={draft.fix_status} onChange={event => set('fix_status', event.target.value)} className="mt-1 w-full px-3 py-2 text-[13px] border border-border rounded-md bg-background focus:outline-none focus:ring-1 focus:ring-ring">
            {['unchecked', 'investigating', 'fixed', 'cannot_reproduce', 'ignored'].map(value => <option key={value} value={value}>{value}</option>)}
          </select>
        </label>
        <TextArea label="Next action" value={draft.next_action} onChange={value => set('next_action', value)} placeholder="What should happen next?" rows={3} />
        <TextArea label="Fix summary" value={draft.fix_summary} onChange={value => set('fix_summary', value)} placeholder="What was checked or fixed?" rows={3} />
        <TextArea label="Admin note / comment" value={draft.admin_note} onChange={value => set('admin_note', value)} placeholder="Internal note for this alert..." rows={4} />
      </div>

      <AlertResolutionControls
        alert={alert}
        saving={saving}
        onSave={save}
        onRetry={() => onRecordRetry(alert, draft)}
        onEscalate={() => onChangeStatus(alert.id, 'escalated', draft)}
        onDismiss={() => onChangeStatus(alert.id, 'dismissed', draft)}
        onReopen={() => onChangeStatus(alert.id, 'active', { ...draft, fix_status: 'investigating' })}
        onHandled={() => onMarkHandled(alert.id, draft)}
      />
    </aside>
  );
}

function Field({ label, value, onChange, placeholder }) {
  return (
    <label className="block">
      <span className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide">{label}</span>
      <input value={value} onChange={event => onChange(event.target.value)} placeholder={placeholder} className="mt-1 w-full px-3 py-2 text-[13px] border border-border rounded-md bg-background focus:outline-none focus:ring-1 focus:ring-ring" />
    </label>
  );
}

function TextArea({ label, value, onChange, placeholder, rows }) {
  return (
    <label className="block">
      <span className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide">{label}</span>
      <textarea value={value} onChange={event => onChange(event.target.value)} rows={rows} className="mt-1 w-full px-3 py-2 text-[13px] border border-border rounded-md bg-background focus:outline-none focus:ring-1 focus:ring-ring resize-none" placeholder={placeholder} />
    </label>
  );
}

function Detail({ label, value }) {
  return (
    <div className="flex justify-between gap-3 border-b border-border/60 pb-2">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-foreground text-right">{value}</dd>
    </div>
  );
}