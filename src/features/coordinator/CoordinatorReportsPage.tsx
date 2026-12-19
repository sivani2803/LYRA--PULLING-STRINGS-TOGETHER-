import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/common/PageHeader';
import { FilterPanel, SearchBar } from '@/components/common/SearchBar';
import { DataTable, type ColumnDef } from '@/components/common/DataTable';
import { PriorityBadge, StatusBadge } from '@/components/common/StatusBadge';
import { DetailsDrawer } from '@/components/common/Overlays';
import { ErrorState, LoadingSkeleton } from '@/components/common/StateFeedback';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { services } from '@/services';
import { useAuthStore } from '@/stores/authStore';
import type { NeedReport } from '@/types/domain';
import { formatDateTime, formatNumber } from '@/utils/format';

export function CoordinatorReportsPage() {
  const actor = useAuthStore((s) => s.session?.user);
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selected, setSelected] = useState<NeedReport | null>(null);
  const [reviewNotes, setReviewNotes] = useState('');

  const { data: reports = [], isLoading, isError, error, refetch } = useQuery({
    queryKey: ['need-reports'],
    queryFn: () => services.needReports.listAll(),
  });

  const reviewMutation = useMutation({
    mutationFn: ({
      reportId,
      decision,
    }: {
      reportId: string;
      decision: 'VERIFY' | 'REJECT' | 'FLAG_DUPLICATE';
    }) => services.needReports.review(reportId, decision, reviewNotes, actor!),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['need-reports'] });
      queryClient.invalidateQueries({ queryKey: ['aid-needs'] });
      queryClient.invalidateQueries({ queryKey: ['audit-events'] });
      setSelected(updated);
      toast.success(`Report ${updated.referenceCode} updated to ${updated.status}`);
    },
    onError: (err) => {
      toast.error((err as { message?: string })?.message || 'Unable to review report.');
    },
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reports.filter((r) => {
      if (statusFilter !== 'ALL' && r.status !== statusFilter) return false;
      if (
        q &&
        !r.title.toLowerCase().includes(q) &&
        !r.referenceCode.toLowerCase().includes(q) &&
        !r.serviceAreaName.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [reports, search, statusFilter]);

  const columns: ColumnDef<NeedReport>[] = [
    {
      key: 'ref',
      header: 'Reference',
      render: (r) => <span className="font-mono text-xs font-semibold">{r.referenceCode}</span>,
    },
    {
      key: 'title',
      header: 'Need Report',
      render: (r) => (
        <div>
          <p className="font-medium text-foreground">{r.title}</p>
          <p className="text-xs text-muted-foreground">
            {r.categoryName} • {r.serviceAreaName}
          </p>
        </div>
      ),
    },
    {
      key: 'qty',
      header: 'Requested',
      render: (r) => (
        <span className="text-xs font-medium">
          {formatNumber(r.requestedQuantity)} {r.unit}
        </span>
      ),
    },
    {
      key: 'urgency',
      header: 'Urgency',
      render: (r) => <PriorityBadge priority={r.urgency} />,
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => <StatusBadge status={r.status} />,
    },
  ];

  if (isLoading) return <LoadingSkeleton />;
  if (isError) return <ErrorState message={(error as Error)?.message || 'Failed to load reports'} onRetry={refetch} />;

  return (
    <div>
      <PageHeader
        title="Incoming Aid Reports"
        description="Verify community reports into actionable Aid Needs, flag duplicates, or reject invalid submissions."
      />

      <FilterPanel>
        <SearchBar value={search} onChange={setSearch} placeholder="Search reference, title, sector..." />
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[190px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Report States</SelectItem>
            <SelectItem value="SUBMITTED">Submitted</SelectItem>
            <SelectItem value="UNDER_REVIEW">Under Review</SelectItem>
            <SelectItem value="FLAGGED_DUPLICATE">Flagged Duplicate</SelectItem>
            <SelectItem value="VERIFIED">Verified</SelectItem>
            <SelectItem value="REJECTED">Rejected</SelectItem>
          </SelectContent>
        </Select>
      </FilterPanel>

      <DataTable
        data={filtered}
        columns={columns}
        keyExtractor={(r) => r.id}
        onRowClick={(r) => {
          setSelected(r);
          setReviewNotes(r.reviewNotes || '');
        }}
      />

      <DetailsDrawer
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.referenceCode || 'Report Details'}
        subtitle={selected?.serviceAreaName}
      >
        {selected && (
          <div className="space-y-5 text-sm">
            <div className="flex flex-wrap gap-2">
              <PriorityBadge priority={selected.urgency} />
              <StatusBadge status={selected.status} />
            </div>

            {selected.possibleDuplicateOfReportId && (
              <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  Duplicate warning: Possible overlap with report{' '}
                  <strong>{selected.possibleDuplicateOfReportId}</strong> (Similarity:{' '}
                  {selected.similarityScore ? `${Math.round(selected.similarityScore * 100)}%` : '—'}).
                </span>
              </div>
            )}

            <div className="space-y-2 rounded-2xl border border-border bg-muted/40 p-4 text-xs">
              <p className="text-sm font-semibold text-foreground">{selected.title}</p>
              <p className="text-muted-foreground">{selected.description}</p>
              <p>
                <strong>Category:</strong> {selected.categoryName}
              </p>
              <p>
                <strong>Quantity:</strong> {formatNumber(selected.requestedQuantity)} {selected.unit}
              </p>
              <p>
                <strong>Location:</strong> {selected.locationDescription}
              </p>
              <p>
                <strong>Reporter:</strong> {selected.reporterName} ({selected.reporterPhone})
              </p>
              <p>
                <strong>Submitted:</strong> {formatDateTime(selected.createdAt)}
              </p>
            </div>

            <div className="space-y-2">
              <Textarea
                value={reviewNotes}
                onChange={(e) => setReviewNotes(e.target.value)}
                placeholder="Add field verification notes..."
                rows={3}
              />
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="teal"
                  disabled={selected.status === 'VERIFIED' || reviewMutation.isPending}
                  onClick={() =>
                    reviewMutation.mutate({ reportId: selected.id, decision: 'VERIFY' })
                  }
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Verify & Publish Need
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={reviewMutation.isPending}
                  onClick={() =>
                    reviewMutation.mutate({ reportId: selected.id, decision: 'FLAG_DUPLICATE' })
                  }
                >
                  Flag Duplicate
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  disabled={selected.status === 'REJECTED' || reviewMutation.isPending}
                  onClick={() =>
                    reviewMutation.mutate({ reportId: selected.id, decision: 'REJECT' })
                  }
                >
                  <XCircle className="h-4 w-4" />
                  Reject
                </Button>
              </div>
            </div>
          </div>
        )}
      </DetailsDrawer>
    </div>
  );
}
