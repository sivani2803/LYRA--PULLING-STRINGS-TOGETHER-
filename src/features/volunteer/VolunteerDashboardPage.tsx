import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  MapPin,
  PackageCheck,
  Truck,
} from 'lucide-react';
import { toast } from 'sonner';
import { VolunteerDeliveryArtwork } from '@/components/common/EditorialIllustrations';
import { PageHeader } from '@/components/common/PageHeader';
import { StatCard } from '@/components/common/StatCard';
import { DispatchCard } from '@/components/common/DomainCards';
import { PriorityBadge, StatusBadge } from '@/components/common/StatusBadge';
import { ErrorState, LoadingSkeleton } from '@/components/common/StateFeedback';
import { ReliefOperationsMap } from '@/components/maps/ReliefOperationsMap';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { services } from '@/services';
import { useAuthStore } from '@/stores/authStore';
import type { DispatchStatus } from '@/types/domain';
import { formatNumber } from '@/utils/format';

export function VolunteerDashboardPage() {
  const user = useAuthStore((s) => s.session?.user);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const tasksQ = useQuery({
    queryKey: ['volunteer-tasks', user?.id],
    queryFn: () => services.dispatchTasks.listByVolunteer(user!.id),
    enabled: Boolean(user?.id),
  });
  const notifsQ = useQuery({
    queryKey: ['notifications', 'VOLUNTEER'],
    queryFn: () => services.notifications.listForRole('VOLUNTEER', user?.id),
  });

  const quickStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: DispatchStatus }) =>
      services.dispatchTasks.updateStatus(id, status, user!),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['volunteer-tasks'] });
      toast.success(`Mission ${updated.referenceCode} updated to ${updated.status}`);
    },
    onError: (err) => {
      toast.error((err as { message?: string })?.message || 'Unable to update mission status.');
    },
  });

  if (tasksQ.isLoading) return <LoadingSkeleton />;
  if (tasksQ.isError) return <ErrorState message="Unable to load volunteer dashboard." />;

  const tasks = tasksQ.data || [];
  const pendingPickups = tasks.filter((t) => t.status === 'ASSIGNED' || t.status === 'ACCEPTED');
  const activeDeliveries = tasks.filter(
    (t) => t.status === 'PICKED_UP' || t.status === 'IN_TRANSIT'
  );
  const awaitingVerification = tasks.filter(
    (t) => t.status === 'DELIVERED_PENDING_VERIFICATION'
  );
  const completed = tasks.filter((t) => t.status === 'VERIFIED');
  const notifs = (notifsQ.data || []).slice(0, 3);

  const activeTasks = tasks.filter((t) => t.status !== 'VERIFIED' && t.status !== 'FAILED');
  const spotlightTask =
    activeTasks.find((t) => t.status === 'IN_TRANSIT' || t.status === 'PICKED_UP') ||
    activeTasks[0] ||
    null;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Field Responder Workspace"
        title={`Welcome, ${user?.fullName.split(' ')[0] || 'Volunteer'}`}
        description={`${user?.assignedAreaName || 'Field Operations'} — mobile-ready mission cards, route maps, and handover proof capture.`}
        actions={
          <Button variant="teal" size="sm" onClick={() => navigate('/volunteer/tasks')}>
            <Truck className="h-4 w-4" />
            All My Tasks ({tasks.length})
          </Button>
        }
      />

      {/* Purposeful Mobile-First Mission Welcome Hero */}
      {spotlightTask && (
        <Card className="overflow-hidden border-lyra-emerald/35 shadow-elevated">
          <div className="grid lg:grid-cols-12">
            <div className="space-y-4 p-5 sm:p-7 lg:col-span-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Badge variant="amber">Priority Active Mission</Badge>
                  <span className="font-mono text-xs font-semibold text-muted-foreground">
                    {spotlightTask.referenceCode}
                  </span>
                </div>
                <div className="flex gap-1.5">
                  <PriorityBadge priority={spotlightTask.priority} />
                  <StatusBadge status={spotlightTask.status} />
                </div>
              </div>

              <div>
                <h2 className="font-display text-xl font-bold text-foreground sm:text-2xl">
                  {spotlightTask.resourceName} — {formatNumber(spotlightTask.quantity)}{' '}
                  {spotlightTask.unit}
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  {spotlightTask.coordinatorInstructions}
                </p>
              </div>

              <div className="grid gap-3 rounded-2xl border border-border bg-muted/40 p-4 text-xs sm:grid-cols-2">
                <div className="flex items-start gap-2">
                  <Truck className="mt-0.5 h-4 w-4 shrink-0 text-lyra-info" />
                  <div>
                    <p className="font-semibold uppercase text-muted-foreground">Pickup Hub</p>
                    <p className="mt-0.5 text-sm font-medium text-foreground">
                      {spotlightTask.pickupLocation}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-lyra-emerald" />
                  <div>
                    <p className="font-semibold uppercase text-muted-foreground">
                      Delivery Shelter
                    </p>
                    <p className="mt-0.5 text-sm font-medium text-foreground">
                      {spotlightTask.deliveryLocation}
                    </p>
                  </div>
                </div>
              </div>

              {/* Large Touch Targets for Field Responders */}
              <div className="flex flex-col gap-2.5 pt-1 sm:flex-row sm:flex-wrap">
                {(spotlightTask.status === 'ASSIGNED' || spotlightTask.status === 'ACCEPTED') && (
                  <Button
                    size="lg"
                    variant="default"
                    className="min-h-[48px] flex-1 sm:flex-none"
                    disabled={quickStatusMutation.isPending}
                    onClick={() =>
                      quickStatusMutation.mutate({ id: spotlightTask.id, status: 'PICKED_UP' })
                    }
                  >
                    Mark Picked Up
                  </Button>
                )}
                {(spotlightTask.status === 'PICKED_UP' || spotlightTask.status === 'IN_TRANSIT') && (
                  <Button
                    size="lg"
                    variant="teal"
                    className="min-h-[48px] flex-1 sm:flex-none"
                    onClick={() => navigate(`/volunteer/tasks/${spotlightTask.id}/proof`)}
                  >
                    <PackageCheck className="h-4 w-4" />
                    Upload Handover Proof
                  </Button>
                )}
                <Button
                  size="lg"
                  variant="outline"
                  className="min-h-[48px]"
                  onClick={() => navigate(`/volunteer/tasks/${spotlightTask.id}`)}
                >
                  Open Mission & Map
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="hidden border-l border-border bg-[#EAE1D1] lg:col-span-4 lg:block">
              <VolunteerDeliveryArtwork className="h-full w-full object-cover" />
            </div>
          </div>
        </Card>
      )}

      {/* Volunteer KPI Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard title="Assigned Tasks" value={tasks.length} icon={ClipboardCheck} />
        <StatCard title="Pending Pickups" value={pendingPickups.length} icon={Clock} tone="amber" />
        <StatCard
          title="Active Transit"
          value={activeDeliveries.length + awaitingVerification.length}
          icon={Truck}
          tone="info"
        />
        <StatCard
          title="Verified Deliveries"
          value={completed.length}
          icon={CheckCircle2}
          tone="success"
          onClick={() => navigate('/volunteer/history')}
        />
      </div>

      {/* Route Map Snapshot + Active Queue */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold">Active Field Missions</h2>
            <Button variant="ghost" size="sm" onClick={() => navigate('/volunteer/tasks')}>
              View Queue
            </Button>
          </div>
          <div className="grid gap-4">
            {activeTasks.map((task) => (
              <DispatchCard
                key={task.id}
                task={task}
                onClick={() => navigate(`/volunteer/tasks/${task.id}`)}
                action={
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="min-h-[44px] flex-1"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/volunteer/tasks/${task.id}`);
                      }}
                    >
                      Open Task
                    </Button>
                    {(task.status === 'PICKED_UP' || task.status === 'IN_TRANSIT') && (
                      <Button
                        size="sm"
                        variant="teal"
                        className="min-h-[44px] flex-1"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/volunteer/tasks/${task.id}/proof`);
                        }}
                      >
                        <PackageCheck className="h-4 w-4" />
                        Submit Proof
                      </Button>
                    )}
                  </div>
                }
              />
            ))}
          </div>
        </div>

        <div className="space-y-5 lg:col-span-5">
          {spotlightTask && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Mission Route Preview</CardTitle>
              </CardHeader>
              <CardContent>
                <ReliefOperationsMap
                  dispatches={[spotlightTask]}
                  center={[spotlightTask.deliveryLatitude, spotlightTask.deliveryLongitude]}
                  zoom={9}
                  heightClass="h-[230px]"
                  showLegend={false}
                />
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-base">Recent Dispatch Alerts</CardTitle>
              <Button variant="ghost" size="sm" onClick={() => navigate('/notifications')}>
                All Alerts
              </Button>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {notifs.map((n) => (
                <div key={n.id} className="rounded-xl border border-border bg-muted/25 p-3 text-xs">
                  <p className="font-semibold text-foreground">{n.title}</p>
                  <p className="mt-0.5 text-muted-foreground">{n.message}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
