import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckSquare,
  ClipboardList,
  FileCheck2,
  GitCompareArrows,
  Layers,
  List,
  Map as MapIcon,
  MapPin,
  Package,
  Truck,
} from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { StatCard } from '@/components/common/StatCard';
import { AidNeedCard } from '@/components/common/DomainCards';
import { PriorityBadge, StatusBadge } from '@/components/common/StatusBadge';
import { ErrorState, LoadingSkeleton } from '@/components/common/StateFeedback';
import { ReliefOperationsMap } from '@/components/maps/ReliefOperationsMap';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { services } from '@/services';
import type { AidNeed } from '@/types/domain';
import { formatDateTime, formatNumber, formatPercent } from '@/utils/format';
import { cn } from '@/utils/cn';

type QueueTab = 'NEEDS' | 'REPORTS' | 'DISPATCHES';

export function CoordinatorDashboardPage() {
  const navigate = useNavigate();
  const [queueTab, setQueueTab] = useState<QueueTab>('NEEDS');
  const [workspaceView, setWorkspaceView] = useState<'map' | 'list'>('map');
  const [showNeeds, setShowNeeds] = useState(true);
  const [showOffers, setShowOffers] = useState(true);
  const [showDispatches, setShowDispatches] = useState(true);
  const [selectedNeed, setSelectedNeed] = useState<AidNeed | null>(null);

  const reportsQ = useQuery({
    queryKey: ['need-reports'],
    queryFn: () => services.needReports.listAll(),
  });
  const needsQ = useQuery({ queryKey: ['aid-needs'], queryFn: () => services.aidNeeds.list() });
  const offersQ = useQuery({
    queryKey: ['resource-offers'],
    queryFn: () => services.resourceOffers.list(),
  });
  const allocsQ = useQuery({
    queryKey: ['allocations'],
    queryFn: () => services.allocations.list(),
  });
  const dispatchQ = useQuery({
    queryKey: ['dispatches'],
    queryFn: () => services.dispatchTasks.list(),
  });
  const proofsQ = useQuery({
    queryKey: ['delivery-proofs'],
    queryFn: () => services.deliveryProofs.list(),
  });
  const areasQ = useQuery({
    queryKey: ['service-areas'],
    queryFn: () => services.serviceAreas.list(),
  });

  const reports = reportsQ.data || [];
  const needs = needsQ.data || [];
  const offers = offersQ.data || [];
  const allocs = allocsQ.data || [];
  const dispatches = dispatchQ.data || [];
  const proofs = proofsQ.data || [];
  const areas = areasQ.data || [];

  const activeFocusNeed = useMemo(
    () =>
      selectedNeed ||
      needs.find((n) => n.urgency === 'CRITICAL' && n.status !== 'FULFILLED') ||
      needs[0] ||
      null,
    [selectedNeed, needs]
  );

  if (reportsQ.isLoading || needsQ.isLoading || offersQ.isLoading || allocsQ.isLoading) {
    return <LoadingSkeleton rows={6} />;
  }
  if (reportsQ.isError || needsQ.isError) {
    return <ErrorState message="Unable to load Field Coordinator Command Center." />;
  }

  const pendingReports = reports.filter(
    (r) =>
      r.status === 'SUBMITTED' ||
      r.status === 'UNDER_REVIEW' ||
      r.status === 'FLAGGED_DUPLICATE'
  );
  const criticalNeeds = needs.filter(
    (n) => n.urgency === 'CRITICAL' && n.status !== 'FULFILLED' && n.status !== 'CANCELLED'
  );
  const unfulfilledUnits = needs.reduce(
    (sum, n) => sum + Math.max(0, n.quantityRequired - n.quantityFulfilled),
    0
  );
  const availableOffers = offers.filter((o) => o.availableQuantity > 0);
  const pendingAllocs = allocs.filter((a) => a.status === 'PENDING' || a.status === 'CONFIRMED');
  const activeDispatches = dispatches.filter((d) => d.status !== 'VERIFIED' && d.status !== 'FAILED');
  const pendingProofs = proofs.filter((p) => p.verificationStatus === 'PENDING');

  const focusAllocs = activeFocusNeed
    ? allocs.filter((a) => a.aidNeedId === activeFocusNeed.id)
    : [];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Emergency Operations GIS"
        title="Field Coordinator Command Center"
        description="Map-first operational hub for triaging community reports, matching verified needs against NGO stock, monitoring dispatches, and verifying handover proofs."
        actions={
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => navigate('/coordinator/reports')}>
              Triage Reports ({pendingReports.length})
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/coordinator/delivery-verification')}
            >
              Verify Proofs ({pendingProofs.length})
            </Button>
            <Button variant="teal" size="sm" onClick={() => navigate('/coordinator/matching')}>
              <GitCompareArrows className="h-4 w-4" />
              Matching Workspace
            </Button>
          </div>
        }
      />

      {/* Operational Alerts Strip */}
      {(criticalNeeds.length > 0 || pendingProofs.length > 0) && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-300/70 bg-red-50/60 px-5 py-3.5 text-xs dark:border-red-900/70 dark:bg-red-950/25">
          <div className="flex items-center gap-2.5 text-red-950 dark:text-red-200">
            <AlertTriangle className="h-4 w-4 shrink-0 text-lyra-critical" />
            <span>
              <strong>Active Priority Signal:</strong> {criticalNeeds.length} critical aid need(s)
              require allocation ({formatNumber(unfulfilledUnits)} total unfulfilled units) •{' '}
              {pendingProofs.length} volunteer handover proof(s) ready for sign-off.
            </span>
          </div>
          <Button
            variant="destructive"
            size="sm"
            onClick={() =>
              navigate(
                criticalNeeds[0]
                  ? `/coordinator/matching?needId=${criticalNeeds[0].id}`
                  : '/coordinator/matching'
              )
            }
          >
            Respond to Priority P1
          </Button>
        </div>
      )}

      {/* Compact Command Metrics */}
      <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6">
        <StatCard
          title="Pending Triage"
          value={pendingReports.length}
          icon={ClipboardList}
          tone="warning"
          onClick={() => navigate('/coordinator/reports')}
        />
        <StatCard
          title="Critical Needs"
          value={criticalNeeds.length}
          subtitle={`${needs.length} total verified`}
          icon={AlertTriangle}
          tone="critical"
          onClick={() => navigate('/coordinator/needs')}
        />
        <StatCard
          title="Available Offers"
          value={availableOffers.length}
          icon={Package}
          tone="teal"
          onClick={() => navigate('/coordinator/matching')}
        />
        <StatCard
          title="Ready to Dispatch"
          value={pendingAllocs.length}
          icon={CheckSquare}
          tone="info"
          onClick={() => navigate('/coordinator/allocations')}
        />
        <StatCard
          title="Active Transit"
          value={activeDispatches.length}
          icon={Truck}
          tone="amber"
          onClick={() => navigate('/coordinator/dispatch')}
        />
        <StatCard
          title="Proofs to Verify"
          value={pendingProofs.length}
          icon={FileCheck2}
          tone={pendingProofs.length > 0 ? 'warning' : 'success'}
          onClick={() => navigate('/coordinator/delivery-verification')}
        />
      </div>

      {/* MAP-FIRST COMMAND DECK */}
      <div className="grid items-start gap-6 lg:grid-cols-12">
        {/* Left 7 Cols: Interactive GIS Map + Selected Need Inspector */}
        <div className="space-y-4 lg:col-span-7">
          <Card className="overflow-hidden">
            <CardHeader className="flex flex-col gap-3 border-b border-border/70 pb-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle className="text-base">Regional Operations Radar</CardTitle>
                <p className="text-xs text-muted-foreground">
                  Click any red/amber demand pin to inspect linked allocations & match stock
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex rounded-lg border border-border bg-muted/50 p-0.5">
                  <button
                    type="button"
                    onClick={() => setWorkspaceView('map')}
                    className={cn(
                      'inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium',
                      workspaceView === 'map'
                        ? 'bg-card text-foreground shadow-sm'
                        : 'text-muted-foreground'
                    )}
                  >
                    <MapIcon className="h-3.5 w-3.5" />
                    Map
                  </button>
                  <button
                    type="button"
                    onClick={() => setWorkspaceView('list')}
                    className={cn(
                      'inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium',
                      workspaceView === 'list'
                        ? 'bg-card text-foreground shadow-sm'
                        : 'text-muted-foreground'
                    )}
                  >
                    <List className="h-3.5 w-3.5" />
                    Cards
                  </button>
                </div>
                <Button variant="ghost" size="sm" onClick={() => navigate('/coordinator/map')}>
                  Full GIS
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </CardHeader>

            <CardContent className="space-y-4 pt-4">
              {workspaceView === 'map' ? (
                <>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="inline-flex items-center gap-1 text-muted-foreground">
                      <Layers className="h-3.5 w-3.5" />
                      Layers:
                    </span>
                    {[
                      { label: `Needs (${needs.length})`, on: showNeeds, set: setShowNeeds },
                      { label: `Offers (${offers.length})`, on: showOffers, set: setShowOffers },
                      {
                        label: `Dispatches (${dispatches.length})`,
                        on: showDispatches,
                        set: setShowDispatches,
                      },
                    ].map((l) => (
                      <button
                        key={l.label}
                        type="button"
                        onClick={() => l.set((v) => !v)}
                        aria-pressed={l.on}
                        className={cn(
                          'rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors',
                          l.on
                            ? 'border-lyra-emerald/50 bg-lyra-emerald/10 text-lyra-emerald'
                            : 'border-border text-muted-foreground'
                        )}
                      >
                        {l.label}
                      </button>
                    ))}
                  </div>

                  <ReliefOperationsMap
                    aidNeeds={showNeeds ? needs : []}
                    resourceOffers={showOffers ? offers : []}
                    serviceAreas={areas}
                    dispatches={showDispatches ? dispatches : []}
                    heightClass="h-[360px]"
                    onSelectNeed={(need) => setSelectedNeed(need)}
                  />
                </>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {needs.slice(0, 4).map((need) => (
                    <AidNeedCard
                      key={need.id}
                      need={need}
                      selected={activeFocusNeed?.id === need.id}
                      onClick={() => setSelectedNeed(need)}
                    />
                  ))}
                </div>
              )}

              {/* Contextual Selected Entity Inspector */}
              {activeFocusNeed && (
                <div className="rounded-2xl border border-lyra-emerald/35 bg-muted/35 p-4 text-xs">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-semibold text-lyra-emerald">
                          {activeFocusNeed.referenceCode}
                        </span>
                        <PriorityBadge priority={activeFocusNeed.urgency} />
                        <StatusBadge status={activeFocusNeed.status} />
                      </div>
                      <h3 className="mt-1.5 font-display text-sm font-bold text-foreground">
                        {activeFocusNeed.title}
                      </h3>
                      <p className="mt-0.5 flex items-center gap-1 text-muted-foreground">
                        <MapPin className="h-3.5 w-3.5 text-lyra-emerald" />
                        {activeFocusNeed.locationAddress}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => navigate(`/coordinator/needs/${activeFocusNeed.id}`)}
                      >
                        Inspect Need
                      </Button>
                      {activeFocusNeed.quantityRequired > activeFocusNeed.quantityAllocated && (
                        <Button
                          size="sm"
                          variant="teal"
                          onClick={() =>
                            navigate(`/coordinator/matching?needId=${activeFocusNeed.id}`)
                          }
                        >
                          Match Stock
                        </Button>
                      )}
                    </div>
                  </div>
                  <div className="mt-3 space-y-1.5">
                    <div className="flex justify-between tabular-nums">
                      <span className="text-muted-foreground">
                        Fulfilled: {formatNumber(activeFocusNeed.quantityFulfilled)} /{' '}
                        {formatNumber(activeFocusNeed.quantityRequired)} {activeFocusNeed.unit} •{' '}
                        Linked allocations: {focusAllocs.length}
                      </span>
                      <span className="font-semibold text-lyra-emerald">
                        {formatPercent(
                          activeFocusNeed.quantityFulfilled,
                          activeFocusNeed.quantityRequired
                        )}
                        %
                      </span>
                    </div>
                    <Progress
                      value={formatPercent(
                        activeFocusNeed.quantityFulfilled,
                        activeFocusNeed.quantityRequired
                      )}
                    />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right 5 Cols: Tabbed Operational Queue */}
        <Card className="lg:col-span-5">
          <CardHeader className="border-b border-border/70 pb-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="text-base">Operations Queue</CardTitle>
              <div className="flex rounded-xl border border-border bg-muted/40 p-1 text-xs">
                {[
                  { key: 'NEEDS' as const, label: `Needs (${needs.length})` },
                  { key: 'REPORTS' as const, label: `Triage (${pendingReports.length})` },
                  { key: 'DISPATCHES' as const, label: `Dispatch (${activeDispatches.length})` },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setQueueTab(tab.key)}
                    className={cn(
                      'rounded-lg px-2.5 py-1 font-medium transition-colors',
                      queueTab === tab.key
                        ? 'bg-lyra-forest text-lyra-ivory dark:bg-lyra-emerald dark:text-lyra-midnight'
                        : 'text-muted-foreground hover:text-foreground'
                    )}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-3 pt-4">
            {queueTab === 'NEEDS' && (
              <>
                {needs
                  .filter((n) => n.status !== 'FULFILLED')
                  .slice(0, 5)
                  .map((need) => (
                    <div
                      key={need.id}
                      onClick={() => setSelectedNeed(need)}
                      className={cn(
                        'cursor-pointer rounded-xl border p-3.5 text-xs transition-all',
                        activeFocusNeed?.id === need.id
                          ? 'border-lyra-emerald bg-emerald-50/40 dark:bg-emerald-950/20'
                          : 'border-border hover:border-lyra-emerald/50'
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-semibold text-muted-foreground">
                          {need.referenceCode}
                        </span>
                        <div className="flex gap-1.5">
                          <PriorityBadge priority={need.urgency} />
                          <StatusBadge status={need.status} />
                        </div>
                      </div>
                      <p className="mt-1.5 text-sm font-semibold text-foreground">{need.title}</p>
                      <div className="mt-2 flex items-center justify-between text-muted-foreground tabular-nums">
                        <span>{need.serviceAreaName}</span>
                        <Button
                          size="sm"
                          variant="link"
                          className="h-auto p-0 text-xs font-semibold text-lyra-emerald"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/coordinator/matching?needId=${need.id}`);
                          }}
                        >
                          Match →
                        </Button>
                      </div>
                    </div>
                  ))}
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full"
                  onClick={() => navigate('/coordinator/needs')}
                >
                  Open All Verified Aid Needs
                </Button>
              </>
            )}

            {queueTab === 'REPORTS' && (
              <>
                {pendingReports.length === 0 ? (
                  <p className="py-8 text-center text-xs text-muted-foreground">
                    No incoming community reports pending triage.
                  </p>
                ) : (
                  pendingReports.slice(0, 5).map((rep) => (
                    <div
                      key={rep.id}
                      onClick={() => navigate('/coordinator/reports')}
                      className="cursor-pointer rounded-xl border border-border p-3.5 text-xs transition-colors hover:border-lyra-emerald"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-semibold text-muted-foreground">
                          {rep.referenceCode}
                        </span>
                        <div className="flex gap-1.5">
                          <PriorityBadge priority={rep.urgency} />
                          <StatusBadge status={rep.status} />
                        </div>
                      </div>
                      <p className="mt-1.5 text-sm font-semibold text-foreground">{rep.title}</p>
                      <p className="mt-1 text-muted-foreground">
                        {formatNumber(rep.requestedQuantity)} {rep.unit} • {rep.serviceAreaName}
                      </p>
                    </div>
                  ))
                )}
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full"
                  onClick={() => navigate('/coordinator/reports')}
                >
                  Review All Incoming Reports
                </Button>
              </>
            )}

            {queueTab === 'DISPATCHES' && (
              <>
                {dispatches.slice(0, 5).map((task) => (
                  <div
                    key={task.id}
                    onClick={() => navigate(`/coordinator/dispatch/${task.id}`)}
                    className="cursor-pointer rounded-xl border border-border p-3.5 text-xs transition-colors hover:border-lyra-emerald"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-semibold text-muted-foreground">
                        {task.referenceCode}
                      </span>
                      <StatusBadge status={task.status} />
                    </div>
                    <p className="mt-1.5 text-sm font-semibold text-foreground">
                      {task.resourceName} ({formatNumber(task.quantity)} {task.unit})
                    </p>
                    <p className="mt-1 text-muted-foreground">
                      Volunteer: {task.volunteerName} • {task.deliveryLocation}
                    </p>
                  </div>
                ))}
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate('/coordinator/dispatch')}
                  >
                    All Dispatches
                  </Button>
                  <Button
                    variant="teal"
                    size="sm"
                    onClick={() => navigate('/coordinator/delivery-verification')}
                  >
                    Verify Proofs ({pendingProofs.length})
                  </Button>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Allocation & Dispatch Monitoring Strip */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <div>
            <CardTitle className="text-base">Recent Allocations & Field Movement</CardTitle>
            <p className="text-xs text-muted-foreground">
              Click any allocation to inspect lifecycle timeline, assign volunteer, or cancel with
              stock release
            </p>
          </div>
          <Button variant="ghost" size="sm" onClick={() => navigate('/coordinator/allocations')}>
            All Allocations
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
          {allocs.slice(0, 4).map((alloc) => (
            <div
              key={alloc.id}
              onClick={() => navigate(`/coordinator/allocations/${alloc.id}`)}
              className="cursor-pointer rounded-2xl border border-border bg-muted/25 p-4 text-xs transition-all hover:border-lyra-emerald hover:shadow-card"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono font-semibold text-muted-foreground">
                  {alloc.referenceCode}
                </span>
                <StatusBadge status={alloc.status} />
              </div>
              <p className="mt-2 line-clamp-1 font-display text-sm font-semibold text-foreground">
                {alloc.aidNeedTitle}
              </p>
              <p className="mt-1 text-muted-foreground tabular-nums">
                {formatNumber(alloc.allocatedQuantity)} {alloc.unit} • {alloc.organizationName}
              </p>
              <p className="mt-2 text-[11px] text-muted-foreground">
                Updated {formatDateTime(alloc.updatedAt)}
              </p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
