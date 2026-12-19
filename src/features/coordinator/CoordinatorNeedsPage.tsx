import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { PageHeader } from '@/components/common/PageHeader';
import { FilterPanel, SearchBar } from '@/components/common/SearchBar';
import { AidNeedCard } from '@/components/common/DomainCards';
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

export function CoordinatorNeedsPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [urgencyFilter, setUrgencyFilter] = useState('ALL');
  const [areaFilter, setAreaFilter] = useState('ALL');

  const needsQ = useQuery({ queryKey: ['aid-needs'], queryFn: () => services.aidNeeds.list() });
  const catsQ = useQuery({ queryKey: ['categories'], queryFn: () => services.categories.list() });
  const areasQ = useQuery({ queryKey: ['service-areas'], queryFn: () => services.serviceAreas.list() });

  const needs = needsQ.data || [];
  const categories = catsQ.data || [];
  const areas = areasQ.data || [];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return needs.filter((n) => {
      if (categoryFilter !== 'ALL' && n.categoryId !== categoryFilter) return false;
      if (urgencyFilter !== 'ALL' && n.urgency !== urgencyFilter) return false;
      if (areaFilter !== 'ALL' && n.serviceAreaId !== areaFilter) return false;
      if (
        q &&
        !n.title.toLowerCase().includes(q) &&
        !n.referenceCode.toLowerCase().includes(q) &&
        !n.locationAddress.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [needs, search, categoryFilter, urgencyFilter, areaFilter]);

  if (needsQ.isLoading) return <LoadingSkeleton />;
  if (needsQ.isError) return <ErrorState message="Unable to load verified aid needs." />;

  return (
    <div>
      <PageHeader
        title="Verified Aid Needs"
        description="Track required, allocated, and fulfilled quantities across active disaster relief sectors."
      />

      <FilterPanel>
        <SearchBar value={search} onChange={setSearch} placeholder="Search aid need or location..." />
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-[175px]">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Categories</SelectItem>
            {categories.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={urgencyFilter} onValueChange={setUrgencyFilter}>
          <SelectTrigger className="w-[155px]">
            <SelectValue placeholder="Urgency" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Urgencies</SelectItem>
            <SelectItem value="CRITICAL">Critical</SelectItem>
            <SelectItem value="HIGH">High</SelectItem>
            <SelectItem value="MEDIUM">Medium</SelectItem>
            <SelectItem value="LOW">Low</SelectItem>
          </SelectContent>
        </Select>
        <Select value={areaFilter} onValueChange={setAreaFilter}>
          <SelectTrigger className="w-[190px]">
            <SelectValue placeholder="Service Area" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Sectors</SelectItem>
            {areas.map((a) => (
              <SelectItem key={a.id} value={a.id}>
                {a.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FilterPanel>

      {filtered.length === 0 ? (
        <EmptyState
          title="No matching aid needs"
          description="Try clearing filters or verify incoming reports in the triage queue."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((need) => (
            <AidNeedCard
              key={need.id}
              need={need}
              onClick={() => navigate(`/coordinator/needs/${need.id}`)}
              action={
                need.quantityRequired > need.quantityAllocated ? (
                  <Button
                    size="sm"
                    variant="teal"
                    className="w-full"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/coordinator/matching?needId=${need.id}`);
                    }}
                  >
                    Match Resources
                  </Button>
                ) : undefined
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
