import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Lock,
  ShieldCheck,
  Workflow,
} from 'lucide-react';
import { LYRA_MEDIA } from '@/assets/mediaRegistry';
import { PublicFooter, PublicHeader } from '@/components/layouts/PublicShell';
import { ActivityTimeline, type TimelineStep } from '@/components/common/ActivityTimeline';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export function AboutPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <PublicHeader />
      <main className="mx-auto max-w-6xl space-y-12 px-4 pb-16 pt-28 sm:px-6">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <Badge variant="teal">Connecting Resources. Restoring Lives.</Badge>
            <h1 className="font-editorial text-4xl font-semibold leading-tight text-foreground sm:text-5xl">
              Humanity, intelligently connected.
            </h1>
            <p className="text-base leading-relaxed text-muted-foreground">
              LYRA is an intelligent humanitarian aid and resource coordination platform engineered
              for relief agencies, partner NGOs, field coordinators, volunteers, and disaster-affected
              communities—replacing fragmented spreadsheets with transparent, auditable logistics.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Button asChild variant="teal">
                <Link to="/report-need">
                  Report a Need
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link to="/how-it-works">View Operational Lifecycle</Link>
              </Button>
            </div>
          </div>
          <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-elevated lg:col-span-5">
            <img
              src={LYRA_MEDIA.fieldCoordination.src}
              alt={LYRA_MEDIA.fieldCoordination.alt}
              className="aspect-[16/10] w-full object-cover"
            />
            <p className="px-4 py-2.5 text-[11px] text-muted-foreground">
              {LYRA_MEDIA.fieldCoordination.caption}
            </p>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {[
            {
              icon: ShieldCheck,
              title: 'Verified Governance',
              desc: 'Partner organizations, field coordinators, and volunteers operate under role-based access control and immutable read-only audit logs.',
            },
            {
              icon: Workflow,
              title: 'Operational Precision',
              desc: 'From duplicate report review to last-mile delivery proof verification, every unit allocated is tracked against verified demand.',
            },
            {
              icon: Lock,
              title: 'Community Privacy',
              desc: 'Public report tracking protects personal phone numbers and never exposes sensitive recipient details.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.title} className="transition-shadow hover:shadow-elevated">
                <CardContent className="space-y-3 p-6">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-lyra-forest text-lyra-amber">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h2 className="font-display text-lg font-bold">{item.title}</h2>
                  <p className="text-sm leading-relaxed text-muted-foreground">{item.desc}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <Card className="border-amber-300/70 bg-amber-50/60 dark:border-amber-900 dark:bg-amber-950/20">
          <CardContent className="flex items-start gap-3.5 p-6">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-lyra-warning" />
            <div className="space-y-1">
              <h2 className="font-display text-base font-bold text-foreground">
                Important Humanitarian Scope Notice
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                LYRA coordinates humanitarian aid resources and logistics. It does not replace
                emergency dispatchers, fire/rescue, ambulance, or law enforcement services. In
                immediate danger, dial <strong>112</strong> (India) or your local emergency number.
              </p>
            </div>
          </CardContent>
        </Card>
      </main>
      <PublicFooter />
    </div>
  );
}

const FULL_WORKFLOW: TimelineStep[] = [
  {
    id: 'w1',
    title: '01. Community Submits Need Report',
    subtitle: 'Public 6-step form captures category, urgency, quantity, sector, and verification phone digits.',
    state: 'completed',
  },
  {
    id: 'w2',
    title: '02. Duplicate Detection & Administrator Review',
    subtitle: 'Overlapping reports are flagged for side-by-side human comparison without auto-deleting records.',
    state: 'completed',
  },
  {
    id: 'w3',
    title: '03. Coordinator Verification → Actionable Aid Need',
    subtitle: 'Verified reports become actionable Aid Needs visible inside the Command Center.',
    state: 'completed',
  },
  {
    id: 'w4',
    title: '04. Partner Resource Offers & Matching Workspace',
    subtitle: 'Coordinators review proximity and stock fit, then confirm concurrency-safe allocations.',
    state: 'current',
  },
  {
    id: 'w5',
    title: '05. Volunteer Dispatch & Handover Proof',
    subtitle: 'Assigned volunteers collect supplies, deliver to camps, and submit photo handover evidence.',
    state: 'upcoming',
  },
  {
    id: 'w6',
    title: '06. Coordinator Verification & Need Fulfillment',
    subtitle: 'Verified proofs update fulfilled demand, trigger notifications, and write immutable audit logs.',
    state: 'upcoming',
  },
];

export function HowItWorksPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <PublicHeader />
      <main className="mx-auto max-w-6xl space-y-10 px-4 pb-16 pt-28 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <Badge variant="teal">Operational Architecture</Badge>
            <h1 className="font-editorial text-4xl font-semibold sm:text-5xl">How LYRA Works</h1>
            <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              An auditable lifecycle linking affected communities, field coordinators, partner
              organizations, and volunteers from intake to verified handover.
            </p>
          </div>
          <Button asChild variant="teal">
            <Link to="/report-need">
              Report a Need
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          <Card className="p-6 sm:p-8 lg:col-span-7">
            <ActivityTimeline steps={FULL_WORKFLOW} />
          </Card>

          <div className="space-y-5 lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
              <img
                src={LYRA_MEDIA.resourceLogistics.src}
                alt={LYRA_MEDIA.resourceLogistics.alt}
                className="aspect-[16/10] w-full object-cover"
              />
              <p className="px-4 py-2.5 text-[11px] text-muted-foreground">
                {LYRA_MEDIA.resourceLogistics.caption}
              </p>
            </div>
            <div className="grid gap-3">
              {[
                'Supports partial fulfillment and phased replenishment.',
                'Graceful allocation cancellation releases reserved stock.',
                'Tracks expired offers, rejected reports, and failed dispatches.',
                'Full read-only audit trail across all 13 core data entities.',
              ].map((point) => (
                <Card key={point}>
                  <CardContent className="flex items-center gap-3 p-4 text-sm">
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-lyra-emerald" />
                    <span>{point}</span>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
