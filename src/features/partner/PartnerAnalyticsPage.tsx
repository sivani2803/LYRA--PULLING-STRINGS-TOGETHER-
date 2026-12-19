import { useQuery } from '@tanstack/react-query';
import { PageHeader } from '@/components/common/PageHeader';
import { CategoryBarChart, StatusDonutChart, TrendAreaChart } from '@/components/charts/AnalyticsCharts';
import { ErrorState, LoadingSkeleton } from '@/components/common/StateFeedback';
import { services } from '@/services';
import { useAuthStore } from '@/stores/authStore';

export function PartnerAnalyticsPage() {
  const user = useAuthStore((s) => s.session?.user);
  const orgId = user?.organizationId || 'org-1';

  const offersQ = useQuery({
    queryKey: ['partner-offers', orgId],
    queryFn: () => services.resourceOffers.listByOrganization(orgId),
  });
  const allocsQ = useQuery({
    queryKey: ['allocations'],
    queryFn: () => services.allocations.list(),
  });

  if (offersQ.isLoading || allocsQ.isLoading) return <LoadingSkeleton />;
  if (offersQ.isError) return <ErrorState message="Unable to load partner analytics." />;

  const offers = offersQ.data || [];
  const orgAllocs = (allocsQ.data || []).filter((a) => a.organizationId === orgId);

  const byCat = new Map<string, number>();
  offers.forEach((o) => {
    byCat.set(o.categoryName, (byCat.get(o.categoryName) || 0) + o.totalQuantity);
  });

  const allocBreakdown = [
    { name: 'Completed', value: orgAllocs.filter((a) => a.status === 'COMPLETED').length },
    { name: 'In Dispatch', value: orgAllocs.filter((a) => a.status === 'IN_DISPATCH').length },
    { name: 'Confirmed', value: orgAllocs.filter((a) => a.status === 'CONFIRMED').length },
    { name: 'Cancelled', value: orgAllocs.filter((a) => a.status === 'CANCELLED').length },
  ].filter((d) => d.value > 0);

  const trend = [
    { name: 'Dec 15', contributed: 400 },
    { name: 'Dec 16', contributed: 950 },
    { name: 'Dec 17', contributed: 2200 },
    { name: 'Dec 18', contributed: offers.reduce((s, o) => s + o.totalQuantity, 0) },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Partner Contribution Analytics"
        description="Category contributions, fulfillment rates, and stock deployment history."
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <TrendAreaChart
          title="Cumulative Resources Contributed"
          data={trend}
          dataKeyA="contributed"
          labelA="Total Offered Units"
        />
        <CategoryBarChart
          title="Category-wise Contributions"
          data={Array.from(byCat.entries()).map(([name, value]) => ({
            name: name.split(' ')[0],
            value,
          }))}
          barLabel="Units"
        />
        <StatusDonutChart title="Allocation Lifecycle" data={allocBreakdown} />
      </div>
    </div>
  );
}
