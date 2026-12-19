/**
 * LYRA Domain Models aligned with the 13 backend database entities.
 *
 * IMPORTANT: Fields and enum values marked `@provisional` have not yet been
 * verified against `com.sample.lyra` Java entity/DTO classes and must be
 * reviewed in BACKEND_INTEGRATION.md before connecting live APIs.
 */

/** @provisional Role enum names may map to ROLE_ADMIN, etc. in Spring Security */
export type UserRole = 'ADMIN' | 'PARTNER' | 'COORDINATOR' | 'VOLUNTEER';

/** @provisional Account status values */
export type AccountStatus = 'ACTIVE' | 'PENDING_VERIFICATION' | 'SUSPENDED' | 'DEACTIVATED';

/** @provisional Partner organization verification status */
export type VerificationStatus = 'VERIFIED' | 'PENDING' | 'REJECTED' | 'UNDER_REVIEW';

/** @provisional Urgency / priority levels */
export type UrgencyLevel = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';

/** @provisional Need report triage status */
export type NeedReportStatus =
  | 'SUBMITTED'
  | 'UNDER_REVIEW'
  | 'FLAGGED_DUPLICATE'
  | 'VERIFIED'
  | 'REJECTED';

/** @provisional Aid need fulfillment status */
export type AidNeedStatus =
  | 'OPEN'
  | 'PARTIALLY_FULFILLED'
  | 'FULFILLED'
  | 'CANCELLED'
  | 'ESCALATED';

/** @provisional Resource offer lifecycle status */
export type ResourceOfferStatus =
  | 'AVAILABLE'
  | 'PARTIALLY_RESERVED'
  | 'FULLY_ALLOCATED'
  | 'EXPIRED'
  | 'WITHDRAWN';

/** @provisional Allocation status */
export type AllocationStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'IN_DISPATCH'
  | 'COMPLETED'
  | 'CANCELLED';

/** @provisional Dispatch task status */
export type DispatchStatus =
  | 'ASSIGNED'
  | 'ACCEPTED'
  | 'PICKED_UP'
  | 'IN_TRANSIT'
  | 'DELIVERED_PENDING_VERIFICATION'
  | 'VERIFIED'
  | 'FAILED';

/** @provisional Delivery proof verification status */
export type ProofVerificationStatus = 'PENDING' | 'VERIFIED' | 'REJECTED';

/** @provisional Duplicate review resolution */
export type DuplicateReviewStatus = 'PENDING' | 'CONFIRMED_DUPLICATE' | 'NOT_DUPLICATE';

/** @provisional Notification categories */
export type NotificationCategory =
  | 'CRITICAL_AID'
  | 'RESOURCE_AVAILABILITY'
  | 'ALLOCATION'
  | 'DISPATCH'
  | 'DELIVERY'
  | 'VERIFICATION'
  | 'DUPLICATE_ALERT'
  | 'SYSTEM';

/** 1. users */
export interface User {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  /** @provisional */
  status: AccountStatus;
  /** @provisional */
  phone?: string;
  /** @provisional */
  organizationId?: string;
  /** @provisional */
  organizationName?: string;
  /** @provisional */
  assignedAreaId?: string;
  /** @provisional */
  assignedAreaName?: string;
  /** @provisional */
  lastLoginAt?: string;
  createdAt: string;
}

/** 2. partner_organizations */
export interface PartnerOrganization {
  id: string;
  name: string;
  /** @provisional */
  registrationNumber: string;
  /** @provisional */
  type: 'NGO' | 'GOVERNMENT_AGENCY' | 'TRUST' | 'CORPORATE_CSR' | 'MEDICAL_RELIEF';
  verificationStatus: VerificationStatus;
  contactPerson: string;
  contactEmail: string;
  contactPhone: string;
  headquartersCity: string;
  state: string;
  /** @provisional */
  serviceAreaIds: string[];
  /** @provisional */
  totalOffersCount: number;
  /** @provisional */
  fulfilledUnitsCount: number;
  createdAt: string;
}

/** 3. resource_categories */
export interface ResourceCategory {
  id: string;
  code: string;
  name: string;
  description: string;
  defaultUnit: string;
  /** @provisional */
  perishable: boolean;
  /** @provisional */
  active: boolean;
  iconName?: string;
}

/** 4. service_areas */
export interface ServiceArea {
  id: string;
  name: string;
  district: string;
  state: string;
  latitude: number;
  longitude: number;
  /** @provisional */
  severityLevel: UrgencyLevel;
  /** @provisional */
  affectedPopulationEstimate: number;
  /** @provisional */
  activeVolunteersCount: number;
  /** @provisional */
  active: boolean;
}

/** 5. aid_needs */
export interface AidNeed {
  id: string;
  referenceCode: string;
  /** @provisional */
  sourceReportId?: string;
  categoryId: string;
  categoryName: string;
  title: string;
  description: string;
  urgency: UrgencyLevel;
  quantityRequired: number;
  quantityAllocated: number;
  quantityFulfilled: number;
  unit: string;
  serviceAreaId: string;
  serviceAreaName: string;
  locationAddress: string;
  latitude: number;
  longitude: number;
  status: AidNeedStatus;
  /** @provisional */
  verificationStatus: VerificationStatus;
  /** @provisional */
  verifiedBy?: string;
  createdAt: string;
  updatedAt: string;
}

