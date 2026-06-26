import { useMemo, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Plus } from 'lucide-react';
import AlertFilters from '@/components/alerts/AlertFilters';
import AlertCard from '@/components/alerts/AlertCard';
import AlertDetailPanel from '@/components/alerts/AlertDetailPanel';
import AlertForm from '@/components/alerts/AlertForm';

export default function Alerts() {
  const [filters, setFilters] = useState({ level: 'all', status: 'active', source: 'all' });
  const [showForm, setShowForm] = useState(false);
  const [selectedAlert, setSelectedAlert] = useState(null);
  const qc = useQueryClient();

  const { data: alerts = [], isLoading } = useQuery({
    queryKey: ['alerts'],
    queryFn: () => base44.entities.Alert.list('-created_date', 100),
    initialData: [],
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Alert.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['alerts'] }),
  });

  const sources = useMemo(() => {
    return [...new Set(alerts.map(alert => alert.source || alert.type || 'system'))].sort();
  }, [alerts]);

  const filtered = alerts.filter(alert => {
    const source = alert.source || alert.type || 'system';
    const matchLevel = filters.level === 'all' || alert.severity === filters.level;
    const matchStatus = filters.status === 'all' || alert.status === filters.status;
    const matchSource = filters.source === 'all' || source === filters.source;
    return matchLevel && matchStatus && matchSource;
  });

  const selectedCurrent = selectedAlert ? alerts.find(alert => alert.id === selectedAlert.id) || selectedAlert : null;

  const saveChanges = (id, draft) => updateMutation.mutate({
    id,
    data: { ...draft, is_read: true },
  });

  const markHandled = (id, draft) => updateMutation.mutate({
    id,
    data: {
      ...draft,
      status: 'handled',
      is_read: true,
      fix_status: 'fixed',
      handled_at: new Date().toISOString(),
      handled_by: 'Super Admin',
    },
  });

  const changeStatus = (id, status, draft) => {
    const handledData = status === 'handled'
      ? { handled_at: new Date().toISOString(), handled_by: 'Super Admin' }
      : {};

    updateMutation.mutate({
      id,
      data: { ...draft, ...handledData, status, is_read: true },
    });
  };

  const recordRetry = (alert, draft) => updateMutation.mutate({
    id: alert.id,
    data: {
      ...draft,
      status: 'active',
      is_read: true,
      current_status: 'retrying',
      fix_status: 'investigating',
      attempt_count: Number(alert.attempt_count || 0) + 1,
      retry_count: Number(alert.retry_count || 0) + 1,
      next_action: draft.next_action || 'Retry recorded. Check payment/API result and update this alert.',
    },
  });

  return (
    <div className="max-w-[1200px]">
      <div className="grid grid-cols-3 gap-3 mb-5">
        {[
          { label: 'Critical', count: alerts.filter(alert => alert.severity === 'critical' && alert.status === 'active').length, color: 'text-red-600', bg: 'bg-red-50 border-red-200' },
          { label: 'Unhandled', count: alerts.filter(alert => alert.status === 'active' || alert.status === 'escalated').length, color: 'text-orange-600', bg: 'bg-orange-50 border-orange-200' },
          { label: 'Handled', count: alerts.filter(alert => alert.status === 'handled').length, color: 'text-emerald-600', bg: 'bg-emerald-50 border-emerald-200' },
        ].map(item => (
          <div key={item.label} className={`border rounded-lg px-4 py-3 ${item.bg}`}>
            <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide">{item.label}</p>
            <p className={`text-[22px] font-semibold ${item.color}`}>{item.count}</p>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="text-[15px] font-semibold text-foreground">Alerts Admin</h2>
          <p className="text-[12px] text-muted-foreground">Filter alerts, inspect failure details, retry, escalate, dismiss, or record the final fix.</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-3 py-2 bg-primary text-primary-foreground text-[13px] font-medium rounded-md hover:bg-primary/90 transition-colors"
        >
          <Plus className="w-4 h-4" /> New Alert
        </button>
      </div>

      <AlertFilters filters={filters} onChange={setFilters} sources={sources} />
      {showForm && <AlertForm onClose={() => setShowForm(false)} />}

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-4 items-start">
        <div className="space-y-2">
          {isLoading ? (
            Array(4).fill(0).map((_, index) => <div key={index} className="h-20 bg-muted animate-pulse rounded-lg" />)
          ) : filtered.length === 0 ? (
            <div className="py-12 text-center bg-card border border-border rounded-lg">
              <p className="text-[13px] text-muted-foreground">No alerts match these filters</p>
            </div>
          ) : (
            filtered.map(alert => (
              <AlertCard
                key={alert.id}
                alert={alert}
                selected={selectedCurrent?.id === alert.id}
                onSelect={setSelectedAlert}
              />
            ))
          )}
        </div>

        <AlertDetailPanel
          alert={selectedCurrent}
          onSaveChanges={saveChanges}
          onMarkHandled={markHandled}
          onRecordRetry={recordRetry}
          onChangeStatus={changeStatus}
          saving={updateMutation.isPending}
        />
      </div>
    </div>
  );
}