import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import StatusBadge from '@/components/ui/StatusBadge';
import { Plus, Edit2, Trash2, UserPlus, Shield } from 'lucide-react';

export default function Settings() {
  const [activeTab, setActiveTab] = useState('admins');
  const [showForm, setShowForm] = useState(false);
  const [editingAdmin, setEditingAdmin] = useState(null);
  const qc = useQueryClient();

  const { data: admins = [], isLoading } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => base44.entities.AdminUser.list('-created_date'),
    initialData: [],
  });

  const { data: systemStatuses = [] } = useQuery({
    queryKey: ['system-statuses-settings'],
    queryFn: () => base44.entities.SystemStatus.list(),
    initialData: [],
  });

  const deleteAdmin = useMutation({
    mutationFn: id => base44.entities.AdminUser.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-users'] }),
  });

  if (showForm || editingAdmin) {
    return <AdminForm
      admin={editingAdmin}
      onBack={() => { setShowForm(false); setEditingAdmin(null); qc.invalidateQueries({ queryKey: ['admin-users'] }); }}
    />;
  }

  return (
    <div className="max-w-[900px]">
      {/* Tabs */}
      <div className="flex items-center gap-1 border-b border-border mb-6">
        {[['admins', 'Admin Users'], ['system', 'System Status']].map(([key, label]) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={`px-4 py-2.5 text-[13px] font-medium border-b-2 transition-colors ${activeTab === key ? 'border-primary text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
          >
            {label}
          </button>
        ))}
      </div>

      {activeTab === 'admins' && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <p className="text-[13px] text-muted-foreground">{admins.length} admin accounts</p>
            <button
              onClick={() => setShowForm(true)}
              className="flex items-center gap-2 px-3 py-2 bg-primary text-primary-foreground text-[13px] font-medium rounded-md hover:bg-primary/90 transition-colors"
            >
              <UserPlus className="w-4 h-4" /> Add Admin
            </button>
          </div>

          <div className="bg-card border border-border rounded-lg overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th className="text-left px-4 py-2.5 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Admin</th>
                  <th className="text-left px-4 py-2.5 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Role</th>
                  <th className="text-left px-4 py-2.5 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Status</th>
                  <th className="text-left px-4 py-2.5 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Last Login</th>
                  <th className="px-4 py-2.5" />
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  Array(3).fill(0).map((_, i) => (
                    <tr key={i} className="border-b border-border">
                      {[1,2,3,4,5].map(j => <td key={j} className="px-4 py-3"><div className="h-4 bg-muted animate-pulse rounded w-20" /></td>)}
                    </tr>
                  ))
                ) : admins.length === 0 ? (
                  <tr><td colSpan={5} className="px-4 py-10 text-center text-[13px] text-muted-foreground">No admin accounts found</td></tr>
                ) : (
                  admins.map(admin => (
                    <tr key={admin.id} className="border-b border-border hover:bg-muted/20 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-[11px] font-semibold text-primary">
                            {admin.name?.charAt(0)?.toUpperCase() ?? '?'}
                          </div>
                          <div>
                            <p className="text-[13px] font-medium text-foreground">{admin.name}</p>
                            <p className="text-[11px] text-muted-foreground">{admin.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <RoleBadge role={admin.role} />
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={admin.is_active ? 'active' : 'suspended'} label={admin.is_active ? 'Active' : 'Inactive'} />
                      </td>
                      <td className="px-4 py-3 text-[12px] text-muted-foreground">
                        {admin.last_login ? new Date(admin.last_login).toLocaleDateString() : '—'}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5 justify-end">
                          <button onClick={() => setEditingAdmin(admin)} className="p-1.5 hover:bg-muted rounded transition-colors">
                            <Edit2 className="w-3.5 h-3.5 text-muted-foreground" />
                          </button>
                          <button onClick={() => deleteAdmin.mutate(admin.id)} className="p-1.5 hover:bg-red-50 rounded transition-colors">
                            <Trash2 className="w-3.5 h-3.5 text-red-500" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'system' && (
        <SystemStatusEditor statuses={systemStatuses} />
      )}
    </div>
  );
}

function RoleBadge({ role }) {
  const colors = {
    super_admin: 'bg-violet-50 text-violet-700 border-violet-200',
    staff_admin: 'bg-blue-50 text-blue-700 border-blue-200',
    read_only: 'bg-slate-50 text-slate-600 border-slate-200',
  };
  const labels = { super_admin: 'Super Admin', staff_admin: 'Staff Admin', read_only: 'Read Only' };
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium border ${colors[role] ?? 'bg-muted text-muted-foreground border-border'}`}>
      <Shield className="w-3 h-3" /> {labels[role] ?? role}
    </span>
  );
}

function SystemStatusEditor({ statuses }) {
  const qc = useQueryClient();
  const [form, setForm] = useState({ component: 'api', status: 'healthy', message: '' });
  const [showAdd, setShowAdd] = useState(false);

  const createMutation = useMutation({
    mutationFn: data => base44.entities.SystemStatus.create({ ...data, last_checked: new Date().toISOString() }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['system-statuses-settings'] }); setShowAdd(false); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.SystemStatus.update(id, { ...data, last_checked: new Date().toISOString() }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['system-statuses-settings'] }),
  });

  const statusColors = { healthy: 'text-emerald-600', degraded: 'text-orange-600', down: 'text-red-600' };
  const componentLabels = { api: 'API', database: 'Database', payment_gateway: 'Payment Gateway', auth_service: 'Auth Service', cdn: 'CDN' };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <p className="text-[13px] text-muted-foreground">{statuses.length} components monitored</p>
        <button onClick={() => setShowAdd(!showAdd)} className="flex items-center gap-2 px-3 py-2 bg-primary text-primary-foreground text-[13px] font-medium rounded-md hover:bg-primary/90 transition-colors">
          <Plus className="w-4 h-4" /> Add Component
        </button>
      </div>

      {showAdd && (
        <div className="bg-card border border-border rounded-lg p-4 mb-4">
          <h3 className="text-[14px] font-semibold mb-3">Add Component</h3>
          <div className="grid grid-cols-3 gap-3 mb-3">
            <select value={form.component} onChange={e => setForm(f => ({ ...f, component: e.target.value }))} className="px-3 py-2 text-[13px] border border-border rounded-md bg-background focus:outline-none focus:ring-1 focus:ring-ring">
              {['api', 'database', 'payment_gateway', 'auth_service', 'cdn'].map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))} className="px-3 py-2 text-[13px] border border-border rounded-md bg-background focus:outline-none focus:ring-1 focus:ring-ring">
              {['healthy', 'degraded', 'down'].map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <input value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))} placeholder="Status message" className="px-3 py-2 text-[13px] border border-border rounded-md bg-background focus:outline-none focus:ring-1 focus:ring-ring" />
          </div>
          <div className="flex justify-end gap-2">
            <button onClick={() => setShowAdd(false)} className="px-3 py-1.5 text-[12px] border border-border rounded-md hover:bg-muted">Cancel</button>
            <button onClick={() => createMutation.mutate(form)} disabled={createMutation.isPending} className="px-3 py-1.5 text-[12px] bg-primary text-primary-foreground rounded-md hover:bg-primary/90 disabled:opacity-60">
              {createMutation.isPending ? 'Adding…' : 'Add'}
            </button>
          </div>
        </div>
      )}

      <div className="space-y-2">
        {statuses.map(s => (
          <div key={s.id} className="bg-card border border-border rounded-lg px-4 py-3 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 flex-1">
              <div>
                <p className="text-[13px] font-medium text-foreground">{componentLabels[s.component] ?? s.component}</p>
                {s.message && <p className="text-[11px] text-muted-foreground">{s.message}</p>}
              </div>
            </div>
            <div className="flex items-center gap-3">
              <select
                value={s.status}
                onChange={e => updateMutation.mutate({ id: s.id, data: { ...s, status: e.target.value } })}
                className={`px-2 py-1 text-[12px] border border-border rounded bg-background focus:outline-none ${statusColors[s.status]}`}
              >
                {['healthy', 'degraded', 'down'].map(st => <option key={st} value={st}>{st}</option>)}
              </select>
            </div>
          </div>
        ))}
        {statuses.length === 0 && <p className="text-[13px] text-muted-foreground py-6 text-center">No system components configured</p>}
      </div>
    </div>
  );
}

