import { mockDb } from './mockDb';
import { DEMO_ACCOUNT_CREDENTIALS } from './mockSeed';
import type {
  AIChatMessage,
  CreateAllocationInput,
  CreateDispatchInput,
  CreateNeedReportInput,
  CreateResourceOfferInput,
  IAIAssistantService,
  IAidNeedService,
  IAllocationService,
  IAuditService,
  IAuthService,
  ICategoryService,
  IDeliveryProofService,
  IDispatchService,
  IDuplicateReviewService,
  INeedReportService,
  INotificationService,
  IOrganizationService,
  IResourceOfferService,
  IServiceAreaService,
  IUserService,
  PublicReportStatusSummary,
  SubmitDeliveryProofInput,
} from '@/services/contracts';
import type {
  AccountStatus,
  AidNeed,
  Allocation,
  DeliveryProof,
  DispatchStatus,
  DispatchTask,
  DuplicateReview,
  DuplicateReviewStatus,
  NeedReport,
  ProofVerificationStatus,
  ResourceCategory,
  ResourceMatchCandidate,
  ResourceOffer,
  User,
  UserRole,
  VerificationStatus,
} from '@/types/domain';
import type { AuthSession, LoginRequestDTO } from '@/types/dto';

const delay = (ms = 180) => new Promise((resolve) => setTimeout(resolve, ms));

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

export const mockAuthService: IAuthService = {
  async login(payload: LoginRequestDTO): Promise<AuthSession> {
    await delay(260);
    const email = payload.email.trim().toLowerCase();
    const user = mockDb
      .getState()
      .users.find((u) => u.email.toLowerCase() === email);

    if (!user) {
      throw {
        status: 401,
        code: 'INVALID_CREDENTIALS',
        message: 'No account matched that email address. Use one of the listed demo accounts in mock mode.',
      };
    }

    if (user.status === 'SUSPENDED') {
      throw {
        status: 403,
        code: 'ACCOUNT_SUSPENDED',
        message: 'This account is suspended. Contact a LYRA administrator.',
      };
    }

    if (user.status === 'PENDING_VERIFICATION') {
      throw {
        status: 403,
        code: 'ACCOUNT_PENDING',
        message: 'This account is awaiting administrator verification.',
      };
    }

    if (user.status === 'DEACTIVATED') {
      throw {
        status: 403,
        code: 'ACCOUNT_DEACTIVATED',
        message: 'This account has been deactivated.',
      };
    }

    if (payload.password.length < 4) {
      throw {
        status: 401,
        code: 'INVALID_CREDENTIALS',
        message: 'Invalid email or password.',
      };
    }

    const isKnownDemo = DEMO_ACCOUNT_CREDENTIALS.some(
      (d) => d.email.toLowerCase() === email
    );
    if (!isKnownDemo && payload.password !== 'LyraDemo@2026') {
      throw {
        status: 401,
        code: 'INVALID_CREDENTIALS',
        message: 'Invalid password for mock account.',
      };
    }

    mockDb.mutate((draft) => {
      const target = draft.users.find((u) => u.id === user.id);
      if (target) target.lastLoginAt = new Date().toISOString();
    });

    return {
      user,
      role: user.role,
      token: `mock-jwt-${user.role.toLowerCase()}-${Date.now()}`,
      isMockSession: true,
    };
  },
  async logout(): Promise<void> {
    await delay(100);
  },
};

export const mockUserService: IUserService = {
  async list() {
    await delay();
    return [...mockDb.getState().users];
  },
  async updateStatus(userId: string, status: AccountStatus, actor: User): Promise<User> {
    await delay();
    let updated!: User;
    mockDb.mutate((draft) => {
      const target = draft.users.find((u) => u.id === userId);
      if (!target) throw { status: 404, code: 'NOT_FOUND', message: 'User not found.' };
      target.status = status;
      updated = { ...target };
      mockDb.appendAudit({
        actorId: actor.id,
        actorName: actor.fullName,
        actorRole: actor.role,
        action: 'USER_STATUS_UPDATED',
        entityType: 'User',
        entityId: userId,
        details: `Updated ${target.fullName} account status to ${status}.`,
      });
    });
    return updated;
  },
};

export const mockOrganizationService: IOrganizationService = {
  async list() {
    await delay();
    return [...mockDb.getState().organizations];
  },
  async updateVerification(orgId: string, status: VerificationStatus, actor: User) {
    await delay();
    let updated = mockDb.getState().organizations[0];
    mockDb.mutate((draft) => {
      const org = draft.organizations.find((o) => o.id === orgId);
      if (!org) throw { status: 404, code: 'NOT_FOUND', message: 'Organization not found.' };
      org.verificationStatus = status;
      updated = { ...org };
      mockDb.appendAudit({
        actorId: actor.id,
        actorName: actor.fullName,
        actorRole: actor.role,
        action: 'ORGANIZATION_VERIFICATION_UPDATED',
        entityType: 'PartnerOrganization',
        entityId: orgId,
        details: `Set ${org.name} verification status to ${status}.`,
      });
    });
    return updated;
  },
};

