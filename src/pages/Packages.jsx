import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Plus, Edit2, Trash2, Check } from 'lucide-react';
import StatusBadge from '@/components/ui/StatusBadge';

export default function Packages() {
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const qc = useQueryClient();

  const { data: packages = [], isLoading } = useQuery({
    queryKey: ['packages'],
    queryFn: () => base44.entities.Package.list('-created_date'),
    initialData: [],
  });

  const deleteMutation = useMutation({
    mutationFn: id => base44.entities.Package.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['packages'] }),
  });

  const fixed = packages.filter(p => p.type === 'fixed');
  const custom = packages.filter(p => p.type === 'custom');

  if (showForm || editing) {
    return <PackageForm pkg={editing} onBack={() => { setShowForm(false); setEditing(null); qc.invalidateQueries({ queryKey: ['packages'] }); }} />;
  }

  return (
    <div className="max-w-[1000px]">
      <div className="flex items-center justify-between mb-5">
        <p className="text-[13px] text-muted-foreground">{packages.length} packages total</p>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-3 py-2 bg-primary text-primary-foreground text-[13px] font-medium rounded-md hover:bg-primary/90 transition-colors"
        >
          <Plus className="w-4 h-4" /> New Package
        </button>
      </div>

      <section className="mb-6">
        <h2 className="text-[13px] font-semibold text-muted-foreground uppercase tracking-wide mb-3">Fixed Tiers</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {isLoading ? Array(3).fill(0).map((_, i) => <div key={i} className="h-40 bg-muted animate-pulse rounded-lg" />) :
            fixed.length === 0 ? <p className="text-[13px] text-muted-foreground">No fixed packages</p> :
            fixed.map(pkg => (
              <PackageCard key={pkg.id} pkg={pkg} onEdit={() => setEditing(pkg)} onDelete={() => deleteMutation.mutate(pkg.id)} />
            ))
          }
        </div>
      </section>

      <section>
        <h2 className="text-[13px] font-semibold text-muted-foreground uppercase tracking-wide mb-3">Custom Overrides</h2>
        <div className="bg-card border border-border rounded-lg overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-left px-4 py-2.5 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Package Name</th>
                <th className="text-left px-4 py-2.5 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Price</th>
                <th className="text-left px-4 py-2.5 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Billing</th>
                <th className="text-left px-4 py-2.5 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Status</th>
                <th className="px-4 py-2.5" />
              </tr>
            </thead>
            <tbody>
              {custom.length === 0 ? (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-[13px] text-muted-foreground">No custom packages</td></tr>
              ) : custom.map(pkg => (
                <tr key={pkg.id} className="border-b border-border hover:bg-muted/20 transition-colors">
                  <td className="px-4 py-3 text-[13px] font-medium text-foreground">{pkg.name}</td>
                  <td className="px-4 py-3 text-[13px] text-foreground">${pkg.price ?? '—'}</td>
                  <td className="px-4 py-3 text-[12px] text-muted-foreground capitalize">{pkg.billing_cycle}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={pkg.is_active ? 'active' : 'suspended'} label={pkg.is_active ? 'Active' : 'Inactive'} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2 justify-end">
                      <button onClick={() => setEditing(pkg)} className="p-1 hover:bg-muted rounded transition-colors">
                        <Edit2 className="w-3.5 h-3.5 text-muted-foreground" />
                      </button>
                      <button onClick={() => deleteMutation.mutate(pkg.id)} className="p-1 hover:bg-red-50 rounded transition-colors">
                        <Trash2 className="w-3.5 h-3.5 text-red-500" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function PackageCard({ pkg, onEdit, onDelete }) {
  const tierColor = {
    Silver: 'border-t-slate-400',
    Gold: 'border-t-yellow-400',
    Platinum: 'border-t-violet-400',
  }[pkg.tier_level] ?? 'border-t-blue-400';

  return (
    <div className={`bg-card border border-border rounded-lg p-4 border-t-2 ${tierColor}`}>
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="text-[14px] font-semibold text-foreground">{pkg.name}</h3>
          {pkg.tier_level && <StatusBadge status={pkg.tier_level} className="mt-1" />}
        </div>
        <div className="flex gap-1">
          <button onClick={onEdit} className="p-1.5 hover:bg-muted rounded transition-colors"><Edit2 className="w-3.5 h-3.5 text-muted-foreground" /></button>
          <button onClick={onDelete} className="p-1.5 hover:bg-red-50 rounded transition-colors"><Trash2 className="w-3.5 h-3.5 text-red-500" /></button>
        </div>
      </div>
      <p className="text-[20px] font-bold text-foreground mb-1">${pkg.price ?? '—'}<span className="text-[12px] font-normal text-muted-foreground">/{pkg.billing_cycle}</span></p>
      {pkg.features?.length > 0 && (
        <ul className="mt-3 space-y-1">
          {pkg.features.slice(0, 4).map((f, i) => (
            <li key={i} className="flex items-center gap-2 text-[12px] text-muted-foreground">
              <Check className="w-3 h-3 text-emerald-500 shrink-0" /> {f}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function PackageForm({ pkg, onBack }) {
  const qc = useQueryClient();
  const isEdit = !!pkg;
  const [form, setForm] = useState({
    name: pkg?.name ?? '',
    type: pkg?.type ?? 'fixed',
    tier_level: pkg?.tier_level ?? 'Silver',
    price: pkg?.price ?? '',
    billing_cycle: pkg?.billing_cycle ?? 'monthly',
    is_active: pkg?.is_active ?? true,
    features: pkg?.features?.join('\n') ?? '',
  });

  const mutation = useMutation({
    mutationFn: data => isEdit ? base44.entities.Package.update(pkg.id, data) : base44.entities.Package.create(data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['packages'] }); onBack(); },
  });

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const submit = () => {
    mutation.mutate({
      ...form,
      price: parseFloat(form.price) || 0,
      features: form.features.split('\n').filter(Boolean),
    });
  };

  return (
    <div className="max-w-[560px]">
      <button onClick={onBack} className="flex items-center gap-1.5 text-[13px] text-muted-foreground hover:text-foreground mb-5 transition-colors">
        <span>← Back</span>
      </button>
      <div className="bg-card border border-border rounded-lg p-6">
        <h2 className="text-[15px] font-semibold text-foreground mb-5">{isEdit ? 'Edit Package' : 'New Package'}</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-[12px] font-medium text-muted-foreground mb-1">Package Name</label>
            <input value={form.name} onChange={e => set('name', e.target.value)} className="w-full px-3 py-2 text-[13px] border border-border rounded-md bg-background focus:outline-none focus:ring-1 focus:ring-ring" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[12px] font-medium text-muted-foreground mb-1">Type</label>
              <select value={form.type} onChange={e => set('type', e.target.value)} className="w-full px-3 py-2 text-[13px] border border-border rounded-md bg-background focus:outline-none focus:ring-1 focus:ring-ring">
                <option value="fixed">Fixed Tier</option>
                <option value="custom">Custom Override</option>
              </select>
            </div>
            {form.type === 'fixed' && (
              <div>
                <label className="block text-[12px] font-medium text-muted-foreground mb-1">Tier Level</label>
                <select value={form.tier_level} onChange={e => set('tier_level', e.target.value)} className="w-full px-3 py-2 text-[13px] border border-border rounded-md bg-background focus:outline-none focus:ring-1 focus:ring-ring">
                  {['Silver', 'Gold', 'Platinum'].map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
            )}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[12px] font-medium text-muted-foreground mb-1">Price ($)</label>
              <input type="number" value={form.price} onChange={e => set('price', e.target.value)} className="w-full px-3 py-2 text-[13px] border border-border rounded-md bg-background focus:outline-none focus:ring-1 focus:ring-ring" />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-muted-foreground mb-1">Billing Cycle</label>
              <select value={form.billing_cycle} onChange={e => set('billing_cycle', e.target.value)} className="w-full px-3 py-2 text-[13px] border border-border rounded-md bg-background focus:outline-none focus:ring-1 focus:ring-ring">
                {['monthly', 'quarterly', 'annual'].map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-[12px] font-medium text-muted-foreground mb-1">Features (one per line)</label>
            <textarea value={form.features} onChange={e => set('features', e.target.value)} rows={4} className="w-full px-3 py-2 text-[13px] border border-border rounded-md bg-background focus:outline-none focus:ring-1 focus:ring-ring resize-none" />
          </div>
        </div>
        <div className="flex justify-end gap-3 mt-6">
          <button onClick={onBack} className="px-4 py-2 text-[13px] border border-border rounded-md hover:bg-muted transition-colors">Cancel</button>
          <button onClick={submit} disabled={mutation.isPending} className="px-4 py-2 text-[13px] bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors disabled:opacity-60">
            {mutation.isPending ? 'Saving…' : isEdit ? 'Save Changes' : 'Create Package'}
          </button>
        </div>
      </div>
    </div>
  );
}