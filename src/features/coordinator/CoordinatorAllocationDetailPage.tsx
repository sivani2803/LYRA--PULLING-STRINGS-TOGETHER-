import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Truck, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/common/PageHeader';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ActivityTimeline, type TimelineStep } from '@/components/common/ActivityTimeline';
import { ConfirmDialog } from '@/components/common/Overlays';
import { ErrorState, LoadingSkeleton } from '@/components/common/StateFeedback';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { services } from '@/services';
import { useAuthStore } from '@/stores/authStore';
import { formatDateTime, formatNumber } from '@/utils/format';

export function CoordinatorAllocationDetailPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const actor = useAuthStore((s) => s.session?.user);
  const queryClient = useQueryClient();

  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');

  const allocQ = useQuery({
    queryKey: ['allocation', id],
    queryFn: () => services.allocations.getById(id),
    enabled: Boolean(id),
  });

  const cancelMutation = useMutation({
    mutationFn: () => {
      if (cancelReason.trim().length < 5) {
        throw new Error('Please provide a clear cancellation reason (at least 5 characters).');
      }
      return services.allocations.cancel(id, cancelReason.trim(), actor!);
    },
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['allocation', id] });
      queryClient.invalidateQueries({ queryKey: ['allocations'] });
      queryClient.invalidateQueries({ queryKey: ['resource-offers'] });
      queryClient.invalidateQueries({ queryKey: ['aid-needs'] });
      queryClient.invalidateQueries({ queryKey: ['audit-events'] });
      setCancelOpen(false);
      setCancelReason('');
      toast.success(`Allocation ${updated.referenceCode} cancelled and stock released.`);
    },
    onError: (err) => {
      toast.error((err as { message?: string })?.message || 'Unable to cancel allocation.');
    },
  });

  if (allocQ.isLoading) return <LoadingSkeleton />;
  if (allocQ.isError || !allocQ.data) {
    return (
      <ErrorState
        message="Allocation record not found."
        onRetry={() => navigate('/coordinator/allocations')}
      />
    );
  }

  const alloc = allocQ.data;
  const canCancel = alloc.status !== 'COMPLETED' && alloc.status !== 'CANCELLED';
  const canDispatch = alloc.status === 'CONFIRMED' || alloc.status === 'PENDING';

  const steps: TimelineStep[] = [
    {
      id: 'c1',
      title: 'Allocation Confirmed',
      subtitle: `${formatNumber(alloc.allocatedQuantity)} ${alloc.unit} reserved from ${alloc.organizationName}`,
      timestamp: alloc.createdAt,
      state: 'completed',
    },
    {
      id: 'c2',
      title: alloc.status === 'CANCELLED' ? 'Allocation Cancelled' : 'Volunteer Dispatch',
      subtitle:
        alloc.status === 'CANCELLED'
          ? `Reason: ${alloc.cancellationReason}`
          : alloc.status === 'IN_DISPATCH' || alloc.status === 'COMPLETED'
            ? 'Assigned to field dispatch task'
            : 'Ready to assign volunteer transport',
      timestamp: alloc.cancelledAt || alloc.updatedAt,
      state:
        alloc.status === 'CANCELLED'
          ? 'failed'
          : alloc.status === 'IN_DISPATCH' || alloc.status === 'COMPLETED'
            ? 'completed'
            : 'current',
    },
    {
      id: 'c3',
      title: 'Delivery Verification & Completion',
      subtitle:
        alloc.status === 'COMPLETED'
          ? 'Delivery proof verified by coordinator'
          : 'Awaiting verified handover',
      state:
        alloc.status === 'COMPLETED'
          ? 'completed'
          : alloc.status === 'CANCELLED'
            ? 'failed'
            : 'upcoming',
    },
  ];

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" onClick={() => navigate('/coordinator/allocations')}>
        <ArrowLeft className="h-4 w-4" />
        Back to Allocations
      </Button>

      <PageHeader
        title={`Allocation ${alloc.referenceCode}`}
        description={alloc.aidNeedTitle}
        actions={
          <div className="flex flex-wrap gap-2">
            {canDispatch && (
              <Button
                variant="teal"
                size="sm"
                onClick={() => navigate(`/coordinator/dispatch?allocationId=${alloc.id}`)}
              >
                <Truck className="h-4 w-4" />
                Assign Volunteer Dispatch
              </Button>
            )}
            {canCancel && (
              <Button variant="destructive" size="sm" onClick={() => setCancelOpen(true)}>
                <XCircle className="h-4 w-4" />
                Cancel Allocation
              </Button>
            )}
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Allocation Details</CardTitle>
            <StatusBadge status={alloc.status} />
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="grid gap-3 rounded-2xl border border-border bg-muted/40 p-4 sm:grid-cols-2">
              <div>
                <p className="text-xs text-muted-foreground">Aid Need</p>
                <button
                  type="button"
                  onClick={() => navigate(`/coordinator/needs/${alloc.aidNeedId}`)}
                  className="text-left font-semibold text-lyra-teal hover:underline"
                >
                  {alloc.aidNeedTitle}
                </button>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Resource Offer</p>
                <p className="font-semibold">{alloc.resourceName}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Partner Organization</p>
                <p className="font-medium">{alloc.organizationName}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Allocated Quantity</p>
                <p className="font-semibold text-foreground">
                  {formatNumber(alloc.allocatedQuantity)} {alloc.unit}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Coordinator</p>
                <p className="font-medium">{alloc.coordinatorName}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Created At</p>
                <p className="font-medium">{formatDateTime(alloc.createdAt)}</p>
              </div>
            </div>

            {alloc.notes && (
              <p className="text-xs text-muted-foreground">
                <strong>Coordinator Notes:</strong> {alloc.notes}
              </p>
            )}

            {alloc.cancellationReason && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800 dark:border-red-900 dark:bg-red-950/30 dark:text-red-200">
                <strong>Cancellation Reason:</strong> {alloc.cancellationReason}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Lifecycle Timeline</CardTitle>
          </CardHeader>
          <CardContent>
            <ActivityTimeline steps={steps} />
          </CardContent>
        </Card>
      </div>

      <ConfirmDialog
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        title="Cancel Allocation?"
        description="Cancelling releases reserved stock back to the partner offer. Endpoint target: PATCH /api/coordinator/allocations/{id}/cancel."
        confirmLabel="Confirm Cancellation"
        destructive
        loading={cancelMutation.isPending}
        onConfirm={() => cancelMutation.mutate()}
      >
        <div className="space-y-2 py-2">
          <Label htmlFor="cancel-reason">Cancellation Reason *</Label>
          <Textarea
            id="cancel-reason"
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            placeholder="Explain route closure, supplier change, or reallocation reason..."
            rows={3}
          />
        </div>
      </ConfirmDialog>
    </div>
  );
}