export const mockCategoryService: ICategoryService = {
  async list() {
    await delay(120);
    return [...mockDb.getState().categories];
  },
  async create(input: Omit<ResourceCategory, 'id'>, actor: User) {
    await delay();
    const created: ResourceCategory = {
      ...input,
      id: `cat-${Date.now()}`,
    };
    mockDb.mutate((draft) => {
      draft.categories.push(created);
      mockDb.appendAudit({
        actorId: actor.id,
        actorName: actor.fullName,
        actorRole: actor.role,
        action: 'CATEGORY_CREATED',
        entityType: 'ResourceCategory',
        entityId: created.id,
        details: `Added resource category ${created.name} (${created.code}).`,
      });
    });
    return created;
  },
  async update(id: string, input: Partial<ResourceCategory>, actor: User) {
    await delay();
    let updated!: ResourceCategory;
    mockDb.mutate((draft) => {
      const cat = draft.categories.find((c) => c.id === id);
      if (!cat) throw { status: 404, code: 'NOT_FOUND', message: 'Category not found.' };
      Object.assign(cat, input);
      updated = { ...cat };
      mockDb.appendAudit({
        actorId: actor.id,
        actorName: actor.fullName,
        actorRole: actor.role,
        action: 'CATEGORY_UPDATED',
        entityType: 'ResourceCategory',
        entityId: id,
        details: `Updated resource category ${cat.name}.`,
      });
    });
    return updated;
  },
};

export const mockServiceAreaService: IServiceAreaService = {
  async list() {
    await delay(120);
    return [...mockDb.getState().serviceAreas];
  },
};

