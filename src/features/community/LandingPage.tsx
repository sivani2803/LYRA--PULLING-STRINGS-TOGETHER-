import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  Activity,
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  ChevronDown,
  Clock,
  CopyCheck,
  FileCheck2,
  Lock,
  ShieldCheck,
  Truck,
  Users,
} from 'lucide-react';
import { LYRA_MEDIA } from '@/assets/mediaRegistry';
import {
  CategoryIllustration,
  HumanityTogetherArtwork,
} from '@/components/common/EditorialIllustrations';
import { ConstellationDivider, TopographicBackdrop } from '@/components/common/HumanitarianIcons';
import { PublicFooter, PublicHeader } from '@/components/layouts/PublicShell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { LandingEcosystem } from './components/LandingEcosystem';
import { LandingGeoPreview } from './components/LandingGeoPreview';
import { LandingJourney } from './components/LandingJourney';
import { LandingRoleShowcase } from './components/LandingRoleShowcase';
import { services } from '@/services';
import { formatNumber } from '@/utils/format';
import { cn } from '@/utils/cn';

const CHALLENGE_PILLARS = [
  {
    code: '01',
    title: 'Fragmented coordination across responders',
    desc: 'Disparate spreadsheets, WhatsApp threads, and unlinked NGO inventories create blind spots between warehouses and relief camps.',
  },
  {
    code: '02',
    title: 'Delayed triage when urgency spikes',
    desc: 'Structured intake turns unstructured pleas into verified, prioritized Aid Needs categorized by severity and household impact.',
  },
  {
    code: '03',
    title: 'Duplicated requests from neighboring camps',
    desc: 'Proximity-aware duplicate flagging brings overlapping reports to human review so multiple convoys are not dispatched to one block while another waits.',
  },
  {
    code: '04',
    title: 'Uneven distribution & perishable expiry loss',
    desc: 'Real-time visibility into regional demand gaps and medical/food expiry dates ensures critical stock moves before spoilage.',
  },
];

const RESOURCE_CATEGORIES: Array<{
  id: string;
  code: 'WATER' | 'FOOD' | 'MEDICAL' | 'SHELTER' | 'CLOTHING' | 'HYGIENE';
  name: string;
  unit: string;
  tagline: string;
  desc: string;
  featured?: boolean;
}> = [
  {
    id: 'cat-water',
    code: 'WATER',
    name: 'Drinking Water',
    unit: 'litres',
    tagline: 'Potable Hydration',
    desc: 'Sealed 20-litre cans, chlorine purification tablets, and emergency community water staging.',
    featured: true,
  },
  {
    id: 'cat-food',
    code: 'FOOD',
    name: 'Food Supplies',
    unit: 'packs',
    tagline: 'Family Nutrition',
    desc: '7-day fortified dry ration kits, grain staples, ready-to-eat meals, and infant nutrition.',
    featured: true,
  },
  {
    id: 'cat-medical',
    code: 'MEDICAL',
    name: 'Medical Supplies',
    unit: 'kits',
    tagline: 'Clinical Triage',
    desc: 'First-aid trauma kits, oral rehydration salts, wound dressings, and expiry-tracked medicines.',
  },
  {
    id: 'cat-shelter',
    code: 'SHELTER',
    name: 'Emergency Shelter',
    unit: 'units',
    tagline: 'Weather Protection',
    desc: 'Reinforced HDPE waterproof tarpaulins, family relief tents, sleeping mats, and solar lanterns.',
  },
  {
    id: 'cat-clothing',
    code: 'CLOTHING',
    name: 'Clothing & Blankets',
    unit: 'sets',
    tagline: 'Thermal Warmth',
    desc: 'Wool-blend thermal blankets, rain ponchos, and clean seasonal clothing bundles.',
  },
  {
    id: 'cat-hygiene',
    code: 'HYGIENE',
    name: 'Hygiene Essentials',
    unit: 'kits',
    tagline: 'Dignity & Sanitation',
    desc: 'Family sanitation kits, soaps, disinfectants, and menstrual hygiene packs for relief shelters.',
  },
];

