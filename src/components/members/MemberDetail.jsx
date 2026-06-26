import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { ArrowLeft, Edit2, UserX, UserCheck } from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import StatusBadge from '@/components/ui/StatusBadge';
import StatusDot from '@/components/ui/StatusDot';

export default function MemberDetail({ member, onBack }) {
  const qc = useQueryClient();
  const [editing, setEditing] = useState(false);

  const { data: transactions = [] } = useQuery({
    queryKey: ['member-transactions', member.id],
    queryFn: () => base44.entities.Transaction.filter({ member_id: member.id }, '-created_date', 20),
    initialData: [],
  });

  const updateMutation = useMutation({
    mutationFn: data => base44.entities.Member.update(member.id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['members'] });
      onBack();
    },
  });

  const toggleStatus = () => {
    const newStatus = member.status === 'suspended' ? 'active' : 'suspended';
    updateMutation.mutate({ status: newStatus });
  };

  return (
    <div className="max-w-[900px]">
      <button onClick={onBack} className="flex items-center gap-1.5 text-[13px] text-muted-foreground hover:text-foreground mb-5 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Members
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Profile Card */}
        <div className="lg:col-span-1 bg-card border border-border rounded-lg p-5">
          <div className="flex items-start justify-between mb-4">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-[16px] font-bold text-primary">
              {member.name?.charAt(0)?.toUpperCase() ?? '?'}
            </div>
            <button
              onClick={toggleStatus}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 text-[12px] font-medium rounded-md transition-colors ${
                member.status === 'suspended'
                  ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                  : 'bg-red-50 text-red-700 hover:bg-red-100'
              }`}
            >
              {member.status === 'suspended' ? <><UserCheck className="w-3.5 h-3.5" /> Activate</> : <><UserX className="w-3.5 h-3.5" /> Suspend</>}
            </button>
          </div>

          <h2 className="text-[16px] font-semibold text-foreground mb-0.5">{member.name}</h2>
          <p className="text-[13px] text-muted-foreground mb-3">{member.email}</p>

          <div className="flex items-center gap-2 mb-4">
            <StatusBadge status={member.membership_tier} />
            <div className="flex items-center gap-1.5">
              <StatusDot status={member.status} />
              <span className="text-[12px] text-muted-foreground capitalize">{member.status}</span>
            </div>
          </div>

          <div className="space-y-2 text-[12px]">
            {member.phone && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Phone</span>
                <span className="text-foreground">{member.phone}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-muted-foreground">Joined</span>
              <span className="text-foreground">{member.joined_date ? format(new Date(member.joined_date), 'MMM d, yyyy') : '—'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Last login</span>
              <span className="text-foreground">{member.last_login ? formatDistanceToNow(new Date(member.last_login), { addSuffix: true }) : '—'}</span>
            </div>
          </div>

          {member.notes && (
            <div className="mt-4 pt-4 border-t border-border">
              <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide mb-1">Notes</p>
              <p className="text-[12px] text-foreground">{member.notes}</p>
            </div>
          )}
        </div>

        {/* Transactions */}
        <div className="lg:col-span-2 bg-card border border-border rounded-lg p-5">
          <h3 className="text-[14px] font-semibold text-foreground mb-4">Payment History</h3>
          {transactions.length === 0 ? (
            <p className="text-[13px] text-muted-foreground py-6 text-center">No transactions found</p>
          ) : (
            <div className="space-y-1">
              {transactions.map(tx => (
                <div key={tx.id} className="flex items-center justify-between py-2.5 px-3 rounded-md hover:bg-muted/40 transition-colors">
                  <div>
                    <p className="text-[13px] font-medium text-foreground">{tx.description ?? 'Payment'}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {tx.created_date ? format(new Date(tx.created_date), 'MMM d, yyyy · h:mm a') : '—'} · {tx.payment_method ?? '—'}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`text-[14px] font-semibold ${tx.status === 'failed' ? 'text-red-600' : 'text-foreground'}`}>
                      ${(tx.amount ?? 0).toLocaleString()}
                    </span>
                    <StatusBadge status={tx.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}