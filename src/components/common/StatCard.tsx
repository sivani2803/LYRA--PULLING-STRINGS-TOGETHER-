import { useEffect, useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/utils/cn';
import { formatNumber } from '@/utils/format';

interface StatCardProps {
  title: string;
  value: number;
  suffix?: string;
  subtitle?: string;
  icon: LucideIcon;
  tone?: 'default' | 'teal' | 'critical' | 'warning' | 'success' | 'info' | 'amber';
  trendLabel?: string;
  onClick?: () => void;
  className?: string;
}

const toneStyles: Record<
  NonNullable<StatCardProps['tone']>,
  { badge: string; accentBar: string }
> = {
  default: {
    badge: 'bg-lyra-forest/8 text-lyra-forest dark:bg-lyra-sage/15 dark:text-lyra-ivory',
    accentBar: 'bg-lyra-forest dark:bg-lyra-sage',
  },
  teal: {
    badge: 'bg-emerald-500/12 text-lyra-emerald dark:bg-emerald-500/20 dark:text-emerald-300',
    accentBar: 'bg-lyra-emerald',
  },
  success: {
    badge: 'bg-emerald-500/12 text-lyra-emerald dark:bg-emerald-500/20 dark:text-emerald-300',
    accentBar: 'bg-lyra-emerald',
  },
  critical: {
    badge: 'bg-red-500/12 text-lyra-critical dark:bg-red-500/20 dark:text-red-300',
    accentBar: 'bg-lyra-critical',
  },
  warning: {
    badge: 'bg-amber-500/15 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300',
    accentBar: 'bg-lyra-amber',
  },
  amber: {
    badge: 'bg-amber-500/15 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300',
    accentBar: 'bg-lyra-amber',
  },
  info: {
    badge: 'bg-sky-500/12 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300',
    accentBar: 'bg-sky-600 dark:bg-sky-400',
  },
};

export function StatCard({
  title,
  value,
  suffix = '',
  subtitle,
  icon: Icon,
  tone = 'default',
  trendLabel,
  onClick,
  className,
}: StatCardProps) {
  const [displayValue, setDisplayValue] = useState(value);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || value === 0) {
      setDisplayValue(value);
      return;
    }

    let frame = 0;
    const totalFrames = 20;
    const timer = window.setInterval(() => {
      frame += 1;
      const progress = Math.min(1, frame / totalFrames);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(value * eased));
      if (frame >= totalFrames) {
        window.clearInterval(timer);
      }
    }, 18);

    return () => window.clearInterval(timer);
  }, [value]);

  const styles = toneStyles[tone];

  return (
    <div
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      className={cn(
        'group relative overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-card transition-all duration-200',
        onClick &&
          'cursor-pointer hover:-translate-y-0.5 hover:border-lyra-emerald/50 hover:shadow-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        className
      )}
    >
      <div className={cn('absolute inset-x-0 top-0 h-[3px]', styles.accentBar)} aria-hidden="true" />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1.5">
          <p className="truncate text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
            {title}
          </p>
          <p className="font-display text-2xl font-bold tracking-tight text-foreground tabular-nums sm:text-[28px]">
            {formatNumber(displayValue)}
            {suffix && (
              <span className="ml-1 text-sm font-medium text-muted-foreground">{suffix}</span>
            )}
          </p>
          {subtitle && (
            <p className="truncate text-xs text-muted-foreground">{subtitle}</p>
          )}
          {trendLabel && (
            <p className="text-[11px] font-medium text-lyra-emerald">{trendLabel}</p>
          )}
        </div>
        <div
          className={cn(
            'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105',
            styles.badge
          )}
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}
