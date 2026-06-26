import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { formatDistanceToNow } from 'date-fns';
import DashboardCard from '@/components/dashboard/DashboardCard';
import SystemHealthRow from '@/components/dashboard/SystemHealthRow';
import RecentAlertsList from '@/components/dashboard/RecentAlertsList';

export default function Dashboard() {
  const { data: alerts = [], isLoading: loadingAlerts } = useQuery({
    queryKey: ['alerts-active'],
    queryFn: () => base44.entities.Alert.filter({ status: 'active' }),
    initialData: [],
  });

  const { data: transactions = [], isLoading: loadingTx } = useQuery({
    queryKey: ['transactions-all'],
    queryFn: () => base44.entities.Transaction.list('-created_date', 100),
    initialData: [],
  });

  const { data: members = [], isLoading: loadingMembers } = useQuery({
    queryKey: ['members-all'],
    queryFn: () => base44.entities.Member.list('-created_date', 200),
    initialData: [],
  });

  const { data: securityEvents = [] } = useQuery({
    queryKey: ['security-flagged'],
    queryFn: () => base44.entities.SecurityEvent.filter({ outcome: 'flagged' }),
    initialData: [],
  });

  const { data: systemStatuses = [] } = useQuery({
    queryKey: ['system-statuses-dash'],
    queryFn: () => base44.entities.SystemStatus.list(),
    initialData: [],
  });

  // Derived metrics
  const criticalAlerts = alerts.filter(a => a.severity === 'critical').length;
  const warningAlerts = alerts.filter(a => a.severity === 'warning').length;
  const failedPayments = transactions.filter(t => t.status === 'failed').length;
  const pendingPayments = transactions.filter(t => t.status === 'pending').length;
  const activeMembers = members.filter(m => m.status === 'active').length;
  const suspendedMembers = members.filter(m => m.status === 'suspended').length;

  const recentMember = members[0];
  const recentTx = transactions[0];

  const hasDbIssue = systemStatuses.some(s => s.component === 'database' && s.status !== 'healthy');
  const hasApiIssue = systemStatuses.some(s => s.component === 'api' && s.status !== 'healthy');
  const dbStatus = systemStatuses.find(s => s.component === 'database');
  const apiStatus = systemStatuses.find(s => s.component === 'api');

  const overallAlertStatus = criticalAlerts > 0 ? 'critical' : warningAlerts > 0 ? 'warning' : 'healthy';
  const paymentStatus = failedPayments > 0 ? 'critical' : pendingPayments > 0 ? 'warning' : 'healthy';
  const securityStatus = securityEvents.length > 0 ? 'warning' : 'healthy';

  return (
    <div className="space-y-6 max-w-[1200px]">
      {/* Section: System Health */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-[13px] font-semibold text-muted-foreground uppercase tracking-wide">System Health</h2>
        </div>
        <SystemHealthRow />
      </section>

      {/* Section: Operational Status */}
      <section>
        <h2 className="text-[13px] font-semibold text-muted-foreground uppercase tracking-wide mb-3">Operational Status</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          <DashboardCard
            title="Active Alerts"
            value={alerts.length}
            sub={`${criticalAlerts} critical · ${warningAlerts} warning`}
            status={overallAlertStatus}
            to="/alerts"
            loading={loadingAlerts}
          />
          <DashboardCard
            title="Failed Payments"
            value={failedPayments}
            sub={`${pendingPayments} pending`}
            status={paymentStatus}
            to="/finance"
            loading={loadingTx}
          />
          <DashboardCard
            title="Security Warnings"
            value={securityEvents.length}
            sub="Flagged events"
            status={securityStatus}
            to="/security"
          />
          <DashboardCard
            title="Pending Tasks"
            value={pendingPayments + suspendedMembers}
            sub="Requires attention"
            status={pendingPayments + suspendedMembers > 0 ? 'warning' : 'healthy'}
            to="/members"
          />
          <DashboardCard
            title="API Status"
            value={apiStatus?.status ?? 'Unknown'}
            sub={apiStatus?.message ?? 'No data'}
            status={hasApiIssue ? 'warning' : 'healthy'}
            to="/logs"
          />
          <DashboardCard
            title="DB Status"
            value={dbStatus?.status ?? 'Unknown'}
            sub={dbStatus?.message ?? 'No data'}
            status={hasDbIssue ? 'critical' : 'healthy'}
            to="/logs"
          />
        </div>
      </section>

      {/* Section: Platform Overview */}
      <section>
        <h2 className="text-[13px] font-semibold text-muted-foreground uppercase tracking-wide mb-3">Platform Overview</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <DashboardCard
            title="Active Members"
            value={activeMembers}
            sub={`${members.length} total · ${suspendedMembers} suspended`}
            status={suspendedMembers > 5 ? 'warning' : 'healthy'}
            to="/members"
            lastEvent={recentMember?.last_login ? `Last login ${formatDistanceToNow(new Date(recentMember.last_login), { addSuffix: true })}` : undefined}
            loading={loadingMembers}
          />
          <DashboardCard
            title="Revenue (MRR)"
            value={`$${transactions.filter(t => t.status === 'succeeded').reduce((s, t) => s + (t.amount || 0), 0).toLocaleString()}`}
            sub="Total succeeded"
            status="info"
            to="/finance"
            lastEvent={recentTx?.created_date ? `Last ${formatDistanceToNow(new Date(recentTx.created_date), { addSuffix: true })}` : undefined}
            loading={loadingTx}
          />
          <DashboardCard
            title="Packages"
            value={members.filter(m => m.membership_tier === 'Platinum').length}
            sub="Platinum members"
            status="info"
            to="/packages"
          />
          <DashboardCard
            title="Suspended"
            value={suspendedMembers}
            sub="Accounts suspended"
            status={suspendedMembers > 0 ? 'warning' : 'healthy'}
            to="/members"
            loading={loadingMembers}
          />
        </div>
      </section>

      {/* Section: Recent Alerts */}
      <section>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-card border border-border rounded-lg p-4">
            <h2 className="text-[13px] font-semibold text-foreground mb-4">Recent Active Alerts</h2>
            <RecentAlertsList />
          </div>
          <div className="bg-card border border-border rounded-lg p-4">
            <h2 className="text-[13px] font-semibold text-foreground mb-4">Recent Transactions</h2>
            <RecentTransactions transactions={transactions.slice(0, 6)} loading={loadingTx} />
          </div>
        </div>
      </section>
    </div>
  );
}

function RecentTransactions({ transactions, loading }) {
  if (loading) {
    return <div className="space-y-2">{[1, 2, 3].map(i => <div key={i} className="h-9 bg-muted animate-pulse rounded" />)}</div>;
  }
  if (!transactions.length) {
    return <p className="text-[13px] text-muted-foreground py-6 text-center">No transactions yet</p>;
  }
  return (
    <div className="space-y-1">
      {transactions.map(tx => (
        <div key={tx.id} className="flex items-center justify-between py-2 px-3 rounded-md hover:bg-muted/50 transition-colors">
          <div>
            <p className="text-[13px] font-medium text-foreground">{tx.member_name ?? 'Unknown'}</p>
            <p className="text-[11px] text-muted-foreground">{tx.description ?? tx.payment_method}</p>
          </div>
          <div className="text-right">
            <p className={`text-[13px] font-semibold ${tx.status === 'failed' ? 'text-red-600' : 'text-foreground'}`}>
              ${(tx.amount ?? 0).toLocaleString()}
            </p>
            <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${tx.status === 'succeeded' ? 'bg-emerald-50 text-emerald-700' :
                tx.status === 'failed' ? 'bg-red-50 text-red-700' :
                  'bg-orange-50 text-orange-700'
              }`}>{tx.status}</span>
          </div>
        </div>
      ))}
    </div>
  );
}