import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { services } from '@/services';
import { useAuthStore } from '@/stores/authStore';

const offerSchema = z
  .object({
    categoryId: z.string().min(1, 'Select a category'),
    resourceName: z.string().min(3, 'Enter a descriptive resource name'),
    description: z.string().min(10, 'Provide supply specifications'),
    totalQuantity: z.coerce.number().int().positive('Quantity must be greater than zero'),
    unit: z.string().min(1, 'Enter measurement unit'),
    serviceAreaId: z.string().min(1, 'Select a target or staging service area'),
    locationName: z.string().min(4, 'Provide warehouse or pickup location'),
    availableFrom: z.string().min(1, 'Availability date is required'),
    expiryDate: z.string().optional(),
    contactName: z.string().min(2, 'Contact name is required'),
    contactPhone: z.string().min(8, 'Valid contact phone is required'),
    handlingInstructions: z.string().optional(),
  })
  .refine(
    (data) => {
      if (!data.expiryDate) return true;
      return new Date(data.expiryDate) >= new Date(data.availableFrom);
    },
    {
      message: 'Expiry date must be on or after the availability date',
      path: ['expiryDate'],
    }
  );

type OfferFormValues = z.infer<typeof offerSchema>;

export function PartnerResourceFormPage() {
  const user = useAuthStore((s) => s.session?.user);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: () => services.categories.list(),
  });
  const { data: areas = [] } = useQuery({
    queryKey: ['service-areas'],
    queryFn: () => services.serviceAreas.list(),
  });

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<OfferFormValues>({
    resolver: zodResolver(offerSchema),
    defaultValues: {
      availableFrom: new Date().toISOString().slice(0, 10),
      contactName: user?.fullName || '',
      contactPhone: user?.phone || '',
      unit: 'packs',
    },
  });

  const createMutation = useMutation({
    mutationFn: (values: OfferFormValues) =>
      services.resourceOffers.create(
        {
          ...values,
          availableFrom: new Date(values.availableFrom).toISOString(),
          expiryDate: values.expiryDate
            ? new Date(values.expiryDate).toISOString()
            : undefined,
        },
        user!
      ),
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: ['partner-offers'] });
      queryClient.invalidateQueries({ queryKey: ['resource-offers'] });
      toast.success(`Resource offer ${created.referenceCode} published`);
      navigate(`/partner/resources/${created.id}`);
    },
    onError: (err) => {
      toast.error((err as { message?: string })?.message || 'Unable to publish offer.');
    },
  });

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Publish New Resource Offer"
        description="Make humanitarian stock available for verified field coordinator matching."
      />

      <Card>
        <CardContent className="p-6">
          <form
            onSubmit={handleSubmit((vals) => createMutation.mutate(vals))}
            className="space-y-5"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="off-cat">Resource Category *</Label>
                <select
                  id="off-cat"
                  className="flex h-10 w-full rounded-[10px] border border-input bg-card px-3 text-sm"
                  {...register('categoryId')}
                  onChange={(e) => {
                    register('categoryId').onChange(e);
                    const cat = categories.find((c) => c.id === e.target.value);
                    if (cat) setValue('unit', cat.defaultUnit);
                  }}
                >
                  <option value="">Select category...</option>
                  {categories
                    .filter((c) => c.active)
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                </select>
                {errors.categoryId && (
                  <p className="text-xs text-lyra-critical">{errors.categoryId.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="off-area">Primary Service Area *</Label>
                <select
                  id="off-area"
                  className="flex h-10 w-full rounded-[10px] border border-input bg-card px-3 text-sm"
                  {...register('serviceAreaId')}
                >
                  <option value="">Select sector...</option>
                  {areas.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({a.state})
                    </option>
                  ))}
                </select>
                {errors.serviceAreaId && (
                  <p className="text-xs text-lyra-critical">{errors.serviceAreaId.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="off-name">Resource Name *</Label>
              <Input
                id="off-name"
                placeholder="e.g., 20L Sealed Drinking Water Cans"
                {...register('resourceName')}
              />
              {errors.resourceName && (
                <p className="text-xs text-lyra-critical">{errors.resourceName.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="off-desc">Specification & Packaging Description *</Label>
              <Textarea
                id="off-desc"
                rows={3}
                placeholder="Describe contents, packaging, certifications, or palletization..."
                {...register('description')}
              />
              {errors.description && (
                <p className="text-xs text-lyra-critical">{errors.description.message}</p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="off-qty">Total Quantity *</Label>
                <Input id="off-qty" type="number" min={1} {...register('totalQuantity')} />
                {errors.totalQuantity && (
                  <p className="text-xs text-lyra-critical">{errors.totalQuantity.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="off-unit">Unit *</Label>
                <Input id="off-unit" {...register('unit')} />
                {errors.unit && (
                  <p className="text-xs text-lyra-critical">{errors.unit.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="off-loc">Pickup Warehouse / Staging Hub *</Label>
              <Input
                id="off-loc"
                placeholder="e.g., Kozhikode Central Logistics Hub, Kerala"
                {...register('locationName')}
              />
              {errors.locationName && (
                <p className="text-xs text-lyra-critical">{errors.locationName.message}</p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="off-from">Available From *</Label>
                <Input id="off-from" type="date" {...register('availableFrom')} />
                {errors.availableFrom && (
                  <p className="text-xs text-lyra-critical">{errors.availableFrom.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="off-exp">Expiry Date (if perishable)</Label>
                <Input id="off-exp" type="date" {...register('expiryDate')} />
                {errors.expiryDate && (
                  <p className="text-xs text-lyra-critical">{errors.expiryDate.message}</p>
                )}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="off-cname">Logistics Contact Name *</Label>
                <Input id="off-cname" {...register('contactName')} />
                {errors.contactName && (
                  <p className="text-xs text-lyra-critical">{errors.contactName.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="off-cphone">Logistics Contact Phone *</Label>
                <Input id="off-cphone" {...register('contactPhone')} />
                {errors.contactPhone && (
                  <p className="text-xs text-lyra-critical">{errors.contactPhone.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="off-inst">Handling / Dispatch Instructions</Label>
              <Textarea id="off-inst" rows={2} {...register('handlingInstructions')} />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => navigate('/partner/resources')}>
                Cancel
              </Button>
              <Button type="submit" variant="teal" disabled={createMutation.isPending}>
                {createMutation.isPending ? 'Publishing...' : 'Publish Offer'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
