import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppProviders } from '@/app/providers/AppProviders';
import { AppRoutes } from '@/app/router/AppRouter';
import { getServices } from '@/services';
import { mockDb } from '@/services/mocks/mockDb';
import { useAuthStore } from '@/stores/authStore';
import { IntegrationUnavailableError } from '@/types/dto';

describe('LYRA Frontend Core Workflows & Security Boundaries', () => {
  beforeEach(() => {
    mockDb.reset();
    useAuthStore.getState().clearSession();
  });

  it('renders the public landing page hero and primary CTAs', async () => {
    render(
      <AppProviders>
        <MemoryRouter initialEntries={['/']}>
          <AppRoutes />
        </MemoryRouter>
      </AppProviders>
    );

    expect(
      await screen.findByText(
        /When Every Resource Matters, Every Second Counts\./i,
        {},
        { timeout: 6000 }
      )
    ).toBeInTheDocument();
    expect(screen.getAllByText(/Report a Need/i).length).toBeGreaterThan(0);
  });

  it('redirects unauthenticated users from protected dashboard routes to login', async () => {
    render(
      <AppProviders>
        <MemoryRouter initialEntries={['/admin/dashboard']}>
          <AppRoutes />
        </MemoryRouter>
      </AppProviders>
    );

    expect(
      await screen.findByText(/Operations & Partner Sign In/i, {}, { timeout: 6000 })
    ).toBeInTheDocument();
  });

  it('blocks unauthorized role access to administrator routes', async () => {
    const volSession = await getServices(true).auth.login({
      email: 'volunteer@lyra-relief.org',
      password: 'LyraDemo@2026',
    });
    useAuthStore.getState().setSession(volSession);

    render(
      <AppProviders>
        <MemoryRouter initialEntries={['/admin/dashboard']}>
          <AppRoutes />
        </MemoryRouter>
      </AppProviders>
    );

    expect(
      await screen.findByText(/Unauthorized Access \(403\)/i, {}, { timeout: 6000 })
    ).toBeInTheDocument();
  });

  it('allows coordinator to access the matching workspace UI', async () => {
    const coordSession = await getServices(true).auth.login({
      email: 'coordinator@lyra-relief.org',
      password: 'LyraDemo@2026',
    });
    useAuthStore.getState().setSession(coordSession);

    render(
      <AppProviders>
        <MemoryRouter initialEntries={['/coordinator/matching']}>
          <AppRoutes />
        </MemoryRouter>
      </AppProviders>
    );

    expect(
      await screen.findByText(/Resource Matching Workspace/i, {}, { timeout: 6000 })
    ).toBeInTheDocument();
  });

  it('protects public report tracking behind phone last-4 verification', async () => {
    const svc = getServices(true);
    await expect(svc.needReports.trackPublic('LYRA-NR-2026-101', '0000')).rejects.toMatchObject({
      status: 404,
    });
    const valid = await svc.needReports.trackPublic('LYRA-NR-2026-101', '1223');
    expect(valid.referenceCode).toBe('LYRA-NR-2026-101');
    expect(valid.status).toBe('VERIFIED');
  });

  it('executes complete interconnected mock humanitarian workflow consistently', async () => {
    const svc = getServices(true);
    const coord = (
      await svc.auth.login({
        email: 'coordinator@lyra-relief.org',
        password: 'LyraDemo@2026',
      })
    ).user;
    const volunteer = (
      await svc.auth.login({
        email: 'volunteer@lyra-relief.org',
        password: 'LyraDemo@2026',
      })
    ).user;
    const admin = (
      await svc.auth.login({
        email: 'admin@lyra-relief.org',
        password: 'LyraDemo@2026',
      })
    ).user;

    // 1. Public submits report
    const report = await svc.needReports.submitPublic({
      categoryId: 'cat-food',
      title: 'Emergency food packs for Alappuzha camp',
      description: '120 families need dry ration packs immediately.',
      requestedQuantity: 100,
      unit: 'packs',
      urgency: 'HIGH',
      serviceAreaId: 'area-1',
      locationDescription: 'Alappuzha High School Camp',
      reporterName: 'Kiran Pillai',
      reporterPhone: '+91-94470-99111',
    });
    expect(report.referenceCode).toMatch(/^LYRA-NR-/);

    // 2. Coordinator verifies report -> creates AidNeed
    const reviewed = await svc.needReports.review(report.id, 'VERIFY', 'Confirmed', coord);
    expect(reviewed.status).toBe('VERIFIED');
    const needs = await svc.aidNeeds.list();
    const createdNeed = needs.find((n) => n.sourceReportId === report.id);
    expect(createdNeed).toBeDefined();

    // 3. Coordinator creates allocation against off-3 (Patna 600 packs)
    const offerBefore = await svc.resourceOffers.getById('off-3');
    const alloc = await svc.allocations.create(
      {
        aidNeedId: createdNeed!.id,
        resourceOfferId: 'off-3',
        allocatedQuantity: 100,
      },
      coord
    );
    const offerAfterAlloc = await svc.resourceOffers.getById('off-3');
    expect(offerAfterAlloc.availableQuantity).toBe(offerBefore.availableQuantity - 100);

    // 4. Test allocation cancellation releases stock
    const cancelledAlloc = await svc.allocations.cancel(
      alloc.id,
      'Re-routing to closer depot',
      coord
    );
    expect(cancelledAlloc.status).toBe('CANCELLED');
    const offerAfterCancel = await svc.resourceOffers.getById('off-3');
    expect(offerAfterCancel.availableQuantity).toBe(offerBefore.availableQuantity);

    // 5. Re-allocate, assign dispatch, submit proof, verify delivery
    const alloc2 = await svc.allocations.create(
      {
        aidNeedId: createdNeed!.id,
        resourceOfferId: 'off-3',
        allocatedQuantity: 100,
      },
      coord
    );
    const dispatch = await svc.dispatchTasks.create(
      {
        allocationId: alloc2.id,
        volunteerId: volunteer.id,
        pickupLocation: 'Patna Regional Warehouse',
        deliveryLocation: 'Alappuzha High School Camp',
        coordinatorInstructions: 'Deliver to camp gate',
      },
      coord
    );
    const proof = await svc.deliveryProofs.submit(
      {
        dispatchTaskId: dispatch.id,
        deliveredQuantity: 100,
        deliveryNotes: 'All 100 packs handed over.',
        photoFileName: 'proof.jpg',
        recipientAcknowledgement: true,
      },
      volunteer
    );
    const verifiedProof = await svc.deliveryProofs.verify(
      proof.id,
      'VERIFIED',
      'Matched logbook',
      coord
    );
    expect(verifiedProof.verificationStatus).toBe('VERIFIED');

    const fulfilledNeed = await svc.aidNeeds.getById(createdNeed!.id);
    expect(fulfilledNeed.status).toBe('FULFILLED');
    expect(fulfilledNeed.quantityFulfilled).toBe(100);

    // 6. Duplicate review resolution preserves records
    const resolvedDup = await svc.duplicateReviews.resolve(
      'dup-1',
      'CONFIRMED_DUPLICATE',
      'Same camp shelter',
      admin
    );
    expect(resolvedDup.status).toBe('CONFIRMED_DUPLICATE');
  });

  it('never falls back to mock data when live mode hits unverified endpoints', async () => {
    const live = getServices(false);
    expect(live.isMockMode).toBe(false);
    await expect(live.users.list()).rejects.toBeInstanceOf(IntegrationUnavailableError);
    await expect(live.aidNeeds.list()).rejects.toBeInstanceOf(IntegrationUnavailableError);
  });
});
