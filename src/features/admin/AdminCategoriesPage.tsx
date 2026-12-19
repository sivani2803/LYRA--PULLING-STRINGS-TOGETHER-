import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Pencil, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/common/PageHeader';
import { FormDialog } from '@/components/common/Overlays';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ErrorState, LoadingSkeleton } from '@/components/common/StateFeedback';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { services } from '@/services';
import { useAuthStore } from '@/stores/authStore';
import type { ResourceCategory } from '@/types/domain';
import { formatNumber } from '@/utils/format';

export function AdminCategoriesPage() {
  const actor = useAuthStore((s) => s.session?.user);
  const queryClient = useQueryClient();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<ResourceCategory | null>(null);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [defaultUnit, setDefaultUnit] = useState('units');
  const [perishable, setPerishable] = useState(false);
  const [active, setActive] = useState(true);

  const { data: categories = [], isLoading, isError, error, refetch } = useQuery({
    queryKey: ['categories'],
    queryFn: () => services.categories.list(),
  });

  const { data: offers = [] } = useQuery({
    queryKey: ['resource-offers'],
    queryFn: () => services.resourceOffers.list(),
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!name.trim() || !code.trim()) {
        throw new Error('Category code and name are required.');
      }
      if (editing) {
        return services.categories.update(
          editing.id,
          { code: code.toUpperCase(), name, description, defaultUnit, perishable, active },
          actor!
        );
      }
      return services.categories.create(
        { code: code.toUpperCase(), name, description, defaultUnit, perishable, active },
        actor!
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      setDialogOpen(false);
      toast.success(editing ? 'Category updated' : 'Category created');
    },
    onError: (err) => {
      toast.error((err as Error).message || 'Unable to save category.');
    },
  });

  const openCreate = () => {
    setEditing(null);
    setCode('');
    setName('');
    setDescription('');
    setDefaultUnit('units');
    setPerishable(false);
    setActive(true);
    setDialogOpen(true);
  };

  const openEdit = (cat: ResourceCategory) => {
    setEditing(cat);
    setCode(cat.code);
    setName(cat.name);
    setDescription(cat.description);
    setDefaultUnit(cat.defaultUnit);
    setPerishable(cat.perishable);
    setActive(cat.active);
    setDialogOpen(true);
  };

  if (isLoading) return <LoadingSkeleton />;
  if (isError) return <ErrorState message={(error as Error)?.message || 'Failed to load categories'} onRetry={refetch} />;

  return (
    <div>
      <PageHeader
        title="Resource Categories"
        description="Standardized humanitarian supply classifications and default measurement units."
        actions={
          <Button variant="teal" size="sm" onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Add Category
          </Button>
        }
      />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => {
          const availableUnits = offers
            .filter((o) => o.categoryId === cat.id)
            .reduce((sum, o) => sum + o.availableQuantity, 0);

          return (
            <Card key={cat.id}>
              <CardContent className="space-y-3 p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-mono text-xs text-muted-foreground">{cat.code}</span>
                    <h3 className="font-display text-base font-semibold">{cat.name}</h3>
                  </div>
                  <StatusBadge status={cat.active ? 'ACTIVE' : 'DEACTIVATED'} />
                </div>
                <p className="text-xs text-muted-foreground">{cat.description}</p>
                <div className="flex items-center justify-between rounded-xl bg-muted/50 px-3 py-2 text-xs">
                  <span>
                    Unit: <strong>{cat.defaultUnit}</strong>
                    {cat.perishable ? ' • Perishable' : ''}
                  </span>
                  <span className="font-semibold text-lyra-teal">
                    {formatNumber(availableUnits)} avail
                  </span>
                </div>
                <Button variant="outline" size="sm" onClick={() => openEdit(cat)}>
                  <Pencil className="h-3.5 w-3.5" />
                  Edit Category
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <FormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title={editing ? 'Edit Resource Category' : 'Add Resource Category'}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveMutation.mutate();
          }}
          className="space-y-4"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="cat-code">Code *</Label>
              <Input
                id="cat-code"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="e.g. POWER"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cat-unit">Default Unit *</Label>
              <Input
                id="cat-unit"
                value={defaultUnit}
                onChange={(e) => setDefaultUnit(e.target.value)}
                placeholder="kits, litres, units"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="cat-name">Category Name *</Label>
            <Input
              id="cat-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Solar & Emergency Power"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="cat-desc">Description</Label>
            <Textarea
              id="cat-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="cat-perish">Perishable / Expiry Tracked</Label>
            <Switch id="cat-perish" checked={perishable} onCheckedChange={setPerishable} />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="cat-active">Category Active</Label>
            <Switch id="cat-active" checked={active} onCheckedChange={setActive} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="teal" disabled={saveMutation.isPending}>
              {saveMutation.isPending ? 'Saving...' : 'Save Category'}
            </Button>
          </div>
        </form>
      </FormDialog>
    </div>
  );
}
