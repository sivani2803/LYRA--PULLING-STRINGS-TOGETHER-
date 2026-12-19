import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  Bell,
  Building2,
  CheckSquare,
  ClipboardList,
  Command,
  Compass,
  CopyCheck,
  FileCheck2,
  FolderKanban,
  GitCompareArrows,
  HelpCircle,
  History,
  LayoutDashboard,
  LogOut,
  Map as MapIcon,
  MapPin,
  Menu,
  Moon,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  PlusCircle,
  RotateCcw,
  ScrollText,
  Search,
  Settings,
  ShieldCheck,
  Sun,
  Truck,
  User as UserIcon,
  Users,
  X,
} from 'lucide-react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { BrandLogo } from '@/components/common/BrandLogo';
import { CommandPalette } from '@/components/common/CommandPalette';
import { Breadcrumbs, type BreadcrumbItem } from '@/components/common/PageHeader';
import { AIChatPanel } from '@/features/ai-assistant/AIChatPanel';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ConfirmDialog } from '@/components/common/Overlays';
import { ROLE_HOME_ROUTES, ROLE_LABELS } from '@/constants';
import { useAuthStore } from '@/stores/authStore';
import { useUIStore } from '@/stores/uiStore';
import { services } from '@/services';
import { mockDb } from '@/services/mocks/mockDb';
import type { UserRole } from '@/types/domain';
import { cn } from '@/utils/cn';

interface NavItem {
  label: string;
  to: string;
  icon: typeof LayoutDashboard;
}

