import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Lock } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { FilterPanel, SearchBar } from '@/components/common/SearchBar';
import { DataTable, type ColumnDef } from '@/components/common/DataTable';
import { ErrorState, LoadingSkeleton } from '@/components/common/StateFeedback';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { services } from '@/services';
import type { AuditEvent } from '@/types/domain';
import { formatDateTime } from '@/utils/format';

export function AdminAuditLogsPage() {
  const [search, setSearch] = useState('');
  const [entityFilter, setEntityFilter] = useState('ALL');

  const { data: events = [], isLoading, isError, error, refetch } = useQuery({
    queryKey: ['audit-events'],
    queryFn: () => services.audit.list(),
  });

  const entities = useMemo(
    () => Array.from(new Set(events.map((e) => e.entityType))),
    [events]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return events.filter((ev) => {
      if (entityFilter !== 'ALL' && ev.entityType !== entityFilter) return false;
      if (
        q &&
        !ev.actorName.toLowerCase().includes(q) &&
        !ev.action.toLowerCase().includes(q) &&
        !ev.details.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [events, search, entityFilter]);

  const columns: ColumnDef<AuditEvent>[] = [
    {
      key: 'timestamp',
      header: 'Timestamp',
      sortable: true,
      sortValue: (e) => e.createdAt,
      render: (e) => (
        <span className="whitespace-nowrap text-xs text-muted-foreground">
          {formatDateTime(e.createdAt)}
        </span>
      ),
    },
    {
      key: 'actor',
      header: 'Actor',
      render: (e) => (
        <div className="text-xs">
          <p className="font-semibold text-foreground">{e.actorName}</p>
          <p className="text-muted-foreground">{e.actorRole}</p>
        </div>
      ),
    },
    {
      key: 'action',
      header: 'Action',
      render: (e) => <Badge variant="outline">{e.action}</Badge>,
    },
    {
      key: 'entity',
      header: 'Entity',
      render: (e) => (
        <span className="font-mono text-xs text-muted-foreground">
          {e.entityType} ({e.entityId})
        </span>
      ),
    },
    {
      key: 'details',
      header: 'Details',
      render: (e) => <p className="max-w-md text-xs text-foreground">{e.details}</p>,
    },
  ];

  if (isLoading) return <LoadingSkeleton />;
  if (isError) return <ErrorState message={(error as Error)?.message || 'Failed to load audit logs'} onRetry={refetch} />;

  return (
    <div className="space-y-4">
      <PageHeader
        title="System Audit Trail"
        description="Immutable, read-only ledger of verification, allocation, dispatch, and governance actions."
        actions={
          <Badge variant="secondary" className="gap-1.5">
            <Lock className="h-3 w-3" />
            Read-Only Audit Log
          </Badge>
        }
      />

      <FilterPanel>
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search actor, action, or details..."
        />
        <Select value={entityFilter} onValueChange={setEntityFilter}>
          <SelectTrigger className="w-[190px]">
            <SelectValue placeholder="All Entities" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Entities</SelectItem>
            {entities.map((ent) => (
              <SelectItem key={ent} value={ent}>
                {ent}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FilterPanel>

      <DataTable data={filtered} columns={columns} keyExtractor={(e) => e.id} pageSize={10} />
    </div>
  );
}
