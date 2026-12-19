import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Info,
  ShieldAlert,
  Truck,
  XCircle,
} from 'lucide-react';
import { Badge, type BadgeProps } from '@/components/ui/badge';
import type { UrgencyLevel } from '@/types/domain';
import { cn } from '@/utils/cn';

const STATUS_META: Record<
  string,
  { label: string; variant: BadgeProps['variant']; Icon: typeof Clock; dotClass?: string }
> = {
  ACTIVE: { label: 'Active', variant: 'success', Icon: CheckCircle2, dotClass: 'bg-lyra-emerald' },
  VERIFIED: { label: 'Verified', variant: 'success', Icon: CheckCircle2, dotClass: 'bg-lyra-emerald' },
  COMPLETED: { label: 'Completed', variant: 'success', Icon: CheckCircle2, dotClass: 'bg-lyra-emerald' },
  FULFILLED: { label: 'Fulfilled', variant: 'success', Icon: CheckCircle2, dotClass: 'bg-lyra-emerald' },
  AVAILABLE: { label: 'Available', variant: 'teal', Icon: CheckCircle2, dotClass: 'bg-lyra-emerald' },
  CONFIRMED: { label: 'Confirmed', variant: 'info', Icon: CheckCircle2, dotClass: 'bg-sky-600' },
  PARTIALLY_FULFILLED: { label: 'Partially Fulfilled', variant: 'info', Icon: Info },
  PARTIALLY_RESERVED: { label: 'Partially Reserved', variant: 'info', Icon: Info },
  OPEN: { label: 'Open', variant: 'warning', Icon: Clock },
  SUBMITTED: { label: 'Submitted', variant: 'info', Icon: Clock },
  PENDING: { label: 'Pending', variant: 'warning', Icon: Clock },
  PENDING_VERIFICATION: { label: 'Pending Verification', variant: 'warning', Icon: Clock },
  UNDER_REVIEW: { label: 'Under Review', variant: 'warning', Icon: Clock },
  ASSIGNED: { label: 'Assigned', variant: 'info', Icon: Truck },
  ACCEPTED: { label: 'Accepted', variant: 'info', Icon: Truck },
  PICKED_UP: { label: 'Picked Up', variant: 'teal', Icon: Truck },
  IN_TRANSIT: { label: 'In Transit', variant: 'teal', Icon: Truck },
  IN_DISPATCH: { label: 'In Dispatch', variant: 'teal', Icon: Truck },
  DELIVERED_PENDING_VERIFICATION: {
    label: 'Awaiting Verification',
    variant: 'warning',
    Icon: Clock,
  },
  FULLY_ALLOCATED: { label: 'Fully Allocated', variant: 'secondary', Icon: Info },
  FLAGGED_DUPLICATE: { label: 'Potential Duplicate', variant: 'warning', Icon: AlertTriangle },
  CONFIRMED_DUPLICATE: { label: 'Confirmed Duplicate', variant: 'secondary', Icon: Info },
  NOT_DUPLICATE: { label: 'Distinct Report', variant: 'teal', Icon: CheckCircle2 },
  ESCALATED: { label: 'Escalated', variant: 'critical', Icon: ShieldAlert },
  SUSPENDED: { label: 'Suspended', variant: 'critical', Icon: XCircle },
  REJECTED: { label: 'Rejected', variant: 'critical', Icon: XCircle },
  CANCELLED: { label: 'Cancelled', variant: 'critical', Icon: XCircle },
  FAILED: { label: 'Failed', variant: 'critical', Icon: XCircle },
  EXPIRED: { label: 'Expired', variant: 'secondary', Icon: XCircle },
  WITHDRAWN: { label: 'Withdrawn', variant: 'secondary', Icon: XCircle },
  DEACTIVATED: { label: 'Deactivated', variant: 'secondary', Icon: XCircle },
};

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const meta = STATUS_META[status] || {
    label: status.replace(/_/g, ' '),
    variant: 'outline' as const,
    Icon: Info,
  };
  const Icon = meta.Icon;
  return (
    <Badge variant={meta.variant} className={className}>
      {meta.dotClass ? (
        <span className={cn('h-1.5 w-1.5 rounded-full', meta.dotClass)} aria-hidden="true" />
      ) : (
        <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      )}
      <span>{meta.label}</span>
    </Badge>
  );
}

const PRIORITY_META: Record<
  UrgencyLevel,
  { label: string; variant: BadgeProps['variant']; prefix: string }
> = {
  CRITICAL: { label: 'Critical', variant: 'critical', prefix: 'P1' },
  HIGH: { label: 'High', variant: 'warning', prefix: 'P2' },
  MEDIUM: { label: 'Medium', variant: 'info', prefix: 'P3' },
  LOW: { label: 'Low', variant: 'secondary', prefix: 'P4' },
};

export function PriorityBadge({ priority }: { priority: UrgencyLevel }) {
  const meta = PRIORITY_META[priority];
  return (
    <Badge variant={meta.variant}>
      <span className="font-mono text-[10px] font-bold">{meta.prefix}</span>
      <span>{meta.label}</span>
    </Badge>
  );
}
