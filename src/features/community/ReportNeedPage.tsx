import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Lock,
  Shield,
} from 'lucide-react';
import { toast } from 'sonner';
import { PublicFooter, PublicHeader } from '@/components/layouts/PublicShell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { services } from '@/services';
import type { NeedReport, UrgencyLevel } from '@/types/domain';
import { IntegrationUnavailableError } from '@/types/dto';
import { cn } from '@/utils/cn';

const STEPS = [
  'Category',
  'Need Details',
  'Quantity & Urgency',
  'Affected Location',
  'Contact Info',
  'Review & Submit',
];

export function ReportNeedPage() {
  const [searchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || '';

  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submittedReport, setSubmittedReport] = useState<NeedReport | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const [categoryId, setCategoryId] = useState(initialCategory);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [requestedQuantity, setRequestedQuantity] = useState('100');
  const [unit, setUnit] = useState('packs');
  const [urgency, setUrgency] = useState<UrgencyLevel>('HIGH');
  const [serviceAreaId, setServiceAreaId] = useState('');
  const [locationDescription, setLocationDescription] = useState('');
  const [householdCount, setHouseholdCount] = useState('25');
  const [reporterName, setReporterName] = useState('');
  const [reporterPhone, setReporterPhone] = useState('');
  const [reporterEmail, setReporterEmail] = useState('');
  const [privacyAccepted, setPrivacyAccepted] = useState(false);

  const { data: categories = [] } = useQuery({
    queryKey: ['public-categories'],
    queryFn: () => services.categories.list(),
  });

  const { data: serviceAreas = [] } = useQuery({
    queryKey: ['public-service-areas'],
    queryFn: () => services.serviceAreas.list(),
  });

  const selectedCategory = categories.find((c) => c.id === categoryId);
  const selectedArea = serviceAreas.find((a) => a.id === serviceAreaId);

  useEffect(() => {
    if (selectedCategory) {
      setUnit(selectedCategory.defaultUnit);
    }
  }, [selectedCategory]);

  const validateCurrentStep = (): boolean => {
    if (step === 0 && !categoryId) {
      toast.error('Please select a resource category.');
      return false;
    }
    if (step === 1 && (title.trim().length < 5 || description.trim().length < 10)) {
      toast.error('Please enter a clear title and description of the need.');
      return false;
    }
    if (step === 2 && (Number(requestedQuantity) <= 0 || Number.isNaN(Number(requestedQuantity)))) {
      toast.error('Quantity must be greater than zero.');
      return false;
    }
    if (step === 3 && (!serviceAreaId || locationDescription.trim().length < 5)) {
      toast.error('Please select a service area and describe the shelter/location.');
      return false;
    }
    if (step === 4) {
      if (reporterName.trim().length < 2 || reporterPhone.trim().length < 8) {
        toast.error('Please enter a valid contact name and phone number.');
        return false;
      }
      if (!privacyAccepted) {
        toast.error('Please acknowledge the privacy and emergency scope notice.');
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (!validateCurrentStep()) return;
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    setSubmitError(null);
    try {
      const report = await services.needReports.submitPublic({
        categoryId,
        title: title.trim(),
        description: description.trim(),
        requestedQuantity: Number(requestedQuantity),
        unit: unit.trim() || selectedCategory?.defaultUnit || 'units',
        urgency,
        serviceAreaId,
        locationDescription: locationDescription.trim(),
        reporterName: reporterName.trim(),
        reporterPhone: reporterPhone.trim(),
        reporterEmail: reporterEmail.trim() || undefined,
        householdCount: Number(householdCount) || undefined,
      });
      setSubmittedReport(report);
      toast.success(`Need report submitted (${report.referenceCode})`);
    } catch (err) {
      const msg =
        err instanceof IntegrationUnavailableError
          ? err.message
          : 'Unable to submit need report right now.';
      setSubmitError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <PublicHeader />
      <main className="mx-auto max-w-4xl px-4 pb-16 pt-28 sm:px-6">
        <div className="mb-6 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="teal">No Login Required</Badge>
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
              <Lock className="h-3.5 w-3.5 text-lyra-emerald" />
              Contact information stays private
            </span>
          </div>
          <h1 className="font-editorial text-3xl font-semibold sm:text-4xl">
            Community Humanitarian Need Intake
          </h1>
          <p className="text-sm text-muted-foreground">
            Submit essential supply requirements directly to verified LYRA field coordinators.
          </p>
        </div>

        <div className="mb-6 rounded-2xl border border-amber-300/70 bg-amber-50/75 p-4 text-xs text-amber-950 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-lyra-warning" />
            <p className="leading-relaxed">
              <strong>Emergency Notice:</strong> LYRA is a humanitarian aid coordination platform
              and is <strong>not a replacement for emergency rescue services</strong>. If anyone
              faces immediate danger or life-threatening medical emergency, dial{' '}
              <strong>112</strong> immediately.
            </p>
          </div>
        </div>

        {submittedReport ? (
          <Card className="border-emerald-300/70 shadow-elevated dark:border-emerald-900">
            <CardContent className="space-y-6 p-6 sm:p-8">
              <div className="flex items-center gap-3.5 text-lyra-emerald">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/12">
                  <CheckCircle2 className="h-7 w-7" />
                </div>
                <div>
                  <h2 className="font-display text-2xl font-bold text-foreground">
                    Need Report Submitted
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Queued for field coordinator verification.
                  </p>
                </div>
              </div>

              <div className="grid gap-3 rounded-2xl border border-border bg-muted/40 p-5 text-sm sm:grid-cols-2">
                <div>
                  <p className="text-xs text-muted-foreground">Reference Code</p>
                  <p className="mt-0.5 font-mono text-base font-bold text-lyra-emerald">
                    {submittedReport.referenceCode}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Current Status</p>
                  <p className="mt-0.5 font-semibold">
                    {submittedReport.status.replace(/_/g, ' ')}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Category</p>
                  <p className="mt-0.5 font-medium">{submittedReport.categoryName}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Relief Sector</p>
                  <p className="mt-0.5 font-medium">{submittedReport.serviceAreaName}</p>
                </div>
              </div>

              <p className="text-xs leading-relaxed text-muted-foreground">
                Save your reference code and the last 4 digits of your phone number to check
                verification status or confirm delivery later.
              </p>

              <div className="flex flex-wrap gap-3">
                <Button asChild variant="teal">
                  <Link to={`/track-report?ref=${submittedReport.referenceCode}`}>
                    Track Report Status
                  </Link>
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setSubmittedReport(null);
                    setStep(0);
                    setTitle('');
                    setDescription('');
                  }}
                >
                  Submit Another Report
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card className="shadow-elevated">
            <CardHeader className="border-b border-border/70 pb-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle>Report a Humanitarian Need</CardTitle>
                <span className="font-mono text-xs font-semibold text-lyra-emerald">
                  Step 0{step + 1} / 0{STEPS.length} — {STEPS[step]}
                </span>
              </div>
              <Progress value={((step + 1) / STEPS.length) * 100} className="mt-3" />

              <div className="mt-3 hidden grid-cols-6 gap-1.5 sm:grid">
                {STEPS.map((label, idx) => (
                  <button
                    key={label}
                    type="button"
                    disabled={idx > step}
                    onClick={() => idx <= step && setStep(idx)}
                    className={cn(
                      'rounded-lg px-2 py-1 text-left text-[11px] font-medium transition-colors',
                      idx === step
                        ? 'bg-lyra-forest text-lyra-ivory'
                        : idx < step
                          ? 'bg-lyra-emerald/15 text-lyra-emerald'
                          : 'bg-muted/50 text-muted-foreground opacity-60'
                    )}
                  >
                    {idx + 1}. {label}
                  </button>
                ))}
              </div>
            </CardHeader>

            <CardContent className="space-y-6 pt-6">
              {step === 0 && (
                <div className="space-y-3">
                  <Label>Select Resource Category *</Label>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {categories
                      .filter((c) => c.active)
                      .map((cat) => (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => {
                            setCategoryId(cat.id);
                            setUnit(cat.defaultUnit);
                          }}
                          className={cn(
                            'rounded-2xl border p-4 text-left transition-all',
                            categoryId === cat.id
                              ? 'border-lyra-emerald bg-emerald-50/70 ring-2 ring-lyra-emerald/30 dark:bg-emerald-950/35'
                              : 'border-border hover:border-lyra-emerald/40 hover:bg-muted/50'
                          )}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="font-display text-sm font-bold">{cat.name}</p>
                            <span className="font-mono text-[10px] text-muted-foreground">
                              {cat.defaultUnit}
                            </span>
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                            {cat.description}
                          </p>
                        </button>
                      ))}
                  </div>
                </div>
              )}

              {step === 1 && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="need-title">Need Summary Title *</Label>
                    <Input
                      id="need-title"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g., Drinking water required at Meppadi school shelter"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="need-desc">Detailed Description *</Label>
                    <Textarea
                      id="need-desc"
                      rows={4}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Describe specific items, medical needs, road access conditions, or vulnerable groups..."
                    />
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="need-qty">Estimated Quantity Needed *</Label>
                    <Input
                      id="need-qty"
                      type="number"
                      min={1}
                      value={requestedQuantity}
                      onChange={(e) => setRequestedQuantity(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="need-unit">Unit *</Label>
                    <Input
                      id="need-unit"
                      value={unit}
                      onChange={(e) => setUnit(e.target.value)}
                      placeholder="packs, litres, kits..."
                    />
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <Label>Urgency Level *</Label>
                    <Select
                      value={urgency}
                      onValueChange={(v) => setUrgency(v as UrgencyLevel)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="CRITICAL">
                          Critical — Immediate life/health impact
                        </SelectItem>
                        <SelectItem value="HIGH">High — Urgent within 24 hours</SelectItem>
                        <SelectItem value="MEDIUM">Medium — Needed within 48–72 hours</SelectItem>
                        <SelectItem value="LOW">Low — Stabilization / replenishment</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Affected District / Service Area *</Label>
                    <Select value={serviceAreaId} onValueChange={setServiceAreaId}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select relief sector" />
                      </SelectTrigger>
                      <SelectContent>
                        {serviceAreas.map((area) => (
                          <SelectItem key={area.id} value={area.id}>
                            {area.name} ({area.district}, {area.state})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="need-loc">Exact Shelter / Camp / Landmark *</Label>
                    <Input
                      id="need-loc"
                      value={locationDescription}
                      onChange={(e) => setLocationDescription(e.target.value)}
                      placeholder="e.g., Govt. High School Relief Camp, Block B"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="need-hh">Approximate Households Affected</Label>
                    <Input
                      id="need-hh"
                      type="number"
                      min={1}
                      value={householdCount}
                      onChange={(e) => setHouseholdCount(e.target.value)}
                    />
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="rep-name">Contact Person Name *</Label>
                      <Input
                        id="rep-name"
                        value={reporterName}
                        onChange={(e) => setReporterName(e.target.value)}
                        placeholder="Full name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="rep-phone">Mobile Phone Number *</Label>
                      <Input
                        id="rep-phone"
                        value={reporterPhone}
                        onChange={(e) => setReporterPhone(e.target.value)}
                        placeholder="+91-98XXXXXXXX"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="rep-email">Email (Optional)</Label>
                    <Input
                      id="rep-email"
                      type="email"
                      value={reporterEmail}
                      onChange={(e) => setReporterEmail(e.target.value)}
                      placeholder="Optional email for updates"
                    />
                  </div>
                  <label className="flex items-start gap-2.5 rounded-2xl border border-border bg-muted/40 p-4 text-xs leading-relaxed text-muted-foreground">
                    <input
                      type="checkbox"
                      checked={privacyAccepted}
                      onChange={(e) => setPrivacyAccepted(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded accent-lyra-emerald"
                    />
                    <span>
                      <Shield className="mr-1 inline h-3.5 w-3.5 text-lyra-emerald" />
                      I consent to sharing this location and contact information with verified
                      LYRA coordinators solely for humanitarian relief coordination.
                    </span>
                  </label>
                </div>
              )}

              {step === 5 && (
                <div className="space-y-4">
                  <div className="space-y-2.5 rounded-2xl border border-border bg-muted/40 p-5 text-sm">
                    <p>
                      <strong>Category:</strong> {selectedCategory?.name}
                    </p>
                    <p>
                      <strong>Title:</strong> {title}
                    </p>
                    <p>
                      <strong>Description:</strong> {description}
                    </p>
                    <p>
                      <strong>Quantity & Urgency:</strong> {requestedQuantity} {unit} ({urgency})
                    </p>
                    <p>
                      <strong>Location:</strong> {selectedArea?.name} — {locationDescription}
                    </p>
                    <p>
                      <strong>Contact:</strong> {reporterName} ({reporterPhone})
                    </p>
                  </div>
                  {submitError && (
                    <p className="text-xs font-medium text-lyra-critical" role="alert">
                      {submitError}
                    </p>
                  )}
                </div>
              )}

              <div className="flex items-center justify-between border-t border-border pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setStep((s) => Math.max(0, s - 1))}
                  disabled={step === 0 || submitting}
                >
                  <ChevronLeft className="h-4 w-4" />
                  Back
                </Button>
                {step < STEPS.length - 1 ? (
                  <Button type="button" variant="teal" onClick={handleNext}>
                    Continue
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="teal"
                    onClick={handleSubmit}
                    disabled={submitting}
                  >
                    {submitting ? 'Submitting...' : 'Submit Need Report'}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </main>
      <PublicFooter />
    </div>
  );
}
