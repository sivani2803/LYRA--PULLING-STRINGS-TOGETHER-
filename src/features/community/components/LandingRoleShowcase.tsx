import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Compass,
  MapPin,
  Package,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { LYRA_MEDIA } from '@/assets/mediaRegistry';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/utils/cn';

type ShowcaseRoleKey = 'COORDINATOR' | 'PARTNER' | 'VOLUNTEER' | 'ADMIN';

interface RoleShowcaseItem {
  key: ShowcaseRoleKey;
  label: string;
  title: string;
  tagline: string;
  benefits: string[];
  loginRole: ShowcaseRoleKey;
}

const ROLE_SHOWCASES: RoleShowcaseItem[] = [
  {
    key: 'COORDINATOR',
    label: 'Field Coordinator',
    title: 'Map-First Humanitarian Command Center',
    tagline:
      'Triage incoming reports, match critical demand against partner stock, assign dispatches, and verify last-mile proofs from one unified workspace.',
    benefits: [
      'Real-time sector map layered with P1 needs, supply hubs & routes',
      '3-column resource matching workspace with proximity & stock checks',
      'Reversible allocations that safely release reserved units on cancellation',
    ],
    loginRole: 'COORDINATOR',
  },
  {
    key: 'PARTNER',
    label: 'Partner Organization',
    title: 'Resource Intelligence & Inventory Stewardship',
    tagline:
      'Publish warehouse stock across regions, monitor backend-protected reservations, track perishable expiry windows, and inspect real impact.',
    benefits: [
      'Clear separation between total, backend-reserved, and available quantities',
      'Expiry alerts for perishable medical and food ration batches',
      'Category-wise contribution analytics and verified delivery counts',
    ],
    loginRole: 'PARTNER',
  },
  {
    key: 'VOLUNTEER',
    label: 'Volunteer',
    title: 'Mobile-First Mission & Handover Workspace',
    tagline:
      'Focused mission cards engineered for field conditions with large touch targets, pickup-to-delivery step rails, and instant photo proof capture.',
    benefits: [
      'Clear pickup warehouse and camp destination instructions',
      'One-tap status updates: Accepted → Picked Up → In Transit',
      'Drag-and-drop handover photo upload with camp acknowledgement',
    ],
    loginRole: 'VOLUNTEER',
  },
  {
    key: 'ADMIN',
    label: 'Administrator',
    title: 'Governance Intelligence & Audit Accountability',
    tagline:
      'Maintain trust across the humanitarian network through organization vetting, side-by-side duplicate review, and immutable system logs.',
    benefits: [
      'Partner NGO registration verification and user access lifecycle control',
      'Human-in-the-loop duplicate report consolidation preserving all records',
      'Read-only audit ledger tracking every action across 13 entities',
    ],
    loginRole: 'ADMIN',
  },
];

