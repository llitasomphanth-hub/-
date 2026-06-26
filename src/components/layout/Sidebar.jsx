import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, Users, Package, CreditCard, 
  Bell, Shield, ScrollText, Settings, ChevronRight
} from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { cn } from '@/lib/utils';

const navItems = [
  { label: 'Dashboard', path: '/', icon: LayoutDashboard },
  { label: 'Members', path: '/members', icon: Users },
  { label: 'Packages', path: '/packages', icon: Package },
  { label: 'Finance', path: '/finance', icon: CreditCard },
  { label: 'Alerts', path: '/alerts', icon: Bell, badge: true },
  { label: 'Security', path: '/security', icon: Shield },
  { label: 'Logs', path: '/logs', icon: ScrollText },
  { label: 'Settings', path: '/settings', icon: Settings },
];

export default function Sidebar() {
  const location = useLocation();

  const { data: unreadAlerts } = useQuery({
    queryKey: ['unread-alerts-count'],
    queryFn: () => base44.entities.Alert.filter({ is_read: false, status: 'active' }),
    refetchInterval: 30000,
    initialData: [],
  });

  const unreadCount = unreadAlerts?.length ?? 0;

  return (
    <aside className="fixed left-0 top-0 h-screen w-[220px] bg-sidebar border-r border-sidebar-border flex flex-col z-50">
      {/* Brand */}
      <div className="px-5 py-5 border-b border-sidebar-border">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center">
            <div className="w-3 h-3 rounded-sm bg-primary" />
          </div>
          <div>
            <p className="text-[13px] font-semibold text-foreground leading-tight">VIP Control</p>
            <p className="text-[11px] text-muted-foreground">Admin Center</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {navItems.map(({ label, path, icon: Icon, badge }) => {
          const isActive = location.pathname === path || (path !== '/' && location.pathname.startsWith(path));
          const showBadge = badge && unreadCount > 0;

          return (
            <Link
              key={path}
              to={path}
              className={cn(
                'flex items-center gap-3 px-3 py-2 rounded-md text-[13px] transition-colors group relative',
                isActive
                  ? 'bg-sidebar-accent text-foreground font-medium'
                  : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-foreground'
              )}
            >
              <Icon className={cn('w-4 h-4 shrink-0', isActive ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground')} />
              <span className="flex-1">{label}</span>
              {showBadge && (
                <span className="w-4 h-4 rounded-full bg-destructive text-white text-[10px] font-semibold flex items-center justify-center leading-none">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
              {isActive && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-4 bg-primary rounded-r-full" />}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-4 py-4 border-t border-sidebar-border">
        <p className="text-[11px] text-muted-foreground">v1.0.0 · Platform Admin</p>
      </div>
    </aside>
  );
}