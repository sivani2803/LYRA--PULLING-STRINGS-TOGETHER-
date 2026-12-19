import { useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, MapPin, Truck, User } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { PriorityBadge, StatusBadge } from '@/components/common/StatusBadge';
import { ActivityTimeline, type TimelineStep } from '@/components/common/ActivityTimeline';
import { ErrorState, LoadingSkeleton } from '@/components/common/StateFeedback';
import { ReliefOperationsMap } from '@/components/maps/ReliefOperationsMap';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { services } from '@/services';
import { formatDateTime, formatNumber } from '@/utils/format';

export function CoordinatorDispatchDetailPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();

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

  if (taskQ.isLoading) return <LoadingSkeleton />;
  if (taskQ.isError || !taskQ.data) {
    return (
      <ErrorState
        message="Dispatch task not found."
        onRetry={() => navigate('/coordinator/dispatch')}
      />
    );
  }

  const task = taskQ.data;
  const proof = proofQ.data;

  const steps: TimelineStep[] = [
    {
      id: 'd1',
      title: 'Assigned to Volunteer',
      subtitle: task.volunteerName,
      timestamp: task.assignedAt,
      state: 'completed',
    },
    {
      id: 'd2',
      title: 'Picked Up & In Transit',
      subtitle: task.pickupLocation,
      timestamp: task.pickedUpAt,
      state: task.pickedUpAt ? 'completed' : 'current',
    },
    {
      id: 'd3',
      title: 'Delivered & Proof Submitted',
      subtitle: task.deliveryLocation,
      timestamp: task.deliveredAt,
      state: task.deliveredAt ? 'completed' : task.pickedUpAt ? 'current' : 'upcoming',
    },
    {
      id: 'd4',
      title: 'Coordinator Verification',
      subtitle:
        task.status === 'VERIFIED'
          ? 'Verified and fulfillment updated'
          : task.status === 'FAILED'
            ? task.failureReason || 'Marked failed'
            : 'Pending coordinator review',
      timestamp: task.verifiedAt,
      state:
        task.status === 'VERIFIED'
          ? 'completed'
          : task.status === 'FAILED'
            ? 'failed'
            : 'upcoming',
    },
  ];

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" onClick={() => navigate('/coordinator/dispatch')}>
        <ArrowLeft className="h-4 w-4" />
        Back to Dispatches
      </Button>

      <PageHeader
        title={`Dispatch ${task.referenceCode}`}
        description={`${task.resourceName} • ${formatNumber(task.quantity)} ${task.unit}`}
        actions={
          task.status === 'DELIVERED_PENDING_VERIFICATION' && (
            <Button
              variant="teal"
              size="sm"
              onClick={() => navigate('/coordinator/delivery-verification')}
            >
              Verify Delivery Proof
            </Button>
          )
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Route & Instructions</CardTitle>
            <div className="flex gap-2">
              <PriorityBadge priority={task.priority} />
              <StatusBadge status={task.status} />
            </div>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="grid gap-3 rounded-2xl border border-border bg-muted/40 p-4 text-xs sm:grid-cols-2">
              <p className="flex items-center gap-1.5">
                <User className="h-4 w-4 text-lyra-teal" />
                <span>
                  <strong>Volunteer:</strong> {task.volunteerName}
                </span>
              </p>
              <p className="flex items-center gap-1.5">
                <Truck className="h-4 w-4 text-lyra-info" />
                <span>
                  <strong>Pickup:</strong> {task.pickupLocation}
                </span>
              </p>
              <p className="flex items-center gap-1.5 sm:col-span-2">
                <MapPin className="h-4 w-4 text-lyra-critical" />
                <span>
                  <strong>Delivery:</strong> {task.deliveryLocation}
                </span>
              </p>
            </div>

            <p className="text-xs text-muted-foreground">
              <strong>Instructions:</strong> {task.coordinatorInstructions}
            </p>

            <ReliefOperationsMap
              dispatches={[task]}
              center={[task.deliveryLatitude, task.deliveryLongitude]}
              zoom={9}
              heightClass="h-[260px]"
            />

            {proof && (
              <div className="rounded-2xl border border-border p-4 text-xs space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-foreground">Submitted Delivery Proof</span>
                  <StatusBadge status={proof.verificationStatus} />
                </div>
                <p>
                  <strong>Delivered Quantity:</strong> {formatNumber(proof.deliveredQuantity)}{' '}
                  {proof.unit}
                </p>
                <p className="text-muted-foreground">{proof.deliveryNotes}</p>
                <p className="text-muted-foreground">
                  Submitted: {formatDateTime(proof.deliveredAt)}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Dispatch Timeline</CardTitle>
          </CardHeader>
          <CardContent>
            <ActivityTimeline steps={steps} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
