import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Building2, CheckCircle2, Info, MapPin, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/common/PageHeader';
import { PriorityBadge, StatusBadge } from '@/components/common/StatusBadge';
import { EmptyState, ErrorState, LoadingSkeleton } from '@/components/common/StateFeedback';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { services } from '@/services';
import { useAuthStore } from '@/stores/authStore';
import type { ResourceMatchCandidate } from '@/types/domain';
import { formatDate, formatNumber } from '@/utils/format';

export function CoordinatorMatchingPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const actor = useAuthStore((s) => s.session?.user);
  const queryClient = useQueryClient();

  const needsQ = useQuery({ queryKey: ['aid-needs'], queryFn: () => services.aidNeeds.list() });
  const openNeeds = (needsQ.data || []).filter(
    (n) => n.quantityRequired > n.quantityAllocated && n.status !== 'CANCELLED'
  );

  const [selectedNeedId, setSelectedNeedId] = useState<string>(params.get('needId') || '');
  const [selectedCandidate, setSelectedCandidate] = useState<ResourceMatchCandidate | null>(null);
  const [allocQty, setAllocQty] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!selectedNeedId && openNeeds.length > 0) {
      setSelectedNeedId(openNeeds[0].id);
    }
  }, [selectedNeedId, openNeeds]);

  const selectedNeed = (needsQ.data || []).find((n) => n.id === selectedNeedId) || null;
  const remainingNeed = selectedNeed
    ? Math.max(0, selectedNeed.quantityRequired - selectedNeed.quantityAllocated)
    : 0;

  const candidatesQ = useQuery({
    queryKey: ['match-candidates', selectedNeedId],
    queryFn: () => services.allocations.getMatchCandidates(selectedNeedId),
    enabled: Boolean(selectedNeedId),
  });

  const handleSelectCandidate = (candidate: ResourceMatchCandidate) => {
    setSelectedCandidate(candidate);
    const suggested = Math.min(remainingNeed, candidate.offer.availableQuantity);
    setAllocQty(String(suggested > 0 ? suggested : 1));
  };

  const qtyNum = Number(allocQty);
  const validationError = !selectedNeed
    ? 'Select an aid need first.'
    : !selectedCandidate
      ? 'Select a partner resource offer from the center column.'
      : Number.isNaN(qtyNum) || qtyNum <= 0
        ? 'Proposed quantity must be greater than zero.'
        : qtyNum > selectedCandidate.offer.availableQuantity
          ? `Exceeds offer available stock (${selectedCandidate.offer.availableQuantity} ${selectedCandidate.offer.unit}).`
          : qtyNum > remainingNeed
            ? `Exceeds remaining unallocated need (${remainingNeed} ${selectedNeed.unit}).`
            : null;

  const createAllocMutation = useMutation({
    mutationFn: () =>
      services.allocations.create(
        {
          aidNeedId: selectedNeed!.id,
          resourceOfferId: selectedCandidate!.offer.id,
          allocatedQuantity: qtyNum,
          notes: notes.trim() || undefined,
        },
        actor!
      ),
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: ['aid-needs'] });
      queryClient.invalidateQueries({ queryKey: ['resource-offers'] });
      queryClient.invalidateQueries({ queryKey: ['allocations'] });
      queryClient.invalidateQueries({ queryKey: ['match-candidates'] });
      setSelectedCandidate(null);
      setAllocQty('');
      setNotes('');
      toast.success(`Allocation ${created.referenceCode} confirmed`);
      navigate(`/coordinator/allocations/${created.id}`);
    },
    onError: (err) => {
      toast.error((err as { message?: string })?.message || 'Allocation request rejected.');
    },
  });

  if (needsQ.isLoading) return <LoadingSkeleton />;
  if (needsQ.isError) return <ErrorState message="Unable to load matching workspace." />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Resource Matching Workspace"
        description="Decision-support workspace pairing unfulfilled aid needs with verified partner offers."
      />

      <div className="flex items-start gap-2.5 rounded-2xl border border-teal-200 bg-teal-50/50 p-3.5 text-xs text-teal-950 dark:border-teal-900 dark:bg-teal-950/30 dark:text-teal-200">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-lyra-teal" />
        <span>
          Match rankings are decision-support recommendations only. Confirming an allocation
          submits a transactional request validated by the backend for stock and concurrency
          constraints.
        </span>
      </div>

      {openNeeds.length === 0 ? (
        <EmptyState
          title="All verified aid needs are fully allocated"
          description="Verify new incoming reports or review existing allocations."
        />
      ) : (
        <div className="grid gap-5 lg:grid-cols-12">
          {/* LEFT COLUMN: Selected Aid Need */}
          <Card className="lg:col-span-4">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">1. Selected Aid Need</CardTitle>
              <CardDescription>Choose an unfulfilled need to match</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                {openNeeds.map((need) => (
                  <button
                    key={need.id}
                    type="button"
                    onClick={() => {
                      setSelectedNeedId(need.id);
                      setSelectedCandidate(null);
                    }}
                    className={`w-full rounded-xl border p-3 text-left text-xs transition-all ${
                      selectedNeedId === need.id
                        ? 'border-lyra-teal bg-teal-50/60 ring-1 ring-lyra-teal dark:bg-teal-950/40'
                        : 'border-border hover:bg-muted/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-semibold">{need.referenceCode}</span>
                      <PriorityBadge priority={need.urgency} />
                    </div>
                    <p className="mt-1 font-semibold text-foreground">{need.title}</p>
                    <p className="mt-0.5 text-muted-foreground">
                      Remaining:{' '}
                      <strong>
                        {formatNumber(need.quantityRequired - need.quantityAllocated)} {need.unit}
                      </strong>
                    </p>
                  </button>
                ))}
              </div>

              {selectedNeed && (
                <div className="rounded-2xl border border-border bg-muted/40 p-4 text-xs space-y-1.5">
                  <p className="font-semibold text-foreground">Need Summary</p>
                  <p>
                    <strong>Category:</strong> {selectedNeed.categoryName}
                  </p>
                  <p>
                    <strong>Required:</strong> {formatNumber(selectedNeed.quantityRequired)}{' '}
                    {selectedNeed.unit}
                  </p>
                  <p>
                    <strong>Remaining Unallocated:</strong>{' '}
                    <span className="font-semibold text-lyra-critical">
                      {formatNumber(remainingNeed)} {selectedNeed.unit}
                    </span>
                  </p>
                  <p className="flex items-start gap-1 text-muted-foreground">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>{selectedNeed.locationAddress}</span>
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* MIDDLE COLUMN: Available Resource Offers */}
          <Card className="lg:col-span-4">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">2. Available Resource Offers</CardTitle>
              <CardDescription>Ranked by category, sector, and stock fit</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {candidatesQ.isLoading ? (
                <p className="text-xs text-muted-foreground">Evaluating partner inventory...</p>
              ) : (candidatesQ.data || []).length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  No available resource offers found.
                </p>
              ) : (
                (candidatesQ.data || []).map((cand) => {
                  const isSelected = selectedCandidate?.offer.id === cand.offer.id;
                  return (
                    <button
                      key={cand.offer.id}
                      type="button"
                      onClick={() => handleSelectCandidate(cand)}
                      className={`w-full rounded-2xl border p-3.5 text-left text-xs transition-all ${
                        isSelected
                          ? 'border-lyra-teal bg-teal-50/60 ring-2 ring-lyra-teal/40 dark:bg-teal-950/40'
                          : 'border-border hover:border-lyra-teal/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <Badge variant="teal" className="gap-1">
                          <Sparkles className="h-3 w-3" />
                          Match {cand.matchScore}%
                        </Badge>
                        <StatusBadge status={cand.offer.status} />
                      </div>
                      <p className="mt-2 text-sm font-semibold text-foreground">
                        {cand.offer.resourceName}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1 text-muted-foreground">
                        <Building2 className="h-3.5 w-3.5" />
                        <span>{cand.offer.organizationName}</span>
                      </p>
                      <div className="mt-2 flex items-center justify-between font-medium">
                        <span className="text-lyra-teal">
                          Avail: {formatNumber(cand.offer.availableQuantity)} {cand.offer.unit}
                        </span>
                        <span className="text-muted-foreground">~{cand.distanceKm} km</span>
                      </div>
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        {cand.offer.locationName}
                        {cand.offer.expiryDate && ` • Exp ${formatDate(cand.offer.expiryDate)}`}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1">
                        {cand.matchRationale.map((r) => (
                          <span
                            key={r}
                            className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground"
                          >
                            {r}
                          </span>
                        ))}
                      </div>
                    </button>
                  );
                })
              )}
            </CardContent>
          </Card>

          {/* RIGHT COLUMN: Proposed Allocation Confirmation */}
          <Card className="lg:col-span-4">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">3. Confirm Allocation</CardTitle>
              <CardDescription>Review constraints before reserving stock</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {!selectedCandidate ? (
                <div className="rounded-2xl border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
                  Select a resource offer in the middle panel to prepare an allocation.
                </div>
              ) : (
                <>
                  <div className="rounded-2xl border border-border bg-muted/40 p-4 text-xs space-y-1.5">
                    <p className="font-semibold text-foreground">Selected Offer</p>
                    <p>{selectedCandidate.offer.resourceName}</p>
                    <p className="text-muted-foreground">
                      Provider: {selectedCandidate.offer.organizationName}
                    </p>
                    <p className="text-lyra-teal font-semibold">
                      Available Stock: {formatNumber(selectedCandidate.offer.availableQuantity)}{' '}
                      {selectedCandidate.offer.unit}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="alloc-qty">
                      Proposed Allocation Quantity ({selectedNeed?.unit}) *
                    </Label>
                    <Input
                      id="alloc-qty"
                      type="number"
                      min={1}
                      max={Math.min(remainingNeed, selectedCandidate.offer.availableQuantity)}
                      value={allocQty}
                      onChange={(e) => setAllocQty(e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="alloc-notes">Coordinator Allocation Notes</Label>
                    <Textarea
                      id="alloc-notes"
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Priority convoy route or camp handover notes..."
                    />
                  </div>

                  {validationError ? (
                    <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
                      {validationError}
                    </p>
                  ) : (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200">
                      Ready to reserve <strong>{formatNumber(qtyNum)}</strong>{' '}
                      {selectedNeed?.unit} for {selectedNeed?.referenceCode}.
                    </div>
                  )}

                  <Button
                    type="button"
                    variant="teal"
                    className="w-full"
                    disabled={Boolean(validationError) || createAllocMutation.isPending}
                    onClick={() => createAllocMutation.mutate()}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {createAllocMutation.isPending
                      ? 'Confirming Allocation...'
                      : 'Confirm Allocation'}
                  </Button>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
