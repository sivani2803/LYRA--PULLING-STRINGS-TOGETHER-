import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Truck } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { DispatchCard } from '@/components/common/DomainCards';
import { FilterPanel } from '@/components/common/SearchBar';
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

export function VolunteerTasksPage() {
  const user = useAuthStore((s) => s.session?.user);
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState('ACTIVE');

  const { data: tasks = [], isLoading, isError, error, refetch } = useQuery({
    queryKey: ['volunteer-tasks', user?.id],
    queryFn: () => services.dispatchTasks.listByVolunteer(user!.id),
    enabled: Boolean(user?.id),
  });

  const filtered = tasks.filter((t) => {
    if (statusFilter === 'ACTIVE') return t.status !== 'VERIFIED' && t.status !== 'FAILED';
    if (statusFilter === 'ALL') return true;
    return t.status === statusFilter;
  });

  if (isLoading) return <LoadingSkeleton />;
  if (isError) return <ErrorState message={(error as Error)?.message || 'Failed to load tasks'} onRetry={refetch} />;

  return (
    <div>
      <PageHeader
        title="My Dispatch Tasks"
        description="Tap any task card for route details, coordinator instructions, and delivery proof upload."
      />

      <FilterPanel>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[210px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ACTIVE">Active Tasks</SelectItem>
            <SelectItem value="ALL">All Assigned Tasks</SelectItem>
            <SelectItem value="ASSIGNED">Assigned</SelectItem>
            <SelectItem value="IN_TRANSIT">In Transit</SelectItem>
            <SelectItem value="DELIVERED_PENDING_VERIFICATION">Awaiting Verification</SelectItem>
            <SelectItem value="VERIFIED">Verified</SelectItem>
          </SelectContent>
        </Select>
      </FilterPanel>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Truck}
          title="No dispatch tasks in this view"
          description="Check back for new coordinator assignments or switch to All Assigned Tasks."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((task) => (
            <DispatchCard
              key={task.id}
              task={task}
              onClick={() => navigate(`/volunteer/tasks/${task.id}`)}
              action={
                <Button
                  size="sm"
                  variant="teal"
                  className="w-full min-h-[42px]"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/volunteer/tasks/${task.id}`);
                  }}
                >
                  Open Task Details
                </Button>
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
