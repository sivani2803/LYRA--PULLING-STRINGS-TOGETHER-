import { useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, GitCompareArrows, MapPin } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { PriorityBadge, StatusBadge } from '@/components/common/StatusBadge';
import { ActivityTimeline, type TimelineStep } from '@/components/common/ActivityTimeline';
import { ErrorState, LoadingSkeleton } from '@/components/common/StateFeedback';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { services } from '@/services';
import { formatDateTime, formatNumber, formatPercent } from '@/utils/format';

export function CoordinatorNeedDetailPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();

  const needQ = useQuery({
    queryKey: ['aid-need', id],
    queryFn: () => services.aidNeeds.getById(id),
    enabled: Boolean(id),
  });
  const allocsQ = useQuery({
    queryKey: ['allocations'],
    queryFn: () => services.allocations.list(),
  });

  if (needQ.isLoading) return <LoadingSkeleton />;
  if (needQ.isError || !needQ.data) {
    return <ErrorState message="Aid need not found." onRetry={() => navigate('/coordinator/needs')} />;
  }

  const need = needQ.data;
  const linkedAllocs = (allocsQ.data || []).filter((a) => a.aidNeedId === need.id);
  const remainingUnallocated = Math.max(0, need.quantityRequired - need.quantityAllocated);
  const fulfilledPct = formatPercent(need.quantityFulfilled, need.quantityRequired);

  const steps: TimelineStep[] = [
    {
      id: '1',
      title: 'Verified Aid Need Published',
      subtitle: `Verified by ${need.verifiedBy || 'Coordinator'}`,
      timestamp: need.createdAt,
      state: 'completed',
    },
    {
      id: '2',
      title: 'Resource Allocations',
      subtitle: `${formatNumber(need.quantityAllocated)} ${need.unit} allocated across ${linkedAllocs.length} record(s)`,
      state: need.quantityAllocated > 0 ? 'completed' : 'current',
    },
    {
      id: '3',
      title: 'Verified Delivery Fulfillment',
      subtitle: `${formatNumber(need.quantityFulfilled)} / ${formatNumber(need.quantityRequired)} ${need.unit} delivered & verified`,
      timestamp: need.updatedAt,
      state:
        need.status === 'FULFILLED'
          ? 'completed'
          : need.quantityFulfilled > 0
            ? 'current'
            : 'upcoming',
    },
  ];

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" onClick={() => navigate('/coordinator/needs')}>
        <ArrowLeft className="h-4 w-4" />
        Back to Aid Needs
      </Button>

      <PageHeader
        title={need.title}
        description={`${need.referenceCode} • ${need.categoryName}`}
        actions={
          remainingUnallocated > 0 && (
            <Button
              variant="teal"
              size="sm"
              onClick={() => navigate(`/coordinator/matching?needId=${need.id}`)}
            >
              <GitCompareArrows className="h-4 w-4" />
              Match Remaining ({formatNumber(remainingUnallocated)} {need.unit})
            </Button>
          )
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Demand & Fulfillment Status</CardTitle>
            <div className="flex gap-2">
              <PriorityBadge priority={need.urgency} />
              <StatusBadge status={need.status} />
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">{need.description}</p>
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <MapPin className="h-4 w-4 text-lyra-teal" />
              <span>{need.locationAddress}</span>
            </p>
            <div className="grid grid-cols-3 gap-3 rounded-2xl bg-muted/50 p-4 text-center">
              <div>
                <p className="text-xs text-muted-foreground">Required</p>
                <p className="font-display text-xl font-bold">
                  {formatNumber(need.quantityRequired)}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Allocated</p>
                <p className="font-display text-xl font-bold text-lyra-info">
                  {formatNumber(need.quantityAllocated)}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Fulfilled</p>
                <p className="font-display text-xl font-bold text-lyra-success">
                  {formatNumber(need.quantityFulfilled)} {need.unit}
                </p>
              </div>
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Verified Fulfillment</span>
                <span className="font-semibold">{fulfilledPct}%</span>
              </div>
              <Progress value={fulfilledPct} />
            </div>

            <div className="pt-2">
              <h3 className="mb-3 font-display text-sm font-semibold">Operational Timeline</h3>
              <ActivityTimeline steps={steps} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Linked Allocations ({linkedAllocs.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {linkedAllocs.length === 0 ? (
              <p className="text-xs text-muted-foreground">No allocations created yet.</p>
            ) : (
              linkedAllocs.map((a) => (
                <div
                  key={a.id}
                  onClick={() => navigate(`/coordinator/allocations/${a.id}`)}
                  className="cursor-pointer rounded-xl border border-border p-3 text-xs space-y-1 hover:border-lyra-teal"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-semibold">{a.referenceCode}</span>
                    <StatusBadge status={a.status} />
                  </div>
                  <p className="font-medium">{a.resourceName}</p>
                  <p className="text-muted-foreground">
                    {formatNumber(a.allocatedQuantity)} {a.unit} • {a.organizationName}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {formatDateTime(a.createdAt)}
                  </p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
