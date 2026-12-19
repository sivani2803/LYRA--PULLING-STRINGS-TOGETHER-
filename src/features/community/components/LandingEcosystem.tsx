import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  Building2,
  Compass,
  HeartHandshake,
  ShieldCheck,
  Truck,
  Users,
} from 'lucide-react';
import { LYRA_MEDIA } from '@/assets/mediaRegistry';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/utils/cn';

interface EcosystemNode {
  id: string;
  label: string;
  shortLabel: string;
  roleTag: string;
  icon: typeof Users;
  summary: string;
  responsibilities: string[];
  actionLabel: string;
  actionTo: string;
  pos: { x: string; y: string };
}

const ECOSYSTEM_NODES: EcosystemNode[] = [
  {
    id: 'community',
    label: 'Affected Communities',
    shortLabel: 'Communities',
    roleTag: 'No-Login Intake',
    icon: Users,
    summary:
      'Residents, local leaders, and camp volunteers submit urgent needs without account barriers and verify delivery privately.',
    responsibilities: [
      '6-step guided need intake by category, urgency, and household impact',
      'Privacy-guarded status tracking using Reference ID + last 4 phone digits',
      'Public delivery acknowledgement closes the accountability loop',
    ],
    actionLabel: 'Report a Need',
    actionTo: '/report-need',
    pos: { x: '22%', y: '38%' },
  },
  {
    id: 'coordinator',
    label: 'Field Coordinators',
    shortLabel: 'Coordinators',
    roleTag: 'Command Desk',
    icon: Compass,
    summary:
      'Sector commanders verify reports, convert validated demands into Aid Needs, match offers, and oversee last-mile dispatch.',
    responsibilities: [
      'Human triage of incoming reports & overlapping duplicate alerts',
      '3-column decision-support matching against available NGO stock',
      'Dispatch assignment and photo delivery proof verification',
    ],
    actionLabel: 'Preview Coordinator Role',
    actionTo: '/login?role=COORDINATOR',
    pos: { x: '50%', y: '50%' },
  },
  {
    id: 'partner',
    label: 'Partner Organizations',
    shortLabel: 'Partner NGOs',
    roleTag: 'Supply Hubs',
    icon: Building2,
    summary:
      'Verified NGOs, medical trusts, and logistics agencies publish warehouse stock with expiry tracking and reserved-unit protection.',
    responsibilities: [
      'Publish regional resource offers with cold-chain or perishable dates',
      'Real-time visibility into backend-reserved vs. unallocated stock',
      'Transparent allocation history and verified fulfillment reporting',
    ],
    actionLabel: 'Preview Partner Portal',
    actionTo: '/login?role=PARTNER',
    pos: { x: '78%', y: '32%' },
  },
  {
    id: 'volunteer',
    label: 'Field Volunteers',
    shortLabel: 'Volunteers',
    roleTag: 'Last-Mile Delivery',
    icon: Truck,
    summary:
      'Trained field responders accept dispatches on mobile devices, update transit milestones, and capture handover photo evidence.',
    responsibilities: [
      'Mobile-first mission cards with pickup warehouse & camp coordinates',
      'One-tap status updates: Accepted → Picked Up → In Transit',
      'Drag-and-drop photo handover proof with recipient acknowledgement',
    ],
    actionLabel: 'Preview Volunteer Workspace',
    actionTo: '/login?role=VOLUNTEER',
    pos: { x: '34%', y: '72%' },
  },
  {
    id: 'admin',
    label: 'Platform Administrators',
    shortLabel: 'Administrators',
    roleTag: 'Governance',
    icon: ShieldCheck,
    summary:
      'Governance leads verify humanitarian organizations, resolve duplicate reports without deleting records, and inspect audit trails.',
    responsibilities: [
      'Verify NGO registration credentials before stock goes live',
      'Side-by-side duplicate report resolution preserving every audit record',
      'Immutable read-only audit log across all 13 domain entities',
    ],
    actionLabel: 'Preview Governance Desk',
    actionTo: '/login?role=ADMIN',
    pos: { x: '72%', y: '72%' },
  },
];

