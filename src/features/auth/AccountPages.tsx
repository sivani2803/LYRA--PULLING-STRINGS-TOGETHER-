import { useQueryClient } from '@tanstack/react-query';
import { RotateCcw, ShieldCheck, User as UserIcon } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/common/PageHeader';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { APP_CONFIG, ROLE_LABELS } from '@/constants';
import { services } from '@/services';
import { mockDb } from '@/services/mocks/mockDb';
import { useAuthStore } from '@/stores/authStore';
import { useUIStore } from '@/stores/uiStore';
import { formatDateTime } from '@/utils/format';

export function ProfilePage() {
  const session = useAuthStore((s) => s.session);
  if (!session) return null;

  const { user, role } = session;

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title="My Profile"
        description="Authenticated account details from your LYRA session."
      />
      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-lyra-navy text-xl font-bold text-white dark:bg-lyra-teal">
              {user.fullName.charAt(0)}
            </div>
            <div>
              <CardTitle>{user.fullName}</CardTitle>
              <CardDescription>{user.email}</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <p className="text-xs text-muted-foreground">Role</p>
            <p className="mt-1 font-medium">{ROLE_LABELS[role]}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Account Status</p>
            <div className="mt-1">
              <StatusBadge status={user.status} />
            </div>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Organization / Sector</p>
            <p className="mt-1 font-medium">
              {user.organizationName || user.assignedAreaName || 'National Coordination'}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Phone</p>
            <p className="mt-1 font-medium">{user.phone || '—'}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Last Login</p>
            <p className="mt-1 font-medium">{formatDateTime(user.lastLoginAt)}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Session Mode</p>
            <p className="mt-1 font-medium">
              {session.isMockSession ? 'Mock Demo Session' : 'Live JWT Session'}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export function SettingsPage() {
  const { theme, toggleTheme, sidebarCollapsed, toggleSidebar } = useUIStore();
  const queryClient = useQueryClient();

  const handleResetDemo = () => {
    mockDb.reset();
    queryClient.invalidateQueries();
    toast.success('All mock coordination records restored to initial seed.');
  };

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title="Platform Settings"
        description="Appearance, accessibility, and backend integration diagnostics."
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Display Preferences</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Dark Mode</p>
              <p className="text-xs text-muted-foreground">
                Switch between light and high-contrast dark interface.
              </p>
            </div>
            <Switch checked={theme === 'dark'} onCheckedChange={toggleTheme} />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Compact Sidebar</p>
              <p className="text-xs text-muted-foreground">
                Keep desktop navigation collapsed to icons.
              </p>
            </div>
            <Switch checked={sidebarCollapsed} onCheckedChange={toggleSidebar} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-lyra-teal" />
            <CardTitle className="text-base">Backend Integration Configuration</CardTitle>
          </div>
          <CardDescription>
            Controlled via environment variables in <code>.env</code>.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="flex justify-between border-b border-border pb-2">
            <span className="text-muted-foreground">VITE_API_BASE_URL</span>
            <code className="font-mono text-xs">{APP_CONFIG.apiBaseUrl}</code>
          </div>
          <div className="flex justify-between border-b border-border pb-2">
            <span className="text-muted-foreground">VITE_USE_MOCK_API</span>
            <code className="font-mono text-xs">{String(APP_CONFIG.useMockApi)}</code>
          </div>
          <div className="flex items-center justify-between pt-1">
            <div>
              <p className="font-medium">Active Service Adapter</p>
              <p className="text-xs text-muted-foreground">
                {services.isMockMode
                  ? 'Stateful in-browser mock services active.'
                  : 'Live Spring Boot Axios adapters active.'}
              </p>
            </div>
            {services.isMockMode && (
              <Button variant="outline" size="sm" onClick={handleResetDemo}>
                <RotateCcw className="h-4 w-4" />
                Reset Demo Data
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="flex items-center gap-3 p-5 text-xs text-muted-foreground">
          <UserIcon className="h-4 w-4 shrink-0 text-lyra-teal" />
          <span>
            Role permissions and allocation state transitions are enforced server-side when
            connected to Spring Boot Security.
          </span>
        </CardContent>
      </Card>
    </div>
  );
}
