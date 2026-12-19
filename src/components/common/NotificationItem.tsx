import { Bell, Check } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { NotificationItem as NotificationRecord } from '@/types/domain';
import { formatRelativeTime } from '@/utils/format';
import { cn } from '@/utils/cn';

export function NotificationItemCard({
  item,
  onMarkRead,
  onNavigate,
}: {
  item: NotificationRecord;
  onMarkRead: (id: string) => void;
  onNavigate?: (route: string) => void;
}) {
  return (
    <div
      className={cn(
        'flex flex-col gap-2 rounded-2xl border p-4 transition-colors sm:flex-row sm:items-start sm:justify-between',
        item.read
          ? 'border-border bg-card'
          : 'border-teal-200 bg-teal-50/40 dark:border-teal-900 dark:bg-teal-950/20'
      )}
    >
      <div className="flex items-start gap-3">
        <div
          className={cn(
            'mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl',
            item.read ? 'bg-muted text-muted-foreground' : 'bg-lyra-teal text-white'
          )}
        >
          <Bell className="h-4 w-4" aria-hidden="true" />
        </div>
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="text-sm font-semibold text-foreground">{item.title}</h4>
            <Badge variant="outline">{item.category.replace(/_/g, ' ')}</Badge>
            {!item.read && <Badge variant="teal">Unread</Badge>}
          </div>
          <p className="text-sm text-muted-foreground">{item.message}</p>
          <p className="text-xs text-muted-foreground">{formatRelativeTime(item.createdAt)}</p>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {item.actionRoute && onNavigate && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              if (!item.read) onMarkRead(item.id);
              onNavigate(item.actionRoute!);
            }}
          >
            Open
          </Button>
        )}
        {!item.read && (
          <Button variant="ghost" size="sm" onClick={() => onMarkRead(item.id)}>
            <Check className="h-4 w-4" />
            Mark read
          </Button>
        )}
      </div>
    </div>
  );
}
