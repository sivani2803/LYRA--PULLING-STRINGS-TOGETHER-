import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  FileCheck2,
  GitCompareArrows,
  PackageCheck,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { LYRA_MEDIA } from '@/assets/mediaRegistry';
import { VolunteerDeliveryArtwork } from '@/components/common/EditorialIllustrations';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/utils/cn';

interface JourneyStep {
  num: string;
  title: string;
  subtitle: string;
  detail: string;
  actor: string;
  icon: typeof ClipboardList;
  visualType: 'intake' | 'coord-photo' | 'warehouse-photo' | 'allocation' | 'volunteer-art' | 'verified';
}

const JOURNEY_STEPS: JourneyStep[] = [
  {
    num: '01',
    title: 'A community reports a need',
    subtitle: 'Immediate no-login humanitarian intake',
    detail:
      'Affected residents or shelter volunteers log category, urgency, household count, and camp landmark via an accessible 6-step form—receiving a private reference ID.',
    actor: 'Community Member / Camp Volunteer',
    icon: ClipboardList,
    visualType: 'intake',
  },
  {
    num: '02',
    title: 'A coordinator verifies the request',
    subtitle: 'Human triage & duplicate protection',
    detail:
      'Field coordinators cross-check location severity and overlapping shelter submissions. Verified reports immediately publish as actionable Aid Needs.',
    actor: 'Field Coordinator',
    icon: ShieldCheck,
    visualType: 'coord-photo',
  },
  {
    num: '03',
    title: 'Available resources are identified',
    subtitle: 'Matching demand with verified partner stock',
    detail:
      'LYRA evaluates verified NGO warehouses by category alignment, sector proximity, perishable expiry dates, and unreserved stock availability.',
    actor: 'Partner Stock & Matching Engine',
    icon: GitCompareArrows,
    visualType: 'warehouse-photo',
  },
  {
    num: '04',
    title: 'An allocation is created',
    subtitle: 'Concurrency-safe backend stock reservation',
    detail:
      'Confirming an allocation transactionally locks the exact units required—preventing double-booking while supporting partial fulfillment across multiple hubs.',
    actor: 'Coordinator Approval',
    icon: PackageCheck,
    visualType: 'allocation',
  },
  {
    num: '05',
    title: 'A volunteer delivers the resources',
    subtitle: 'Last-mile field dispatch & transit updates',
    detail:
      'Assigned volunteers view pickup depot and camp coordinates on mobile, update pickup and transit state, and hand over supplies directly to camp wardens.',
    actor: 'Field Volunteer',
    icon: Truck,
    visualType: 'volunteer-art',
  },
  {
    num: '06',
    title: 'Delivery is verified',
    subtitle: 'Handover photo proof & immutable audit trail',
    detail:
      'Volunteers upload photo evidence and camp acknowledgement. Coordinator verification marks the Aid Need fulfilled and closes the audit ledger.',
    actor: 'Coordinator & Community Ack',
    icon: FileCheck2,
    visualType: 'verified',
  },
];

