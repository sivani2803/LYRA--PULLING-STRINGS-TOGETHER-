import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Building2,
  CheckCircle2,
  CopyCheck,
  GitCompareArrows,
  Package,
  ShieldCheck,
  Truck,
  Users,
} from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { StatCard } from '@/components/common/StatCard';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ErrorState, LoadingSkeleton } from '@/components/common/StateFeedback';
import {
  CategoryBarChart,
  StatusDonutChart,
  TrendAreaChart,
} from '@/components/charts/AnalyticsCharts';
import { ReliefOperationsMap } from '@/components/maps/ReliefOperationsMap';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { services } from '@/services';
import { formatDateTime, formatNumber } from '@/utils/format';

export function AdminDashboardPage() {
  const navigate = useNavigate();
  const [selectedOrgDrilldown, setSelectedOrgDrilldown] = useState<string | null>(null);

  const usersQ = useQuery({ queryKey: ['admin-users'], queryFn: () => services.users.list() });
  const orgsQ = useQuery({
    queryKey: ['admin-orgs'],
    queryFn: () => services.organizations.list(),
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
  const dupQ = useQuery({
    queryKey: ['duplicate-reviews'],
    queryFn: () => services.duplicateReviews.list(),
  });
  const areasQ = useQuery({
    queryKey: ['service-areas'],
    queryFn: () => services.serviceAreas.list(),
  });
  const auditQ = useQuery({
    queryKey: ['audit-events'],
    queryFn: () => services.audit.list(),
  });

  if (
    usersQ.isLoading ||
    orgsQ.isLoading ||
    needsQ.isLoading ||
    offersQ.isLoading ||
    allocsQ.isLoading ||
    dispatchQ.isLoading
  ) {
    return <LoadingSkeleton rows={5} />;
  }

  if (usersQ.isError || orgsQ.isError || needsQ.isError) {
    return (
      <ErrorState
        message={
          (usersQ.error as Error)?.message ||
          (orgsQ.error as Error)?.message ||
          'Failed to load administrator overview.'
        }
      />
    );
  }

  const users = usersQ.data || [];
  const orgs = orgsQ.data || [];
  const needs = needsQ.data || [];
  const offers = offersQ.data || [];
  const allocs = allocsQ.data || [];
  const dispatches = dispatchQ.data || [];
  const dups = dupQ.data || [];
  const areas = areasQ.data || [];
  const audits = auditQ.data || [];

  const verifiedOrgs = orgs.filter((o) => o.verificationStatus === 'VERIFIED').length;
  const activeNeeds = needs.filter(
    (n) => n.status !== 'FULFILLED' && n.status !== 'CANCELLED'
  ).length;
  const availableOffers = offers.filter((o) => o.availableQuantity > 0).length;
  const activeAllocs = allocs.filter(
    (a) => a.status !== 'COMPLETED' && a.status !== 'CANCELLED'
  ).length;
  const ongoingDispatches = dispatches.filter(
    (d) => d.status !== 'VERIFIED' && d.status !== 'FAILED'
  ).length;
  const completedDeliveries = dispatches.filter((d) => d.status === 'VERIFIED').length;
  const pendingDups = dups.filter((d) => d.status === 'PENDING').length;

  const allocBreakdown = [
    { name: 'Confirmed', value: allocs.filter((a) => a.status === 'CONFIRMED').length },
    { name: 'In Dispatch', value: allocs.filter((a) => a.status === 'IN_DISPATCH').length },
    { name: 'Completed', value: allocs.filter((a) => a.status === 'COMPLETED').length },
    { name: 'Cancelled', value: allocs.filter((a) => a.status === 'CANCELLED').length },
  ].filter((x) => x.value > 0);

  const orgContributionData = orgs.map((o) => ({
    name: o.name.split(' ')[0],
    value: o.fulfilledUnitsCount,
  }));

  const trendData = [
    { name: 'Dec 13', requests: 3, distributed: 180 },
    { name: 'Dec 14', requests: 4, distributed: 320 },
    { name: 'Dec 15', requests: 5, distributed: 510 },
    { name: 'Dec 16', requests: 6, distributed: 690 },
    { name: 'Dec 17', requests: 7, distributed: 860 },
    { name: 'Dec 18', requests: needs.length, distributed: completedDeliveries * 400 },
  ];

  const pendingOrgs = orgs.filter((o) => o.verificationStatus !== 'VERIFIED');
  const criticalNeeds = needs.filter((n) => n.urgency === 'CRITICAL' && n.status !== 'FULFILLED');
  const pendingUsers = users.filter((u) => u.status === 'PENDING_VERIFICATION');

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Governance Intelligence"
        title="Administrator Oversight & Trust Console"
        description="Executive supervision across partner NGO verification, duplicate report governance, access policies, and immutable audit trails."
        actions={
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => navigate('/admin/audit-logs')}>
              Audit Ledger ({audits.length})
            </Button>
            <Button variant="teal" size="sm" onClick={() => navigate('/admin/duplicate-reviews')}>
              <CopyCheck className="h-4 w-4" />
              Duplicate Queue ({pendingDups})
            </Button>
          </div>
        }
      />

      {/* Executive Priority Alert Banner */}
      {(pendingDups > 0 || pendingOrgs.length > 0 || pendingUsers.length > 0) && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300/70 bg-amber-50/70 px-5 py-3.5 text-xs dark:border-amber-900 dark:bg-amber-950/30">
          <div className="flex items-center gap-2.5 text-amber-950 dark:text-amber-200">
            <ShieldCheck className="h-4 w-4 shrink-0 text-lyra-warning" />
            <span>
              <strong>Governance Attention:</strong> {pendingDups} duplicate case(s),{' '}
              {pendingOrgs.length} unverified partner organization(s), and {pendingUsers.length}{' '}
              pending account(s) await administrative review.
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => navigate('/admin/organizations')}>
              Review Partners
            </Button>
            <Button variant="amber" size="sm" onClick={() => navigate('/admin/duplicate-reviews')}>
              Resolve Duplicates
            </Button>
          </div>
        </div>
      )}

      {/* Compact Executive KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Registered Users"
          value={users.length}
          subtitle={`${pendingUsers.length} awaiting activation`}
          icon={Users}
          onClick={() => navigate('/admin/users')}
        />
        <StatCard
          title="Verified Partners"
          value={verifiedOrgs}
          subtitle={`${pendingOrgs.length} pending verification`}
          icon={Building2}
          tone="teal"
          onClick={() => navigate('/admin/organizations')}
        />
        <StatCard
          title="Active Aid Needs"
          value={activeNeeds}
          subtitle={`${criticalNeeds.length} critical priority`}
          icon={Activity}
          tone="critical"
        />
        <StatCard
          title="Available Offers"
          value={availableOffers}
          subtitle={`${activeAllocs} active allocations`}
          icon={Package}
          tone="info"
        />
        <StatCard
          title="Active Allocations"
          value={activeAllocs}
          icon={GitCompareArrows}
          tone="info"
        />
        <StatCard
          title="Ongoing Dispatches"
          value={ongoingDispatches}
          icon={Truck}
          tone="warning"
        />
        <StatCard
          title="Completed Deliveries"
          value={completedDeliveries}
          icon={CheckCircle2}
          tone="success"
        />
        <StatCard
          title="Duplicate Reviews"
          value={pendingDups}
          subtitle="Human-in-the-loop queue"
          icon={CopyCheck}
          tone={pendingDups > 0 ? 'amber' : 'success'}
          onClick={() => navigate('/admin/duplicate-reviews')}
        />
      </div>

      {/* Bento Row 1: Platform Trends & Allocation Lifecycle */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <TrendAreaChart
            title="Aid Demand & Verified Resource Distribution Trend"
            description="Derived from platform operational logs and demonstration history"
            data={trendData}
            dataKeyA="distributed"
            labelA="Units Distributed"
            dataKeyB="requests"
            labelB="Aid Needs Logged"
          />
        </div>
        <div className="lg:col-span-4">
          <StatusDonutChart
            title="Allocation Lifecycle Breakdown"
            description="Current status distribution"
            data={allocBreakdown}
          />
        </div>
      </div>

      {/* Bento Row 2: Verification Queue + Geographic Coverage */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="flex flex-col justify-between lg:col-span-5">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div>
              <CardTitle className="text-base">Verification & Escalation Queue</CardTitle>
              <p className="text-xs text-muted-foreground">
                Organizations and critical needs requiring oversight
              </p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => navigate('/admin/organizations')}>
              Directory
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {pendingOrgs.map((org) => (
              <div
                key={org.id}
                onClick={() => navigate('/admin/organizations')}
                className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-border bg-muted/25 p-3.5 transition-colors hover:border-lyra-emerald"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-foreground">{org.name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {org.headquartersCity}, {org.state} • {org.registrationNumber}
                  </p>
                </div>
                <StatusBadge status={org.verificationStatus} />
              </div>
            ))}
            {criticalNeeds.map((need) => (
              <div
                key={need.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-red-200/80 bg-red-50/50 p-3.5 dark:border-red-900/70 dark:bg-red-950/20"
              >
                <div className="flex min-w-0 items-start gap-2.5">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-lyra-critical" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">{need.title}</p>
                    <p className="text-xs text-muted-foreground">{need.serviceAreaName}</p>
                  </div>
                </div>
                <StatusBadge status={need.status} />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div>
              <CardTitle className="text-base">National Sector Coverage Map</CardTitle>
              <p className="text-xs text-muted-foreground">
                Active disaster sectors, partner hubs, and aid demands
              </p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => navigate('/admin/service-areas')}>
              Sector Details
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </CardHeader>
          <CardContent>
            <ReliefOperationsMap
              aidNeeds={needs}
              resourceOffers={offers}
              serviceAreas={areas}
              heightClass="h-[310px]"
            />
          </CardContent>
        </Card>
      </div>

      {/* Bento Row 3: Partner Distribution + Audit Timeline */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-2 lg:col-span-6">
          <CategoryBarChart
            title="Partner Organization Fulfilled Units"
            description="Click any partner bar to inspect fulfillment footprint"
            data={orgContributionData}
            barLabel="Fulfilled Units"
            onSelectBar={(entry) => setSelectedOrgDrilldown(entry.name)}
          />
          {selectedOrgDrilldown && (
            <div className="flex items-center justify-between rounded-xl border border-lyra-emerald/30 bg-card px-4 py-2 text-xs">
              <span>
                Selected partner summary: <strong>{selectedOrgDrilldown}</strong> —{' '}
                {formatNumber(
                  orgs.find((o) => o.name.startsWith(selectedOrgDrilldown))?.fulfilledUnitsCount || 0
                )}{' '}
                verified units delivered
              </span>
              <Button
                variant="link"
                size="sm"
                className="h-auto p-0 text-xs"
                onClick={() => navigate('/admin/organizations')}
              >
                Inspect in Directory
              </Button>
            </div>
          )}
        </div>

        <Card className="lg:col-span-6">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div>
              <CardTitle className="text-base">Recent Audit Activity Timeline</CardTitle>
              <p className="text-xs text-muted-foreground">
                Immutable ledger across verification, matching, and dispatches
              </p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => navigate('/admin/audit-logs')}>
              Full Ledger
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </CardHeader>
          <CardContent>
            <ol className="relative space-y-4 border-l-2 border-border pl-5">
              {audits.slice(0, 5).map((ev) => (
                <li key={ev.id} className="relative text-xs">
                  <span
                    className="absolute -left-[25px] top-1 h-2.5 w-2.5 rounded-full border-2 border-card bg-lyra-emerald"
                    aria-hidden="true"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge variant="outline" className="font-mono text-[10px]">
                      {ev.action}
                    </Badge>
                    <span className="text-[11px] text-muted-foreground">
                      {formatDateTime(ev.createdAt)}
                    </span>
                  </div>
                  <p className="mt-1 text-foreground">{ev.details}</p>
                  <p className="mt-0.5 text-[11px] text-lyra-emerald">Actor: {ev.actorName}</p>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
