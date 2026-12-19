import { format, formatDistanceToNow, isValid, parseISO } from 'date-fns';

export function formatDateTime(value?: string | null): string {
  if (!value) return '—';
  const parsed = parseISO(value);
  if (!isValid(parsed)) return value;
  return format(parsed, 'dd MMM yyyy, HH:mm');
}

export function formatDate(value?: string | null): string {
  if (!value) return '—';
  const parsed = parseISO(value);
  if (!isValid(parsed)) return value;
  return format(parsed, 'dd MMM yyyy');
}

export function formatRelativeTime(value?: string | null): string {
  if (!value) return '—';
  const parsed = parseISO(value);
  if (!isValid(parsed)) return value;
  return formatDistanceToNow(parsed, { addSuffix: true });
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-IN').format(value);
}

export function formatPercent(value: number, total: number): number {
  if (total <= 0) return 0;
  return Math.min(100, Math.round((value / total) * 100));
}
