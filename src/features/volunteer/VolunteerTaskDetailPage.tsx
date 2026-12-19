import { useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, MapPin, PackageCheck, Phone, Truck } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/common/PageHeader';
import { PriorityBadge, StatusBadge } from '@/components/common/StatusBadge';
import { ActivityTimeline, type TimelineStep } from '@/components/common/ActivityTimeline';
import { ErrorState, LoadingSkeleton } from '@/components/common/StateFeedback';
import { ReliefOperationsMap } from '@/components/maps/ReliefOperationsMap';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { services } from '@/services';
import { useAuthStore } from '@/stores/authStore';
import type { DispatchStatus } from '@/types/domain';
import { formatNumber } from '@/utils/format';

export function VolunteerTaskDetailPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const actor = useAuthStore((s) => s.session?.user);
  const queryClient = useQueryClient();

  const taskQ = useQuery({
    queryKey: ['dispatch', id],
    queryFn: () => services.dispatchTasks.getById(id),
    enabled: Boolean(id),
  });

  const proofQ = useQuery({
    queryKey: ['delivery-proof-task', id],
    queryFn: () => services.deliveryProofs.getByTaskId(id),
    enabled: Boolean(id),
  });

  const statusMutation = useMutation({
    mutationFn: (nextStatus: DispatchStatus) =>
      services.dispatchTasks.updateStatus(id, nextStatus, actor!),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['dispatch', id] });
      queryClient.invalidateQueries({ queryKey: ['volunteer-tasks'] });
      toast.success(`Task ${updated.referenceCode} updated to ${updated.status}`);
    },
    onError: (err) => {
      toast.error((err as { message?: string })?.message || 'Unable to update task status.');
    },
  });

  if (taskQ.isLoading) return <LoadingSkeleton />;
  if (taskQ.isError || !taskQ.data) {
    return (
      <ErrorState
        message="Dispatch task not found."
        onRetry={() => navigate('/volunteer/tasks')}
      />
    );
  }

  const task = taskQ.data;
  const proof = proofQ.data;

  const steps: TimelineStep[] = [
    {
      id: 'v1',
      title: 'Assigned by Coordinator',
      timestamp: task.assignedAt,
      state: 'completed',
    },
    {
      id: 'v2',
      title: 'Picked Up from Hub',
      subtitle: task.pickupLocation,
      timestamp: task.pickedUpAt,
      state: task.pickedUpAt ? 'completed' : 'current',
    },
    {
      id: 'v3',
      title: 'Delivered & Proof Uploaded',
      subtitle: task.deliveryLocation,
      timestamp: task.deliveredAt,
      state: task.deliveredAt ? 'completed' : task.pickedUpAt ? 'current' : 'upcoming',
    },
    {
      id: 'v4',
      title: 'Coordinator Verification',
      timestamp: task.verifiedAt,
      state:
        task.status === 'VERIFIED'
          ? 'completed'
          : task.status === 'FAILED'
            ? 'failed'
            : 'upcoming',
    },
  ];

  const canAccept = task.status === 'ASSIGNED';
  const canPickup = task.status === 'ASSIGNED' || task.status === 'ACCEPTED';
  const canTransit = task.status === 'PICKED_UP';
  const canUploadProof =
    task.status === 'PICKED_UP' ||
    task.status === 'IN_TRANSIT' ||
    task.status === 'ACCEPTED';

  return (
    <div className="space-y-5">
      <Button variant="ghost" size="sm" onClick={() => navigate('/volunteer/tasks')}>
        <ArrowLeft className="h-4 w-4" />
        Back to My Tasks
      </Button>

      <PageHeader
        title={`Task ${task.referenceCode}`}
        description={`${task.resourceName} • ${formatNumber(task.quantity)} ${task.unit}`}
      />

      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Pickup & Delivery Details</CardTitle>
            <div className="flex gap-1.5">
              <PriorityBadge priority={task.priority} />
              <StatusBadge status={task.status} />
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2.5 rounded-2xl border border-border bg-muted/40 p-4 text-sm">
              <div className="flex items-start gap-2">
                <Truck className="mt-0.5 h-4 w-4 shrink-0 text-lyra-info" />
                <div>
                  <p className="text-xs font-semibold uppercase text-muted-foreground">Pickup</p>
                  <p>{task.pickupLocation}</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-lyra-teal" />
                <div>
                  <p className="text-xs font-semibold uppercase text-muted-foreground">
                    Delivery Destination
                  </p>
                  <p>{task.deliveryLocation}</p>
                </div>
              </div>
              {task.recipientContactSummary && (
                <div className="flex items-start gap-2">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                  <div>
                    <p className="text-xs font-semibold uppercase text-muted-foreground">
                      Authorized Handover Contact
                    </p>
                    <p>{task.recipientContactSummary}</p>
                  </div>
                </div>
              )}
            </div>

            <div className="rounded-xl border border-border p-3 text-xs text-muted-foreground">
              <strong className="text-foreground">Coordinator Instructions: </strong>
              {task.coordinatorInstructions}
            </div>

            {/* Mobile-friendly large touch buttons */}
            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
              {canAccept && (
                <Button
                  variant="outline"
                  className="min-h-[44px]"
                  disabled={statusMutation.isPending}
                  onClick={() => statusMutation.mutate('ACCEPTED')}
                >
                  Accept Task
                </Button>
              )}
              {canPickup && (
                <Button
                  variant="default"
                  className="min-h-[44px]"
                  disabled={statusMutation.isPending}
                  onClick={() => statusMutation.mutate('PICKED_UP')}
                >
                  Mark Picked Up
                </Button>
              )}
              {canTransit && (
                <Button
                  variant="outline"
                  className="min-h-[44px]"
                  disabled={statusMutation.isPending}
                  onClick={() => statusMutation.mutate('IN_TRANSIT')}
                >
                  Mark In Transit
                </Button>
              )}
              {canUploadProof && !proof && (
                <Button
                  variant="teal"
                  className="min-h-[44px]"
                  onClick={() => navigate(`/volunteer/tasks/${task.id}/proof`)}
                >
                  <PackageCheck className="h-4 w-4" />
                  Submit Delivery Proof
                </Button>
              )}
            </div>

            <ReliefOperationsMap
              dispatches={[task]}
              center={[task.deliveryLatitude, task.deliveryLongitude]}
              zoom={9}
              heightClass="h-[240px]"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Task Timeline</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <ActivityTimeline steps={steps} />
            {proof && (
              <div className="rounded-xl border border-border bg-muted/40 p-3 text-xs space-y-1">
                <p className="font-semibold">Proof Status</p>
                <StatusBadge status={proof.verificationStatus} />
                <p className="text-muted-foreground">{proof.deliveryNotes}</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
