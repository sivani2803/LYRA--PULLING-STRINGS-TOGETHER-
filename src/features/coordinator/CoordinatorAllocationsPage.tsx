import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { PageHeader } from '@/components/common/PageHeader';
import { FilterPanel, SearchBar } from '@/components/common/SearchBar';
import { DataTable, type ColumnDef } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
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
import type { Allocation } from '@/types/domain';
import { formatDateTime, formatNumber } from '@/utils/format';

export function CoordinatorAllocationsPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const { data: allocs = [], isLoading, isError, error, refetch } = useQuery({
    queryKey: ['allocations'],
    queryFn: () => services.allocations.list(),
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allocs.filter((a) => {
      if (statusFilter !== 'ALL' && a.status !== statusFilter) return false;
      if (
        q &&
        !a.referenceCode.toLowerCase().includes(q) &&
        !a.aidNeedTitle.toLowerCase().includes(q) &&
        !a.organizationName.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [allocs, search, statusFilter]);

  const columns: ColumnDef<Allocation>[] = [
    {
      key: 'ref',
      header: 'Allocation ID',
      render: (a) => <span className="font-mono text-xs font-semibold">{a.referenceCode}</span>,
    },
    {
      key: 'need',
      header: 'Aid Need & Resource',
      render: (a) => (
        <div>
          <p className="text-sm font-medium">{a.aidNeedTitle}</p>
          <p className="text-xs text-muted-foreground">
            {a.resourceName} • {a.organizationName}
          </p>
        </div>
      ),
    },
    {
      key: 'qty',
      header: 'Quantity',
      render: (a) => (
        <span className="font-semibold">
          {formatNumber(a.allocatedQuantity)} {a.unit}
        </span>
      ),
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
    {
      key: 'action',
      header: 'Inspect',
      render: (a) => (
        <Button
          variant="outline"
          size="sm"
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/coordinator/allocations/${a.id}`);
          }}
        >
          Details
        </Button>
      ),
    },
  ];

  if (isLoading) return <LoadingSkeleton />;
  if (isError) return <ErrorState message={(error as Error)?.message || 'Unable to load allocations'} onRetry={refetch} />;

  return (
    <div>
      <PageHeader
        title="Allocation Management"
        description="Track confirmed allocations, create volunteer dispatches, or cancel allocations when field conditions change."
        actions={
          <Button variant="teal" size="sm" onClick={() => navigate('/coordinator/matching')}>
            Create Allocation
          </Button>
        }
      />

      <FilterPanel>
        <SearchBar value={search} onChange={setSearch} placeholder="Search reference, need, NGO..." />
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Statuses</SelectItem>
            <SelectItem value="CONFIRMED">Confirmed</SelectItem>
            <SelectItem value="IN_DISPATCH">In Dispatch</SelectItem>
            <SelectItem value="COMPLETED">Completed</SelectItem>
            <SelectItem value="CANCELLED">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </FilterPanel>

      <DataTable
        data={filtered}
        columns={columns}
        keyExtractor={(a) => a.id}
        onRowClick={(a) => navigate(`/coordinator/allocations/${a.id}`)}
      />
    </div>
  );
}
