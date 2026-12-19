import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { List, Map as MapIcon } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { AidNeedCard } from '@/components/common/DomainCards';
import { ErrorState, LoadingSkeleton } from '@/components/common/StateFeedback';
import { ReliefOperationsMap } from '@/components/maps/ReliefOperationsMap';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { services } from '@/services';

export function CoordinatorMapPage() {
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');
  const [showNeeds, setShowNeeds] = useState(true);
  const [showOffers, setShowOffers] = useState(true);
  const [showAreas, setShowAreas] = useState(true);
  const [showDispatches, setShowDispatches] = useState(true);

  const needsQ = useQuery({ queryKey: ['aid-needs'], queryFn: () => services.aidNeeds.list() });
  const offersQ = useQuery({
    queryKey: ['resource-offers'],
    queryFn: () => services.resourceOffers.list(),
  });
  const areasQ = useQuery({
    queryKey: ['service-areas'],
    queryFn: () => services.serviceAreas.list(),
  });
  const dispatchesQ = useQuery({
    queryKey: ['dispatches'],
    queryFn: () => services.dispatchTasks.list(),
  });

  if (needsQ.isLoading || offersQ.isLoading || areasQ.isLoading) return <LoadingSkeleton />;
  if (needsQ.isError) return <ErrorState message="Unable to load geographic operations map." />;

  const needs = needsQ.data || [];
  const offers = offersQ.data || [];
  const areas = areasQ.data || [];
  const dispatches = dispatchesQ.data || [];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Geographic Operations Map"
        description="Visualize aid demand hotspots, partner staging hubs, service sectors, and active dispatches across India."
        actions={
          <div className="flex rounded-xl border border-border bg-card p-1">
            <Button
              size="sm"
              variant={viewMode === 'map' ? 'teal' : 'ghost'}
              onClick={() => setViewMode('map')}
            >
              <MapIcon className="h-4 w-4" />
              Map
            </Button>
            <Button
              size="sm"
              variant={viewMode === 'list' ? 'teal' : 'ghost'}
              onClick={() => setViewMode('list')}
            >
              <List className="h-4 w-4" />
              List
            </Button>
          </div>
        }
      />

      <div className="flex flex-wrap items-center gap-5 rounded-2xl border border-border bg-card p-4 text-xs">
        <div className="flex items-center gap-2">
          <Switch id="lyr-needs" checked={showNeeds} onCheckedChange={setShowNeeds} />
          <Label htmlFor="lyr-needs">Aid Needs ({needs.length})</Label>
        </div>
        <div className="flex items-center gap-2">
          <Switch id="lyr-offers" checked={showOffers} onCheckedChange={setShowOffers} />
          <Label htmlFor="lyr-offers">Resource Offers ({offers.length})</Label>
        </div>
        <div className="flex items-center gap-2">
          <Switch id="lyr-areas" checked={showAreas} onCheckedChange={setShowAreas} />
          <Label htmlFor="lyr-areas">Service Areas ({areas.length})</Label>
        </div>
        <div className="flex items-center gap-2">
          <Switch id="lyr-disp" checked={showDispatches} onCheckedChange={setShowDispatches} />
          <Label htmlFor="lyr-disp">Dispatches ({dispatches.length})</Label>
        </div>
      </div>

      {viewMode === 'map' ? (
        <ReliefOperationsMap
          aidNeeds={showNeeds ? needs : []}
          resourceOffers={showOffers ? offers : []}
          serviceAreas={showAreas ? areas : []}
          dispatches={showDispatches ? dispatches : []}
          heightClass="h-[520px]"
          onSelectNeed={(need) => navigate(`/coordinator/needs/${need.id}`)}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {needs.map((need) => (
            <AidNeedCard
              key={need.id}
              need={need}
              onClick={() => navigate(`/coordinator/needs/${need.id}`)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
