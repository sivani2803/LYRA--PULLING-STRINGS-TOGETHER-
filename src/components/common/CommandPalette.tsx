import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  Bell,
  Building2,
  CheckSquare,
  ClipboardList,
  Command,
  CopyCheck,
  FileCheck2,
  FolderKanban,
  GitCompareArrows,
  History,
  LayoutDashboard,
  Map as MapIcon,
  MapPin,
  Package,
  PlusCircle,
  ScrollText,
  Search,
  Settings,
  Truck,
  User as UserIcon,
  Users,
} from 'lucide-react';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import type { UserRole } from '@/types/domain';
import { cn } from '@/utils/cn';

interface PaletteAction {
  id: string;
  label: string;
  group: string;
  to: string;
  icon: typeof LayoutDashboard;
  keywords?: string;
}

const ROLE_ACTIONS: Record<UserRole, PaletteAction[]> = {
  ADMIN: [
    { id: 'adm-ov', label: 'Governance Overview', group: 'Workspace', to: '/admin/dashboard', icon: LayoutDashboard },
    { id: 'adm-usr', label: 'User Access Management', group: 'Governance', to: '/admin/users', icon: Users },
    { id: 'adm-org', label: 'Partner Organizations', group: 'Governance', to: '/admin/organizations', icon: Building2 },
    { id: 'adm-cat', label: 'Resource Categories', group: 'Configuration', to: '/admin/categories', icon: FolderKanban },
    { id: 'adm-area', label: 'Service Areas & Map', group: 'Coverage', to: '/admin/service-areas', icon: MapPin },
    { id: 'adm-dup', label: 'Duplicate Report Reviews', group: 'Governance', to: '/admin/duplicate-reviews', icon: CopyCheck },
    { id: 'adm-aud', label: 'System Audit Trail', group: 'Governance', to: '/admin/audit-logs', icon: ScrollText },
    { id: 'adm-ana', label: 'Platform Analytics', group: 'Intelligence', to: '/admin/analytics', icon: BarChart3 },
  ],
  PARTNER: [
    { id: 'par-ov', label: 'Resource Intelligence Overview', group: 'Workspace', to: '/partner/dashboard', icon: LayoutDashboard },
    { id: 'par-res', label: 'Our Resource Offers', group: 'Inventory', to: '/partner/resources', icon: Package },
    { id: 'par-new', label: 'Publish New Resource Offer', group: 'Inventory', to: '/partner/resources/new', icon: PlusCircle },
    { id: 'par-all', label: 'Partner Allocations', group: 'Operations', to: '/partner/allocations', icon: GitCompareArrows },
    { id: 'par-ana', label: 'Contribution Analytics', group: 'Intelligence', to: '/partner/analytics', icon: BarChart3 },
  ],
  COORDINATOR: [
    { id: 'crd-ov', label: 'Humanitarian Command Center', group: 'Workspace', to: '/coordinator/dashboard', icon: LayoutDashboard },
    { id: 'crd-rep', label: 'Incoming Need Reports', group: 'Triage', to: '/coordinator/reports', icon: ClipboardList },
    { id: 'crd-need', label: 'Verified Aid Needs', group: 'Operations', to: '/coordinator/needs', icon: Activity },
    { id: 'crd-mat', label: 'Resource Matching Workspace', group: 'Operations', to: '/coordinator/matching', icon: GitCompareArrows },
    { id: 'crd-all', label: 'Allocations Management', group: 'Operations', to: '/coordinator/allocations', icon: CheckSquare },
    { id: 'crd-dis', label: 'Dispatch Operations', group: 'Operations', to: '/coordinator/dispatch', icon: Truck },
    { id: 'crd-ver', label: 'Delivery Proof Verification', group: 'Verification', to: '/coordinator/delivery-verification', icon: FileCheck2 },
    { id: 'crd-map', label: 'Geographic Operations Map', group: 'Intelligence', to: '/coordinator/map', icon: MapIcon },
  ],
  VOLUNTEER: [
    { id: 'vol-ov', label: 'Volunteer Mission Workspace', group: 'Workspace', to: '/volunteer/dashboard', icon: LayoutDashboard },
    { id: 'vol-tsk', label: 'My Assigned Tasks', group: 'Field Missions', to: '/volunteer/tasks', icon: Truck },
    { id: 'vol-his', label: 'Delivery History', group: 'Field Missions', to: '/volunteer/history', icon: History },
  ],
};

const SHARED_ACTIONS: PaletteAction[] = [
  { id: 'shr-not', label: 'Notification Center', group: 'Account', to: '/notifications', icon: Bell },
  { id: 'shr-pro', label: 'My Profile', group: 'Account', to: '/profile', icon: UserIcon },
  { id: 'shr-set', label: 'Platform Settings', group: 'Account', to: '/settings', icon: Settings },
];

export function CommandPalette({
  role,
  open,
  onOpenChange,
}: {
  role: UserRole;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [selectedIdx, setSelectedIdx] = useState(0);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onOpenChange]);

  const actions = useMemo(() => [...ROLE_ACTIONS[role], ...SHARED_ACTIONS], [role]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (a) =>
        a.label.toLowerCase().includes(q) ||
        a.group.toLowerCase().includes(q) ||
        a.to.toLowerCase().includes(q)
    );
  }, [actions, query]);

  useEffect(() => {
    setSelectedIdx(0);
  }, [query, open]);

  const runAction = (to: string) => {
    onOpenChange(false);
    setQuery('');
    navigate(to);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg gap-0 overflow-hidden p-0">
        <DialogTitle className="sr-only">Quick Command Navigation</DialogTitle>
        <div className="flex items-center border-b border-border px-4 py-3">
          <Search className="mr-2.5 h-4 w-4 shrink-0 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setSelectedIdx((i) => Math.min(filtered.length - 1, i + 1));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setSelectedIdx((i) => Math.max(0, i - 1));
              } else if (e.key === 'Enter' && filtered[selectedIdx]) {
                e.preventDefault();
                runAction(filtered[selectedIdx].to);
              }
            }}
            placeholder="Jump to workspace, queue, map, or settings..."
            className="h-8 border-0 bg-transparent px-0 shadow-none focus-visible:ring-0"
            autoFocus
          />
          <Badge variant="secondary" className="ml-2 font-mono text-[10px]">
            ESC
          </Badge>
        </div>

        <div className="max-h-72 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <p className="py-8 text-center text-xs text-muted-foreground">
              No matching workspace routes for "{query}".
            </p>
          ) : (
            <div className="space-y-1">
              {filtered.map((item, idx) => {
                const Icon = item.icon;
                const active = idx === selectedIdx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => runAction(item.to)}
                    onMouseEnter={() => setSelectedIdx(idx)}
                    className={cn(
                      'flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm transition-colors',
                      active
                        ? 'bg-lyra-forest text-lyra-ivory dark:bg-lyra-emerald dark:text-lyra-midnight'
                        : 'text-foreground hover:bg-muted'
                    )}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="font-medium">{item.label}</span>
                    </span>
                    <span
                      className={cn(
                        'text-[11px]',
                        active ? 'opacity-80' : 'text-muted-foreground'
                      )}
                    >
                      {item.group}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-border bg-muted/40 px-4 py-2 text-[11px] text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Command className="h-3 w-3" /> Navigate with ↑↓ and Enter
          </span>
          <span>Ctrl / Cmd + K</span>
        </div>
      </DialogContent>
    </Dialog>
  );
}
