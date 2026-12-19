import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, Lock, Search } from 'lucide-react';
import { toast } from 'sonner';
import { PublicFooter, PublicHeader } from '@/components/layouts/PublicShell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { StatusBadge } from '@/components/common/StatusBadge';
import { services } from '@/services';
import type { PublicReportStatusSummary } from '@/services/contracts';
import { formatDateTime } from '@/utils/format';

export function TrackReportPage() {
  const [params] = useSearchParams();
  const [referenceCode, setReferenceCode] = useState(
    params.get('ref') || 'LYRA-NR-2026-101'
  );
  const [phoneLast4, setPhoneLast4] = useState('');
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState<PublicReportStatusSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [ackNote, setAckNote] = useState('');
  const [ackSubmitting, setAckSubmitting] = useState(false);
  const [ackDone, setAckDone] = useState<string | null>(null);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSummary(null);
    setAckDone(null);

    if (!referenceCode.trim() || phoneLast4.trim().length !== 4) {
      setError('Enter your reference code and the last 4 digits of the reporter phone number.');
      return;
    }

    setLoading(true);
    try {
      const res = await services.needReports.trackPublic(referenceCode, phoneLast4);
      setSummary(res);
    } catch (err) {
      setError(
        (err as { message?: string })?.message ||
          'No matching report found for those verification details.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleAcknowledge = async () => {
    if (!summary) return;
    setAckSubmitting(true);
    try {
      const res = await services.needReports.acknowledgePublicDelivery(
        summary.referenceCode,
        phoneLast4,
        ackNote
      );
      setAckDone(res.message);
      toast.success('Delivery acknowledgement recorded');
    } catch (err) {
      toast.error((err as { message?: string })?.message || 'Unable to record acknowledgement.');
    } finally {
      setAckSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <PublicHeader />
      <main className="mx-auto max-w-2xl space-y-6 px-4 pb-16 pt-28 sm:px-6">
        <div className="space-y-2">
          <Badge variant="teal">Privacy-Protected Lookup</Badge>
          <h1 className="font-editorial text-3xl font-semibold sm:text-4xl">
            Track Need Report & Confirm Delivery
          </h1>
          <p className="text-sm text-muted-foreground">
            Check verification and dispatch progress safely without exposing personal details.
          </p>
        </div>

        <Card className="shadow-elevated">
          <CardHeader>
            <CardTitle>Verify Your Report Reference</CardTitle>
            <CardDescription>
              Verification requires both the reference identifier and the last 4 digits of the
              submitted contact phone number.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={handleTrack} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="track-ref">Reference Code</Label>
                  <Input
                    id="track-ref"
                    value={referenceCode}
                    onChange={(e) => setReferenceCode(e.target.value)}
                    placeholder="LYRA-NR-2026-101"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="track-pin">Last 4 Phone Digits</Label>
                  <Input
                    id="track-pin"
                    maxLength={4}
                    value={phoneLast4}
                    onChange={(e) => setPhoneLast4(e.target.value.replace(/\D/g, ''))}
                    placeholder="e.g. 1223"
                  />
                </div>
              </div>
              {services.isMockMode && (
                <p className="rounded-xl bg-muted/50 px-3.5 py-2 text-xs text-muted-foreground">
                  Demo check hint: Reference <code>LYRA-NR-2026-101</code> with phone digits{' '}
                  <code>1223</code>.
                </p>
              )}
              <Button type="submit" variant="teal" disabled={loading} className="w-full sm:w-auto">
                <Search className="h-4 w-4" />
                {loading ? 'Checking...' : 'Check Report Status'}
              </Button>
            </form>

            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Lock className="h-3.5 w-3.5 text-lyra-emerald" />
              <span>Personal contact details are never displayed on public tracking lookups.</span>
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300"
              >
                {error}
              </p>
            )}
          </CardContent>
        </Card>

        {summary && (
          <Card className="border-lyra-emerald/40 shadow-card">
            <CardContent className="space-y-4 p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-sm font-bold text-lyra-emerald">
                  {summary.referenceCode}
                </span>
                <StatusBadge status={summary.status} />
              </div>
              <div className="grid gap-2 text-sm sm:grid-cols-2">
                <p>
                  <strong>Category:</strong> {summary.categoryName}
                </p>
                <p>
                  <strong>Sector:</strong> {summary.serviceAreaName}
                </p>
                <p className="text-xs text-muted-foreground">
                  Submitted: {formatDateTime(summary.submittedAt)}
                </p>
                <p className="text-xs text-muted-foreground">
                  Last Updated: {formatDateTime(summary.updatedAt)}
                </p>
              </div>
              <p className="rounded-xl bg-muted/50 p-3.5 text-sm leading-relaxed text-foreground">
                {summary.guidanceMessage}
              </p>

              {summary.canAcknowledgeDelivery && !ackDone && (
                <div className="space-y-3 border-t border-border pt-4">
                  <h3 className="font-display text-sm font-semibold">
                    Community Delivery Acknowledgement
                  </h3>
                  <Textarea
                    value={ackNote}
                    onChange={(e) => setAckNote(e.target.value)}
                    placeholder="Optional feedback confirming supplies received at camp..."
                    rows={2}
                  />
                  <Button
                    type="button"
                    variant="teal"
                    size="sm"
                    onClick={handleAcknowledge}
                    disabled={ackSubmitting}
                  >
                    {ackSubmitting ? 'Submitting...' : 'Confirm Supplies Received'}
                  </Button>
                </div>
              )}

              {ackDone && (
                <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{ackDone}</span>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </main>
      <PublicFooter />
    </div>
  );
}
