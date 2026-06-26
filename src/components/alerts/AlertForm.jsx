import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';

const initialForm = {
  title: '',
  description: '',
  type: 'system',
  source: 'system',
  severity: 'warning',
  assigned_to: '',
  reason: '',
  ref_key: '',
  current_status: 'new',
  fix_status: 'unchecked',
};

export default function AlertForm({ onClose }) {
  const qc = useQueryClient();
  const [form, setForm] = useState(initialForm);
  const mutation = useMutation({
    mutationFn: data => base44.entities.Alert.create({
      ...data,
      status: 'active',
      is_read: false,
      failure_count: 1,
      attempt_count: 1,
      retry_count: 0,
    }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['alerts'] }); onClose(); },
  });
  const set = (key, value) => setForm(current => ({ ...current, [key]: value }));

  return (
    <div className="bg-card border border-border rounded-lg p-4 mb-4">
      <h3 className="text-[14px] font-semibold text-foreground mb-3">Create Actionable Alert</h3>
      <div className="grid grid-cols-2 gap-3 mb-3">
        <input value={form.title} onChange={event => set('title', event.target.value)} placeholder="Alert title" className="col-span-2 px-3 py-2 text-[13px] border border-border rounded-md bg-background focus:outline-none focus:ring-1 focus:ring-ring" />
        <select value={form.severity} onChange={event => set('severity', event.target.value)} className="px-3 py-2 text-[13px] border border-border rounded-md bg-background focus:outline-none focus:ring-1 focus:ring-ring">
          {['critical', 'warning', 'info'].map(value => <option key={value} value={value}>Level: {value}</option>)}
        </select>
        <select value={form.source} onChange={event => set('source', event.target.value)} className="px-3 py-2 text-[13px] border border-border rounded-md bg-background focus:outline-none focus:ring-1 focus:ring-ring">
          {['api', 'database', 'payment', 'bot', 'system', 'manual'].map(value => <option key={value} value={value}>Source: {value}</option>)}
        </select>
        <select value={form.type} onChange={event => set('type', event.target.value)} className="px-3 py-2 text-[13px] border border-border rounded-md bg-background focus:outline-none focus:ring-1 focus:ring-ring">
          {['system', 'payment', 'security', 'task'].map(value => <option key={value} value={value}>Type: {value}</option>)}
        </select>
        <input value={form.assigned_to} onChange={event => set('assigned_to', event.target.value)} placeholder="Assigned to" className="px-3 py-2 text-[13px] border border-border rounded-md bg-background focus:outline-none focus:ring-1 focus:ring-ring" />
        <input value={form.ref_key} onChange={event => set('ref_key', event.target.value)} placeholder="Reference / payment ref" className="px-3 py-2 text-[13px] border border-border rounded-md bg-background focus:outline-none focus:ring-1 focus:ring-ring" />
        <input value={form.current_status} onChange={event => set('current_status', event.target.value)} placeholder="Current status" className="px-3 py-2 text-[13px] border border-border rounded-md bg-background focus:outline-none focus:ring-1 focus:ring-ring" />
        <input value={form.reason} onChange={event => set('reason', event.target.value)} placeholder="Failure reason" className="col-span-2 px-3 py-2 text-[13px] border border-border rounded-md bg-background focus:outline-none focus:ring-1 focus:ring-ring" />
        <input value={form.description} onChange={event => set('description', event.target.value)} placeholder="Description (optional)" className="col-span-2 px-3 py-2 text-[13px] border border-border rounded-md bg-background focus:outline-none focus:ring-1 focus:ring-ring" />
      </div>
      <div className="flex justify-end gap-2">
        <button onClick={onClose} className="px-3 py-1.5 text-[12px] border border-border rounded-md hover:bg-muted">Cancel</button>
        <button onClick={() => mutation.mutate(form)} disabled={mutation.isPending || !form.title.trim()} className="px-3 py-1.5 text-[12px] bg-primary text-primary-foreground rounded-md hover:bg-primary/90 disabled:opacity-60">
          {mutation.isPending ? 'Creating…' : 'Create'}
        </button>
      </div>
    </div>
  );
}