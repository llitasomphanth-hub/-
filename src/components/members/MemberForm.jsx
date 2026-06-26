import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { ArrowLeft } from 'lucide-react';

export default function MemberForm({ member, onBack }) {
  const qc = useQueryClient();
  const isEdit = !!member;
  const [form, setForm] = useState({
    name: member?.name ?? '',
    email: member?.email ?? '',
    phone: member?.phone ?? '',
    status: member?.status ?? 'active',
    membership_tier: member?.membership_tier ?? 'Silver',
    notes: member?.notes ?? '',
  });

  const mutation = useMutation({
    mutationFn: data => isEdit ? base44.entities.Member.update(member.id, data) : base44.entities.Member.create(data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['members'] }); onBack(); },
  });

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div className="max-w-[560px]">
      <button onClick={onBack} className="flex items-center gap-1.5 text-[13px] text-muted-foreground hover:text-foreground mb-5 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back
      </button>

      <div className="bg-card border border-border rounded-lg p-6">
        <h2 className="text-[15px] font-semibold text-foreground mb-5">{isEdit ? 'Edit Member' : 'Add New Member'}</h2>

        <div className="space-y-4">
          {[['name', 'Full Name', 'text'], ['email', 'Email', 'email'], ['phone', 'Phone', 'tel']].map(([key, label, type]) => (
            <div key={key}>
              <label className="block text-[12px] font-medium text-muted-foreground mb-1">{label}</label>
              <input
                type={type}
                value={form[key]}
                onChange={e => set(key, e.target.value)}
                className="w-full px-3 py-2 text-[13px] border border-border rounded-md bg-background focus:outline-none focus:ring-1 focus:ring-ring"
              />
            </div>
          ))}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[12px] font-medium text-muted-foreground mb-1">Status</label>
              <select value={form.status} onChange={e => set('status', e.target.value)} className="w-full px-3 py-2 text-[13px] border border-border rounded-md bg-background focus:outline-none focus:ring-1 focus:ring-ring">
                {['active', 'pending', 'suspended'].map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-medium text-muted-foreground mb-1">Tier</label>
              <select value={form.membership_tier} onChange={e => set('membership_tier', e.target.value)} className="w-full px-3 py-2 text-[13px] border border-border rounded-md bg-background focus:outline-none focus:ring-1 focus:ring-ring">
                {['Silver', 'Gold', 'Platinum', 'Custom'].map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-medium text-muted-foreground mb-1">Notes</label>
            <textarea
              value={form.notes}
              onChange={e => set('notes', e.target.value)}
              rows={3}
              className="w-full px-3 py-2 text-[13px] border border-border rounded-md bg-background focus:outline-none focus:ring-1 focus:ring-ring resize-none"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <button onClick={onBack} className="px-4 py-2 text-[13px] border border-border rounded-md hover:bg-muted transition-colors">Cancel</button>
          <button
            onClick={() => mutation.mutate(form)}
            disabled={mutation.isPending}
            className="px-4 py-2 text-[13px] bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors disabled:opacity-60"
          >
            {mutation.isPending ? 'Saving…' : isEdit ? 'Save Changes' : 'Create Member'}
          </button>
        </div>
      </div>
    </div>
  );
}