function JourneyVisualStage({ step }: { step: JourneyStep }) {
  if (step.visualType === 'coord-photo') {
    return (
      <div className="relative h-full w-full overflow-hidden rounded-2xl">
        <img
          src={LYRA_MEDIA.fieldCoordination.src}
          width={LYRA_MEDIA.fieldCoordination.width}
          height={LYRA_MEDIA.fieldCoordination.height}
          alt={LYRA_MEDIA.fieldCoordination.alt}
          loading="lazy"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-lyra-midnight/90 via-lyra-midnight/30 to-transparent" />
        <div className="absolute inset-x-5 bottom-5 space-y-2 text-white">
          <Badge variant="amber">Step 02 • Verification Desk</Badge>
          <p className="font-display text-lg font-semibold">
            Wayanad Control Desk validates LYRA-NR-2026-101
          </p>
          <p className="text-xs text-lyra-sand">
            {LYRA_MEDIA.fieldCoordination.caption}
          </p>
        </div>
      </div>
    );
  }

  if (step.visualType === 'warehouse-photo') {
    return (
      <div className="relative h-full w-full overflow-hidden rounded-2xl">
        <img
          src={LYRA_MEDIA.resourceLogistics.src}
          width={LYRA_MEDIA.resourceLogistics.width}
          height={LYRA_MEDIA.resourceLogistics.height}
          alt={LYRA_MEDIA.resourceLogistics.alt}
          loading="lazy"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-lyra-midnight/90 via-lyra-midnight/25 to-transparent" />
        <div className="absolute inset-x-5 bottom-5 space-y-2 text-white">
          <Badge variant="teal">Step 03 • Resource Staging</Badge>
          <p className="font-display text-lg font-semibold">
            Match Score 96% — Kozhikode Central Hub (1,500L avail.)
          </p>
          <p className="text-xs text-lyra-sand">
            {LYRA_MEDIA.resourceLogistics.caption}
          </p>
        </div>
      </div>
    );
  }

  if (step.visualType === 'volunteer-art') {
    return (
      <div className="relative h-full w-full overflow-hidden rounded-2xl bg-[#EAE1D1]">
        <VolunteerDeliveryArtwork className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-lyra-midnight/85 via-transparent to-transparent" />
        <div className="absolute inset-x-5 bottom-5 space-y-1.5 text-white">
          <Badge variant="amber">Step 05 • Last-Mile Dispatch</Badge>
          <p className="font-display text-lg font-semibold">
            LYRA-DT-2026-402 • En Route to Meppadi Relief Camp
          </p>
          <p className="text-xs text-lyra-sand">
            Illustrative vector scene — volunteer transit & camp handover.
          </p>
        </div>
      </div>
    );
  }

  if (step.visualType === 'intake') {
    return (
      <div className="flex h-full flex-col justify-between rounded-2xl bg-gradient-to-br from-lyra-forest to-lyra-midnight p-6 text-lyra-ivory sm:p-8">
        <div className="flex items-center justify-between">
          <Badge variant="amber">Step 01 • Community Report</Badge>
          <span className="font-mono text-xs text-lyra-sage">PUBLIC / NO LOGIN</span>
        </div>
        <div className="my-4 space-y-3 rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur">
          <div className="flex items-center justify-between text-xs">
            <span className="font-mono text-lyra-amber">LYRA-NR-2026-101</span>
            <span className="rounded bg-red-500/25 px-2 py-0.5 font-semibold text-red-200">
              P1 CRITICAL
            </span>
          </div>
          <p className="font-display text-lg font-semibold">
            Clean drinking water shortage at Meppadi Relief Camp
          </p>
          <div className="grid grid-cols-2 gap-3 pt-2 text-xs text-lyra-sage">
            <div>
              <p className="text-[10px] uppercase">Category</p>
              <p className="font-semibold text-white">Drinking Water (1,500L)</p>
            </div>
            <div>
              <p className="text-[10px] uppercase">Impact</p>
              <p className="font-semibold text-white">78 Households • Wayanad</p>
            </div>
          </div>
        </div>
        <p className="text-xs text-lyra-sage">
          Demonstration record — reporter phone remains masked in all public status lookups.
        </p>
      </div>
    );
  }

  if (step.visualType === 'allocation') {
    return (
      <div className="flex h-full flex-col justify-between rounded-2xl bg-gradient-to-br from-[#101C24] via-[#12372A] to-[#16493A] p-6 text-lyra-ivory sm:p-8">
        <div className="flex items-center justify-between">
          <Badge variant="teal">Step 04 • Transactional Reservation</Badge>
          <span className="font-mono text-xs text-lyra-sage">OPTIMISTIC LOCK</span>
        </div>
        <div className="space-y-4 rounded-2xl border border-white/15 bg-white/10 p-5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs text-lyra-amber">LYRA-AL-2026-302</span>
            <span className="text-xs font-semibold text-emerald-300">CONFIRMED</span>
          </div>
          <p className="text-sm font-medium text-white">
            400 litres reserved from Seva Humanitarian Foundation
          </p>
          <div className="grid grid-cols-3 gap-2 rounded-xl bg-black/25 p-3 text-center text-xs tabular-nums">
            <div>
              <p className="text-[10px] text-lyra-sage">Offer Total</p>
              <p className="font-bold text-white">2,500L</p>
            </div>
            <div>
              <p className="text-[10px] text-lyra-amber">Reserved</p>
              <p className="font-bold text-lyra-amber">1,000L</p>
            </div>
            <div>
              <p className="text-[10px] text-emerald-300">Available</p>
              <p className="font-bold text-emerald-300">1,500L</p>
            </div>
          </div>
        </div>
        <p className="text-xs text-lyra-sage">
          Cancellation automatically releases reserved quantities back into available partner stock.
        </p>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col justify-between rounded-2xl bg-gradient-to-br from-lyra-forest to-[#0D271E] p-6 text-lyra-ivory sm:p-8">
      <div className="flex items-center justify-between">
        <Badge variant="amber">Step 06 • Verified Accountability</Badge>
        <CheckCircle2 className="h-5 w-5 text-lyra-amber" />
      </div>
      <div className="space-y-3 rounded-2xl border border-emerald-400/25 bg-emerald-950/50 p-5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-mono text-emerald-300">PROOF #PRF-1 • VERIFIED</span>
          <span className="text-lyra-sand">17 Dec 2026</span>
        </div>
        <p className="font-display text-lg font-semibold text-white">
          600L Handover Confirmed at Meppadi Gate B
        </p>
        <p className="text-xs text-lyra-sage">
          Photo proof inspected by Vikramaditya Menon • Camp Warden acknowledgement signed • Immutable
          Audit Event #AUD-4 recorded.
        </p>
      </div>
      <p className="text-xs text-lyra-sage">
        Affected community members can confirm receipt directly via Track Report.
      </p>
    </div>
  );
}

export function LandingJourney() {
  const [activeIndex, setActiveIndex] = useState(0);
  const stepRefs = useRef<Array<HTMLDivElement | null>>([]);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const observers: IntersectionObserver[] = [];

    stepRefs.current.forEach((el, idx) => {
      if (!el) return;
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActiveIndex(idx);
            }
          });
        },
        { rootMargin: '-38% 0px -45% 0px', threshold: 0.1 }
      );
      observer.observe(el);
      observers.push(observer);
    });

    return () => observers.forEach((o) => o.disconnect());
  }, []);

  const currentStep = JOURNEY_STEPS[activeIndex];
  const progressPercent = ((activeIndex + 1) / JOURNEY_STEPS.length) * 100;

  return (
    <section id="journey" className="bg-background py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-14 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-lyra-emerald">
              End-to-End Humanitarian Lifecycle
            </p>
            <h2 className="font-editorial text-3xl font-semibold leading-tight text-foreground sm:text-4xl lg:text-[42px]">
              From an urgent call for help to verified proof of delivery.
            </h2>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link to="/how-it-works">
              View Full Workflow Guide
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>

        <div className="grid items-start gap-10 lg:grid-cols-12">
          {/* Scrolling Narrative Column */}
          <div className="space-y-4 lg:col-span-6">
            {JOURNEY_STEPS.map((step, idx) => {
              const Icon = step.icon;
              const isActive = idx === activeIndex;
              return (
                <div
                  key={step.num}
                  ref={(el) => {
                    stepRefs.current[idx] = el;
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={cn(
                      'w-full rounded-2xl border p-5 text-left transition-all duration-200 sm:p-6',
                      isActive
                        ? 'border-lyra-emerald bg-card shadow-elevated ring-1 ring-lyra-emerald/30'
                        : 'border-border/80 bg-card/50 opacity-80 hover:opacity-100 hover:border-border'
                    )}
                  >
                    <div className="flex items-start gap-4">
                      <div
                        className={cn(
                          'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl font-mono text-sm font-bold transition-colors',
                          isActive
                            ? 'bg-lyra-forest text-lyra-amber'
                            : 'bg-muted text-muted-foreground'
                        )}
                      >
                        {step.num}
                      </div>
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-lyra-emerald">
                            {step.actor}
                          </span>
                          <Icon className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                        </div>
                        <h3 className="font-display text-lg font-bold text-foreground">
                          {step.title}
                        </h3>
                        <p className="text-xs font-medium text-muted-foreground">{step.subtitle}</p>
                        <p className="pt-1 text-sm leading-relaxed text-muted-foreground">
                          {step.detail}
                        </p>
                      </div>
                    </div>

                    {/* Mobile Inline Preview */}
                    {isActive && (
                      <div className="mt-4 h-[260px] lg:hidden">
                        <JourneyVisualStage step={step} />
                      </div>
                    )}
                  </button>
                </div>
              );
            })}
          </div>

          {/* Sticky Desktop Visual Stage */}
          <div className="hidden lg:sticky lg:top-24 lg:col-span-6 lg:block">
            <div className="space-y-4 rounded-3xl border border-border bg-card p-4 shadow-editorial">
              <div className="flex items-center justify-between px-2 pt-1">
                <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                  <span className="inline-block h-2 w-2 rounded-full bg-lyra-emerald animate-pulse-soft" />
                  <span>
                    Stage {currentStep.num} of 06 — {currentStep.title}
                  </span>
                </div>
                <span className="font-mono text-xs text-muted-foreground tabular-nums">
                  {Math.round(progressPercent)}%
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                <motion.div
                  className="h-full bg-lyra-emerald"
                  animate={{ width: `${progressPercent}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>

              <div className="h-[430px] overflow-hidden rounded-2xl">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentStep.num}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.24 }}
                    className="h-full w-full"
                  >
                    <JourneyVisualStage step={currentStep} />
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
