import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCheck } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/common/PageHeader';
import { FilterPanel } from '@/components/common/SearchBar';
import { NotificationItemCard } from '@/components/common/NotificationItem';
import { EmptyState, ErrorState, LoadingSkeleton } from '@/components/common/StateFeedback';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { services } from '@/services';
import { useAuthStore } from '@/stores/authStore';

export function NotificationsPage() {
  const session = useAuthStore((s) => s.session);
  const role = session?.role || 'VOLUNTEER';
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [readFilter, setReadFilter] = useState<'ALL' | 'UNREAD' | 'READ'>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');

  const {
    data: notifications = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['notifications', role],
    queryFn: () => services.notifications.listForRole(role, session?.user.id),
  });

  const markReadMutation = useMutation({
    mutationFn: (id: string) => services.notifications.markRead(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });

  const markAllMutation = useMutation({
    mutationFn: () => services.notifications.markAllRead(role, session?.user.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      toast.success('All notifications marked as read');
    },
  });

  const filtered = useMemo(() => {
    return notifications.filter((n) => {
      if (readFilter === 'UNREAD' && n.read) return false;
      if (readFilter === 'READ' && !n.read) return false;
      if (categoryFilter !== 'ALL' && n.category !== categoryFilter) return false;
      return true;
    });
  }, [notifications, readFilter, categoryFilter]);

  if (isLoading) return <LoadingSkeleton rows={5} />;
  if (isError) {
    return <ErrorState message={(error as Error)?.message || 'Failed to load notifications'} onRetry={refetch} />;
  }

  return (
    <div>
      <PageHeader
        title="Notification Center"
        description="Operational alerts, allocation events, delivery updates, and verification requests."
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={() => markAllMutation.mutate()}
            disabled={notifications.every((n) => n.read)}
          >
            <CheckCheck className="h-4 w-4" />
            Mark all as read
          </Button>
        }
      />

      <FilterPanel>
        <Select value={readFilter} onValueChange={(v) => setReadFilter(v as typeof readFilter)}>
          <SelectTrigger className="w-[150px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Status</SelectItem>
            <SelectItem value="UNREAD">Unread Only</SelectItem>
            <SelectItem value="READ">Read Only</SelectItem>
          </SelectContent>
        </Select>

        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-[210px]">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Categories</SelectItem>
            <SelectItem value="CRITICAL_AID">Critical Aid</SelectItem>
            <SelectItem value="RESOURCE_AVAILABILITY">Resource Availability</SelectItem>
            <SelectItem value="ALLOCATION">Allocation</SelectItem>
            <SelectItem value="DISPATCH">Dispatch</SelectItem>
            <SelectItem value="DELIVERY">Delivery</SelectItem>
            <SelectItem value="VERIFICATION">Verification</SelectItem>
            <SelectItem value="DUPLICATE_ALERT">Duplicate Alert</SelectItem>
            <SelectItem value="SYSTEM">System</SelectItem>
          </SelectContent>
        </Select>
      </FilterPanel>

      {filtered.length === 0 ? (
        <EmptyState
          title="No notifications match your filter"
          description="You are caught up on operational notifications."
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => (
            <NotificationItemCard
              key={item.id}
              item={item}
              onMarkRead={(id) => markReadMutation.mutate(id)}
              onNavigate={(route) => navigate(route)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