export const mockNeedReportService: INeedReportService = {
  async submitPublic(input: CreateNeedReportInput): Promise<NeedReport> {
    await delay(280);
    const state = mockDb.getState();
    const cat = state.categories.find((c) => c.id === input.categoryId);
    const area = state.serviceAreas.find((a) => a.id === input.serviceAreaId);

    const existingSameAreaAndCat = state.needReports.find(
      (r) =>
        r.categoryId === input.categoryId &&
        r.serviceAreaId === input.serviceAreaId &&
        r.status !== 'REJECTED'
    );

    const now = new Date().toISOString();
    const newReport: NeedReport = {
      id: `rep-${Date.now()}`,
      referenceCode: mockDb.nextRef('NR', 100 + state.needReports.length),
      categoryId: input.categoryId,
      categoryName: cat?.name || 'Other Essentials',
      title: input.title,
      description: input.description,
      requestedQuantity: input.requestedQuantity,
      unit: input.unit || cat?.defaultUnit || 'units',
      urgency: input.urgency,
      serviceAreaId: input.serviceAreaId,
      serviceAreaName: area ? `${area.name}, ${area.state}` : 'Unspecified Region',
      locationDescription: input.locationDescription,
      latitude: input.latitude ?? area?.latitude ?? 20.5937,
      longitude: input.longitude ?? area?.longitude ?? 78.9629,
      reporterName: input.reporterName,
      reporterPhone: input.reporterPhone,
      reporterEmail: input.reporterEmail,
      householdCount: input.householdCount,
      status: existingSameAreaAndCat ? 'FLAGGED_DUPLICATE' : 'SUBMITTED',
      possibleDuplicateOfReportId: existingSameAreaAndCat?.id,
      similarityScore: existingSameAreaAndCat ? 0.78 : undefined,
      createdAt: now,
      updatedAt: now,
    };

    mockDb.mutate((draft) => {
      draft.needReports.unshift(newReport);
      if (existingSameAreaAndCat) {
        draft.duplicateReviews.unshift({
          id: `dup-${Date.now()}`,
          primaryReportId: existingSameAreaAndCat.id,
          candidateReportId: newReport.id,
          similarityScore: 0.78,
          matchReason: `Provisional demo overlap: same category (${newReport.categoryName}) and service area (${newReport.serviceAreaName}).`,
          status: 'PENDING',
          createdAt: now,
        });
        mockDb.notifyRole(
          'ADMIN',
          'DUPLICATE_ALERT',
          'Potential Duplicate Need Report',
          `Report ${newReport.referenceCode} flagged for review against ${existingSameAreaAndCat.referenceCode}.`,
          '/admin/duplicate-reviews'
        );
      }
      mockDb.notifyRole(
        'COORDINATOR',
        input.urgency === 'CRITICAL' ? 'CRITICAL_AID' : 'SYSTEM',
        `New Need Report: ${newReport.referenceCode}`,
        `${newReport.title} (${newReport.requestedQuantity} ${newReport.unit}) in ${newReport.serviceAreaName}.`,
        '/coordinator/reports'
      );
      mockDb.appendAudit({
        actorId: 'community-public',
        actorName: 'Community Reporter',
        actorRole: 'COMMUNITY_PUBLIC',
        action: 'NEED_REPORT_SUBMITTED',
        entityType: 'NeedReport',
        entityId: newReport.id,
        details: `Public need report ${newReport.referenceCode} submitted for ${newReport.serviceAreaName}.`,
      });
    });

    return newReport;
  },

  async trackPublic(referenceCode: string, phoneLast4: string): Promise<PublicReportStatusSummary> {
    await delay(200);
    const cleanedRef = referenceCode.trim().toUpperCase();
    const cleanedLast4 = phoneLast4.trim();
    const report = mockDb
      .getState()
      .needReports.find((r) => r.referenceCode.toUpperCase() === cleanedRef);

    if (!report || report.reporterPhone.slice(-4) !== cleanedLast4) {
      throw {
        status: 404,
        code: 'REPORT_NOT_FOUND',
        message:
          'No matching report found for that reference code and phone verification digits.',
      };
    }

    const guidanceMap: Record<NeedReport['status'], string> = {
      SUBMITTED: 'Your report has been received and is queued for field coordinator review.',
      UNDER_REVIEW: 'A field coordinator is currently reviewing location and resource requirements.',
      FLAGGED_DUPLICATE:
        'A similar report exists nearby; coordinators are reviewing consolidation so no request is missed.',
      VERIFIED:
        'Verified! This need has been published to partner organizations for resource allocation and dispatch.',
      REJECTED:
        'This report could not be verified. Contact local helpline if urgent support is still required.',
    };

    const relatedNeed = mockDb
      .getState()
      .aidNeeds.find((n) => n.sourceReportId === report.id);

    return {
      referenceCode: report.referenceCode,
      categoryName: report.categoryName,
      serviceAreaName: report.serviceAreaName,
      status: report.status,
      submittedAt: report.createdAt,
      updatedAt: report.updatedAt,
      guidanceMessage: guidanceMap[report.status],
      canAcknowledgeDelivery:
        Boolean(relatedNeed) &&
        (relatedNeed?.status === 'PARTIALLY_FULFILLED' ||
          relatedNeed?.status === 'FULFILLED'),
    };
  },

  async acknowledgePublicDelivery(referenceCode: string, phoneLast4: string, note: string) {
    await delay(200);
    const cleanedRef = referenceCode.trim().toUpperCase();
    const report = mockDb
      .getState()
      .needReports.find((r) => r.referenceCode.toUpperCase() === cleanedRef);

    if (!report || report.reporterPhone.slice(-4) !== phoneLast4.trim()) {
      throw {
        status: 403,
        code: 'VERIFICATION_FAILED',
        message: 'Reference verification failed.',
      };
    }

    const now = new Date().toISOString();
    mockDb.mutate(() => {
      mockDb.appendAudit({
        actorId: 'community-public',
        actorName: 'Community Recipient',
        actorRole: 'COMMUNITY_PUBLIC',
        action: 'COMMUNITY_DELIVERY_ACKNOWLEDGED',
        entityType: 'NeedReport',
        entityId: report.id,
        details: `Community recipient acknowledged receipt for ${report.referenceCode}: ${note || 'Received in good condition.'}`,
      });
    });

    return {
      acknowledgedAt: now,
      message: 'Thank you. Your delivery acknowledgement has been recorded for transparency.',
    };
  },

  async listAll() {
    await delay();
    return [...mockDb.getState().needReports];
  },

  async review(
    reportId: string,
    decision: 'VERIFY' | 'REJECT' | 'FLAG_DUPLICATE',
    notes: string,
    actor: User
  ): Promise<NeedReport> {
    await delay();
    let updated!: NeedReport;
    const now = new Date().toISOString();

    mockDb.mutate((draft) => {
      const report = draft.needReports.find((r) => r.id === reportId);
      if (!report) throw { status: 404, code: 'NOT_FOUND', message: 'Need report not found.' };

      if (decision === 'VERIFY') {
        report.status = 'VERIFIED';
        report.reviewNotes = notes;
        report.updatedAt = now;

        const existingNeed = draft.aidNeeds.find((n) => n.sourceReportId === report.id);
        if (!existingNeed) {
          const newNeed: AidNeed = {
            id: `need-${Date.now()}`,
            referenceCode: mockDb.nextRef('AN', 10 + draft.aidNeeds.length),
            sourceReportId: report.id,
            categoryId: report.categoryId,
            categoryName: report.categoryName,
            title: report.title,
            description: report.description,
            urgency: report.urgency,
            quantityRequired: report.requestedQuantity,
            quantityAllocated: 0,
            quantityFulfilled: 0,
            unit: report.unit,
            serviceAreaId: report.serviceAreaId,
            serviceAreaName: report.serviceAreaName,
            locationAddress: report.locationDescription,
            latitude: report.latitude,
            longitude: report.longitude,
            status: 'OPEN',
            verificationStatus: 'VERIFIED',
            verifiedBy: actor.fullName,
            createdAt: now,
            updatedAt: now,
          };
          draft.aidNeeds.unshift(newNeed);
        }
      } else if (decision === 'REJECT') {
        report.status = 'REJECTED';
        report.reviewNotes = notes;
        report.updatedAt = now;
      } else {
        report.status = 'FLAGGED_DUPLICATE';
        report.reviewNotes = notes;
        report.updatedAt = now;
      }

      updated = { ...report };
      mockDb.appendAudit({
        actorId: actor.id,
        actorName: actor.fullName,
        actorRole: actor.role,
        action: `NEED_REPORT_${decision}`,
        entityType: 'NeedReport',
        entityId: report.id,
        details: `Coordinator marked ${report.referenceCode} as ${report.status}. Notes: ${notes || 'None'}`,
      });
    });

    return updated;
  },
};

export const mockAidNeedService: IAidNeedService = {
  async list() {
    await delay();
    return [...mockDb.getState().aidNeeds];
  },
  async getById(id: string) {
    await delay(120);
    const need = mockDb.getState().aidNeeds.find((n) => n.id === id);
    if (!need) throw { status: 404, code: 'NOT_FOUND', message: 'Aid need not found.' };
    return { ...need };
  },
};

