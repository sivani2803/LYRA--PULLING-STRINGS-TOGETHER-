import { Building2, MapPin, Package, Truck } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { PriorityBadge, StatusBadge } from './StatusBadge';
import type { AidNeed, Allocation, DispatchTask, ResourceOffer } from '@/types/domain';
import { formatDate, formatNumber, formatPercent } from '@/utils/format';
import { cn } from '@/utils/cn';

export function AidNeedCard({
  need,
  onClick,
  action,
  selected = false,
}: {
  need: AidNeed;
  onClick?: () => void;
  action?: React.ReactNode;
  selected?: boolean;
}) {
  const fulfilledPct = formatPercent(need.quantityFulfilled, need.quantityRequired);
  const allocatedPct = formatPercent(need.quantityAllocated, need.quantityRequired);
  const remaining = Math.max(0, need.quantityRequired - need.quantityAllocated);

  return (
    <Card
      className={cn(
        'group relative overflow-hidden transition-all duration-200',
        onClick && 'cursor-pointer hover:-translate-y-0.5 hover:border-lyra-emerald/50 hover:shadow-elevated',
        selected && 'border-lyra-emerald ring-2 ring-lyra-emerald/25'
      )}
      onClick={onClick}
    >
      <div
        className={cn(
          'absolute inset-y-0 left-0 w-1',
          need.urgency === 'CRITICAL'
            ? 'bg-lyra-critical'
            : need.urgency === 'HIGH'
              ? 'bg-lyra-amber'
              : 'bg-lyra-emerald'
        )}
        aria-hidden="true"
      />
      <CardContent className="space-y-3.5 p-5 pl-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-semibold tracking-wider text-muted-foreground">
            {need.referenceCode}
          </span>
          <div className="flex flex-wrap gap-1.5">
            <PriorityBadge priority={need.urgency} />
            <StatusBadge status={need.status} />
          </div>
        </div>
        <div>
          <h3 className="font-display text-base font-semibold leading-snug text-foreground">
            {need.title}
          </h3>
          <p className="mt-1.5 flex items-center gap-1.5 text-xs text-muted-foreground">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-lyra-emerald" />
            <span className="truncate">{need.serviceAreaName}</span>
          </p>
        </div>
        <div className="space-y-1.5 rounded-xl bg-muted/45 p-3">
          <div className="flex justify-between text-xs tabular-nums">
            <span className="text-muted-foreground">
              Fulfilled: <strong className="text-foreground">{formatNumber(need.quantityFulfilled)}</strong> /{' '}
              {formatNumber(need.quantityRequired)} {need.unit}
            </span>
            <span className="font-semibold text-lyra-emerald">{fulfilledPct}%</span>
          </div>
          <Progress value={fulfilledPct} />
          <div className="flex items-center justify-between text-[11px] text-muted-foreground tabular-nums">
            <span>Allocated: {allocatedPct}%</span>
            <span>
              Unallocated:{' '}
              <strong className={remaining > 0 ? 'text-lyra-critical' : 'text-foreground'}>
                {formatNumber(remaining)} {need.unit}
              </strong>
            </span>
          </div>
        </div>
        {action && <div className="pt-0.5">{action}</div>}
      </CardContent>
    </Card>
  );
}

