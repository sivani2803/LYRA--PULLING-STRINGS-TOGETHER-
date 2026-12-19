import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Truck } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/common/PageHeader';
import { DispatchCard } from '@/components/common/DomainCards';
import { FormDialog } from '@/components/common/Overlays';
import { EmptyState, ErrorState, LoadingSkeleton } from '@/components/common/StateFeedback';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { services } from '@/services';
import { useAuthStore } from '@/stores/authStore';

export function CoordinatorDispatchPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const actor = useAuthStore((s) => s.session?.user);
  const queryClient = useQueryClient();

  const [createOpen, setCreateOpen] = useState(Boolean(params.get('allocationId')));
  const [allocationId, setAllocationId] = useState(params.get('allocationId') || '');
  const [volunteerId, setVolunteerId] = useState('');
  const [pickupLocation, setPickupLocation] = useState('');
  const [deliveryLocation, setDeliveryLocation] = useState('');
  const [instructions, setInstructions] = useState('');

  const dispatchQ = useQuery({
    queryKey: ['dispatches'],
    queryFn: () => services.dispatchTasks.list(),
  });
  const allocsQ = useQuery({
    queryKey: ['allocations'],
    queryFn: () => services.allocations.list(),
  });
  const usersQ = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => services.users.list(),
  });
  const offersQ = useQuery({
    queryKey: ['resource-offers'],
    queryFn: () => services.resourceOffers.list(),
  });
  const needsQ = useQuery({
    queryKey: ['aid-needs'],
    queryFn: () => services.aidNeeds.list(),
  });

  const eligibleAllocs = (allocsQ.data || []).filter((a) => a.status === 'CONFIRMED');
  const volunteers = (usersQ.data || []).filter(
    (u) => u.role === 'VOLUNTEER' && u.status === 'ACTIVE'
  );

  useEffect(() => {
    if (!allocationId) return;
    const alloc = (allocsQ.data || []).find((a) => a.id === allocationId);
    if (!alloc) return;
    const offer = (offersQ.data || []).find((o) => o.id === alloc.resourceOfferId);
    const need = (needsQ.data || []).find((n) => n.id === alloc.aidNeedId);
    if (offer && !pickupLocation) setPickupLocation(offer.locationName);
    if (need && !deliveryLocation) setDeliveryLocation(need.locationAddress);
  }, [allocationId, allocsQ.data, offersQ.data, needsQ.data, pickupLocation, deliveryLocation]);

  const createMutation = useMutation({
    mutationFn: () => {
      if (!allocationId || !volunteerId || !pickupLocation.trim() || !deliveryLocation.trim()) {
        throw new Error('Select an allocation, an active volunteer, and pickup/delivery locations.');
      }
      return services.dispatchTasks.create(
        {
          allocationId,
          volunteerId,
          pickupLocation: pickupLocation.trim(),
          deliveryLocation: deliveryLocation.trim(),
          coordinatorInstructions:
            instructions.trim() || 'Confirm batch count on pickup and upload handover photo.',
        },
        actor!
      );
    },
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: ['dispatches'] });
      queryClient.invalidateQueries({ queryKey: ['allocations'] });
      setCreateOpen(false);
      toast.success(`Dispatch ${created.referenceCode} assigned to ${created.volunteerName}`);
      navigate(`/coordinator/dispatch/${created.id}`);
    },
    onError: (err) => {
      toast.error((err as { message?: string })?.message || 'Unable to assign dispatch.');
    },
  });

  if (dispatchQ.isLoading) return <LoadingSkeleton />;
  if (dispatchQ.isError) return <ErrorState message="Unable to load dispatches." />;

  const dispatches = dispatchQ.data || [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dispatch Operations"
        description="Assign confirmed allocations to active field volunteers and monitor transit status."
        actions={
          <Button
            variant="teal"
            size="sm"
            onClick={() => setCreateOpen(true)}
            disabled={eligibleAllocs.length === 0}
          >
            <Plus className="h-4 w-4" />
            Create Dispatch ({eligibleAllocs.length} ready)
          </Button>
        }
      />

      {dispatches.length === 0 ? (
        <EmptyState
          icon={Truck}
          title="No dispatch tasks yet"
          description="Confirm an allocation in the Matching Workspace, then assign a volunteer."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {dispatches.map((task) => (
            <DispatchCard
              key={task.id}
              task={task}
              onClick={() => navigate(`/coordinator/dispatch/${task.id}`)}
            />
          ))}
        </div>
      )}

      <FormDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        title="Assign Volunteer Dispatch"
        description="Only CONFIRMED allocations are eligible for dispatch assignment."
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createMutation.mutate();
          }}
          className="space-y-4"
        >
          <div className="space-y-2">
            <Label htmlFor="disp-alloc">Confirmed Allocation *</Label>
            <select
              id="disp-alloc"
              className="flex h-10 w-full rounded-[10px] border border-input bg-card px-3 text-sm"
              value={allocationId}
              onChange={(e) => {
                setAllocationId(e.target.value);
                setPickupLocation('');
                setDeliveryLocation('');
              }}
            >
              <option value="">Select allocation...</option>
              {eligibleAllocs.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.referenceCode} — {a.resourceName} ({a.allocatedQuantity} {a.unit})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="disp-vol">Assign Active Volunteer *</Label>
            <select
              id="disp-vol"
              className="flex h-10 w-full rounded-[10px] border border-input bg-card px-3 text-sm"
              value={volunteerId}
              onChange={(e) => setVolunteerId(e.target.value)}
            >
              <option value="">Select volunteer...</option>
              {volunteers.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.fullName} ({v.assignedAreaName})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="disp-pickup">Pickup Hub *</Label>
            <Input
              id="disp-pickup"
              value={pickupLocation}
              onChange={(e) => setPickupLocation(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="disp-deliv">Delivery Shelter / Camp *</Label>
            <Input
              id="disp-deliv"
              value={deliveryLocation}
              onChange={(e) => setDeliveryLocation(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="disp-inst">Coordinator Instructions</Label>
            <Textarea
              id="disp-inst"
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              rows={3}
              placeholder="Gate contact, cold chain rules, or alternate approach route..."
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="teal" disabled={createMutation.isPending}>
              {createMutation.isPending ? 'Assigning...' : 'Assign Dispatch'}
            </Button>
          </div>
        </form>
      </FormDialog>
    </div>
  );
}