export const mockResourceOfferService: IResourceOfferService = {
  async list() {
    await delay();
    return [...mockDb.getState().resourceOffers];
  },
  async listByOrganization(orgId: string) {
    await delay();
    return mockDb.getState().resourceOffers.filter((o) => o.organizationId === orgId);
  },
  async getById(id: string) {
    await delay(120);
    const offer = mockDb.getState().resourceOffers.find((o) => o.id === id);
    if (!offer) throw { status: 404, code: 'NOT_FOUND', message: 'Resource offer not found.' };
    return { ...offer };
  },
  async create(input: CreateResourceOfferInput, actor: User): Promise<ResourceOffer> {
    await delay();
    const state = mockDb.getState();
    const cat = state.categories.find((c) => c.id === input.categoryId);
    const area = state.serviceAreas.find((a) => a.id === input.serviceAreaId);
    const now = new Date().toISOString();

    const offer: ResourceOffer = {
      id: `off-${Date.now()}`,
      referenceCode: mockDb.nextRef('RO', 200 + state.resourceOffers.length),
      organizationId: actor.organizationId || 'org-1',
      organizationName: actor.organizationName || 'Partner Organization',
      categoryId: input.categoryId,
      categoryName: cat?.name || 'General Relief',
      resourceName: input.resourceName,
      description: input.description,
      totalQuantity: input.totalQuantity,
      reservedQuantity: 0,
      availableQuantity: input.totalQuantity,
      unit: input.unit,
      serviceAreaId: input.serviceAreaId,
      locationName: input.locationName,
      latitude: area?.latitude ?? 19.076,
      longitude: area?.longitude ?? 72.8777,
      availableFrom: input.availableFrom,
      expiryDate: input.expiryDate || undefined,
      contactName: input.contactName,
      contactPhone: input.contactPhone,
      handlingInstructions: input.handlingInstructions,
      status: 'AVAILABLE',
      createdAt: now,
      updatedAt: now,
    };

    mockDb.mutate((draft) => {
      draft.resourceOffers.unshift(offer);
      const org = draft.organizations.find((o) => o.id === offer.organizationId);
      if (org) org.totalOffersCount += 1;
      mockDb.notifyRole(
        'COORDINATOR',
        'RESOURCE_AVAILABILITY',
        `New Resource Offer: ${offer.referenceCode}`,
        `${offer.organizationName} offered ${offer.totalQuantity} ${offer.unit} of ${offer.resourceName}.`,
        '/coordinator/matching'
      );
      mockDb.appendAudit({
        actorId: actor.id,
        actorName: actor.fullName,
        actorRole: actor.role,
        action: 'RESOURCE_OFFER_CREATED',
        entityType: 'ResourceOffer',
        entityId: offer.id,
        details: `Created ${offer.referenceCode}: ${offer.totalQuantity} ${offer.unit} of ${offer.resourceName}.`,
      });
    });

    return offer;
  },
  async update(id: string, input: Partial<CreateResourceOfferInput>, actor: User) {
    await delay();
    let updated!: ResourceOffer;
    mockDb.mutate((draft) => {
      const offer = draft.resourceOffers.find((o) => o.id === id);
      if (!offer) throw { status: 404, code: 'NOT_FOUND', message: 'Offer not found.' };
      if (input.totalQuantity !== undefined) {
        if (input.totalQuantity < offer.reservedQuantity) {
          throw {
            status: 400,
            code: 'INVALID_QUANTITY',
            message: `Total quantity cannot be lower than backend-reserved quantity (${offer.reservedQuantity}).`,
          };
        }
        offer.totalQuantity = input.totalQuantity;
        offer.availableQuantity = offer.totalQuantity - offer.reservedQuantity;
      }
      if (input.resourceName !== undefined) offer.resourceName = input.resourceName;
      if (input.description !== undefined) offer.description = input.description;
      if (input.locationName !== undefined) offer.locationName = input.locationName;
      if (input.handlingInstructions !== undefined) {
        offer.handlingInstructions = input.handlingInstructions;
      }
      offer.updatedAt = new Date().toISOString();
      updated = { ...offer };
      mockDb.appendAudit({
        actorId: actor.id,
        actorName: actor.fullName,
        actorRole: actor.role,
        action: 'RESOURCE_OFFER_UPDATED',
        entityType: 'ResourceOffer',
        entityId: id,
        details: `Updated resource offer ${offer.referenceCode}.`,
      });
    });
    return updated;
  },
};