const ROLE_NAV_ITEMS: Record<UserRole, NavItem[]> = {
  ADMIN: [
    { label: 'Overview', to: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Users', to: '/admin/users', icon: Users },
    { label: 'Organizations', to: '/admin/organizations', icon: Building2 },
    { label: 'Categories', to: '/admin/categories', icon: FolderKanban },
    { label: 'Service Areas', to: '/admin/service-areas', icon: MapPin },
    { label: 'Duplicate Reviews', to: '/admin/duplicate-reviews', icon: CopyCheck },
    { label: 'Audit Logs', to: '/admin/audit-logs', icon: ScrollText },
    { label: 'Analytics', to: '/admin/analytics', icon: BarChart3 },
  ],
  PARTNER: [
    { label: 'Overview', to: '/partner/dashboard', icon: LayoutDashboard },
    { label: 'Resource Offers', to: '/partner/resources', icon: Package },
    { label: 'New Offer', to: '/partner/resources/new', icon: PlusCircle },
    { label: 'Allocations', to: '/partner/allocations', icon: GitCompareArrows },
    { label: 'Analytics', to: '/partner/analytics', icon: BarChart3 },
  ],
  COORDINATOR: [
    { label: 'Command Center', to: '/coordinator/dashboard', icon: LayoutDashboard },
    { label: 'Incoming Reports', to: '/coordinator/reports', icon: ClipboardList },
    { label: 'Aid Needs', to: '/coordinator/needs', icon: Activity },
    { label: 'Resource Matching', to: '/coordinator/matching', icon: GitCompareArrows },
    { label: 'Allocations', to: '/coordinator/allocations', icon: CheckSquare },
    { label: 'Dispatches', to: '/coordinator/dispatch', icon: Truck },
    {
      label: 'Verify Deliveries',
      to: '/coordinator/delivery-verification',
      icon: FileCheck2,
    },
    { label: 'Operations Map', to: '/coordinator/map', icon: MapIcon },
  ],
  VOLUNTEER: [
    { label: 'Mission Workspace', to: '/volunteer/dashboard', icon: LayoutDashboard },
    { label: 'My Tasks', to: '/volunteer/tasks', icon: Truck },
    { label: 'Delivery History', to: '/volunteer/history', icon: History },
  ],
};

function buildBreadcrumbs(pathname: string, role: UserRole): BreadcrumbItem[] {
  const parts = pathname.split('/').filter(Boolean);
  const home = ROLE_HOME_ROUTES[role];
  const crumbs: BreadcrumbItem[] = [{ label: ROLE_LABELS[role], to: home }];
  if (parts.length > 1) {
    const segment = parts[parts.length - 1];
    crumbs.push({
      label: segment
        .replace(/-/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase()),
    });
  }
  return crumbs;
}

export function DashboardLayout() {
  const session = useAuthStore((s) => s.session);
  const clearSession = useAuthStore((s) => s.clearSession);
  const {
    theme,
    toggleTheme,
    sidebarCollapsed,
    toggleSidebar,
    mobileNavOpen,
    setMobileNavOpen,
  } = useUIStore();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  const role = session?.role || 'VOLUNTEER';
  const navItems = ROLE_NAV_ITEMS[role];

  const { data: notifications = [] } = useQuery({
    queryKey: ['notifications', role],
    queryFn: () => services.notifications.listForRole(role, session?.user.id),
    enabled: Boolean(session),
  });

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleLogout = async () => {
    await services.auth.logout();
    clearSession();
    toast.success('Signed out of LYRA');
    navigate('/login');
  };

  const handleResetDemo = () => {
    mockDb.reset();
    queryClient.invalidateQueries();
    setResetConfirmOpen(false);
    toast.success('Demo dataset reset to initial state.');
  };

  if (!session) return null;

  const sidebarContent = (
    <div className="flex h-full flex-col bg-card">
      <div className="flex h-16 items-center justify-between border-b border-border px-4">
        <Link to={ROLE_HOME_ROUTES[role]} className="focus:outline-none">
          <BrandLogo compact={sidebarCollapsed} size="sm" />
        </Link>
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleSidebar}
          className="hidden lg:inline-flex"
          aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {sidebarCollapsed ? (
            <PanelLeftOpen className="h-4 w-4" />
          ) : (
            <PanelLeftClose className="h-4 w-4" />
          )}
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setMobileNavOpen(false)}
          className="lg:hidden"
          aria-label="Close navigation menu"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      {!sidebarCollapsed && (
        <div className="border-b border-border/60 px-4 py-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            Active Role Workspace
          </p>
          <p className="mt-0.5 text-xs font-semibold text-lyra-emerald">{ROLE_LABELS[role]}</p>
        </div>
      )}

      <nav aria-label="Primary dashboard navigation" className="flex-1 space-y-1 overflow-y-auto p-3">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMobileNavOpen(false)}
              className={({ isActive }) =>
                cn(
                  'group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-all',
                  isActive
                    ? 'bg-lyra-forest text-lyra-ivory shadow-sm dark:bg-lyra-emerald dark:text-lyra-midnight'
                    : 'text-muted-foreground hover:bg-muted/80 hover:text-foreground',
                  sidebarCollapsed && 'justify-center px-2'
                )
              }
              title={sidebarCollapsed ? item.label : undefined}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>

      <div className="space-y-1 border-t border-border p-3">
        <NavLink
          to="/how-it-works"
          className={cn(
            'flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground',
            sidebarCollapsed && 'justify-center px-2'
          )}
        >
          <HelpCircle className="h-4 w-4 shrink-0" />
          {!sidebarCollapsed && <span>Help & Workflow</span>}
        </NavLink>
        <NavLink
          to="/settings"
          onClick={() => setMobileNavOpen(false)}
          className={({ isActive }) =>
            cn(
              'flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium transition-colors',
              isActive
                ? 'bg-muted text-foreground'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground',
              sidebarCollapsed && 'justify-center px-2'
            )
          }
        >
          <Settings className="h-4 w-4 shrink-0" />
          {!sidebarCollapsed && <span>Settings</span>}
        </NavLink>
        <button
          type="button"
          onClick={handleLogout}
          className={cn(
            'flex w-full items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium text-lyra-critical transition-colors hover:bg-red-50 dark:hover:bg-red-950/30',
            sidebarCollapsed && 'justify-center px-2'
          )}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {!sidebarCollapsed && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'hidden shrink-0 border-r border-border bg-card transition-all duration-200 lg:block',
          sidebarCollapsed ? 'w-[74px]' : 'w-64'
        )}
      >
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-lyra-midnight/50 backdrop-blur-[1px]"
            onClick={() => setMobileNavOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-64 border-r border-border bg-card">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {services.isMockMode && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-200/80 bg-emerald-50/70 px-4 py-1.5 text-xs text-lyra-forest dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-200">
            <div className="flex items-center gap-2">
              <Compass className="h-3.5 w-3.5 text-lyra-emerald" />
              <span>
                <strong>Demo Coordination Mode:</strong> Interconnected Indian relief dataset active (
                <code>VITE_USE_MOCK_API=true</code>).
              </span>
            </div>
            <button
              type="button"
              onClick={() => setResetConfirmOpen(true)}
              className="inline-flex items-center gap-1 font-semibold underline hover:no-underline"
            >
              <RotateCcw className="h-3 w-3" />
              Reset Demo Data
            </button>
          </div>
        )}

        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border bg-card/90 px-4 backdrop-blur-md sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </Button>
            <Breadcrumbs items={buildBreadcrumbs(location.pathname, role)} />
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPaletteOpen(true)}
              className="hidden h-9 gap-2 border-border/80 bg-muted/40 px-3 text-xs text-muted-foreground hover:text-foreground md:inline-flex"
            >
              <Search className="h-3.5 w-3.5" />
              <span>Quick Jump...</span>
              <kbd className="ml-1 inline-flex items-center gap-0.5 rounded border border-border bg-card px-1.5 py-0.5 font-mono text-[10px]">
                <Command className="h-2.5 w-2.5" />K
              </kbd>
            </Button>

            <Badge variant="teal" className="hidden sm:inline-flex">
              <ShieldCheck className="h-3 w-3" />
              {ROLE_LABELS[role]}
            </Badge>

            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate('/notifications')}
              aria-label={`Notifications (${unreadCount} unread)`}
              className="relative"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute right-1.5 top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-lyra-critical px-1 text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </Button>

            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            >
              {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2 rounded-full pl-2 pr-3">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-lyra-forest text-xs font-semibold text-lyra-ivory dark:bg-lyra-emerald dark:text-lyra-midnight">
                    {session.user.fullName.charAt(0)}
                  </span>
                  <span className="hidden max-w-[130px] truncate text-xs font-medium md:inline">
                    {session.user.fullName}
                  </span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>
                  <p className="text-xs font-semibold text-foreground">{session.user.fullName}</p>
                  <p className="text-[11px] font-normal text-muted-foreground">
                    {session.user.email}
                  </p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate('/profile')}>
                  <UserIcon className="h-4 w-4" />
                  Profile
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate('/settings')}>
                  <Settings className="h-4 w-4" />
                  Settings
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate('/notifications')}>
                  <Bell className="h-4 w-4" />
                  Notifications ({unreadCount})
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={handleLogout}
                  className="text-lyra-critical focus:text-lyra-critical"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>

      <AIChatPanel />
      <CommandPalette role={role} open={paletteOpen} onOpenChange={setPaletteOpen} />

      <ConfirmDialog
        open={resetConfirmOpen}
        onOpenChange={setResetConfirmOpen}
        title="Reset Demo Coordination Data?"
        description="This restores all mock reports, needs, offers, allocations, dispatches, proofs, and audit logs to their initial state."
        confirmLabel="Reset Data"
        onConfirm={handleResetDemo}
      />
    </div>
  );
}