const TRUST_PILLARS = [
  {
    id: 'verify',
    title: 'Verified Aid Requests',
    tag: 'Human Triage',
    desc: 'Every public report passes coordinator verification before becoming an actionable Aid Need.',
    icon: ShieldCheck,
  },
  {
    id: 'duplicate',
    title: 'Duplicate Review',
    tag: 'No Auto-Delete',
    desc: 'Suspected overlaps are compared side by side by administrators while preserving complete history.',
    icon: CopyCheck,
  },
  {
    id: 'allocation',
    title: 'Allocation Tracking',
    tag: 'Stock Integrity',
    desc: 'Backend-managed reservations protect partner inventory against double-booking or negative balances.',
    icon: Activity,
  },
  {
    id: 'proof',
    title: 'Delivery Proof',
    tag: 'Last-Mile Evidence',
    desc: 'Volunteers attach handover photos and camp warden acknowledgements before coordinators mark fulfillment.',
    icon: FileCheck2,
  },
  {
    id: 'audit',
    title: 'Immutable Audit Trails',
    tag: '13 Entities Logged',
    desc: 'Read-only system logs capture who verified, allocated, cancelled, or signed off on every action.',
    icon: Lock,
  },
  {
    id: 'rbac',
    title: 'Role-Based Authorization',
    tag: 'Spring Security Ready',
    desc: 'Strict server-enforced access boundaries separate community intake, NGOs, coordinators, volunteers, and admins.',
    icon: Users,
  },
];

const FAQS = [
  {
    q: 'Is LYRA a replacement for emergency rescue numbers like 112?',
    a: 'No. LYRA coordinates humanitarian relief supplies and logistics. For immediate life-threatening emergencies, evacuation, or medical rescue, always dial 112 (India) or your local emergency services.',
  },
  {
    q: 'Do affected community members need an account to report a need?',
    a: 'No. Affected communities can submit a need report directly without signing in and can check status safely using their reference code and the last 4 digits of the reporter phone number.',
  },
  {
    q: 'Does AI automatically approve allocations or verify deliveries?',
    a: 'Never. The LYRA AI Assistant provides advisory summaries only. All allocations, cancellations, duplicate resolutions, and delivery verifications require authorized human action.',
  },
  {
    q: 'Are the figures on this public page live real-world emergency counts?',
    a: 'When running in Demonstration Mode, all metrics, map coordinates, and reports come from LYRA’s interconnected in-browser demonstration dataset and are labeled accordingly.',
  },
];

function AnimatedNumber({ target, suffix = '' }: { target: number; suffix?: string }) {
  const [val, setVal] = useState(target);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || target === 0) {
      setVal(target);
      return;
    }
    let frame = 0;
    const totalFrames = 24;
    const timer = window.setInterval(() => {
      frame += 1;
      const t = Math.min(1, frame / totalFrames);
      const eased = 1 - Math.pow(1 - t, 3);
      setVal(Math.round(target * eased));
      if (frame >= totalFrames) window.clearInterval(timer);
    }, 20);
    return () => window.clearInterval(timer);
  }, [target]);

  return (
    <span className="tabular-nums">
      {formatNumber(val)}
      {suffix}
    </span>
  );
}

