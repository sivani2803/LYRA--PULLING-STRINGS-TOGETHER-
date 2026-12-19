import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { PlusCircle } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { FilterPanel, SearchBar } from '@/components/common/SearchBar';
import { ResourceCard } from '@/components/common/DomainCards';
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

export function PartnerResourcesPage() {
  const user = useAuthStore((s) => s.session?.user);
  const navigate = useNavigate();
  const orgId = user?.organizationId || 'org-1';

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const { data: offers = [], isLoading, isError, error, refetch } = useQuery({
    queryKey: ['partner-offers', orgId],
    queryFn: () => services.resourceOffers.listByOrganization(orgId),
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return offers.filter((o) => {
      if (statusFilter !== 'ALL' && o.status !== statusFilter) return false;
      if (
        q &&
        !o.resourceName.toLowerCase().includes(q) &&
        !o.locationName.toLowerCase().includes(q) &&
        !o.referenceCode.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [offers, search, statusFilter]);

  if (isLoading) return <LoadingSkeleton />;
  if (isError) return <ErrorState message={(error as Error)?.message || 'Failed to load offers'} onRetry={refetch} />;

  return (
    <div>
      <PageHeader
        title="Our Resource Offers"
        description="View stock availability, backend-reserved units, and warehouse locations."
        actions={
          <Button variant="teal" size="sm" onClick={() => navigate('/partner/resources/new')}>
            <PlusCircle className="h-4 w-4" />
            New Resource Offer
          </Button>
        }
      />

      <FilterPanel>
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search resource, reference, or hub..."
        />
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[190px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Statuses</SelectItem>
            <SelectItem value="AVAILABLE">Available</SelectItem>
            <SelectItem value="PARTIALLY_RESERVED">Partially Reserved</SelectItem>
            <SelectItem value="FULLY_ALLOCATED">Fully Allocated</SelectItem>
            <SelectItem value="EXPIRED">Expired</SelectItem>
          </SelectContent>
        </Select>
      </FilterPanel>

      {filtered.length === 0 ? (
        <EmptyState
          title="No resource offers found"
          description="Create a new resource offer to make supplies visible to field coordinators."
          action={
            <Button variant="teal" onClick={() => navigate('/partner/resources/new')}>
              Create Resource Offer
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((offer) => (
            <ResourceCard
              key={offer.id}
              offer={offer}
              onClick={() => navigate(`/partner/resources/${offer.id}`)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
