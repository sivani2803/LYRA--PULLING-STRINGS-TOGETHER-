import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { CheckCircle2, Package } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { StatCard } from '@/components/common/StatCard';
import { DispatchCard } from '@/components/common/DomainCards';
import { EmptyState, ErrorState, LoadingSkeleton } from '@/components/common/StateFeedback';
import { services } from '@/services';
import { useAuthStore } from '@/stores/authStore';

export function VolunteerHistoryPage() {
  const user = useAuthStore((s) => s.session?.user);
  const navigate = useNavigate();

  const { data: tasks = [], isLoading, isError, error, refetch } = useQuery({
    queryKey: ['volunteer-tasks', user?.id],
    queryFn: () => services.dispatchTasks.listByVolunteer(user!.id),
    enabled: Boolean(user?.id),
  });

  if (isLoading) return <LoadingSkeleton />;
  if (isError) return <ErrorState message={(error as Error)?.message || 'Unable to load history'} onRetry={refetch} />;

  const completed = tasks.filter(
    (t) => t.status === 'VERIFIED' || t.status === 'DELIVERED_PENDING_VERIFICATION'
  );
  const totalUnits = completed.reduce((sum, t) => sum + t.quantity, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Volunteer Delivery History"
        description="Completed humanitarian dispatches and verified community contributions."
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <StatCard
          title="Completed Dispatches"
          value={completed.length}
          icon={CheckCircle2}
          tone="success"
        />
        <StatCard
          title="Total Units Delivered"
          value={totalUnits}
          icon={Package}
          tone="teal"
        />
      </div>

      {completed.length === 0 ? (
        <EmptyState
          title="No completed deliveries yet"
          description="Completed and verified dispatch tasks will appear in your service record."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {completed.map((task) => (
            <DispatchCard
              key={task.id}
              task={task}
              onClick={() => navigate(`/volunteer/tasks/${task.id}`)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