export function LandingEcosystem() {
  const [activeId, setActiveId] = useState<string>('coordinator');
  const activeNode =
    ECOSYSTEM_NODES.find((n) => n.id === activeId) || ECOSYSTEM_NODES[1];

  return (
    <section
      id="ecosystem"
      className="relative overflow-hidden border-y border-border bg-lyra-ivory py-20 dark:bg-card/40 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-12 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-lyra-emerald">
              <HeartHandshake className="h-4 w-4" />
              <span>The LYRA Network</span>
            </div>
            <h2 className="font-editorial text-3xl font-semibold leading-tight text-foreground sm:text-4xl lg:text-[42px]">
              Five roles moving as one coordinated humanitarian ecosystem.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
            Select or hover any participant node on the coordination canvas to inspect how
            communities, NGOs, coordinators, volunteers, and administrators interlock.
          </p>
        </div>

        {/* Accessible Role Node Selector Strip */}
        <div
          role="tablist"
          aria-label="LYRA ecosystem participants"
          className="mb-6 flex flex-wrap gap-2"
        >
          {ECOSYSTEM_NODES.map((node) => {
            const Icon = node.icon;
            const selected = node.id === activeId;
            return (
              <button
                key={node.id}
                role="tab"
                type="button"
                aria-selected={selected}
                onClick={() => setActiveId(node.id)}
                onMouseEnter={() => setActiveId(node.id)}
                className={cn(
                  'inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all',
                  selected
                    ? 'border-lyra-forest bg-lyra-forest text-lyra-ivory shadow-sm dark:border-lyra-emerald dark:bg-lyra-emerald dark:text-lyra-midnight'
                    : 'border-border bg-card text-foreground hover:border-lyra-emerald/50'
                )}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{node.shortLabel}</span>
              </button>
            );
          })}
        </div>

        <div className="grid items-stretch gap-6 lg:grid-cols-12">
          {/* Interactive Visual Diagram */}
          <div className="relative overflow-hidden rounded-3xl border border-border bg-[#F8F5EE] shadow-card lg:col-span-7">
            <div className="relative aspect-[16/9] w-full">
              <img
                src={LYRA_MEDIA.lyraEcosystem.src}
                width={LYRA_MEDIA.lyraEcosystem.width}
                height={LYRA_MEDIA.lyraEcosystem.height}
                alt={LYRA_MEDIA.lyraEcosystem.alt}
                loading="lazy"
                className="h-full w-full object-cover"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-lyra-midnight/30 via-transparent to-transparent"
                aria-hidden="true"
              />

              {/* Interactive SVG Connection Lines */}
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 h-full w-full"
                aria-hidden="true"
              >
                {ECOSYSTEM_NODES.filter((n) => n.id !== 'coordinator').map((n) => {
                  const isHighlighted = activeId === n.id || activeId === 'coordinator';
                  return (
                    <line
                      key={n.id}
                      x1="50"
                      y1="50"
                      x2={parseFloat(n.pos.x)}
                      y2={parseFloat(n.pos.y)}
                      stroke={isHighlighted ? '#F4B942' : '#12372A'}
                      strokeOpacity={isHighlighted ? 0.85 : 0.25}
                      strokeWidth={isHighlighted ? 0.65 : 0.35}
                      strokeDasharray="1.5 1.5"
                    />
                  );
                })}
              </svg>

              {/* Interactive Pin Nodes */}
              {ECOSYSTEM_NODES.map((node) => {
                const Icon = node.icon;
                const active = node.id === activeId;
                return (
                  <button
                    key={node.id}
                    type="button"
                    aria-label={`Inspect ${node.label}`}
                    aria-pressed={active}
                    onClick={() => setActiveId(node.id)}
                    onMouseEnter={() => setActiveId(node.id)}
                    style={{ left: node.pos.x, top: node.pos.y }}
                    className={cn(
                      'group absolute -translate-x-1/2 -translate-y-1/2 rounded-2xl border px-2.5 py-1.5 text-left shadow-elevated backdrop-blur-md transition-all duration-200 focus-visible:ring-2 focus-visible:ring-lyra-amber',
                      active
                        ? 'z-20 scale-105 border-lyra-amber bg-lyra-forest text-lyra-ivory'
                        : 'z-10 border-white/60 bg-lyra-ivory/92 text-lyra-midnight hover:scale-105 hover:border-lyra-emerald'
                    )}
                  >
                    <span className="flex items-center gap-1.5 whitespace-nowrap text-[11px] font-semibold">
                      <span
                        className={cn(
                          'flex h-5 w-5 items-center justify-center rounded-lg',
                          active ? 'bg-lyra-amber text-lyra-midnight' : 'bg-lyra-forest text-white'
                        )}
                      >
                        <Icon className="h-3 w-3" aria-hidden="true" />
                      </span>
                      <span className="hidden sm:inline">{node.shortLabel}</span>
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="border-t border-lyra-sand/60 bg-lyra-ivory/90 px-4 py-2 text-[11px] text-lyra-forest/80">
              {LYRA_MEDIA.lyraEcosystem.caption}
            </div>
          </div>

          {/* Contextual Detail Panel */}
          <div className="flex flex-col justify-between rounded-3xl border border-border bg-card p-6 shadow-card sm:p-8 lg:col-span-5">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeNode.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="space-y-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="teal">{activeNode.roleTag}</Badge>
                  <span className="font-mono text-xs text-muted-foreground">
                    Node 0{ECOSYSTEM_NODES.findIndex((n) => n.id === activeNode.id) + 1} / 05
                  </span>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-lyra-forest text-lyra-amber">
                    <activeNode.icon className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-display text-xl font-bold text-foreground">
                      {activeNode.label}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                      {activeNode.summary}
                    </p>
                  </div>
                </div>

                <div className="space-y-2.5 border-t border-border pt-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                    Core Coordination Responsibilities
                  </p>
                  <ul className="space-y-2.5">
                    {activeNode.responsibilities.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-sm text-foreground/90"
                      >
                        <span
                          className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-lyra-emerald"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="mt-6 flex items-center justify-between border-t border-border pt-5">
              <span className="text-xs text-muted-foreground">
                Role-scoped access & audit trail
              </span>
              <Button asChild variant="teal" size="sm">
                <Link to={activeNode.actionTo}>
                  {activeNode.actionLabel}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
