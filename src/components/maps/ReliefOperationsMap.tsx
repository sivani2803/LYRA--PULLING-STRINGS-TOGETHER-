import { useEffect } from 'react';
import { CircleMarker, MapContainer, Polyline, Popup, TileLayer, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { INDIA_MAP_CENTER, INDIA_MAP_DEFAULT_ZOOM } from '@/constants';
import type { AidNeed, DispatchTask, ResourceOffer, ServiceArea } from '@/types/domain';
import { MapLegend } from '@/components/common/MapLegend';
import { PriorityBadge, StatusBadge } from '@/components/common/StatusBadge';
import { formatNumber } from '@/utils/format';

interface ReliefOperationsMapProps {
  aidNeeds?: AidNeed[];
  resourceOffers?: ResourceOffer[];
  serviceAreas?: ServiceArea[];
  dispatches?: DispatchTask[];
  heightClass?: string;
  center?: [number, number];
  zoom?: number;
  showLegend?: boolean;
  onSelectNeed?: (need: AidNeed) => void;
  onSelectArea?: (area: ServiceArea) => void;
  onSelectOffer?: (offer: ResourceOffer) => void;
}

function RecenterMap({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom);
  }, [map, center, zoom]);
  return null;
}

export function ReliefOperationsMap({
  aidNeeds = [],
  resourceOffers = [],
  serviceAreas = [],
  dispatches = [],
  heightClass = 'h-[440px]',
  center = INDIA_MAP_CENTER,
  zoom = INDIA_MAP_DEFAULT_ZOOM,
  showLegend = true,
  onSelectNeed,
  onSelectArea,
  onSelectOffer,
}: ReliefOperationsMapProps) {
  return (
    <div className="space-y-3">
      <div
        className={`relative w-full overflow-hidden rounded-2xl border border-border shadow-card ${heightClass}`}
      >
        <MapContainer
          center={center}
          zoom={zoom}
          scrollWheelZoom={false}
          className="h-full w-full"
        >
          <RecenterMap center={center} zoom={zoom} />
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {serviceAreas.map((area) => (
            <CircleMarker
              key={`area-${area.id}`}
              center={[area.latitude, area.longitude]}
              radius={16}
              pathOptions={{
                color: '#236B8E',
                fillColor: '#236B8E',
                fillOpacity: 0.16,
                weight: 1.5,
              }}
              eventHandlers={
                onSelectArea
                  ? {
                      click: () => onSelectArea(area),
                    }
                  : undefined
              }
            >
              <Popup>
                <div className="space-y-1 text-xs">
                  <p className="font-semibold text-slate-900">{area.name}</p>
                  <p className="text-slate-600">
                    {area.district}, {area.state}
                  </p>
                  <p>Est. affected: {formatNumber(area.affectedPopulationEstimate)}</p>
                  <p>Active volunteers: {area.activeVolunteersCount}</p>
                </div>
              </Popup>
            </CircleMarker>
          ))}

          {dispatches.map((task) => (
            <Polyline
              key={`route-${task.id}`}
              positions={[
                [task.pickupLatitude, task.pickupLongitude],
                [task.deliveryLatitude, task.deliveryLongitude],
              ]}
              pathOptions={{
                color: '#168C72',
                weight: 2,
                dashArray: '5 6',
                opacity: 0.7,
              }}
            />
          ))}

          {resourceOffers.map((offer) => (
            <CircleMarker
              key={`offer-${offer.id}`}
              center={[offer.latitude, offer.longitude]}
              radius={8}
              pathOptions={{
                color: '#12372A',
                fillColor: '#168C72',
                fillOpacity: 0.9,
                weight: 2,
              }}
              eventHandlers={
                onSelectOffer
                  ? {
                      click: () => onSelectOffer(offer),
                    }
                  : undefined
              }
            >
              <Popup>
                <div className="space-y-1 text-xs">
                  <p className="font-semibold text-slate-900">{offer.resourceName}</p>
                  <p className="text-slate-600">{offer.organizationName}</p>
                  <p>
                    Available: <strong>{formatNumber(offer.availableQuantity)}</strong> {offer.unit}
                  </p>
                  <p className="text-slate-500">{offer.locationName}</p>
                </div>
              </Popup>
            </CircleMarker>
          ))}

          {aidNeeds.map((need) => {
            const isCritical = need.urgency === 'CRITICAL';
            return (
              <CircleMarker
                key={`need-${need.id}`}
                center={[need.latitude, need.longitude]}
                radius={isCritical ? 10 : 8}
                pathOptions={{
                  color: isCritical ? '#C73D3D' : '#D98A16',
                  fillColor: isCritical ? '#C73D3D' : '#F4B942',
                  fillOpacity: 0.92,
                  weight: 2,
                }}
                eventHandlers={
                  onSelectNeed
                    ? {
                        click: () => onSelectNeed(need),
                      }
                    : undefined
                }
              >
                <Popup>
                  <div className="space-y-1.5 text-xs">
                    <div className="flex items-center gap-1.5">
                      <PriorityBadge priority={need.urgency} />
                      <StatusBadge status={need.status} />
                    </div>
                    <p className="font-semibold text-slate-900">{need.title}</p>
                    <p className="text-slate-600">{need.locationAddress}</p>
                    <p>
                      Fulfilled: {formatNumber(need.quantityFulfilled)} /{' '}
                      {formatNumber(need.quantityRequired)} {need.unit}
                    </p>
                  </div>
                </Popup>
              </CircleMarker>
            );
          })}

          {dispatches.map((task) => (
            <CircleMarker
              key={`disp-${task.id}`}
              center={[task.deliveryLatitude, task.deliveryLongitude]}
              radius={6}
              pathOptions={{
                color: '#101C24',
                fillColor: '#236B8E',
                fillOpacity: 0.92,
                weight: 2,
              }}
            >
              <Popup>
                <div className="space-y-1 text-xs">
                  <p className="font-semibold">{task.referenceCode}</p>
                  <p>{task.resourceName}</p>
                  <p>Volunteer: {task.volunteerName}</p>
                  <StatusBadge status={task.status} />
                </div>
              </Popup>
            </CircleMarker>
          ))}
        </MapContainer>
      </div>
      {showLegend && <MapLegend />}
    </div>
  );
}
