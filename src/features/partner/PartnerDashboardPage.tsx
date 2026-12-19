import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  GitCompareArrows,
  Lock,
  Package,
  PlusCircle,
} from 'lucide-react';
import { LYRA_MEDIA } from '@/assets/mediaRegistry';
import { PageHeader } from '@/components/common/PageHeader';
import { StatCard } from '@/components/common/StatCard';
import { ResourceCard } from '@/components/common/DomainCards';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ErrorState, LoadingSkeleton } from '@/components/common/StateFeedback';
import { CategoryBarChart } from '@/components/charts/AnalyticsCharts';
import { ReliefOperationsMap } from '@/components/maps/ReliefOperationsMap';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { services } from '@/services';
import { useAuthStore } from '@/stores/authStore';
import { formatDate, formatNumber, formatPercent } from '@/utils/format';

export function PartnerDashboardPage() {
  const user = useAuthStore((s) => s.session?.user);
  const navigate = useNavigate();
  const orgId = user?.organizationId || 'org-1';

  const offersQ = useQuery({
    queryKey: ['partner-offers', orgId],
    queryFn: () => services.resourceOffers.listByOrganization(orgId),
  });
  const allocsQ = useQuery({
    queryKey: ['allocations'],
    queryFn: () => services.allocations.list(),
  });
  const areasQ = useQuery({
    queryKey: ['service-areas'],
    queryFn: () => services.serviceAreas.list(),
  });

  if (offersQ.isLoading || allocsQ.isLoading) return <LoadingSkeleton />;
  if (offersQ.isError) return <ErrorState message="Unable to load partner dashboard." />;

  const offers = offersQ.data || [];
  const allAllocs = allocsQ.data || [];
  const areas = areasQ.data || [];
  const orgAllocs = allAllocs.filter((a) => a.organizationId === orgId);

  const totalOffered = offers.reduce((s, o) => s + o.totalQuantity, 0);
  const totalAvailable = offers.reduce((s, o) => s + o.availableQuantity, 0);
  const totalReserved = offers.reduce((s, o) => s + o.reservedQuantity, 0);
  const fulfilledCount = orgAllocs.filter((a) => a.status === 'COMPLETED').length;
  const expiringOffers = offers.filter((o) => Boolean(o.expiryDate));
  const utilizationPct = formatPercent(totalReserved, totalOffered);

  const categoryMap = new Map<string, number>();
  offers.forEach((o) => {
    categoryMap.set(o.categoryName, (categoryMap.get(o.categoryName) || 0) + o.totalQuantity);
  });
  const categoryData = Array.from(categoryMap.entries()).map(([name, value]) => ({
    name: name.split(' ')[0],
    value,
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Resource Intelligence"
        title="Partner Organization Dashboard"
        description={`${user?.organizationName || 'Partner Hub'} — monitor regional warehouse inventory, backend-reserved stock, and verified community delivery impact.`}
        actions={
          <Button variant="teal" size="sm" onClick={() => navigate('/partner/resources/new')}>
            <PlusCircle className="h-4 w-4" />
            Create Resource Offer
          </Button>
        }
      />

      {/* Partner Stewardship Banner with Logistics Photography */}
      <div className="relative overflow-hidden rounded-3xl border border-border bg-lyra-forest text-lyra-ivory shadow-card">
        <div className="grid items-center lg:grid-cols-12">
          <div className="space-y-4 p-6 sm:p-8 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="amber">Verified Partner Hub</Badge>
              <span className="inline-flex items-center gap-1 text-xs text-lyra-sage">
                <Lock className="h-3.5 w-3.5 text-lyra-amber" />
                Reserved quantities backend-enforced
              </span>
            </div>
            <h2 className="font-editorial text-2xl font-semibold text-white sm:text-3xl">
              {user?.organizationName || 'Partner Logistics Network'}
            </h2>
            <p className="max-w-xl text-sm leading-relaxed text-lyra-sage">
              {utilizationPct}% of your pledged humanitarian stock is currently reserved or
              deployed to active disaster sectors, with {formatNumber(totalAvailable)} units ready
              for coordinator matching.
            </p>
            <div className="max-w-md space-y-1.5 pt-1">
              <div className="flex justify-between text-xs text-lyra-ivory/90 tabular-nums">
                <span>Contribution Utilization</span>
                <span className="font-semibold text-lyra-amber">{utilizationPct}%</span>
              </div>
              <Progress
                value={utilizationPct}
                className="bg-white/15"
                indicatorClassName="bg-lyra-amber"
              />
            </div>
          </div>

          <div className="relative hidden h-full min-h-[210px] lg:col-span-5 lg:block">
            <img
              src={LYRA_MEDIA.resourceLogistics.src}
              alt={LYRA_MEDIA.resourceLogistics.alt}
              className="h-full w-full object-cover"
            />
            <div
              className="absolute inset-0 bg-gradient-to-r from-lyra-forest via-lyra-forest/35 to-transparent"
              aria-hidden="true"
            />
          </div>
        </div>
      </div>

      {/* Inventory & Allocation KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard title="Total Offered" value={totalOffered} icon={Package} />
        <StatCard title="Available Units" value={totalAvailable} icon={CheckCircle2} tone="teal" />
        <StatCard
          title="Reserved (Backend)"
          value={totalReserved}
          subtitle="Locked by allocations"
          icon={Clock}
          tone="amber"
        />
        <StatCard
          title="Active Allocations"
          value={
            orgAllocs.filter((a) => a.status !== 'CANCELLED' && a.status !== 'COMPLETED').length
          }
          icon={GitCompareArrows}
          tone="info"
          onClick={() => navigate('/partner/allocations')}
        />
        <StatCard
          title="Fulfilled Deliveries"
          value={fulfilledCount}
          icon={CheckCircle2}
          tone="success"
        />
      </div>

      {/* Expiring Perishable Alerts */}
      {expiringOffers.length > 0 && (
        <Card className="border-amber-300/70 bg-amber-50/50 dark:border-amber-900 dark:bg-amber-950/20">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <AlertCircle className="h-4 w-4 text-lyra-warning" />
              Perishable / Expiring Resource Batches ({expiringOffers.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            {expiringOffers.map((off) => (
              <div
                key={off.id}
                onClick={() => navigate(`/partner/resources/${off.id}`)}
                className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-border bg-card p-3.5 text-xs transition-colors hover:border-lyra-emerald"
              >
                <div>
                  <p className="font-semibold text-foreground">{off.resourceName}</p>
                  <p className="text-muted-foreground">
                    Available: {formatNumber(off.availableQuantity)} {off.unit} • Expires{' '}
                    <strong className="text-amber-800 dark:text-amber-300">
                      {formatDate(off.expiryDate)}
                    </strong>
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" />
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Bento Analytics + Geographic Footprint + Allocation Activity */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <CategoryBarChart
            title="Category Inventory Breakdown"
            description="Total pledged units per supply category"
            data={categoryData}
            barLabel="Total Units"
          />
        </div>

        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div>
              <CardTitle className="text-base">Recent Allocation Activity</CardTitle>
              <p className="text-xs text-muted-foreground">
                Live coordinator reservations and completed handovers from your stock
              </p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => navigate('/partner/allocations')}>
              View All
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {orgAllocs.slice(0, 4).map((alloc) => (
              <div
                key={alloc.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-muted/25 p-3.5 text-xs"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-foreground">{alloc.aidNeedTitle}</p>
                  <p className="text-muted-foreground tabular-nums">
                    {formatNumber(alloc.allocatedQuantity)} {alloc.unit} • {alloc.resourceName}
                  </p>
                </div>
                <StatusBadge status={alloc.status} />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Staging Hub Geographic Map */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Regional Staging Hub & Sector Coverage</CardTitle>
        </CardHeader>
        <CardContent>
          <ReliefOperationsMap
            resourceOffers={offers}
            serviceAreas={areas}
            heightClass="h-[290px]"
          />
        </CardContent>
      </Card>

      {/* Active Offers Grid */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold">Active Resource Offers</h2>
          <Button variant="ghost" size="sm" onClick={() => navigate('/partner/resources')}>
            Manage All ({offers.length})
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {offers.slice(0, 3).map((offer) => (
            <ResourceCard
              key={offer.id}
              offer={offer}
              onClick={() => navigate(`/partner/resources/${offer.id}`)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