function AdminForm({ admin, onBack }) {
  const qc = useQueryClient();
  const isEdit = !!admin;
  const [form, setForm] = useState({
    name: admin?.name ?? '',
    email: admin?.email ?? '',
    role: admin?.role ?? 'read_only',
    is_active: admin?.is_active ?? true,
  });
  const mutation = useMutation({
    mutationFn: data => isEdit ? base44.entities.AdminUser.update(admin.id, data) : base44.entities.AdminUser.create(data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-users'] }); onBack(); },
  });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div className="max-w-[500px]">
      <button onClick={onBack} className="flex items-center gap-1.5 text-[13px] text-muted-foreground hover:text-foreground mb-5">← Back</button>
      <div className="bg-card border border-border rounded-lg p-6">
        <h2 className="text-[15px] font-semibold mb-5">{isEdit ? 'Edit Admin' : 'Add Admin User'}</h2>
        <div className="space-y-4">
          {[['name', 'Full Name', 'text'], ['email', 'Email', 'email']].map(([key, label, type]) => (
            <div key={key}>
              <label className="block text-[12px] font-medium text-muted-foreground mb-1">{label}</label>
              <input type={type} value={form[key]} onChange={e => set(key, e.target.value)} className="w-full px-3 py-2 text-[13px] border border-border rounded-md bg-background focus:outline-none focus:ring-1 focus:ring-ring" />
            </div>
          ))}
          <div>
            <label className="block text-[12px] font-medium text-muted-foreground mb-1">Role</label>
            <select value={form.role} onChange={e => set('role', e.target.value)} className="w-full px-3 py-2 text-[13px] border border-border rounded-md bg-background focus:outline-none focus:ring-1 focus:ring-ring">
              <option value="super_admin">Super Admin</option>
              <option value="staff_admin">Staff Admin</option>
              <option value="read_only">Read Only</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <input type="checkbox" id="is_active" checked={form.is_active} onChange={e => set('is_active', e.target.checked)} className="rounded" />
            <label htmlFor="is_active" className="text-[13px] text-foreground">Account active</label>
          </div>
        </div>
        <div className="flex justify-end gap-3 mt-6">
          <button onClick={onBack} className="px-4 py-2 text-[13px] border border-border rounded-md hover:bg-muted">Cancel</button>
          <button onClick={() => mutation.mutate(form)} disabled={mutation.isPending} className="px-4 py-2 text-[13px] bg-primary text-primary-foreground rounded-md hover:bg-primary/90 disabled:opacity-60">
            {mutation.isPending ? 'Saving…' : isEdit ? 'Save Changes' : 'Create Admin'}
          </button>
        </div>
      </div>
    </div>
  );
}