export const mockAllocationService: IAllocationService = {
  async list() {
    await delay();
    return [...mockDb.getState().allocations];
  },
  async getById(id: string) {
    await delay(120);
    const alloc = mockDb.getState().allocations.find((a) => a.id === id);
    if (!alloc) throw { status: 404, code: 'NOT_FOUND', message: 'Allocation not found.' };
    return { ...alloc };
  },
  async getMatchCandidates(aidNeedId: string): Promise<ResourceMatchCandidate[]> {
    await delay(160);
    const state = mockDb.getState();
    const need = state.aidNeeds.find((n) => n.id === aidNeedId);
    if (!need) return [];

    return state.resourceOffers
      .filter((o) => o.availableQuantity > 0 && o.status !== 'EXPIRED' && o.status !== 'WITHDRAWN')
      .map((offer) => {
        const sameCategory = offer.categoryId === need.categoryId;
        const sameArea = offer.serviceAreaId === need.serviceAreaId;
        const distanceKm = haversineKm(
          need.latitude,
          need.longitude,
          offer.latitude,
          offer.longitude
        );
        const remaining = Math.max(0, need.quantityRequired - need.quantityAllocated);
        const coversFull = offer.availableQuantity >= remaining;

        let score = 35;
        const rationale: string[] = [];
        if (sameCategory) {
          score += 35;
          rationale.push('Exact category match');
        }
        if (sameArea) {
          score += 18;
          rationale.push('Same relief sector');
        }
        if (coversFull) {
          score += 10;
          rationale.push('Sufficient stock for remaining demand');
        }
        if (distanceKm < 150) {
          score += 5;
          rationale.push(`Proximity within ${distanceKm} km`);
        }

        return {
          offer,
          matchScore: Math.min(99, score),
          distanceKm,
          matchRationale: rationale.length > 0 ? rationale : ['Cross-sector reserve stock'],
        };
      })
      .sort((a, b) => b.matchScore - a.matchScore);
  },
  async create(input: CreateAllocationInput, actor: User): Promise<Allocation> {
    await delay(240);
    let created!: Allocation;
    const now = new Date().toISOString();

    mockDb.mutate((draft) => {
      const need = draft.aidNeeds.find((n) => n.id === input.aidNeedId);
      const offer = draft.resourceOffers.find((o) => o.id === input.resourceOfferId);

      if (!need || !offer) {
        throw { status: 404, code: 'NOT_FOUND', message: 'Aid need or resource offer not found.' };
      }

      const remainingNeed = need.quantityRequired - need.quantityAllocated;
      if (input.allocatedQuantity <= 0) {
        throw { status: 400, code: 'INVALID_QTY', message: 'Allocation quantity must be positive.' };
      }
      if (input.allocatedQuantity > offer.availableQuantity) {
        throw {
          status: 409,
          code: 'INSUFFICIENT_OFFER_STOCK',
          message: `Only ${offer.availableQuantity} ${offer.unit} remain available on this offer.`,
        };
      }
      if (input.allocatedQuantity > remainingNeed) {
        throw {
          status: 409,
          code: 'EXCEEDS_REMAINING_NEED',
          message: `Requested quantity exceeds remaining unallocated need (${remainingNeed} ${need.unit}).`,
        };
      }

      offer.reservedQuantity += input.allocatedQuantity;
      offer.availableQuantity = offer.totalQuantity - offer.reservedQuantity;
      offer.status = offer.availableQuantity === 0 ? 'FULLY_ALLOCATED' : 'PARTIALLY_RESERVED';
      offer.updatedAt = now;

      need.quantityAllocated += input.allocatedQuantity;
      need.updatedAt = now;

      created = {
        id: `alloc-${Date.now()}`,
        referenceCode: mockDb.nextRef('AL', 300 + draft.allocations.length),
        aidNeedId: need.id,
        aidNeedTitle: need.title,
        resourceOfferId: offer.id,
        resourceName: offer.resourceName,
        organizationId: offer.organizationId,
        organizationName: offer.organizationName,
        allocatedQuantity: input.allocatedQuantity,
        unit: offer.unit,
        status: 'CONFIRMED',
        coordinatorId: actor.id,
        coordinatorName: actor.fullName,
        notes: input.notes,
        createdAt: now,
        updatedAt: now,
      };

      draft.allocations.unshift(created);
      mockDb.notifyRole(
        'PARTNER',
        'ALLOCATION',
        `New Allocation: ${created.referenceCode}`,
        `${created.allocatedQuantity} ${created.unit} of ${created.resourceName} allocated to ${need.serviceAreaName}.`,
        '/partner/allocations'
      );
      mockDb.appendAudit({
        actorId: actor.id,
        actorName: actor.fullName,
        actorRole: actor.role,
        action: 'ALLOCATION_CREATED',
        entityType: 'Allocation',
        entityId: created.id,
        details: `Allocated ${created.allocatedQuantity} ${created.unit} from ${offer.referenceCode} to ${need.referenceCode}.`,
      });
    });

    return created;
  },
  async cancel(id: string, reason: string, actor: User): Promise<Allocation> {
    await delay(240);
    let updated!: Allocation;
    const now = new Date().toISOString();

    mockDb.mutate((draft) => {
      const alloc = draft.allocations.find((a) => a.id === id);
      if (!alloc) throw { status: 404, code: 'NOT_FOUND', message: 'Allocation not found.' };

      if (alloc.status === 'COMPLETED' || alloc.status === 'CANCELLED') {
        throw {
          status: 409,
          code: 'INVALID_STATE_TRANSITION',
          message: `Cannot cancel allocation in ${alloc.status} state.`,
        };
      }

      const offer = draft.resourceOffers.find((o) => o.id === alloc.resourceOfferId);
      const need = draft.aidNeeds.find((n) => n.id === alloc.aidNeedId);

      if (offer) {
        offer.reservedQuantity = Math.max(0, offer.reservedQuantity - alloc.allocatedQuantity);
        offer.availableQuantity = offer.totalQuantity - offer.reservedQuantity;
        offer.status = offer.reservedQuantity === 0 ? 'AVAILABLE' : 'PARTIALLY_RESERVED';
        offer.updatedAt = now;
      }

      if (need) {
        need.quantityAllocated = Math.max(0, need.quantityAllocated - alloc.allocatedQuantity);
        need.updatedAt = now;
      }

      alloc.status = 'CANCELLED';
      alloc.cancellationReason = reason;
      alloc.cancelledAt = now;
      alloc.updatedAt = now;
      updated = { ...alloc };

      mockDb.notifyRole(
        'PARTNER',
        'ALLOCATION',
        `Allocation Cancelled: ${alloc.referenceCode}`,
        `Reserved quantity (${alloc.allocatedQuantity} ${alloc.unit}) has been released. Reason: ${reason}`,
        '/partner/allocations'
      );
      mockDb.appendAudit({
        actorId: actor.id,
        actorName: actor.fullName,
        actorRole: actor.role,
        action: 'ALLOCATION_CANCELLED',
        entityType: 'Allocation',
        entityId: alloc.id,
        details: `Cancelled ${alloc.referenceCode}. Reason: ${reason}`,
      });
    });

    return updated;
  },
};

