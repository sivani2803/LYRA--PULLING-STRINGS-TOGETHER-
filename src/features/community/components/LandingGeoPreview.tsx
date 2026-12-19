import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Compass, Layers, MapPin, Package, Users } from 'lucide-react';
import { GeographicContextArtwork } from '@/components/common/EditorialIllustrations';
import { ReliefOperationsMap } from '@/components/maps/ReliefOperationsMap';
import { PriorityBadge } from '@/components/common/StatusBadge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { services } from '@/services';
import { INDIA_MAP_CENTER, INDIA_MAP_DEFAULT_ZOOM } from '@/constants';
import { formatNumber } from '@/utils/format';
import { cn } from '@/utils/cn';

export function LandingGeoPreview() {
  const [selectedAreaId, setSelectedAreaId] = useState<string>('ALL');
  const [showNeeds, setShowNeeds] = useState(true);
  const [showOffers, setShowOffers] = useState(true);
  const [showDispatches, setShowDispatches] = useState(true);

  const areasQ = useQuery({
    queryKey: ['public-geo-areas'],
    queryFn: () => services.serviceAreas.list(),
  });
  const needsQ = useQuery({
    queryKey: ['public-geo-needs'],
    queryFn: () => services.aidNeeds.list(),
  });
  const offersQ = useQuery({
    queryKey: ['public-geo-offers'],
    queryFn: () => services.resourceOffers.list(),
  });
  const dispatchesQ = useQuery({
    queryKey: ['public-geo-dispatches'],
    queryFn: () => services.dispatchTasks.list(),
  });

  const areas = areasQ.data || [];
  const needs = needsQ.data || [];
  const offers = offersQ.data || [];
  const dispatches = dispatchesQ.data || [];

  const activeArea = useMemo(
    () => areas.find((a) => a.id === selectedAreaId) || areas[0] || null,
    [areas, selectedAreaId]
  );

  const visibleNeeds = useMemo(
    () =>
      selectedAreaId === 'ALL'
        ? needs
        : needs.filter((n) => n.serviceAreaId === selectedAreaId),
    [needs, selectedAreaId]
  );

  const visibleOffers = useMemo(
    () =>
      selectedAreaId === 'ALL'
        ? offers
        : offers.filter((o) => o.serviceAreaId === selectedAreaId),
    [offers, selectedAreaId]
  );

  const mapCenter: [number, number] =
    selectedAreaId !== 'ALL' && activeArea
      ? [activeArea.latitude, activeArea.longitude]
      : INDIA_MAP_CENTER;
  const mapZoom = selectedAreaId !== 'ALL' ? 8 : INDIA_MAP_DEFAULT_ZOOM;

  const areaDemand = activeArea
    ? needs
        .filter((n) => n.serviceAreaId === activeArea.id)
        .reduce((sum, n) => sum + Math.max(0, n.quantityRequired - n.quantityFulfilled), 0)
    : 0;
  const areaStock = activeArea
    ? offers
        .filter((o) => o.serviceAreaId === activeArea.id)
        .reduce((sum, o) => sum + o.availableQuantity, 0)
    : 0;

  return (
    <section className="border-y border-border bg-lyra-ivory/60 py-20 dark:bg-card/30 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-10 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-lyra-emerald">
              <Compass className="h-4 w-4" />
              <span>Geographic Intelligence</span>
            </div>
            <h2 className="font-editorial text-3xl font-semibold leading-tight text-foreground sm:text-4xl">
              Seeing demand clusters and supply corridors across terrain.
            </h2>
          </div>
          <Badge variant="amber" className="w-fit">
            Demonstration Data — Illustrative Indian Relief Sectors
          </Badge>
        </div>

        {/* Aerial Geographic Context Header Strip */}
        <div className="relative mb-6 overflow-hidden rounded-3xl border border-border shadow-card">
          <div className="aspect-[21/6] min-h-[150px] w-full">
            <GeographicContextArtwork className="h-full w-full object-cover" />
          </div>
          <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-lyra-midnight/90 via-lyra-midnight/40 to-transparent p-5 text-white sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-lyra-amber">
                  Terrain & Logistics Awareness
                </p>
                <p className="mt-1 max-w-2xl text-sm text-lyra-ivory/90">
                  From mountain landslide sectors in Wayanad and Chamoli to riverine floodplains in
                  Kamrup and Darbhanga, LYRA pairs proximity scoring with regional capacity.
                </p>
              </div>
              <span className="text-[11px] text-lyra-sage">
                Illustrative topographic terrain artwork
              </span>
            </div>
          </div>
        </div>

        {/* Service Area Filter Chips + Layer Toggles */}
        <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-card lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedAreaId('ALL')}
              className={cn(
                'rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors',
                selectedAreaId === 'ALL'
                  ? 'bg-lyra-forest text-lyra-ivory'
                  : 'bg-muted text-muted-foreground hover:text-foreground'
              )}
            >
              All Sectors ({areas.length})
            </button>
            {areas.map((area) => (
              <button
                key={area.id}
                type="button"
                onClick={() => setSelectedAreaId(area.id)}
                className={cn(
                  'rounded-lg px-3 py-1.5 text-xs font-medium transition-colors',
                  selectedAreaId === area.id
                    ? 'bg-lyra-emerald text-white'
                    : 'bg-muted/70 text-foreground hover:bg-muted'
                )}
              >
                {area.district}, {area.state}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3 text-xs lg:border-t-0 lg:pt-0">
            <Layers className="h-3.5 w-3.5 text-muted-foreground" />
            {[
              { label: 'Demand', active: showNeeds, toggle: () => setShowNeeds((v) => !v) },
              { label: 'Supply Hubs', active: showOffers, toggle: () => setShowOffers((v) => !v) },
              {
                label: 'Dispatches',
                active: showDispatches,
                toggle: () => setShowDispatches((v) => !v),
              },
            ].map((lyr) => (
              <button
                key={lyr.label}
                type="button"
                onClick={lyr.toggle}
                aria-pressed={lyr.active}
                className={cn(
                  'rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors',
                  lyr.active
                    ? 'border-lyra-emerald/50 bg-lyra-emerald/10 text-lyra-emerald'
                    : 'border-border bg-transparent text-muted-foreground'
                )}
              >
                {lyr.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <ReliefOperationsMap
              serviceAreas={areas}
              aidNeeds={showNeeds ? visibleNeeds : []}
              resourceOffers={showOffers ? visibleOffers : []}
              dispatches={showDispatches ? dispatches : []}
              center={mapCenter}
              zoom={mapZoom}
              heightClass="h-[420px]"
              onSelectArea={(area) => setSelectedAreaId(area.id)}
            />
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-border bg-card p-6 shadow-card lg:col-span-4">
            {activeArea ? (
              <div className="space-y-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-lyra-emerald">
                      {selectedAreaId === 'ALL' ? 'Featured Sector Snapshot' : 'Selected Sector'}
                    </p>
                    <h3 className="mt-1 font-display text-xl font-bold text-foreground">
                      {activeArea.name}
                    </h3>
                    <p className="flex items-center gap-1 text-xs text-muted-foreground">
                      <MapPin className="h-3.5 w-3.5 text-lyra-emerald" />
                      {activeArea.district}, {activeArea.state}
                    </p>
                  </div>
                  <PriorityBadge priority={activeArea.severityLevel} />
                </div>

                <div className="grid grid-cols-2 gap-3 rounded-2xl bg-muted/50 p-4 text-xs tabular-nums">
                  <div>
                    <p className="text-muted-foreground">Est. Affected</p>
                    <p className="mt-0.5 font-display text-lg font-bold text-foreground">
                      {formatNumber(activeArea.affectedPopulationEstimate)}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Active Volunteers</p>
                    <p className="mt-0.5 flex items-center gap-1 font-display text-lg font-bold text-foreground">
                      <Users className="h-4 w-4 text-lyra-emerald" />
                      {activeArea.activeVolunteersCount}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Unfulfilled Units</p>
                    <p className="mt-0.5 font-display text-lg font-bold text-lyra-critical">
                      {formatNumber(areaDemand)}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Local Stock Avail.</p>
                    <p className="mt-0.5 flex items-center gap-1 font-display text-lg font-bold text-lyra-emerald">
                      <Package className="h-4 w-4" />
                      {formatNumber(areaStock)}
                    </p>
                  </div>
                </div>

                <p className="text-xs leading-relaxed text-muted-foreground">
                  Coordinates ({activeArea.latitude.toFixed(2)}°N, {activeArea.longitude.toFixed(2)}
                  °E) belong to LYRA&apos;s demonstration dataset and represent illustrative disaster
                  relief operations rather than live emergencies.
                </p>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Loading sector intelligence...</p>
            )}

            <div className="mt-6 space-y-2 border-t border-border pt-4">
              <Button asChild variant="teal" size="sm" className="w-full">
                <Link to="/report-need">Report a Need in Any Sector</Link>
              </Button>
              <Button asChild variant="outline" size="sm" className="w-full">
                <Link to="/login?role=COORDINATOR">Open Full Coordinator GIS Map</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
