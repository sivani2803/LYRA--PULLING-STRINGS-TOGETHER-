import { useQuery } from '@tanstack/react-query';
import { PageHeader } from '@/components/common/PageHeader';
import { PriorityBadge } from '@/components/common/StatusBadge';
import { ErrorState, LoadingSkeleton } from '@/components/common/StateFeedback';
import { ReliefOperationsMap } from '@/components/maps/ReliefOperationsMap';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { services } from '@/services';
import { formatNumber, formatPercent } from '@/utils/format';

export function AdminServiceAreasPage() {
  const areasQ = useQuery({ queryKey: ['service-areas'], queryFn: () => services.serviceAreas.list() });
  const needsQ = useQuery({ queryKey: ['aid-needs'], queryFn: () => services.aidNeeds.list() });
  const offersQ = useQuery({
    queryKey: ['resource-offers'],
    queryFn: () => services.resourceOffers.list(),
  });

  if (areasQ.isLoading || needsQ.isLoading || offersQ.isLoading) {
    return <LoadingSkeleton />;
  }
  if (areasQ.isError) {
    return <ErrorState message={(areasQ.error as Error)?.message || 'Failed to load service areas'} />;
  }

  const areas = areasQ.data || [];
  const needs = needsQ.data || [];
  const offers = offersQ.data || [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Service Areas & Regional Coverage"
        description="Monitor regional aid demand, resource availability, and active volunteer coverage."
      />

      <ReliefOperationsMap
        serviceAreas={areas}
        aidNeeds={needs}
        resourceOffers={offers}
        heightClass="h-[380px]"
      />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {areas.map((area) => {
          const areaNeeds = needs.filter((n) => n.serviceAreaId === area.id);
          const totalReq = areaNeeds.reduce((s, n) => s + n.quantityRequired, 0);
          const totalFul = areaNeeds.reduce((s, n) => s + n.quantityFulfilled, 0);
          const areaAvail = offers
            .filter((o) => o.serviceAreaId === area.id)
            .reduce((s, o) => s + o.availableQuantity, 0);
          const coveragePct = totalReq > 0 ? formatPercent(totalFul, totalReq) : 100;

          return (
            <Card key={area.id}>
              <CardContent className="space-y-3 p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display text-base font-semibold">{area.name}</h3>
                    <p className="text-xs text-muted-foreground">
                      {area.district}, {area.state}
                    </p>
                  </div>
                  <PriorityBadge priority={area.severityLevel} />
                </div>
                <div className="grid grid-cols-2 gap-2 rounded-xl bg-muted/50 p-3 text-xs">
                  <div>
                    <p className="text-muted-foreground">Est. Affected</p>
                    <p className="font-semibold">{formatNumber(area.affectedPopulationEstimate)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Volunteers</p>
                    <p className="font-semibold">{area.activeVolunteersCount}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Aid Demand</p>
                    <p className="font-semibold">{formatNumber(totalReq)} units</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Local Stock</p>
                    <p className="font-semibold text-lyra-teal">
                      {formatNumber(areaAvail)} units
                    </p>
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Fulfillment Coverage</span>
                    <span className="font-medium">{coveragePct}%</span>
                  </div>
                  <Progress value={coveragePct} />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