export const mockDispatchService: IDispatchService = {
  async list() {
    await delay();
    return [...mockDb.getState().dispatchTasks];
  },
  async listByVolunteer(volunteerId: string) {
    await delay();
    return mockDb.getState().dispatchTasks.filter((d) => d.volunteerId === volunteerId);
  },
  async getById(id: string) {
    await delay(120);
    const task = mockDb.getState().dispatchTasks.find((d) => d.id === id);
    if (!task) throw { status: 404, code: 'NOT_FOUND', message: 'Dispatch task not found.' };
    return { ...task };
  },
  async create(input: CreateDispatchInput, actor: User): Promise<DispatchTask> {
    await delay(220);
    let created!: DispatchTask;
    const now = new Date().toISOString();

    mockDb.mutate((draft) => {
      const alloc = draft.allocations.find((a) => a.id === input.allocationId);
      const volunteer = draft.users.find((u) => u.id === input.volunteerId);
      if (!alloc || !volunteer) {
        throw { status: 404, code: 'NOT_FOUND', message: 'Allocation or volunteer not found.' };
      }
      if (alloc.status === 'CANCELLED' || alloc.status === 'COMPLETED') {
        throw {
          status: 409,
          code: 'INVALID_ALLOCATION_STATE',
          message: `Cannot dispatch allocation in ${alloc.status} state.`,
        };
      }

      const need = draft.aidNeeds.find((n) => n.id === alloc.aidNeedId);
      const offer = draft.resourceOffers.find((o) => o.id === alloc.resourceOfferId);

      alloc.status = 'IN_DISPATCH';
      alloc.updatedAt = now;

      created = {
        id: `disp-${Date.now()}`,
        referenceCode: mockDb.nextRef('DT', 400 + draft.dispatchTasks.length),
        allocationId: alloc.id,
        aidNeedId: alloc.aidNeedId,
        resourceName: alloc.resourceName,
        categoryName: need?.categoryName || offer?.categoryName || 'Relief Supplies',
        quantity: alloc.allocatedQuantity,
        unit: alloc.unit,
        priority: need?.urgency || 'HIGH',
        volunteerId: volunteer.id,
        volunteerName: volunteer.fullName,
        pickupLocation: input.pickupLocation,
        pickupLatitude: offer?.latitude ?? 11.2588,
        pickupLongitude: offer?.longitude ?? 75.7804,
        deliveryLocation: input.deliveryLocation,
        deliveryLatitude: need?.latitude ?? 11.5572,
        deliveryLongitude: need?.longitude ?? 76.1355,
        recipientContactSummary: 'Sector Relief Camp Coordinator',
        coordinatorInstructions: input.coordinatorInstructions,
        status: 'ASSIGNED',
        assignedAt: now,
      };

      draft.dispatchTasks.unshift(created);
      mockDb.notifyRole(
        'VOLUNTEER',
        'DISPATCH',
        `New Dispatch Assigned: ${created.referenceCode}`,
        `Deliver ${created.quantity} ${created.unit} of ${created.resourceName} to ${created.deliveryLocation}.`,
        `/volunteer/tasks/${created.id}`
      );
      mockDb.appendAudit({
        actorId: actor.id,
        actorName: actor.fullName,
        actorRole: actor.role,
        action: 'DISPATCH_ASSIGNED',
        entityType: 'DispatchTask',
        entityId: created.id,
        details: `Assigned ${created.referenceCode} to volunteer ${volunteer.fullName}.`,
      });
    });

    return created;
  },
  async updateStatus(
    id: string,
    nextStatus: DispatchStatus,
    actor: User,
    failureReason?: string
  ): Promise<DispatchTask> {
    await delay(180);
    let updated!: DispatchTask;
    const now = new Date().toISOString();

    mockDb.mutate((draft) => {
      const task = draft.dispatchTasks.find((t) => t.id === id);
      if (!task) throw { status: 404, code: 'NOT_FOUND', message: 'Dispatch task not found.' };

      task.status = nextStatus;
      if (nextStatus === 'PICKED_UP') task.pickedUpAt = now;
      if (nextStatus === 'DELIVERED_PENDING_VERIFICATION') task.deliveredAt = now;
      if (nextStatus === 'FAILED') task.failureReason = failureReason;

      updated = { ...task };
      mockDb.appendAudit({
        actorId: actor.id,
        actorName: actor.fullName,
        actorRole: actor.role,
        action: 'DISPATCH_STATUS_UPDATED',
        entityType: 'DispatchTask',
        entityId: task.id,
        details: `Dispatch ${task.referenceCode} moved to ${nextStatus}.`,
      });
    });

    return updated;
  },
};

