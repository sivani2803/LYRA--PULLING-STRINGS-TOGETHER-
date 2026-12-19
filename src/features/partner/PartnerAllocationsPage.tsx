import { useQuery } from '@tanstack/react-query';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable, type ColumnDef } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ErrorState, LoadingSkeleton } from '@/components/common/StateFeedback';
import { services } from '@/services';
import { useAuthStore } from '@/stores/authStore';
import type { Allocation } from '@/types/domain';
import { formatDateTime, formatNumber } from '@/utils/format';

export function PartnerAllocationsPage() {
  const user = useAuthStore((s) => s.session?.user);
  const orgId = user?.organizationId || 'org-1';

  const { data: allocs = [], isLoading, isError, error, refetch } = useQuery({
    queryKey: ['allocations'],
    queryFn: () => services.allocations.list(),
  });

  const orgAllocs = allocs.filter((a) => a.organizationId === orgId);

  const columns: ColumnDef<Allocation>[] = [
    {
      key: 'ref',
      header: 'Reference',
      render: (a) => <span className="font-mono text-xs font-semibold">{a.referenceCode}</span>,
    },
    {
      key: 'need',
      header: 'Target Aid Need',
      render: (a) => (
        <div>
          <p className="text-sm font-medium">{a.aidNeedTitle}</p>
          <p className="text-xs text-muted-foreground">Offer: {a.resourceName}</p>
        </div>
      ),
    },
    {
      key: 'qty',
      header: 'Allocated Quantity',
      render: (a) => (
        <span className="font-semibold">
          {formatNumber(a.allocatedQuantity)} {a.unit}
        </span>
      ),
    },
    {
      key: 'coordinator',
      header: 'Coordinator',
      render: (a) => <span className="text-xs text-muted-foreground">{a.coordinatorName}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (a) => <StatusBadge status={a.status} />,
    },
    {
      key: 'updated',
      header: 'Updated',
      render: (a) => (
        <span className="text-xs text-muted-foreground">{formatDateTime(a.updatedAt)}</span>
      ),
    },
  ];

  if (isLoading) return <LoadingSkeleton />;
  if (isError) return <ErrorState message={(error as Error)?.message || 'Failed to load allocations'} onRetry={refetch} />;

  return (
    <div>
      <PageHeader
        title="Partner Allocations"
        description="Track reservations, dispatches, cancellations, and completed deliveries from your organization stock."
      />
      <DataTable data={orgAllocs} columns={columns} keyExtractor={(a) => a.id} />
    </div>
  );
}
