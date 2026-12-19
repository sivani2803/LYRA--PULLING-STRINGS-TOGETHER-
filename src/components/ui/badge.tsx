import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/utils/cn';

const badgeVariants = cva(
  'inline-flex items-center gap-1 whitespace-nowrap rounded-md border px-2 py-0.5 text-[11px] font-medium tracking-wide transition-colors',
  {
    variants: {
      variant: {
        default:
          'border-transparent bg-lyra-forest text-lyra-ivory dark:bg-lyra-emerald dark:text-lyra-midnight',
        secondary:
          'border-border bg-muted/70 text-muted-foreground',
        teal:
          'border-emerald-200/80 bg-emerald-50 text-emerald-900 dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-200',
        critical:
          'border-red-200/80 bg-red-50 text-red-800 dark:border-red-900/70 dark:bg-red-950/60 dark:text-red-300',
        warning:
          'border-amber-200/90 bg-amber-50 text-amber-900 dark:border-amber-900/70 dark:bg-amber-950/60 dark:text-amber-300',
        success:
          'border-emerald-200/80 bg-emerald-50 text-emerald-800 dark:border-emerald-900/70 dark:bg-emerald-950/60 dark:text-emerald-200',
        info:
          'border-sky-200/80 bg-sky-50 text-sky-900 dark:border-sky-900/70 dark:bg-sky-950/60 dark:text-sky-200',
        amber:
          'border-amber-300/70 bg-lyra-amber/20 text-lyra-midnight dark:border-amber-700/60 dark:text-amber-200',
        outline:
          'border-border bg-transparent text-foreground',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
