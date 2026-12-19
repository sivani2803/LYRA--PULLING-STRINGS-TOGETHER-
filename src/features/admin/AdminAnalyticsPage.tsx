import { useQuery } from '@tanstack/react-query';
import { PageHeader } from '@/components/common/PageHeader';
import {
  CategoryBarChart,
  StatusDonutChart,
  TrendAreaChart,
} from '@/components/charts/AnalyticsCharts';
import { ErrorState, LoadingSkeleton } from '@/components/common/StateFeedback';
import { services } from '@/services';

export function AdminAnalyticsPage() {
  const needsQ = useQuery({ queryKey: ['aid-needs'], queryFn: () => services.aidNeeds.list() });
  const offersQ = useQuery({
    queryKey: ['resource-offers'],
    queryFn: () => services.resourceOffers.list(),
  });
  const orgsQ = useQuery({
    queryKey: ['admin-orgs'],
    queryFn: () => services.organizations.list(),
  });

  if (needsQ.isLoading || offersQ.isLoading || orgsQ.isLoading) {
    return <LoadingSkeleton />;
  }
  if (needsQ.isError) return <ErrorState message="Failed to load analytics." />;

  const needs = needsQ.data || [];
  const offers = offersQ.data || [];
  const orgs = orgsQ.data || [];

  const categoryDemandMap = new Map<string, number>();
  needs.forEach((n) => {
    categoryDemandMap.set(
      n.categoryName,
      (categoryDemandMap.get(n.categoryName) || 0) + n.quantityRequired
    );
  });

  const demandByCategory = Array.from(categoryDemandMap.entries()).map(([name, value]) => ({
    name: name.split(' ')[0],
    value,
  }));

  const orgChartData = orgs.map((o) => ({
    name: o.name.split(' ')[0],
    value: o.fulfilledUnitsCount,
  }));

  const offerStatusData = [
    { name: 'Available', value: offers.filter((o) => o.status === 'AVAILABLE').length },
    {
      name: 'Partially Reserved',
      value: offers.filter((o) => o.status === 'PARTIALLY_RESERVED').length,
    },
    {
      name: 'Fully Allocated',
      value: offers.filter((o) => o.status === 'FULLY_ALLOCATED').length,
    },
  ].filter((x) => x.value > 0);

  const weeklyTrend = [
    { name: 'W1', demanded: 800, fulfilled: 420 },
    { name: 'W2', demanded: 1400, fulfilled: 880 },
    { name: 'W3', demanded: 2100, fulfilled: 1420 },
    { name: 'Current', demanded: needs.reduce((s, n) => s + n.quantityRequired, 0), fulfilled: needs.reduce((s, n) => s + n.quantityFulfilled, 0) },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Platform Humanitarian Analytics"
        description="Aggregate demand coverage, category load, and partner fulfillment metrics."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <TrendAreaChart
          title="Demand vs. Verified Fulfillment"
          data={weeklyTrend}
          dataKeyA="fulfilled"
          labelA="Verified Fulfilled"
          dataKeyB="demanded"
          labelB="Total Demanded"
        />
        <CategoryBarChart
          title="Aid Demand by Resource Category"
          data={demandByCategory}
          barLabel="Required Units"
        />
        <CategoryBarChart
          title="Organization Fulfilled Units"
          data={orgChartData}
          barLabel="Delivered Units"
        />
        <StatusDonutChart title="Resource Offer Utilization" data={offerStatusData} />
      </div>
    </div>
  );
}