export function LandingPage() {
  const [activeSection, setActiveSection] = useState('hero');
  const [selectedMetricKey, setSelectedMetricKey] = useState<string>('communities');
  const [activeTrustId, setActiveTrustId] = useState<string>('verify');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Derive demonstration impact metrics directly from the existing dataset services
  const areasQ = useQuery({ queryKey: ['landing-areas'], queryFn: () => services.serviceAreas.list() });
  const offersQ = useQuery({ queryKey: ['landing-offers'], queryFn: () => services.resourceOffers.list() });
  const orgsQ = useQuery({ queryKey: ['landing-orgs'], queryFn: () => services.organizations.list() });
  const dispatchesQ = useQuery({ queryKey: ['landing-dispatches'], queryFn: () => services.dispatchTasks.list() });
  const needsQ = useQuery({ queryKey: ['landing-needs'], queryFn: () => services.aidNeeds.list() });

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const ids = ['hero', 'mission', 'impact', 'ecosystem', 'journey'];
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.target.id) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, []);

  const metrics = useMemo(() => {
    const areas = areasQ.data || [];
    const offers = offersQ.data || [];
    const orgs = orgsQ.data || [];
    const dispatches = dispatchesQ.data || [];
    const needs = needsQ.data || [];

    const totalUnitsCoordinated = offers.reduce((s, o) => s + o.totalQuantity, 0);
    const verifiedDeliveries = dispatches.filter((d) => d.status === 'VERIFIED').length;
    const verifiedOrgs = orgs.filter((o) => o.verificationStatus === 'VERIFIED').length;
    const totalAffectedEstimate = areas.reduce((s, a) => s + a.affectedPopulationEstimate, 0);
    const fulfilledUnits = needs.reduce((s, n) => s + n.quantityFulfilled, 0);

    return {
      areasCount: areas.length || 6,
      totalAffectedEstimate,
      totalUnitsCoordinated: totalUnitsCoordinated || 4200,
      orgsCount: orgs.length || 4,
      verifiedOrgs: verifiedOrgs || 2,
      verifiedDeliveries: verifiedDeliveries || 2,
      totalDispatches: dispatches.length || 4,
      fulfilledUnits,
      areas,
      offers,
    };
  }, [areasQ.data, offersQ.data, orgsQ.data, dispatchesQ.data, needsQ.data]);

  const impactItems = [
    {
      key: 'communities',
      label: 'Communities Supported',
      value: metrics.areasCount,
      suffix: ' sectors',
      detail: `${formatNumber(metrics.totalAffectedEstimate)} residents covered across demonstration relief sectors`,
      icon: Users,
    },
    {
      key: 'resources',
      label: 'Resources Coordinated',
      value: metrics.totalUnitsCoordinated,
      suffix: ' units',
      detail: 'Water, dry rations, trauma kits, shelter tarpaulins & hygiene supplies tracked',
      icon: Activity,
    },
    {
      key: 'partners',
      label: 'Partner Organizations',
      value: metrics.orgsCount,
      suffix: ' NGOs',
      detail: `${metrics.verifiedOrgs} verified active hubs and onboarding collectives in directory`,
      icon: Building2,
    },
    {
      key: 'deliveries',
      label: 'Deliveries Completed',
      value: metrics.verifiedDeliveries,
      suffix: ` / ${metrics.totalDispatches}`,
      detail: `${formatNumber(metrics.fulfilledUnits)} units confirmed via volunteer handover & coordinator proof`,
      icon: Truck,
    },
  ];

  const activeImpact = impactItems.find((i) => i.key === selectedMetricKey) || impactItems[0];
  const activeTrust = TRUST_PILLARS.find((t) => t.id === activeTrustId) || TRUST_PILLARS[0];

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-lyra-emerald/20">
      {/* SECTION 1 — CINEMATIC NAVIGATION */}
      <PublicHeader transparentOverHero activeSection={activeSection} />

      <main>
        {/* SECTION 2 — IMMERSIVE HERO */}
        <section
          id="hero"
          className="relative flex min-h-[90vh] items-center overflow-hidden bg-lyra-midnight pt-20 text-lyra-ivory"
        >
          {/* Full-bleed authentic AI-generated documentary relief scene on right with subtle ambient motion */}
          <motion.div
            initial={{ scale: 1.06, opacity: 0.7 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
            className="absolute inset-0"
          >
            <img
              src={LYRA_MEDIA.partnerCollaboration.src}
              width={LYRA_MEDIA.partnerCollaboration.width}
              height={LYRA_MEDIA.partnerCollaboration.height}
              alt={LYRA_MEDIA.partnerCollaboration.alt}
              fetchPriority="high"
              className="h-full w-full object-cover object-[70%_center]"
            />
          </motion.div>

          {/* Multi-layer editorial scrim ensuring high readability */}
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#101C24] via-[#12372A]/88 to-[#101C24]/40"
            aria-hidden="true"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#101C24] via-transparent to-[#101C24]/55"
            aria-hidden="true"
          />
          <TopographicBackdrop className="absolute right-0 top-12 h-full w-2/3 text-lyra-ivory opacity-65" />

          <div className="relative z-10 mx-auto grid w-full max-w-7xl items-end gap-10 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:py-24">
            <div className="space-y-7 lg:col-span-8">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
                className="inline-flex flex-wrap items-center gap-2.5 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs backdrop-blur-md"
              >
                <span className="h-2 w-2 rounded-full bg-lyra-amber animate-pulse-soft" />
                <span className="font-semibold tracking-wide text-lyra-amber">
                  DEMONSTRATION DATA MODE
                </span>
                <span className="text-lyra-ivory/75">•</span>
                <span className="text-lyra-ivory/90">
                  Connecting Resources. Restoring Lives.
                </span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.08 }}
                className="font-editorial text-4xl font-semibold leading-[1.06] tracking-tight text-lyra-ivory sm:text-5xl lg:text-[64px]"
              >
                When every second matters,{' '}
                <span className="italic text-lyra-amber">humanity must move together.</span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.16 }}
                className="max-w-2xl text-base leading-relaxed text-lyra-ivory/85 sm:text-lg"
              >
                LYRA connects communities, humanitarian organizations and field responders through
                intelligent resource coordination, ensuring essential aid reaches the people who
                need it most.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.24 }}
                className="flex flex-wrap items-center gap-3.5 pt-1"
              >
                <Button asChild size="xl" variant="amber" className="shadow-elevated">
                  <Link to="/report-need">
                    Report a Need
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button
                  size="xl"
                  variant="outline"
                  onClick={() =>
                    document.getElementById('journey')?.scrollIntoView({ behavior: 'smooth' })
                  }
                  className="border-white/25 bg-white/10 text-lyra-ivory backdrop-blur hover:bg-white/20 hover:text-white"
                >
                  Discover How LYRA Works
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="ghost"
                  className="text-lyra-sand hover:bg-white/10 hover:text-white"
                >
                  <Link to="/track-report">Track Existing Report</Link>
                </Button>
              </motion.div>

              <p className="text-xs text-lyra-sage/90">
                Built for communities, NGOs, coordinators, and field volunteers • Emergency
                rescue in India: dial <strong>112</strong>.
              </p>
            </div>

            {/* Editorial Dispatch Telemetry Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.28 }}
              className="lg:col-span-4"
            >
              <div className="rounded-2xl border border-white/15 bg-lyra-midnight/75 p-5 shadow-editorial backdrop-blur-md">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-lyra-amber">
                    Demo Network Snapshot
                  </span>
                  <span className="font-mono text-[11px] text-lyra-sage">Illustrative</span>
                </div>
                <div className="mt-4 space-y-3 text-xs">
                  <div className="flex items-center justify-between rounded-xl bg-white/5 px-3.5 py-2.5">
                    <span className="text-lyra-ivory/85">Active Relief Sectors</span>
                    <span className="font-mono font-bold text-white tabular-nums">
                      {metrics.areasCount} Regions
                    </span>
                  </div>
                  <div className="flex items-center justify-between rounded-xl bg-white/5 px-3.5 py-2.5">
                    <span className="text-lyra-ivory/85">Coordinated Aid Units</span>
                    <span className="font-mono font-bold text-emerald-300 tabular-nums">
                      {formatNumber(metrics.totalUnitsCoordinated)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between rounded-xl bg-white/5 px-3.5 py-2.5">
                    <span className="text-lyra-ivory/85">Verified Handover Proofs</span>
                    <span className="font-mono font-bold text-lyra-amber tabular-nums">
                      {metrics.verifiedDeliveries} / {metrics.totalDispatches}
                    </span>
                  </div>
                </div>
                <p className="mt-3 text-[11px] leading-relaxed text-lyra-sage/80">
                  {LYRA_MEDIA.partnerCollaboration.caption}
                </p>
              </div>
            </motion.div>
          </div>

          <button
            type="button"
            onClick={() =>
              document.getElementById('mission')?.scrollIntoView({ behavior: 'smooth' })
            }
            aria-label="Scroll to humanitarian challenge"
            className="absolute bottom-6 left-1/2 z-10 hidden -translate-x-1/2 items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-[11px] font-medium text-lyra-ivory/80 backdrop-blur transition-colors hover:bg-white/15 sm:inline-flex"
          >
            <span>Scroll to explore</span>
            <ArrowDown className="h-3.5 w-3.5 animate-bounce" />
          </button>
        </section>

        {/* SECTION 3 — THE HUMANITARIAN CHALLENGE (Asymmetric Editorial) */}
        <section id="mission" className="editorial-grain bg-background py-20 lg:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="grid items-center gap-12 lg:grid-cols-12">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.5 }}
                className="relative lg:col-span-5"
              >
                <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-editorial">
                  <div className="aspect-[4/5] w-full overflow-hidden">
                    <img
                      src={LYRA_MEDIA.communityResilience.src}
                      width={LYRA_MEDIA.communityResilience.width}
                      height={LYRA_MEDIA.communityResilience.height}
                      alt={LYRA_MEDIA.communityResilience.alt}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                    />
                  </div>
                  <div className="border-t border-border bg-card px-5 py-3 text-[11px] text-muted-foreground">
                    {LYRA_MEDIA.communityResilience.caption}
                  </div>
                </div>

                {/* Overlapping Sand Editorial Callout */}
                <div className="mt-4 rounded-2xl border border-lyra-sand bg-lyra-ivory p-5 shadow-elevated dark:border-border dark:bg-card sm:absolute sm:-bottom-6 sm:-right-6 sm:mt-0 sm:max-w-xs">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-lyra-emerald">
                    Humanity, Intelligently Connected
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-foreground">
                    When verified needs meet real-time warehouse availability, responders deliver
                    dignified relief in hours rather than days.
                  </p>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="space-y-8 lg:col-span-7 lg:pl-6"
              >
                <div className="space-y-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-lyra-emerald">
                    The Humanitarian Challenge
                  </p>
                  <h2 className="font-editorial text-3xl font-semibold leading-[1.15] text-foreground sm:text-4xl lg:text-[44px]">
                    The problem isn&apos;t always a lack of resources.{' '}
                    <span className="text-lyra-emerald">
                      It&apos;s getting them to the right people.
                    </span>
                  </h2>
                  <p className="text-base leading-relaxed text-muted-foreground">
                    In the critical hours following floods, cyclones, or landslides, generous aid
                    and dedicated volunteers mobilize quickly—yet uncoordinated channels slow the
                    last mile. LYRA replaces fragmented coordination with verifiable clarity.
                  </p>
                </div>

                <ConstellationDivider className="text-lyra-forest dark:text-lyra-sand" />

                <div className="grid gap-5 sm:grid-cols-2">
                  {CHALLENGE_PILLARS.map((item) => (
                    <div
                      key={item.code}
                      className="rounded-2xl border border-border/80 bg-card/80 p-5 transition-colors hover:border-lyra-emerald/50"
                    >
                      <span className="font-mono text-xs font-bold text-lyra-emerald">
                        {item.code}
                      </span>
                      <h3 className="mt-1.5 font-display text-base font-bold text-foreground">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                        {item.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* SECTION 4 — INTERACTIVE IMPACT STRIP */}
        <section
          id="impact"
          className="border-y border-white/10 bg-lyra-forest py-16 text-lyra-ivory lg:py-20"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-lyra-amber">
                  Operational Footprint
                </p>
                <h2 className="mt-1 font-editorial text-2xl font-semibold text-white sm:text-3xl">
                  Demonstration Coordination Metrics
                </h2>
              </div>
              <Badge
                variant="amber"
                className="w-fit border-amber-300/40 bg-amber-400/15 text-amber-200"
              >
                Derived Live from In-Browser Demo Dataset
              </Badge>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {impactItems.map((item) => {
                const Icon = item.icon;
                const active = item.key === selectedMetricKey;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setSelectedMetricKey(item.key)}
                    className={cn(
                      'rounded-2xl border p-6 text-left transition-all',
                      active
                        ? 'border-lyra-amber bg-white/12 shadow-elevated'
                        : 'border-white/15 bg-white/5 hover:border-white/30 hover:bg-white/10'
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wider text-lyra-sage">
                        {item.label}
                      </span>
                      <Icon className="h-4 w-4 text-lyra-amber" aria-hidden="true" />
                    </div>
                    <p className="mt-3 font-display text-3xl font-extrabold text-white sm:text-4xl">
                      <AnimatedNumber target={item.value} suffix={item.suffix} />
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-lyra-sage">{item.detail}</p>
                  </button>
                );
              })}
            </div>

            <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-white/10 bg-black/20 px-5 py-4 text-xs sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2.5 text-lyra-ivory/90">
                <activeImpact.icon className="h-4 w-4 text-lyra-amber" />
                <span>
                  <strong className="text-white">{activeImpact.label}:</strong>{' '}
                  {activeImpact.detail}
                </span>
              </div>
              <Link
                to="/report-need"
                className="inline-flex items-center gap-1 font-semibold text-lyra-amber hover:underline"
              >
                Test end-to-end demo flow
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </section>

        {/* SECTION 5 — LYRA ECOSYSTEM */}
        <LandingEcosystem />

        {/* SECTION 6 — SCROLL-DRIVEN HUMANITARIAN JOURNEY */}
        <LandingJourney />

        {/* SECTION 7 — RESOURCE CATEGORIES (Varied Editorial Grid) */}
        <section className="border-t border-border bg-background py-20 lg:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="mb-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl space-y-3">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-lyra-emerald">
                  Standardized Aid Taxonomy
                </p>
                <h2 className="font-editorial text-3xl font-semibold leading-tight text-foreground sm:text-4xl">
                  Six essential supply categories, tracked down to the unit.
                </h2>
              </div>
              <Button asChild variant="outline" size="sm">
                <Link to="/report-need">
                  Request Supplies
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>

            {/* Varied Bento Grid: 2 Featured Tall/Wide Cards + 4 Tactile Cards */}
            <div className="grid gap-5 md:grid-cols-12">
              {RESOURCE_CATEGORIES.map((cat) => {
                const isWater = cat.code === 'WATER';
                const colSpan = cat.featured ? 'md:col-span-6' : 'md:col-span-6 lg:col-span-3';
                return (
                  <Link
                    key={cat.id}
                    to={`/report-need?category=${cat.id}`}
                    className={cn(
                      'group relative flex flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-lyra-emerald/50 hover:shadow-elevated',
                      colSpan
                    )}
                  >
                    <div
                      className={cn(
                        'relative w-full overflow-hidden bg-muted',
                        cat.featured ? 'aspect-[16/10]' : 'aspect-[4/3]'
                      )}
                    >
                      {isWater ? (
                        <img
                          src={LYRA_MEDIA.categoryWater.src}
                          width={LYRA_MEDIA.categoryWater.width}
                          height={LYRA_MEDIA.categoryWater.height}
                          alt={LYRA_MEDIA.categoryWater.alt}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="h-full w-full transition-transform duration-500 group-hover:scale-105">
                          <CategoryIllustration code={cat.code} />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-lyra-midnight/75 via-transparent to-transparent" />
                      <div className="absolute left-4 top-4 flex items-center gap-2">
                        <Badge variant="amber">{cat.tagline}</Badge>
                      </div>
                      <span className="absolute bottom-3.5 right-4 rounded-lg bg-black/45 px-2.5 py-1 font-mono text-[11px] text-white backdrop-blur">
                        Unit: {cat.unit}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                      <div>
                        <h3 className="font-display text-lg font-bold text-foreground group-hover:text-lyra-emerald">
                          {cat.name}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                          {cat.desc}
                        </p>
                      </div>
                      <div className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-lyra-emerald">
                        <span>Report need in {cat.name}</span>
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* SECTION 8 — GEOGRAPHIC INTELLIGENCE PREVIEW */}
        <LandingGeoPreview />

        {/* SECTION 9 — ROLE-BASED EXPERIENCE SHOWCASE */}
        <LandingRoleShowcase />

        {/* SECTION 10 — TRANSPARENCY, TRUST & FAQ */}
        <section className="border-t border-border bg-lyra-ivory/50 py-20 dark:bg-card/25 lg:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="grid gap-12 lg:grid-cols-12">
              <div className="space-y-6 lg:col-span-6">
                <div className="space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-lyra-emerald">
                    Transparency & Safeguards
                  </p>
                  <h2 className="font-editorial text-3xl font-semibold leading-tight text-foreground sm:text-4xl">
                    Accountability built into every state transition.
                  </h2>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    Humanitarian trust depends on clear auditability. Click any safeguard stage
                    to inspect how LYRA protects communities, partner stock, and field decisions.
                  </p>
                </div>

                {/* Interactive Verification Chain */}
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {TRUST_PILLARS.map((pillar, idx) => {
                    const Icon = pillar.icon;
                    const active = pillar.id === activeTrustId;
                    return (
                      <button
                        key={pillar.id}
                        type="button"
                        onClick={() => setActiveTrustId(pillar.id)}
                        className={cn(
                          'flex items-start gap-3 rounded-2xl border p-4 text-left transition-all',
                          active
                            ? 'border-lyra-emerald bg-card shadow-card ring-1 ring-lyra-emerald/30'
                            : 'border-border/80 bg-card/60 hover:border-border'
                        )}
                      >
                        <div
                          className={cn(
                            'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl',
                            active
                              ? 'bg-lyra-forest text-lyra-amber'
                              : 'bg-muted text-muted-foreground'
                          )}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <span className="font-mono text-[10px] font-semibold text-lyra-emerald">
                            0{idx + 1} • {pillar.tag}
                          </span>
                          <p className="text-sm font-semibold text-foreground">{pillar.title}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="rounded-2xl border border-lyra-emerald/30 bg-card p-5 shadow-card">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-lyra-emerald">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Selected Safeguard: {activeTrust.title}</span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {activeTrust.desc}
                  </p>
                </div>
              </div>

              {/* FAQ Column */}
              <div className="space-y-4 lg:col-span-6">
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-lyra-emerald">
                    Operational Clarity
                  </p>
                  <h3 className="font-display text-2xl font-bold text-foreground">
                    Frequently Asked Questions
                  </h3>
                </div>
                <div className="space-y-3">
                  {FAQS.map((faq, idx) => {
                    const expanded = openFaq === idx;
                    return (
                      <div
                        key={faq.q}
                        className="overflow-hidden rounded-2xl border border-border bg-card shadow-card"
                      >
                        <button
                          type="button"
                          onClick={() => setOpenFaq(expanded ? null : idx)}
                          aria-expanded={expanded}
                          className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                        >
                          <span className="font-display text-sm font-semibold text-foreground sm:text-base">
                            {faq.q}
                          </span>
                          <ChevronDown
                            className={cn(
                              'h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200',
                              expanded && 'rotate-180 text-lyra-emerald'
                            )}
                          />
                        </button>
                        {expanded && (
                          <div className="border-t border-border bg-muted/30 px-5 py-4 text-sm leading-relaxed text-muted-foreground">
                            {faq.a}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 11 — CLOSING CALL TO ACTION */}
        <section className="relative overflow-hidden bg-lyra-forest py-24 text-lyra-ivory lg:py-32">
          <div className="absolute inset-0">
            <HumanityTogetherArtwork className="h-full w-full" />
          </div>
          <div
            className="absolute inset-0 bg-gradient-to-t from-lyra-midnight/75 via-lyra-forest/35 to-lyra-midnight/50"
            aria-hidden="true"
          />

          <div className="relative z-10 mx-auto max-w-4xl px-4 text-center sm:px-6">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-lyra-amber">
              Connecting Resources. Restoring Lives.
            </p>
            <h2 className="mt-4 font-editorial text-4xl font-semibold leading-tight text-white sm:text-5xl lg:text-[54px]">
              Together, we can turn resources into resilience.
            </h2>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-lyra-ivory/85 sm:text-lg">
              Submit a community need without creating an account, track an active relief report
              safely, or sign in to coordinate partner stock and field dispatches.
            </p>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
              <Button asChild size="xl" variant="amber">
                <Link to="/report-need">
                  Report a Need
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="xl"
                variant="outline"
                className="border-white/30 bg-white/10 text-white backdrop-blur hover:bg-white/20 hover:text-white"
              >
                <Link to="/track-report">
                  <Clock className="h-4 w-4" />
                  Track Existing Report
                </Link>
              </Button>
              <Button
                asChild
                size="xl"
                variant="ghost"
                className="text-lyra-sand hover:bg-white/10 hover:text-white"
              >
                <Link to="/login">Responder Sign In</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
