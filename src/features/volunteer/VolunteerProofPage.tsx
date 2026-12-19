import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/common/PageHeader';
import { FileUploader } from '@/components/common/FileUploader';
import { ErrorState, LoadingSkeleton } from '@/components/common/StateFeedback';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { services } from '@/services';
import { useAuthStore } from '@/stores/authStore';
import { IntegrationUnavailableError } from '@/types/dto';

export function VolunteerProofPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const actor = useAuthStore((s) => s.session?.user);
  const queryClient = useQueryClient();

  const taskQ = useQuery({
    queryKey: ['dispatch', id],
    queryFn: () => services.dispatchTasks.getById(id),
    enabled: Boolean(id),
  });

  const [deliveredQty, setDeliveredQty] = useState('');
  const [notes, setNotes] = useState('');
  const [ackChecked, setAckChecked] = useState(false);
  const [ackName, setAckName] = useState('');
  const [photo, setPhoto] = useState<{
    fileName: string;
    previewUrl: string;
    rawFile: File;
  } | null>(null);
  const [progress, setProgress] = useState<number | null>(null);

  const submitMutation = useMutation({
    mutationFn: async () => {
      const task = taskQ.data!;
      const qty = Number(deliveredQty || task.quantity);
      if (Number.isNaN(qty) || qty <= 0) {
        throw new Error('Delivered quantity must be greater than zero.');
      }
      if (!photo) {
        throw new Error('Please attach a delivery handover photo.');
      }
      if (!notes.trim()) {
        throw new Error('Please include brief delivery notes.');
      }

      if (services.isMockMode) {
        setProgress(45);
        await new Promise((r) => setTimeout(r, 150));
        setProgress(90);
      }

      return services.deliveryProofs.submit(
        {
          dispatchTaskId: task.id,
          deliveredQuantity: qty,
          deliveryNotes: notes.trim(),
          photoUrl: photo.previewUrl,
          photoFileName: photo.fileName,
          recipientAcknowledgement: ackChecked,
          recipientAcknowledgementName: ackName.trim() || undefined,
          recordedLatitude: task.deliveryLatitude,
          recordedLongitude: task.deliveryLongitude,
        },
        actor!
      );
    },
    onSuccess: () => {
      setProgress(100);
      queryClient.invalidateQueries({ queryKey: ['dispatch', id] });
      queryClient.invalidateQueries({ queryKey: ['delivery-proofs'] });
      queryClient.invalidateQueries({ queryKey: ['volunteer-tasks'] });
      toast.success('Delivery proof submitted for coordinator verification');
      navigate(`/volunteer/tasks/${id}`);
    },
    onError: (err) => {
      setProgress(null);
      const msg =
        err instanceof IntegrationUnavailableError
          ? err.message
          : (err as Error)?.message || 'Failed to submit delivery proof.';
      toast.error(msg);
    },
  });

  if (taskQ.isLoading) return <LoadingSkeleton />;
  if (taskQ.isError || !taskQ.data) {
    return <ErrorState message="Task not found." onRetry={() => navigate('/volunteer/tasks')} />;
  }

  const task = taskQ.data;

  return (
    <div className="max-w-2xl space-y-5">
      <Button variant="ghost" size="sm" onClick={() => navigate(`/volunteer/tasks/${task.id}`)}>
        <ArrowLeft className="h-4 w-4" />
        Back to Task
      </Button>

      <PageHeader
        title="Submit Delivery Proof"
        description={`${task.referenceCode} • ${task.resourceName} (${task.deliveryLocation})`}
      />

      <Card>
        <CardContent className="p-5 sm:p-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitMutation.mutate();
            }}
            className="space-y-5"
          >
            <div className="space-y-2">
              <Label htmlFor="proof-qty">
                Delivered Quantity ({task.unit}) — Assigned: {task.quantity}
              </Label>
              <Input
                id="proof-qty"
                type="number"
                min={1}
                placeholder={String(task.quantity)}
                value={deliveredQty}
                onChange={(e) => setDeliveredQty(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label>Handover Photo Proof *</Label>
              <FileUploader
                value={photo}
                onChange={setPhoto}
                uploadProgress={progress}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="proof-notes">Delivery Notes *</Label>
              <Textarea
                id="proof-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Confirm seal condition, camp gate handover, or any partial delivery reason..."
              />
            </div>

            <div className="space-y-3 rounded-2xl border border-border bg-muted/40 p-4">
              <label className="flex items-start gap-2.5 text-sm">
                <input
                  type="checkbox"
                  checked={ackChecked}
                  onChange={(e) => setAckChecked(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded accent-lyra-teal"
                />
                <span>Recipient / camp warden acknowledged receipt at delivery site</span>
              </label>
              {ackChecked && (
                <div className="space-y-1.5">
                  <Label htmlFor="ack-name">Recipient / Camp Role Name</Label>
                  <Input
                    id="ack-name"
                    value={ackName}
                    onChange={(e) => setAckName(e.target.value)}
                    placeholder="e.g., Camp Supervisor — Gate B"
                  />
                </div>
              )}
            </div>

            <Button
              type="submit"
              variant="teal"
              className="w-full min-h-[46px]"
              disabled={submitMutation.isPending}
            >
              <CheckCircle2 className="h-4 w-4" />
              {submitMutation.isPending ? 'Submitting Proof...' : 'Submit Delivery Proof'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
