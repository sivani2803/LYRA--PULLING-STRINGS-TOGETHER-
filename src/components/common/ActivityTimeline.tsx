import { CheckCircle2, Circle, Clock, XCircle } from 'lucide-react';
import { cn } from '@/utils/cn';
import { formatDateTime } from '@/utils/format';

export interface TimelineStep {
  id: string;
  title: string;
  subtitle?: string;
  timestamp?: string;
  state: 'completed' | 'current' | 'upcoming' | 'failed';
}

export function ActivityTimeline({ steps }: { steps: TimelineStep[] }) {
  return (
    <ol className="relative space-y-5 border-l-2 border-border pl-6">
      {steps.map((step) => {
        const Icon =
          step.state === 'completed'
            ? CheckCircle2
            : step.state === 'current'
              ? Clock
              : step.state === 'failed'
                ? XCircle
                : Circle;

        return (
          <li key={step.id} className="relative">
            <span
              className={cn(
                'absolute -left-[33px] top-0.5 flex h-6 w-6 items-center justify-center rounded-full border bg-card',
                step.state === 'completed' && 'border-lyra-success text-lyra-success',
                step.state === 'current' && 'border-lyra-teal text-lyra-teal',
                step.state === 'failed' && 'border-lyra-critical text-lyra-critical',
                step.state === 'upcoming' && 'border-border text-muted-foreground'
              )}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <div className="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:justify-between">
              <p
                className={cn(
                  'text-sm font-medium',
                  step.state === 'upcoming' ? 'text-muted-foreground' : 'text-foreground'
                )}
              >
                {step.title}
              </p>
              {step.timestamp && (
                <time className="text-xs text-muted-foreground">
                  {formatDateTime(step.timestamp)}
                </time>
              )}
            </div>
            {step.subtitle && (
              <p className="mt-0.5 text-xs text-muted-foreground">{step.subtitle}</p>
            )}
          </li>
        );
      })}
    </ol>
  );
}