export function ResourceCard({
  offer,
  onClick,
  action,
}: {
  offer: ResourceOffer;
  onClick?: () => void;
  action?: React.ReactNode;
}) {
  return (
    <Card
      className={cn(
        'transition-all duration-200',
        onClick && 'cursor-pointer hover:-translate-y-0.5 hover:border-lyra-emerald/50 hover:shadow-elevated'
      )}
      onClick={onClick}
    >
      <CardContent className="space-y-3.5 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-semibold tracking-wider text-muted-foreground">
            {offer.referenceCode}
          </span>
          <StatusBadge status={offer.status} />
        </div>
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-lyra-emerald">
            {offer.categoryName}
          </span>
          <h3 className="mt-0.5 font-display text-base font-semibold leading-snug text-foreground">
            {offer.resourceName}
          </h3>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
            <Building2 className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{offer.organizationName}</span>
          </p>
        </div>
        <div className="grid grid-cols-3 gap-2 rounded-xl border border-border/60 bg-muted/45 p-2.5 text-center text-xs tabular-nums">
          <div>
            <p className="text-[11px] text-muted-foreground">Total</p>
            <p className="font-semibold text-foreground">{formatNumber(offer.totalQuantity)}</p>
          </div>
          <div>
            <p className="text-[11px] text-muted-foreground">Reserved</p>
            <p className="font-semibold text-amber-700 dark:text-amber-300">
              {formatNumber(offer.reservedQuantity)}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-muted-foreground">Available</p>
            <p className="font-semibold text-lyra-emerald">
              {formatNumber(offer.availableQuantity)} {offer.unit}
            </p>
          </div>
        </div>
        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <span className="truncate">{offer.locationName}</span>
          {offer.expiryDate && (
            <span className="shrink-0 font-medium text-amber-700 dark:text-amber-300">
              Exp: {formatDate(offer.expiryDate)}
            </span>
          )}
        </div>
        {action && <div>{action}</div>}
      </CardContent>
    </Card>
  );
}

export function AllocationCard({
  allocation,
  onClick,
}: {
  allocation: Allocation;
  onClick?: () => void;
}) {
  return (
    <Card
      className={cn(
        'transition-all duration-200',
        onClick && 'cursor-pointer hover:-translate-y-0.5 hover:border-lyra-emerald/50 hover:shadow-elevated'
      )}
      onClick={onClick}
    >
      <CardContent className="space-y-2.5 p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-semibold text-muted-foreground">
            {allocation.referenceCode}
          </span>
          <StatusBadge status={allocation.status} />
        </div>
        <h3 className="font-display text-sm font-semibold text-foreground">
          {allocation.aidNeedTitle}
        </h3>
        <div className="flex items-center gap-2 text-xs text-muted-foreground tabular-nums">
          <Package className="h-3.5 w-3.5 shrink-0 text-lyra-emerald" />
          <span>
            {formatNumber(allocation.allocatedQuantity)} {allocation.unit} •{' '}
            {allocation.resourceName}
          </span>
        </div>
        <p className="text-xs text-muted-foreground">Provider: {allocation.organizationName}</p>
      </CardContent>
    </Card>
  );
}

export function DispatchCard({
  task,
  onClick,
  action,
}: {
  task: DispatchTask;
  onClick?: () => void;
  action?: React.ReactNode;
}) {
  return (
    <Card
      className={cn(
        'transition-all duration-200',
        onClick && 'cursor-pointer hover:-translate-y-0.5 hover:border-lyra-emerald/50 hover:shadow-elevated'
      )}
      onClick={onClick}
    >
      <CardContent className="space-y-3.5 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-semibold text-muted-foreground">
            {task.referenceCode}
          </span>
          <div className="flex flex-wrap gap-1.5">
            <PriorityBadge priority={task.priority} />
            <StatusBadge status={task.status} />
          </div>
        </div>
        <div>
          <h3 className="font-display text-base font-semibold leading-snug text-foreground">
            {task.resourceName}
          </h3>
          <p className="mt-0.5 text-xs font-semibold text-lyra-emerald tabular-nums">
            {formatNumber(task.quantity)} {task.unit} • {task.categoryName}
          </p>
        </div>
        <div className="space-y-2 rounded-xl border border-border/60 bg-muted/45 p-3 text-xs">
          <div className="flex items-start gap-2">
            <Truck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
            <div>
              <span className="font-semibold text-foreground">Pickup: </span>
              <span className="text-muted-foreground">{task.pickupLocation}</span>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-lyra-emerald" />
            <div>
              <span className="font-semibold text-foreground">Delivery: </span>
              <span className="text-muted-foreground">{task.deliveryLocation}</span>
            </div>
          </div>
        </div>
        <p className="line-clamp-2 text-xs text-muted-foreground">{task.coordinatorInstructions}</p>
        {action && <div>{action}</div>}
      </CardContent>
    </Card>
  );
}
