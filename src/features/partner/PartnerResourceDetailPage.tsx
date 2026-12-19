import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Lock } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/common/PageHeader';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ErrorState, LoadingSkeleton } from '@/components/common/StateFeedback';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { services } from '@/services';
import { useAuthStore } from '@/stores/authStore';
import { formatDate, formatDateTime, formatNumber } from '@/utils/format';

export function PartnerResourceDetailPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.session?.user);
  const queryClient = useQueryClient();

  const offerQ = useQuery({
    queryKey: ['resource-offer', id],
    queryFn: () => services.resourceOffers.getById(id),
    enabled: Boolean(id),
  });

  const allocsQ = useQuery({
    queryKey: ['allocations'],
    queryFn: () => services.allocations.list(),
  });

  const [editing, setEditing] = useState(false);
  const [totalQty, setTotalQty] = useState('');
  const [locationName, setLocationName] = useState('');
  const [handling, setHandling] = useState('');

  const updateMutation = useMutation({
    mutationFn: () =>
      services.resourceOffers.update(
        id,
        {
          totalQuantity: Number(totalQty),
          locationName,
          handlingInstructions: handling,
        },
        user!
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['resource-offer', id] });
      queryClient.invalidateQueries({ queryKey: ['partner-offers'] });
      setEditing(false);
      toast.success('Resource offer updated');
    },
    onError: (err) => {
      toast.error((err as { message?: string })?.message || 'Failed to update offer.');
    },
  });

  if (offerQ.isLoading) return <LoadingSkeleton />;
  if (offerQ.isError || !offerQ.data) {
    return <ErrorState message="Resource offer not found." onRetry={() => navigate('/partner/resources')} />;
  }

  const offer = offerQ.data;
  const relatedAllocs = (allocsQ.data || []).filter((a) => a.resourceOfferId === offer.id);

  const startEdit = () => {
    setTotalQty(String(offer.totalQuantity));
    setLocationName(offer.locationName);
    setHandling(offer.handlingInstructions || '');
    setEditing(true);
  };

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" onClick={() => navigate('/partner/resources')}>
        <ArrowLeft className="h-4 w-4" />
        Back to Offers
      </Button>

      <PageHeader
        title={offer.resourceName}
        description={`${offer.referenceCode} • ${offer.organizationName}`}
        actions={
          !editing && (
            <Button variant="outline" size="sm" onClick={startEdit}>
              Edit Offer
            </Button>
          )
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Inventory & Reservation Breakdown</CardTitle>
            <StatusBadge status={offer.status} />
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-3 rounded-2xl bg-muted/50 p-4 text-center">
              <div>
                <p className="text-xs text-muted-foreground">Total Stock</p>
                <p className="font-display text-2xl font-bold">
                  {formatNumber(offer.totalQuantity)}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Reserved (Read-Only)</p>
                <p className="font-display text-2xl font-bold text-amber-700 dark:text-amber-300">
                  {formatNumber(offer.reservedQuantity)}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Available</p>
                <p className="font-display text-2xl font-bold text-lyra-teal">
                  {formatNumber(offer.availableQuantity)} {offer.unit}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Lock className="h-3.5 w-3.5 text-lyra-teal" />
              <span>
                Reserved quantities are controlled by coordinator allocations in the backend and
                cannot be manually overridden here.
              </span>
            </div>

            {editing ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updateMutation.mutate();
                }}
                className="space-y-4 border-t border-border pt-4"
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="edit-qty">
                      Total Quantity (min {offer.reservedQuantity})
                    </Label>
                    <Input
                      id="edit-qty"
                      type="number"
                      min={offer.reservedQuantity}
                      value={totalQty}
                      onChange={(e) => setTotalQty(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="edit-loc">Pickup Location</Label>
                    <Input
                      id="edit-loc"
                      value={locationName}
                      onChange={(e) => setLocationName(e.target.value)}
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="edit-hand">Handling Instructions</Label>
                  <Textarea
                    id="edit-hand"
                    value={handling}
                    onChange={(e) => setHandling(e.target.value)}
                    rows={2}
                  />
                </div>
                <div className="flex gap-2">
                  <Button type="submit" variant="teal" size="sm" disabled={updateMutation.isPending}>
                    Save Changes
                  </Button>
                  <Button type="button" variant="outline" size="sm" onClick={() => setEditing(false)}>
                    Cancel
                  </Button>
                </div>
              </form>
            ) : (
              <div className="space-y-2 text-sm">
                <p>{offer.description}</p>
                <p className="text-xs text-muted-foreground">
                  <strong>Location:</strong> {offer.locationName}
                </p>
                <p className="text-xs text-muted-foreground">
                  <strong>Available From:</strong> {formatDate(offer.availableFrom)} •{' '}
                  <strong>Expiry:</strong> {offer.expiryDate ? formatDate(offer.expiryDate) : 'Non-perishable'}
                </p>
                {offer.handlingInstructions && (
                  <p className="text-xs text-muted-foreground">
                    <strong>Instructions:</strong> {offer.handlingInstructions}
                  </p>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Allocation History ({relatedAllocs.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {relatedAllocs.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                No coordinator allocations linked to this offer yet.
              </p>
            ) : (
              relatedAllocs.map((a) => (
                <div key={a.id} className="rounded-xl border border-border p-3 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-semibold">{a.referenceCode}</span>
                    <StatusBadge status={a.status} />
                  </div>
                  <p className="font-medium">{a.aidNeedTitle}</p>
                  <p className="text-muted-foreground">
                    {formatNumber(a.allocatedQuantity)} {a.unit} • {formatDateTime(a.createdAt)}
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