/** 6. resource_offers */
export interface ResourceOffer {
  id: string;
  referenceCode: string;
  organizationId: string;
  organizationName: string;
  categoryId: string;
  categoryName: string;
  resourceName: string;
  description: string;
  totalQuantity: number;
  /** Backend-managed reserved quantity; frontend must never directly override */
  reservedQuantity: number;
  availableQuantity: number;
  unit: string;
  serviceAreaId: string;
  locationName: string;
  latitude: number;
  longitude: number;
  availableFrom: string;
  expiryDate?: string;
  contactName: string;
  contactPhone: string;
  handlingInstructions?: string;
  status: ResourceOfferStatus;
  createdAt: string;
  updatedAt: string;
}

/** 7. allocations */
export interface Allocation {
  id: string;
  referenceCode: string;
  aidNeedId: string;
  aidNeedTitle: string;
  resourceOfferId: string;
  resourceName: string;
  organizationId: string;
  organizationName: string;
  allocatedQuantity: number;
  unit: string;
  status: AllocationStatus;
  coordinatorId: string;
  coordinatorName: string;
  notes?: string;
  cancellationReason?: string;
  cancelledAt?: string;
  createdAt: string;
  updatedAt: string;
}

/** 8. dispatch_tasks */
export interface DispatchTask {
  id: string;
  referenceCode: string;
  allocationId: string;
  aidNeedId: string;
  resourceName: string;
  categoryName: string;
  quantity: number;
  unit: string;
  priority: UrgencyLevel;
  volunteerId: string;
  volunteerName: string;
  pickupLocation: string;
  pickupLatitude: number;
  pickupLongitude: number;
  deliveryLocation: string;
  deliveryLatitude: number;
  deliveryLongitude: number;
  /** @provisional Only shared with authorized operational users */
  recipientContactSummary?: string;
  coordinatorInstructions: string;
  status: DispatchStatus;
  assignedAt: string;
  pickedUpAt?: string;
  deliveredAt?: string;
  verifiedAt?: string;
  failureReason?: string;
}

/** 9. delivery_proofs */
export interface DeliveryProof {
  id: string;
  dispatchTaskId: string;
  dispatchReferenceCode: string;
  submittedByVolunteerId: string;
  submittedByVolunteerName: string;
  deliveredQuantity: number;
  unit: string;
  deliveryNotes: string;
  /** @provisional Data URL in mock mode; object storage URL in live mode */
  photoUrl?: string;
  photoFileName?: string;
  recipientAcknowledgement: boolean;
  recipientAcknowledgementName?: string;
  recordedLatitude?: number;
  recordedLongitude?: number;
  deliveredAt: string;
  verificationStatus: ProofVerificationStatus;
  verifiedByCoordinatorId?: string;
  verificationNotes?: string;
  verifiedAt?: string;
}

/** 10. notifications */
export interface NotificationItem {
  id: string;
  recipientRole: UserRole | 'ALL';
  recipientUserId?: string;
  category: NotificationCategory;
  title: string;
  message: string;
  read: boolean;
  actionRoute?: string;
  createdAt: string;
}

/** 11. audit_events */
export interface AuditEvent {
  id: string;
  actorId: string;
  actorName: string;
  actorRole: UserRole | 'COMMUNITY_PUBLIC' | 'SYSTEM';
  action: string;
  entityType: string;
  entityId: string;
  details: string;
  createdAt: string;
}

/** 12. need_reports */
export interface NeedReport {
  id: string;
  referenceCode: string;
  categoryId: string;
  categoryName: string;
  title: string;
  description: string;
  requestedQuantity: number;
  unit: string;
  urgency: UrgencyLevel;
  serviceAreaId: string;
  serviceAreaName: string;
  locationDescription: string;
  latitude: number;
  longitude: number;
  /** @provisional Masked or withheld from unauthorized public queries */
  reporterName: string;
  /** @provisional Masked or withheld from unauthorized public queries */
  reporterPhone: string;
  reporterEmail?: string;
  householdCount?: number;
  status: NeedReportStatus;
  reviewNotes?: string;
  /** @provisional */
  possibleDuplicateOfReportId?: string;
  /** @provisional */
  similarityScore?: number;
  createdAt: string;
  updatedAt: string;
}

/** 13. duplicate_reviews */
export interface DuplicateReview {
  id: string;
  primaryReportId: string;
  candidateReportId: string;
  /** @provisional Similarity score supplied by backend duplicate detection */
  similarityScore?: number;
  matchReason: string;
  status: DuplicateReviewStatus;
  reviewNotes?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  createdAt: string;
}

/** Resource match candidate returned by backend or mock decision support */
export interface ResourceMatchCandidate {
  offer: ResourceOffer;
  /** @provisional Decision-support score provided by backend */
  matchScore: number;
  distanceKm: number;
  matchRationale: string[];
}