export const mockDeliveryProofService: IDeliveryProofService = {
  async list() {
    await delay();
    return [...mockDb.getState().deliveryProofs];
  },
  async getByTaskId(taskId: string) {
    await delay(100);
    return mockDb.getState().deliveryProofs.find((p) => p.dispatchTaskId === taskId) || null;
  },
  async submit(input: SubmitDeliveryProofInput, actor: User): Promise<DeliveryProof> {
    await delay(260);
    let created!: DeliveryProof;
    const now = new Date().toISOString();

    mockDb.mutate((draft) => {
      const task = draft.dispatchTasks.find((t) => t.id === input.dispatchTaskId);
      if (!task) throw { status: 404, code: 'NOT_FOUND', message: 'Dispatch task not found.' };

      created = {
        id: `prf-${Date.now()}`,
        dispatchTaskId: task.id,
        dispatchReferenceCode: task.referenceCode,
        submittedByVolunteerId: actor.id,
        submittedByVolunteerName: actor.fullName,
        deliveredQuantity: input.deliveredQuantity,
        unit: task.unit,
        deliveryNotes: input.deliveryNotes,
        photoUrl: input.photoUrl,
        photoFileName: input.photoFileName,
        recipientAcknowledgement: input.recipientAcknowledgement,
        recipientAcknowledgementName: input.recipientAcknowledgementName,
        recordedLatitude: input.recordedLatitude ?? task.deliveryLatitude,
        recordedLongitude: input.recordedLongitude ?? task.deliveryLongitude,
        deliveredAt: now,
        verificationStatus: 'PENDING',
      };

      task.status = 'DELIVERED_PENDING_VERIFICATION';
      task.deliveredAt = now;
      draft.deliveryProofs.unshift(created);

      mockDb.notifyRole(
        'COORDINATOR',
        'VERIFICATION',
        `Delivery Proof Submitted: ${task.referenceCode}`,
        `${actor.fullName} submitted proof for ${created.deliveredQuantity} ${created.unit}.`,
        '/coordinator/delivery-verification'
      );
      mockDb.appendAudit({
        actorId: actor.id,
        actorName: actor.fullName,
        actorRole: actor.role,
        action: 'DELIVERY_PROOF_SUBMITTED',
        entityType: 'DeliveryProof',
        entityId: created.id,
        details: `Submitted delivery proof for ${task.referenceCode} (${created.deliveredQuantity} ${created.unit}).`,
      });
    });

    return created;
  },
  async verify(
    proofId: string,
    decision: Extract<ProofVerificationStatus, 'VERIFIED' | 'REJECTED'>,
    notes: string,
    actor: User
  ): Promise<DeliveryProof> {
    await delay(240);
    let updated!: DeliveryProof;
    const now = new Date().toISOString();

    mockDb.mutate((draft) => {
      const proof = draft.deliveryProofs.find((p) => p.id === proofId);
      if (!proof) throw { status: 404, code: 'NOT_FOUND', message: 'Delivery proof not found.' };

      proof.verificationStatus = decision;
      proof.verifiedByCoordinatorId = actor.id;
      proof.verificationNotes = notes;
      proof.verifiedAt = now;

      const task = draft.dispatchTasks.find((t) => t.id === proof.dispatchTaskId);
      if (task) {
        if (decision === 'VERIFIED') {
          task.status = 'VERIFIED';
          task.verifiedAt = now;

          const alloc = draft.allocations.find((a) => a.id === task.allocationId);
          if (alloc) {
            alloc.status = 'COMPLETED';
            alloc.updatedAt = now;

            const org = draft.organizations.find((o) => o.id === alloc.organizationId);
            if (org) org.fulfilledUnitsCount += proof.deliveredQuantity;
          }

          const need = draft.aidNeeds.find((n) => n.id === task.aidNeedId);
          if (need) {
            need.quantityFulfilled = Math.min(
              need.quantityRequired,
              need.quantityFulfilled + proof.deliveredQuantity
            );
            need.status =
              need.quantityFulfilled >= need.quantityRequired
                ? 'FULFILLED'
                : 'PARTIALLY_FULFILLED';
            need.updatedAt = now;
          }
        } else {
          task.status = 'FAILED';
          task.failureReason = notes || 'Delivery proof rejected by coordinator.';
        }
      }

      updated = { ...proof };
      mockDb.notifyRole(
        'VOLUNTEER',
        'DELIVERY',
        `Delivery Proof ${decision === 'VERIFIED' ? 'Verified' : 'Rejected'}`,
        `Proof for ${proof.dispatchReferenceCode} marked ${decision}.`,
        `/volunteer/tasks/${proof.dispatchTaskId}`
      );
      mockDb.appendAudit({
        actorId: actor.id,
        actorName: actor.fullName,
        actorRole: actor.role,
        action: `DELIVERY_PROOF_${decision}`,
        entityType: 'DeliveryProof',
        entityId: proof.id,
        details: `${decision} delivery proof for ${proof.dispatchReferenceCode}. Notes: ${notes || 'None'}`,
      });
    });

    return updated;
  },
};

export const mockDuplicateReviewService: IDuplicateReviewService = {
  async list() {
    await delay();
    return [...mockDb.getState().duplicateReviews];
  },
  async resolve(
    reviewId: string,
    status: Exclude<DuplicateReviewStatus, 'PENDING'>,
    notes: string,
    actor: User
  ): Promise<DuplicateReview> {
    await delay(200);
    let updated!: DuplicateReview;
    const now = new Date().toISOString();

    mockDb.mutate((draft) => {
      const rev = draft.duplicateReviews.find((d) => d.id === reviewId);
      if (!rev) throw { status: 404, code: 'NOT_FOUND', message: 'Duplicate review not found.' };

      rev.status = status;
      rev.reviewNotes = notes;
      rev.reviewedBy = actor.fullName;
      rev.reviewedAt = now;

      const candidate = draft.needReports.find((r) => r.id === rev.candidateReportId);
      if (candidate) {
        if (status === 'CONFIRMED_DUPLICATE') {
          candidate.status = 'REJECTED';
          candidate.reviewNotes = `Confirmed duplicate of primary report. ${notes}`;
        } else {
          candidate.status = 'UNDER_REVIEW';
          candidate.reviewNotes = `Cleared as distinct report. ${notes}`;
        }
        candidate.updatedAt = now;
      }

      updated = { ...rev };
      mockDb.appendAudit({
        actorId: actor.id,
        actorName: actor.fullName,
        actorRole: actor.role,
        action: `DUPLICATE_REVIEW_${status}`,
        entityType: 'DuplicateReview',
        entityId: rev.id,
        details: `Resolved duplicate case ${rev.id} as ${status}. Records preserved in audit log.`,
      });
    });

    return updated;
  },
};

