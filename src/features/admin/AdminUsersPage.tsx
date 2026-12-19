import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { PageHeader } from '@/components/common/PageHeader';
import { FilterPanel, SearchBar } from '@/components/common/SearchBar';
import { DataTable, type ColumnDef } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { DetailsDrawer } from '@/components/common/Overlays';
import { ErrorState, LoadingSkeleton } from '@/components/common/StateFeedback';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ROLE_LABELS } from '@/constants';
import { services } from '@/services';
import { useAuthStore } from '@/stores/authStore';
import type { AccountStatus, User } from '@/types/domain';
import { formatDateTime } from '@/utils/format';

export function AdminUsersPage() {
  const actor = useAuthStore((s) => s.session?.user);
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  const { data: users = [], isLoading, isError, error, refetch } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => services.users.list(),
  });

  const statusMutation = useMutation({
    mutationFn: ({ userId, status }: { userId: string; status: AccountStatus }) =>
      services.users.updateStatus(userId, status, actor!),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      setSelectedUser(updated);
      toast.success(`Updated ${updated.fullName} status to ${updated.status}`);
    },
    onError: (err) => {
      toast.error((err as { message?: string })?.message || 'Unable to update user status.');
    },
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== 'ALL' && u.role !== roleFilter) return false;
      if (statusFilter !== 'ALL' && u.status !== statusFilter) return false;
      if (
        q &&
        !u.fullName.toLowerCase().includes(q) &&
        !u.email.toLowerCase().includes(q) &&
        !(u.organizationName || '').toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [users, search, roleFilter, statusFilter]);

  const columns: ColumnDef<User>[] = [
    {
      key: 'name',
      header: 'User',
      sortable: true,
      sortValue: (u) => u.fullName,
      render: (u) => (
        <div>
          <p className="font-medium text-foreground">{u.fullName}</p>
          <p className="text-xs text-muted-foreground">{u.email}</p>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      sortable: true,
      sortValue: (u) => u.role,
      render: (u) => <span className="text-xs font-medium">{ROLE_LABELS[u.role]}</span>,
    },
    {
      key: 'affiliation',
      header: 'Sector / Organization',
      render: (u) => (
        <span className="text-xs text-muted-foreground">
          {u.organizationName || u.assignedAreaName || '—'}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      sortValue: (u) => u.status,
      render: (u) => <StatusBadge status={u.status} />,
    },
    {
      key: 'actions',
      header: 'Details',
      render: (u) => (
        <Button
          variant="outline"
          size="sm"
          onClick={(e) => {
            e.stopPropagation();
            setSelectedUser(u);
          }}
        >
          Inspect
        </Button>
      ),
    },
  ];

  if (isLoading) return <LoadingSkeleton />;
  if (isError) return <ErrorState message={(error as Error)?.message || 'Failed to load users'} onRetry={refetch} />;

  return (
    <div>
      <PageHeader
        title="User Access Management"
        description="Review registered administrators, partner representatives, field coordinators, and volunteers."
      />

      <FilterPanel>
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search name, email, or organization..."
        />
        <Select value={roleFilter} onValueChange={setRoleFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="All Roles" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Roles</SelectItem>
            <SelectItem value="ADMIN">Administrator</SelectItem>
            <SelectItem value="PARTNER">Partner Organization</SelectItem>
            <SelectItem value="COORDINATOR">Field Coordinator</SelectItem>
            <SelectItem value="VOLUNTEER">Volunteer</SelectItem>
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[190px]">
            <SelectValue placeholder="All Statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Statuses</SelectItem>
            <SelectItem value="ACTIVE">Active</SelectItem>
            <SelectItem value="PENDING_VERIFICATION">Pending Verification</SelectItem>
            <SelectItem value="SUSPENDED">Suspended</SelectItem>
            <SelectItem value="DEACTIVATED">Deactivated</SelectItem>
          </SelectContent>
        </Select>
      </FilterPanel>

      <DataTable
        data={filtered}
        columns={columns}
        keyExtractor={(u) => u.id}
        onRowClick={(u) => setSelectedUser(u)}
      />

      <DetailsDrawer
        open={Boolean(selectedUser)}
        onClose={() => setSelectedUser(null)}
        title={selectedUser?.fullName || 'User Details'}
        subtitle={selectedUser?.email}
      >
        {selectedUser && (
          <div className="space-y-5 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Account Status</span>
              <StatusBadge status={selectedUser.status} />
            </div>
            <div className="space-y-2 rounded-2xl border border-border bg-muted/40 p-4 text-xs">
              <p>
                <strong>Role:</strong> {ROLE_LABELS[selectedUser.role]}
              </p>
              <p>
                <strong>Phone:</strong> {selectedUser.phone || '—'}
              </p>
              <p>
                <strong>Affiliation:</strong>{' '}
                {selectedUser.organizationName || selectedUser.assignedAreaName || 'National Hub'}
              </p>
              <p>
                <strong>Last Login:</strong> {formatDateTime(selectedUser.lastLoginAt)}
              </p>
              <p>
                <strong>Registered:</strong> {formatDateTime(selectedUser.createdAt)}
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Account Governance Actions
              </p>
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="teal"
                  disabled={selectedUser.status === 'ACTIVE' || statusMutation.isPending}
                  onClick={() =>
                    statusMutation.mutate({ userId: selectedUser.id, status: 'ACTIVE' })
                  }
                >
                  Activate Account
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={
                    selectedUser.status === 'SUSPENDED' ||
                    selectedUser.id === actor?.id ||
                    statusMutation.isPending
                  }
                  onClick={() =>
                    statusMutation.mutate({ userId: selectedUser.id, status: 'SUSPENDED' })
                  }
                >
                  Suspend
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  disabled={
                    selectedUser.status === 'DEACTIVATED' ||
                    selectedUser.id === actor?.id ||
                    statusMutation.isPending
                  }
                  onClick={() =>
                    statusMutation.mutate({ userId: selectedUser.id, status: 'DEACTIVATED' })
                  }
                >
                  Deactivate
                </Button>
              </div>
              {selectedUser.id === actor?.id && (
                <p className="text-xs text-muted-foreground">
                  You cannot suspend or deactivate your own active administrator session.
                </p>
              )}
            </div>
          </div>
        )}
      </DetailsDrawer>
    </div>
  );
}
