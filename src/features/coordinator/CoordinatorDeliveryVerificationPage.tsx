import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, FileCheck2, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/common/PageHeader';
import { StatusBadge } from '@/components/common/StatusBadge';
import { EmptyState, ErrorState, LoadingSkeleton } from '@/components/common/StateFeedback';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { services } from '@/services';
import { useAuthStore } from '@/stores/authStore';
import { formatDateTime, formatNumber } from '@/utils/format';

export function CoordinatorDeliveryVerificationPage() {
  const actor = useAuthStore((s) => s.session?.user);
  const queryClient = useQueryClient();
  const [notesById, setNotesById] = useState<Record<string, string>>({});

  const { data: proofs = [], isLoading, isError, error, refetch } = useQuery({
    queryKey: ['delivery-proofs'],
    queryFn: () => services.deliveryProofs.list(),
  });

  const verifyMutation = useMutation({
    mutationFn: ({
      proofId,
      decision,
      notes,
    }: {
      proofId: string;
      decision: 'VERIFIED' | 'REJECTED';
      notes: string;
    }) => services.deliveryProofs.verify(proofId, decision, notes, actor!),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['delivery-proofs'] });
      queryClient.invalidateQueries({ queryKey: ['dispatches'] });
      queryClient.invalidateQueries({ queryKey: ['aid-needs'] });
      queryClient.invalidateQueries({ queryKey: ['allocations'] });
      queryClient.invalidateQueries({ queryKey: ['audit-events'] });
      toast.success(`Delivery proof ${updated.verificationStatus.toLowerCase()}`);
    },
    onError: (err) => {
      toast.error((err as { message?: string })?.message || 'Verification failed.');
    },
  });

  if (isLoading) return <LoadingSkeleton />;
  if (isError) return <ErrorState message={(error as Error)?.message || 'Unable to load proofs'} onRetry={refetch} />;

  const pending = proofs.filter((p) => p.verificationStatus === 'PENDING');
  const reviewed = proofs.filter((p) => p.verificationStatus !== 'PENDING');

  return (
    <div className="space-y-6">
      <PageHeader
        title="Delivery Proof Verification Queue"
        description="Verify volunteer handover evidence so aid need fulfillment and partner metrics update accurately."
      />

      {pending.length === 0 ? (
        <EmptyState
          icon={FileCheck2}
          title="No delivery proofs awaiting verification"
          description="Submitted proofs from field volunteers will appear here for coordinator sign-off."
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {pending.map((proof) => (
            <Card key={proof.id} className="border-amber-200 dark:border-amber-900">
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <div>
                  <CardTitle className="text-base">{proof.dispatchReferenceCode}</CardTitle>
                  <p className="text-xs text-muted-foreground">
                    Submitted by {proof.submittedByVolunteerName}
                  </p>
                </div>
                <StatusBadge status={proof.verificationStatus} />
              </CardHeader>
              <CardContent className="space-y-4 text-xs">
                {proof.photoUrl ? (
                  <img
                    src={proof.photoUrl}
                    alt={`Handover proof for ${proof.dispatchReferenceCode}`}
                    className="aspect-video w-full rounded-xl object-cover border border-border"
                  />
                ) : (
                  <div className="rounded-xl border border-dashed border-border bg-muted/40 p-4 text-center text-muted-foreground">
                    Attachment: {proof.photoFileName || 'handover-evidence.jpg'}
                  </div>
                )}

                <div className="space-y-1 rounded-xl bg-muted/40 p-3">
                  <p>
                    <strong>Delivered Quantity:</strong> {formatNumber(proof.deliveredQuantity)}{' '}
                    {proof.unit}
                  </p>
                  <p>
                    <strong>Recipient Acknowledgement:</strong>{' '}
                    {proof.recipientAcknowledgement ? 'Confirmed' : 'Not recorded'}{' '}
                    {proof.recipientAcknowledgementName
                      ? `(${proof.recipientAcknowledgementName})`
                      : ''}
                  </p>
                  <p>
                    <strong>Delivered At:</strong> {formatDateTime(proof.deliveredAt)}
                  </p>
                  <p className="pt-1 text-muted-foreground">{proof.deliveryNotes}</p>
                </div>

                <Textarea
                  value={notesById[proof.id] || ''}
                  onChange={(e) =>
                    setNotesById((prev) => ({ ...prev, [proof.id]: e.target.value }))
                  }
                  placeholder="Verification remarks (optional for approval, required for rejection)..."
                  rows={2}
                />

                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="teal"
                    disabled={verifyMutation.isPending}
                    onClick={() =>
                      verifyMutation.mutate({
                        proofId: proof.id,
                        decision: 'VERIFIED',
                        notes: notesById[proof.id] || 'Verified against camp receipt.',
                      })
                    }
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Verify & Complete Delivery
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    disabled={verifyMutation.isPending}
                    onClick={() =>
                      verifyMutation.mutate({
                        proofId: proof.id,
                        decision: 'REJECTED',
                        notes: notesById[proof.id] || 'Quantity or photo mismatch.',
                      })
                    }
                  >
                    <XCircle className="h-4 w-4" />
                    Reject Proof
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {reviewed.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Verified & Reviewed Proofs ({reviewed.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {reviewed.map((p) => (
              <div
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border p-3 text-xs"
              >
                <div>
                  <span className="font-mono font-semibold">{p.dispatchReferenceCode}</span> •{' '}
                  {formatNumber(p.deliveredQuantity)} {p.unit} by {p.submittedByVolunteerName}
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={p.verificationStatus} />
                  <span className="text-muted-foreground">{formatDateTime(p.verifiedAt)}</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
