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
import { services } from '@/services';
import { useAuthStore } from '@/stores/authStore';
import type { PartnerOrganization, VerificationStatus } from '@/types/domain';
import { formatNumber } from '@/utils/format';

export function AdminOrganizationsPage() {
  const actor = useAuthStore((s) => s.session?.user);
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedOrg, setSelectedOrg] = useState<PartnerOrganization | null>(null);

  const { data: orgs = [], isLoading, isError, error, refetch } = useQuery({
    queryKey: ['admin-orgs'],
    queryFn: () => services.organizations.list(),
  });

  const { data: offers = [] } = useQuery({
    queryKey: ['resource-offers'],
    queryFn: () => services.resourceOffers.list(),
  });

  const verifyMutation = useMutation({
    mutationFn: ({ orgId, status }: { orgId: string; status: VerificationStatus }) =>
      services.organizations.updateVerification(orgId, status, actor!),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['admin-orgs'] });
      setSelectedOrg(updated);
      toast.success(`${updated.name} verification set to ${updated.verificationStatus}`);
    },
    onError: (err) => {
      toast.error((err as { message?: string })?.message || 'Verification update failed.');
    },
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orgs.filter((o) => {
      if (statusFilter !== 'ALL' && o.verificationStatus !== statusFilter) return false;
      if (
        q &&
        !o.name.toLowerCase().includes(q) &&
        !o.headquartersCity.toLowerCase().includes(q) &&
        !o.registrationNumber.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [orgs, search, statusFilter]);

  const columns: ColumnDef<PartnerOrganization>[] = [
    {
      key: 'name',
      header: 'Organization',
      sortable: true,
      sortValue: (o) => o.name,
      render: (o) => (
        <div>
          <p className="font-medium text-foreground">{o.name}</p>
          <p className="text-xs text-muted-foreground">{o.registrationNumber}</p>
        </div>
      ),
    },
    {
      key: 'location',
      header: 'Headquarters',
      render: (o) => (
        <span className="text-xs text-muted-foreground">
          {o.headquartersCity}, {o.state}
        </span>
      ),
    },
    {
      key: 'contact',
      header: 'Primary Contact',
      render: (o) => (
        <div className="text-xs">
          <p className="font-medium">{o.contactPerson}</p>
          <p className="text-muted-foreground">{o.contactEmail}</p>
        </div>
      ),
    },
    {
      key: 'contributions',
      header: 'Fulfilled Units',
      sortable: true,
      sortValue: (o) => o.fulfilledUnitsCount,
      render: (o) => <span className="font-medium">{formatNumber(o.fulfilledUnitsCount)}</span>,
    },
    {
      key: 'status',
      header: 'Verification',
      render: (o) => <StatusBadge status={o.verificationStatus} />,
    },
  ];

  if (isLoading) return <LoadingSkeleton />;
  if (isError) return <ErrorState message={(error as Error)?.message || 'Failed to load organizations'} onRetry={refetch} />;

  const orgOffers = selectedOrg
    ? offers.filter((off) => off.organizationId === selectedOrg.id)
    : [];

  return (
    <div>
      <PageHeader
        title="Partner Organization Directory"
        description="Verify humanitarian organizations, inspect registration credentials, and review contribution history."
      />

      <FilterPanel>
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search organization, city, or registration #..."
        />
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[190px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Verification States</SelectItem>
            <SelectItem value="VERIFIED">Verified</SelectItem>
            <SelectItem value="PENDING">Pending</SelectItem>
            <SelectItem value="UNDER_REVIEW">Under Review</SelectItem>
            <SelectItem value="REJECTED">Rejected</SelectItem>
          </SelectContent>
        </Select>
      </FilterPanel>

      <DataTable
        data={filtered}
        columns={columns}
        keyExtractor={(o) => o.id}
        onRowClick={(o) => setSelectedOrg(o)}
      />

      <DetailsDrawer
        open={Boolean(selectedOrg)}
        onClose={() => setSelectedOrg(null)}
        title={selectedOrg?.name || 'Organization'}
        subtitle={selectedOrg?.registrationNumber}
      >
        {selectedOrg && (
          <div className="space-y-5 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Verification Status</span>
              <StatusBadge status={selectedOrg.verificationStatus} />
            </div>

            <div className="space-y-1.5 rounded-2xl border border-border bg-muted/40 p-4 text-xs">
              <p>
                <strong>Type:</strong> {selectedOrg.type}
              </p>
              <p>
                <strong>Contact Person:</strong> {selectedOrg.contactPerson}
              </p>
              <p>
                <strong>Email:</strong> {selectedOrg.contactEmail}
              </p>
              <p>
                <strong>Phone:</strong> {selectedOrg.contactPhone}
              </p>
              <p>
                <strong>HQ:</strong> {selectedOrg.headquartersCity}, {selectedOrg.state}
              </p>
              <p>
                <strong>Total Offers:</strong> {selectedOrg.totalOffersCount} •{' '}
                <strong>Fulfilled Units:</strong> {formatNumber(selectedOrg.fulfilledUnitsCount)}
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Verification Decision
              </p>
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="teal"
                  disabled={
                    selectedOrg.verificationStatus === 'VERIFIED' || verifyMutation.isPending
                  }
                  onClick={() =>
                    verifyMutation.mutate({ orgId: selectedOrg.id, status: 'VERIFIED' })
                  }
                >
                  Approve & Verify
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={verifyMutation.isPending}
                  onClick={() =>
                    verifyMutation.mutate({ orgId: selectedOrg.id, status: 'UNDER_REVIEW' })
                  }
                >
                  Mark Under Review
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  disabled={verifyMutation.isPending}
                  onClick={() =>
                    verifyMutation.mutate({ orgId: selectedOrg.id, status: 'REJECTED' })
                  }
                >
                  Reject
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Recent Resource Offers ({orgOffers.length})
              </p>
              {orgOffers.length === 0 ? (
                <p className="text-xs text-muted-foreground">No resource offers recorded yet.</p>
              ) : (
                <div className="space-y-2">
                  {orgOffers.map((off) => (
                    <div key={off.id} className="rounded-xl border border-border p-3 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold">{off.resourceName}</span>
                        <StatusBadge status={off.status} />
                      </div>
                      <p className="mt-1 text-muted-foreground">
                        {formatNumber(off.availableQuantity)} / {formatNumber(off.totalQuantity)}{' '}
                        {off.unit} available
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </DetailsDrawer>
    </div>
  );
}
