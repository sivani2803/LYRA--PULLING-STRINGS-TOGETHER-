import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, CheckCircle2, MapPin, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/common/PageHeader';
import { PriorityBadge, StatusBadge } from '@/components/common/StatusBadge';
import { EmptyState, ErrorState, LoadingSkeleton } from '@/components/common/StateFeedback';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { services } from '@/services';
import { useAuthStore } from '@/stores/authStore';
import type { DuplicateReviewStatus } from '@/types/domain';
import { formatDateTime } from '@/utils/format';

export function AdminDuplicateReviewsPage() {
  const actor = useAuthStore((s) => s.session?.user);
  const queryClient = useQueryClient();
  const [notesById, setNotesById] = useState<Record<string, string>>({});

  const reviewsQ = useQuery({
    queryKey: ['duplicate-reviews'],
    queryFn: () => services.duplicateReviews.list(),
  });
  const reportsQ = useQuery({
    queryKey: ['need-reports'],
    queryFn: () => services.needReports.listAll(),
  });

  const resolveMutation = useMutation({
    mutationFn: ({
      reviewId,
      status,
      notes,
    }: {
      reviewId: string;
      status: Exclude<DuplicateReviewStatus, 'PENDING'>;
      notes: string;
    }) => services.duplicateReviews.resolve(reviewId, status, notes, actor!),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['duplicate-reviews'] });
      queryClient.invalidateQueries({ queryKey: ['need-reports'] });
      queryClient.invalidateQueries({ queryKey: ['audit-events'] });
      toast.success(`Duplicate case resolved as ${updated.status.replace(/_/g, ' ')}`);
    },
    onError: (err) => {
      toast.error((err as { message?: string })?.message || 'Unable to resolve duplicate review.');
    },
  });

  if (reviewsQ.isLoading || reportsQ.isLoading) return <LoadingSkeleton />;
  if (reviewsQ.isError) {
    return <ErrorState message={(reviewsQ.error as Error)?.message || 'Failed to load duplicate reviews'} />;
  }

  const reviews = reviewsQ.data || [];
  const reports = reportsQ.data || [];
  const pending = reviews.filter((r) => r.status === 'PENDING');
  const history = reviews.filter((r) => r.status !== 'PENDING');

  const getReport = (id: string) => reports.find((r) => r.id === id);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Duplicate Report Reviews"
        description="Compare overlapping community reports side-by-side. Records are preserved in the audit log and never auto-deleted."
      />

      {pending.length === 0 ? (
        <EmptyState
          title="No pending duplicate reviews"
          description="All flagged report pairs have been reviewed."
        />
      ) : (
        <div className="space-y-5">
          {pending.map((rev) => {
            const primary = getReport(rev.primaryReportId);
            const candidate = getReport(rev.candidateReportId);
            const note = notesById[rev.id] || '';

            return (
              <Card key={rev.id} className="border-amber-200 dark:border-amber-900">
                <CardHeader className="pb-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4 text-lyra-warning" />
                      <CardTitle className="text-base">
                        Potential Duplicate Pair ({rev.id})
                      </CardTitle>
                    </div>
                    <div className="flex items-center gap-2">
                      {rev.similarityScore !== undefined && (
                        <Badge variant="warning">
                          Similarity: {Math.round(rev.similarityScore * 100)}%
                        </Badge>
                      )}
                      <StatusBadge status={rev.status} />
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">{rev.matchReason}</p>
                </CardHeader>

                <CardContent className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    {[
                      { label: 'Primary Report', data: primary },
                      { label: 'Candidate Report', data: candidate },
                    ].map(({ label, data }) => (
                      <div
                        key={label}
                        className="rounded-2xl border border-border bg-muted/40 p-4 space-y-2 text-xs"
                      >
                        <div className="flex items-center justify-between">
                          <Badge variant="outline">{label}</Badge>
                          <span className="font-mono font-semibold text-lyra-teal">
                            {data?.referenceCode || '—'}
                          </span>
                        </div>
                        {data ? (
                          <>
                            <p className="text-sm font-semibold text-foreground">{data.title}</p>
                            <p className="text-muted-foreground">{data.description}</p>
                            <div className="flex flex-wrap gap-2 pt-1">
                              <Badge variant="secondary">{data.categoryName}</Badge>
                              <PriorityBadge priority={data.urgency} />
                            </div>
                            <p className="flex items-center gap-1 text-muted-foreground">
                              <MapPin className="h-3.5 w-3.5" />
                              {data.locationDescription} ({data.serviceAreaName})
                            </p>
                            <p className="text-muted-foreground">
                              Qty: <strong>{data.requestedQuantity} {data.unit}</strong> • Submitted:{' '}
                              {formatDateTime(data.createdAt)}
                            </p>
                          </>
                        ) : (
                          <p className="text-muted-foreground">Report record unavailable.</p>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="space-y-2">
                    <Textarea
                      value={note}
                      onChange={(e) =>
                        setNotesById((prev) => ({ ...prev, [rev.id]: e.target.value }))
                      }
                      placeholder="Enter reviewer notes explaining confirmation or why these requests are distinct..."
                      rows={2}
                    />
                    <div className="flex flex-wrap gap-2">
                      <Button
                        size="sm"
                        variant="destructive"
                        disabled={resolveMutation.isPending}
                        onClick={() =>
                          resolveMutation.mutate({
                            reviewId: rev.id,
                            status: 'CONFIRMED_DUPLICATE',
                            notes: note,
                          })
                        }
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        Confirm Duplicate
                      </Button>
                      <Button
                        size="sm"
                        variant="teal"
                        disabled={resolveMutation.isPending}
                        onClick={() =>
                          resolveMutation.mutate({
                            reviewId: rev.id,
                            status: 'NOT_DUPLICATE',
                            notes: note,
                          })
                        }
                      >
                        <XCircle className="h-4 w-4" />
                        Reject Duplicate (Distinct Need)
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {history.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Review History ({history.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {history.map((rev) => (
              <div
                key={rev.id}
                className="flex flex-col gap-1 rounded-xl border border-border p-3 text-xs sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-semibold">
                    {rev.primaryReportId} ↔ {rev.candidateReportId}
                  </p>
                  <p className="text-muted-foreground">
                    Reviewed by {rev.reviewedBy} • {rev.reviewNotes || 'No additional notes'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={rev.status} />
                  <span className="text-muted-foreground">{formatDateTime(rev.reviewedAt)}</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