export const mockNotificationService: INotificationService = {
  async listForRole(role: UserRole) {
    await delay(100);
    return mockDb
      .getState()
      .notifications.filter((n) => n.recipientRole === role || n.recipientRole === 'ALL');
  },
  async markRead(id: string) {
    mockDb.mutate((draft) => {
      const item = draft.notifications.find((n) => n.id === id);
      if (item) item.read = true;
    });
  },
  async markAllRead(role: UserRole) {
    mockDb.mutate((draft) => {
      draft.notifications.forEach((n) => {
        if (n.recipientRole === role || n.recipientRole === 'ALL') {
          n.read = true;
        }
      });
    });
  },
};

export const mockAuditService: IAuditService = {
  async list() {
    await delay();
    return [...mockDb.getState().auditEvents];
  },
};

export const mockAIAssistantService: IAIAssistantService = {
  async sendMessage(prompt: string, role: UserRole): Promise<AIChatMessage> {
    await delay(420);
    const state = mockDb.getState();
    const pendingDuplicates = state.duplicateReviews.filter((d) => d.status === 'PENDING').length;
    const pendingOrgs = state.organizations.filter((o) => o.verificationStatus !== 'VERIFIED').length;
    const criticalNeeds = state.aidNeeds.filter(
      (n) => n.urgency === 'CRITICAL' && n.status !== 'FULFILLED'
    );
    const pendingProofs = state.deliveryProofs.filter((p) => p.verificationStatus === 'PENDING');
    const activeTasks = state.dispatchTasks.filter((d) => d.status !== 'VERIFIED' && d.status !== 'FAILED');

    let reply = '';
    const q = prompt.toLowerCase();

    if (role === 'ADMIN') {
      reply = [
        `### Platform Governance Summary (Demo Advisory)`,
        `- **Pending Duplicate Reviews:** ${pendingDuplicates} case(s) require side-by-side human confirmation before any consolidation.`,
        `- **Organization Verification Queue:** ${pendingOrgs} partner organization(s) awaiting verification review.`,
        `- **Critical Open Needs:** ${criticalNeeds.length} critical need(s) active across ${state.serviceAreas.length} service areas.`,
        `- **Audit Trail:** ${state.auditEvents.length} immutable audit records logged.`,
        `\n*Advisory only — account status and verification changes require explicit administrator action.*`,
      ].join('\n');
    } else if (role === 'PARTNER') {
      const expiring = state.resourceOffers.filter((o) => Boolean(o.expiryDate)).length;
      reply = [
        `### Partner Contribution Insights (Demo Advisory)`,
        `- **Active Offers Listed:** ${state.resourceOffers.length} total offers across food, water, medical, shelter, and clothing.`,
        `- **Expiring Batches to Monitor:** ${expiring} offer(s) carry expiry dates — review medical and ration batches soon.`,
        `- **Unmet Demand Signal:** ${criticalNeeds[0]?.title || 'Drinking water & dry rations'} remains high-priority.`,
        `\n*Note: Reserved quantities are controlled strictly by backend allocation workflows.*`,
      ].join('\n');
    } else if (role === 'COORDINATOR') {
      reply = [
        `### Field Operations Brief (Demo Advisory)`,
        `- **Critical Needs:** ${criticalNeeds.map((n) => `${n.referenceCode} (${n.title})`).join('; ') || 'None currently open'}.`,
        `- **Pending Delivery Proofs:** ${pendingProofs.length} proof(s) awaiting coordinator verification.`,
        `- **Recommendation:** ${
          q.includes('gap') || q.includes('match')
            ? 'Darbhanga Ward 7 (500 dry ration packs) can be matched with Seva Humanitarian Foundation Patna warehouse (600 packs available).'
            : 'Prioritize verifying Chooralmala medical kit proof (LYRA-DT-2026-403) and allocating Patna rations to Darbhanga.'
        }`,
        `\n*Decision support only — coordinator confirmation is required to create or cancel allocations.*`,
      ].join('\n');
    } else {
      reply = [
        `### Volunteer Field Guidance (Demo Advisory)`,
        `- **Active Field Tasks:** ${activeTasks.length} dispatch task(s) currently active.`,
        `- **Delivery Proof Checklist:**`,
        `  1. Confirm delivered quantity matches the dispatch sheet.`,
        `  2. Capture a clear handover photo at the camp/shelter.`,
        `  3. Record recipient acknowledgement and submit in the **Delivery Proof** tab.`,
      ].join('\n');
    }

    return {
      id: `ai-${Date.now()}`,
      role: 'assistant',
      content: reply,
      timestamp: new Date().toISOString(),
      isMockResponse: true,
    };
  },
};