function RoleDashboardPreview({ roleKey }: { roleKey: ShowcaseRoleKey }) {
  if (roleKey === 'COORDINATOR') {
    return (
      <div className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-elevated">
        <div className="flex items-center justify-between border-b border-border pb-3">
          <div className="flex items-center gap-2">
            <Compass className="h-4 w-4 text-lyra-emerald" />
            <span className="font-display text-sm font-bold">Command Center Snapshot</span>
          </div>
          <Badge variant="critical">2 Critical Open</Badge>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-border bg-muted/40 p-3.5 text-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-mono font-semibold text-muted-foreground">LYRA-AN-2026-01</span>
              <Badge variant="critical">P1</Badge>
            </div>
            <p className="font-semibold text-foreground">Potable Drinking Water — Meppadi</p>
            <Progress value={40} />
            <p className="text-muted-foreground">600 / 1,500 litres fulfilled</p>
          </div>
          <div className="overflow-hidden rounded-xl border border-border">
            <img
              src={LYRA_MEDIA.fieldCoordination.src}
              alt={LYRA_MEDIA.fieldCoordination.alt}
              loading="lazy"
              className="h-28 w-full object-cover"
            />
            <div className="bg-muted/40 px-3 py-2 text-[11px] text-muted-foreground">
              Match Candidate: Kozhikode Hub (96% fit • 54 km)
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (roleKey === 'PARTNER') {
    return (
      <div className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-elevated">
        <div className="flex items-center justify-between border-b border-border pb-3">
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-lyra-emerald" />
            <span className="font-display text-sm font-bold">Seva Foundation Warehouse</span>
          </div>
          <Badge variant="teal">Verified NGO</Badge>
        </div>
        <div className="grid grid-cols-3 gap-2.5 text-center text-xs tabular-nums">
          <div className="rounded-xl bg-muted/50 p-3">
            <p className="text-muted-foreground">Total Offered</p>
            <p className="mt-0.5 font-display text-lg font-bold">3,500</p>
          </div>
          <div className="rounded-xl bg-amber-500/10 p-3">
            <p className="text-amber-800 dark:text-amber-300">Reserved</p>
            <p className="mt-0.5 font-display text-lg font-bold text-amber-800 dark:text-amber-300">
              1,150
            </p>
          </div>
          <div className="rounded-xl bg-emerald-500/10 p-3">
            <p className="text-lyra-emerald">Available</p>
            <p className="mt-0.5 font-display text-lg font-bold text-lyra-emerald">2,350</p>
          </div>
        </div>
        <div className="flex items-center justify-between rounded-xl border border-amber-300/60 bg-amber-50/70 px-3.5 py-2.5 text-xs text-amber-950 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
          <span>Batch LYRA-RO-2026-203 expires in 7 days</span>
          <span className="font-semibold">600 packs</span>
        </div>
      </div>
    );
  }

  if (roleKey === 'VOLUNTEER') {
    return (
      <div className="mx-auto max-w-sm space-y-4 rounded-3xl border-2 border-lyra-forest/20 bg-card p-5 shadow-elevated">
        <div className="flex items-center justify-between">
          <Badge variant="teal">Active Mission</Badge>
          <span className="font-mono text-xs text-muted-foreground">LYRA-DT-2026-402</span>
        </div>
        <div>
          <h4 className="font-display text-base font-bold">20L Sealed Potable Water Cans</h4>
          <p className="text-xs font-semibold text-lyra-emerald">400 litres • Critical Priority</p>
        </div>
        <div className="space-y-2 rounded-xl bg-muted/50 p-3 text-xs">
          <p className="flex items-center gap-1.5">
            <Truck className="h-3.5 w-3.5 text-muted-foreground" />
            <span>Kozhikode Central Hub → Picked Up</span>
          </p>
          <p className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-lyra-emerald" />
            <span>Meppadi High School Camp</span>
          </p>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-xl border border-border py-2 text-center text-xs font-semibold">
            View Route
          </div>
          <div className="rounded-xl bg-lyra-emerald py-2 text-center text-xs font-semibold text-white">
            Submit Proof
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-elevated">
      <div className="flex items-center justify-between border-b border-border pb-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-lyra-emerald" />
          <span className="font-display text-sm font-bold">Governance Intelligence</span>
        </div>
        <Badge variant="warning">2 Duplicate Reviews</Badge>
      </div>
      <div className="space-y-2.5 text-xs">
        <div className="flex items-center justify-between rounded-xl border border-border p-3">
          <div>
            <p className="font-semibold">Brahmaputra Community Relief Network</p>
            <p className="text-muted-foreground">Guwahati, Assam • NGO-AS-2021-00731</p>
          </div>
          <Badge variant="warning">Pending</Badge>
        </div>
        <div className="flex items-center justify-between rounded-xl border border-amber-300/60 bg-amber-50/50 p-3 dark:border-amber-900 dark:bg-amber-950/20">
          <div>
            <p className="font-semibold">92% Overlap: Meppadi Water Requests</p>
            <p className="text-muted-foreground">LYRA-NR-2026-101 ↔ LYRA-NR-2026-104</p>
          </div>
          <Badge variant="outline">Review</Badge>
        </div>
        <div className="flex items-center justify-between rounded-xl bg-muted/45 px-3 py-2 text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Package className="h-3.5 w-3.5 text-lyra-emerald" />
            Immutable Audit Events Logged
          </span>
          <span className="font-mono font-semibold text-foreground">6+ verified</span>
        </div>
      </div>
    </div>
  );
}

export function LandingRoleShowcase() {
  const [selectedRole, setSelectedRole] = useState<ShowcaseRoleKey>('COORDINATOR');
  const active = ROLE_SHOWCASES.find((r) => r.key === selectedRole) || ROLE_SHOWCASES[0];

  return (
    <section className="bg-background py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-10 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-lyra-emerald">
              Purpose-Built Workspaces
            </p>
            <h2 className="font-editorial text-3xl font-semibold leading-tight text-foreground sm:text-4xl">
              Every responder gets an interface crafted for their mission.
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Role workspaces"
            className="flex flex-wrap gap-2 rounded-2xl border border-border bg-muted/50 p-1.5"
          >
            {ROLE_SHOWCASES.map((item) => {
              const isSelected = item.key === selectedRole;
              return (
                <button
                  key={item.key}
                  role="tab"
                  type="button"
                  aria-selected={isSelected}
                  onClick={() => setSelectedRole(item.key)}
                  className={cn(
                    'rounded-xl px-3.5 py-2 text-xs font-semibold transition-all',
                    isSelected
                      ? 'bg-lyra-forest text-lyra-ivory shadow-sm dark:bg-lyra-emerald dark:text-lyra-midnight'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={active.key}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="grid items-center gap-8 rounded-3xl border border-border bg-lyra-ivory/60 p-6 dark:bg-card/50 sm:p-10 lg:grid-cols-12"
          >
            <div className="space-y-5 lg:col-span-6">
              <Badge variant="teal">{active.label} Workspace</Badge>
              <h3 className="font-display text-2xl font-bold text-foreground sm:text-3xl">
                {active.title}
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                {active.tagline}
              </p>
              <ul className="space-y-2.5 pt-1">
                {active.benefits.map((b) => (
                  <li key={b} className="flex items-start gap-2.5 text-sm text-foreground">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-lyra-emerald" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-2">
                <Button asChild variant="teal">
                  <Link to={`/login?role=${active.loginRole}`}>
                    Explore {active.label} Demo
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <RoleDashboardPreview roleKey={active.key} />
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
